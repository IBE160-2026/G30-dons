import { mkdirSync, readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as ai from '../src/ai/index.ts';
import { events } from '../src/db/schema.ts';
import { CREATE_TOKEN_TTL_MS, createOnce } from '../src/routes/organizer/createOnce.ts';
import { TEST_DB_DIR } from './dbDir.ts';
import { setupTestApp, type TestContext } from './helpers.ts';

// Story 5.1, D1 and AC 6: a one-time token on «Nytt arrangement» stops a double submit
// from creating two events and calling the AI twice.

vi.mock('../src/ai/index.ts', async (importOriginal) => {
  const original = await importOriginal<typeof import('../src/ai/index.ts')>();
  return {
    ...original,
    // The real (mock-provider) plan, but slow enough that two requests overlap while drafting.
    draftPlan: vi.fn(async (...args: Parameters<typeof original.draftPlan>) => {
      await new Promise((resolve) => setTimeout(resolve, 100));
      return original.draftPlan(...args);
    }),
  };
});

const draftPlan = vi.mocked(ai.draftPlan);
let ctx: TestContext;

beforeEach(async () => {
  mkdirSync(TEST_DB_DIR, { recursive: true });
  ctx = await setupTestApp();
  draftPlan.mockClear();
});

afterEach(() => {
  ctx.close();
});

async function loggedIn(email = 'kari@example.no') {
  const agent = request.agent(ctx.app);
  await agent.post('/registrer').type('form').send({ name: 'Kari', email, password: 'hemmelig123' });
  return agent;
}

type Agent = Awaited<ReturnType<typeof loggedIn>>;

const TOKEN_FIELD = /<input type="hidden" name="createToken" value="([^"]+)">/;

/** Opens «Nytt arrangement» and returns the one-time token in the form. */
async function formToken(agent: Agent) {
  const page = await agent.get('/events/new');
  expect(page.status).toBe(200);
  const token = TOKEN_FIELD.exec(page.text)?.[1];
  expect(token, 'the form has a hidden createToken field').toBeDefined();
  return token!;
}

const wedding = { templateKey: 'wedding', eventDate: '2027-06-12', name: 'Bryllupet' };

const submit = (agent: Agent, fields: Record<string, string>) => agent.post('/events').type('form').send(fields);

const eventCount = async () => (await ctx.db.select().from(events)).length;

describe('the one-time token in the form', () => {
  it('puts a fresh random token in a hidden field each time the form is opened', async () => {
    const agent = await loggedIn();
    const first = await formToken(agent);
    const second = await formToken(agent);
    expect(first).toMatch(/^[A-Za-z0-9_-]{20,}$/);
    expect(second).not.toBe(first);
  });

  it('keeps a token in the form when it is shown again with an error', async () => {
    const agent = await loggedIn();
    const token = await formToken(agent);
    const res = await submit(agent, { ...wedding, eventDate: '', createToken: token });
    expect(res.status).toBe(422);
    expect(res.text).toMatch(TOKEN_FIELD);
  });
});

describe('double submit with the same token', () => {
  it('creates one event and calls the AI once when two requests overlap, and both go to that event', async () => {
    const agent = await loggedIn();
    const token = await formToken(agent);

    const [a, b] = await Promise.all([
      submit(agent, { ...wedding, createToken: token }),
      submit(agent, { ...wedding, createToken: token }),
    ]);

    expect(a.status).toBe(302);
    expect(b.status).toBe(302);
    expect(a.headers.location).toMatch(/^\/events\/\d+$/);
    expect(b.headers.location).toBe(a.headers.location);
    expect(await eventCount()).toBe(1);
    expect(draftPlan).toHaveBeenCalledTimes(1);
  });

  it('sends a repeat after the first has finished to the same event, without a new AI call', async () => {
    const agent = await loggedIn();
    const token = await formToken(agent);

    const first = await submit(agent, { ...wedding, createToken: token });
    const again = await submit(agent, { ...wedding, createToken: token });

    expect(again.status).toBe(302);
    expect(again.headers.location).toBe(first.headers.location);
    expect(await eventCount()).toBe(1);
    expect(draftPlan).toHaveBeenCalledTimes(1);
  });

  it('does not use up the token when the form had an error, so the corrected form creates the event', async () => {
    const agent = await loggedIn();
    const token = await formToken(agent);

    const invalid = await submit(agent, { ...wedding, eventDate: '2020-01-01', createToken: token });
    expect(invalid.status).toBe(422);
    const corrected = await submit(agent, { ...wedding, createToken: token });

    expect(corrected.status).toBe(302);
    expect(corrected.headers.location).toMatch(/^\/events\/\d+$/);
    expect(await eventCount()).toBe(1);
  });
});

describe('requests the token does not join', () => {
  it('creates the event as before when the request has no token', async () => {
    const agent = await loggedIn();
    const first = await submit(agent, wedding);
    const second = await submit(agent, wedding);

    expect(first.status).toBe(302);
    expect(second.status).toBe(302);
    expect(second.headers.location).not.toBe(first.headers.location);
    expect(await eventCount()).toBe(2);
  });

  it('creates one event per token for two forms opened separately', async () => {
    const agent = await loggedIn();
    const [tokenA, tokenB] = [await formToken(agent), await formToken(agent)];

    const [a, b] = await Promise.all([
      submit(agent, { ...wedding, createToken: tokenA }),
      submit(agent, { ...wedding, createToken: tokenB }),
    ]);

    expect(b.headers.location).not.toBe(a.headers.location);
    expect(await eventCount()).toBe(2);
    expect(draftPlan).toHaveBeenCalledTimes(2);
  });

  it("never sends another organizer to Kari's event, even with Kari's token", async () => {
    const kari = await loggedIn('kari@example.no');
    const ola = await loggedIn('ola@example.no');
    const token = await formToken(kari);

    const karis = await submit(kari, { ...wedding, createToken: token });
    const olas = await submit(ola, { ...wedding, createToken: token });

    expect(olas.status).toBe(302);
    expect(olas.headers.location).not.toBe(karis.headers.location);
    expect(await eventCount()).toBe(2);
  });

  it('handles a malformed token as no token instead of failing', async () => {
    const agent = await loggedIn();
    const res = await submit(agent, { ...wedding, createToken: 'x'.repeat(5000) });
    expect(res.status).toBe(302);
    expect(await eventCount()).toBe(1);
  });
});

describe('the waiting state in the browser', () => {
  it('loads submit-once.js as an external script on «Nytt arrangement»', async () => {
    const agent = await loggedIn();
    const page = await agent.get('/events/new');
    expect(page.text).toContain('<script src="/submit-once.js" defer></script>');

    const script = await agent.get('/submit-once.js');
    expect(script.status).toBe(200);
    expect(script.headers['content-type']).toMatch(/javascript/);
  });

  it('disables the button and shows «Lager utkast …» in a classic strict-mode script', () => {
    const script = readFileSync('public/submit-once.js', 'utf8');
    expect(script).toMatch(/^\s*'use strict';$/m);
    expect(script).toContain('Lager utkast …');
    expect(script).toContain('disabled');
    expect(script).not.toMatch(/^\s*(import|export)\s/m);
  });
});

describe('createOnce with a clock that moves (review of PR #10)', () => {
  /** A clock the test moves forward by hand. */
  function movingClock(start: string) {
    let ms = Date.parse(start);
    return {
      clock: { now: () => new Date(ms).toISOString(), today: () => new Date(ms).toISOString().slice(0, 10) },
      advance: (by: number) => {
        ms += by;
      },
    };
  }
  const TOKEN = 'abcdefghijklmnopqrstuvwx';

  it('joins a repeat just under ten minutes, and creates again once the token has expired', async () => {
    const { clock, advance } = movingClock('2026-11-01T10:00:00.000Z');
    const run = createOnce<number>(clock);
    let created = 0;
    const create = async () => ++created;

    expect(await run(1, TOKEN, create)).toBe(1);
    advance(CREATE_TOKEN_TTL_MS - 1);
    expect(await run(1, TOKEN, create)).toBe(1);
    advance(1);
    expect(await run(1, TOKEN, create)).toBe(2);
    expect(created).toBe(2);
  });

  it('lets a request that joins a failing create get the same rejection', async () => {
    const { clock } = movingClock('2026-11-01T10:00:00.000Z');
    const run = createOnce<number>(clock);
    let fail!: (err: Error) => void;
    const first = run(1, TOKEN, () => new Promise<number>((_, reject) => (fail = reject)));
    const joined = run(1, TOKEN, async () => 99);
    fail(new Error('event_date_in_past'));
    await expect(first).rejects.toThrow('event_date_in_past');
    await expect(joined).rejects.toThrow('event_date_in_past');
    // The failed create freed the token.
    expect(await run(1, TOKEN, async () => 7)).toBe(7);
  });
});

describe('submit-once.js when the page comes back from the back/forward cache (review of PR #10)', () => {
  /** Runs the script against a minimal stand-in for the DOM and returns its listeners and the form. */
  function load() {
    const listeners: Record<string, (event: unknown) => void> = {};
    const attrs: Record<string, string> = {};
    const tokenInput = { value: 'abcdefghijklmnopqrstuvwx' };
    const buttonAttrs: Record<string, string> = {};
    const button = {
      textContent: 'Lag utkast',
      disabled: false,
      setAttribute: (k: string, v: string) => {
        buttonAttrs[k] = v;
      },
      getAttribute: (k: string) => buttonAttrs[k] ?? null,
      removeAttribute: (k: string) => {
        delete buttonAttrs[k];
      },
    };
    const form = {
      hasAttribute: (k: string) => k === 'data-submit-once',
      getAttribute: (k: string) => attrs[k] ?? null,
      setAttribute: (k: string, v: string) => {
        attrs[k] = v;
      },
      removeAttribute: (k: string) => {
        delete attrs[k];
      },
      querySelector: (selector: string) => {
        if (selector === 'input[name="createToken"]') return tokenInput;
        if (selector === 'button[data-label]') return buttonAttrs['data-label'] ? button : null;
        return button;
      },
    };
    const on = (type: string, fn: (event: unknown) => void) => {
      listeners[type] = fn;
    };
    const sandbox = {
      document: { addEventListener: on, querySelectorAll: () => [form] },
      window: { addEventListener: on },
      crypto: globalThis.crypto,
      btoa: globalThis.btoa,
    };
    runInNewContext(readFileSync('public/submit-once.js', 'utf8'), sandbox);
    return { listeners, form, button, tokenInput };
  }

  it('re-enables the button and puts a new token in the form, so a second event is not joined to the first', () => {
    const { listeners, form, button, tokenInput } = load();
    let prevented = 0;
    const submit = () => listeners.submit!({ target: form, preventDefault: () => prevented++ });

    submit();
    expect(button).toMatchObject({ disabled: true, textContent: 'Lager utkast …' });
    submit();
    expect(prevented).toBe(1);

    listeners.pageshow!({ persisted: true });
    expect(button).toMatchObject({ disabled: false, textContent: 'Lag utkast' });
    expect(form.getAttribute('aria-busy')).toBeNull();
    expect(tokenInput.value).not.toBe('abcdefghijklmnopqrstuvwx');
    expect(tokenInput.value).toMatch(/^[A-Za-z0-9_-]{24}$/);
  });

  it('leaves the form alone on a normal page load', () => {
    const { listeners, tokenInput } = load();
    listeners.pageshow!({ persisted: false });
    expect(tokenInput.value).toBe('abcdefghijklmnopqrstuvwx');
  });
});
