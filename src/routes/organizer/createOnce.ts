import { randomBytes } from 'node:crypto';
import type { Clock } from '../../clock.ts';

// Story 5.1, D1: «Nytt arrangement» carries a one-time token, so a double submit creates one event
// and calls the AI once. The pending creates live in memory in this one process (NFR-5); a restart
// mid-draft loses only the dedup, not data. The key includes the organizer, so a token only ever
// joins requests from the organizer it was given to.

export const CREATE_TOKEN_TTL_MS = 10 * 60 * 1000;

/** 18 random bytes as base64url: 24 characters. Anything else is handled as no token. */
const TOKEN_PATTERN = /^[A-Za-z0-9_-]{24}$/;

export const isCreateToken = (value: unknown): value is string =>
  typeof value === 'string' && TOKEN_PATTERN.test(value);

export const newCreateToken = () => randomBytes(18).toString('base64url');

interface Pending<T> {
  result: Promise<T>;
  expiresAt: number;
}

export function createOnce<T>(clock: Clock) {
  const pending = new Map<string, Pending<T>>();
  const now = () => Date.parse(clock.now());

  function removeExpired() {
    const time = now();
    for (const [key, entry] of pending) if (entry.expiresAt <= time) pending.delete(key);
  }

  /**
   * Runs `create` once per organizer and token for ten minutes; a repeat gets the same result.
   * Without a valid token it just runs `create`. A create that fails frees the token again,
   * so the corrected form can be sent with it.
   */
  return function run(organizerId: number, token: unknown, create: () => Promise<T>): Promise<T> {
    if (!isCreateToken(token)) return create();
    removeExpired();
    const key = `${organizerId}:${token}`;
    const existing = pending.get(key);
    if (existing) return existing.result;

    const result = create();
    pending.set(key, { result, expiresAt: now() + CREATE_TOKEN_TTL_MS });
    result.catch(() => {
      if (pending.get(key)?.result === result) pending.delete(key);
    });
    return result;
  };
}
