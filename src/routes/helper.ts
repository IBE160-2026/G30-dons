import { type RequestHandler, type Response, Router } from 'express';
import { z } from 'zod';
import type { Clock } from '../clock.ts';
import type { Db } from '../db/client.ts';
import type { TaskStatus } from '../db/schema.ts';
import { DomainError, errorText } from '../domain/errors.ts';
import { HELPER_ACTIONS, type HelperAction } from '../domain/taskRules.ts';
import { findByToken, type HelperPage, helperPage } from '../services/helpers.ts';
import { applyAsHelper } from '../services/tasks.ts';
import { paths } from './paths.ts';

// FR-12 to FR-16, AD-6: the helper page. Requests are scoped only by the link token, never the
// session, and GET never writes. No requireLogin here. Story 5.1: the neutral header, the greeting,
// the «venter på svaret ditt» banner, and Done tasks last in each event (D9).

export const MAX_MESSAGE_LENGTH = 500;

const HELPER_STATUS_TEXTS = {
  unassigned: '',
  open: 'Svar ønskes',
  accepted: 'Du har sagt ja',
  declined: 'Du har sagt nei',
  done: 'Ferdig',
  cant_do: 'Kan ikke gjøres',
} as const satisfies Record<TaskStatus, string>;

const ACTION_LABELS = {
  yes: 'Ja, jeg tar den',
  no: 'Nei',
  done: 'Ferdig',
  cantDo: 'Kan ikke gjøres',
} as const satisfies Record<HelperAction, string>;

const NOTICES = {
  feil: { text: errorText('helper_command_refused'), error: true },
  lang: { text: errorText('message_too_long'), error: true },
} as const;

type AnsweredStatus = 'accepted' | 'declined' | 'done' | 'cant_do';

/** Story 3.3 (EXPERIENCE.md → Helper answered): the confirmation, by the task's status now. */
const ANSWERED_TEXTS = {
  accepted: (organizer, task) => `Takk! ${organizer} ser at du tar «${task}».`,
  declined: (organizer, task) => `Takk for at du sa fra! ${organizer} ser at du ikke kan ta «${task}».`,
  done: (organizer, task) => `Takk! ${organizer} ser at «${task}» er ferdig.`,
  cant_do: (organizer, task) => `Takk! ${organizer} ser at «${task}» ikke kan gjøres.`,
} as const satisfies Record<AnsweredStatus, (organizer: string, task: string) => string>;

const isAnsweredStatus = (status: TaskStatus): status is AnsweredStatus => status in ANSWERED_TEXTS;

const commandSchema = z.object({
  taskId: z
    .string()
    .regex(/^[1-9]\d*$/)
    .transform(Number),
  action: z.enum(HELPER_ACTIONS),
  // Browsers send textarea line breaks as CRLF, which maxlength counts as one character.
  message: z
    .string()
    .transform((v) => v.replace(/\r\n/g, '\n').trim())
    .pipe(z.string().max(MAX_MESSAGE_LENGTH))
    .optional(),
});

/** "A", "A og B", "A, B og C". */
export function joinNames(names: readonly string[]): string {
  if (names.length <= 1) return names[0] ?? '';
  return `${names.slice(0, -1).join(', ')} og ${names.at(-1)}`;
}

/**
 * The flash on the helper page. `?svar=<taskId>` gives the confirmation for one of his own tasks,
 * built from its status now, so a reload shows the truth; any other id shows nothing.
 */
function noticeOf(query: Record<string, unknown>, page: HelperPage): { text: string; error: boolean } | undefined {
  if (query.feil === '1') return NOTICES.feil;
  if (query.feil === 'lang') return NOTICES.lang;
  if (typeof query.svar !== 'string') return undefined;
  const task = page.events.flatMap((e) => e.tasks).find((t) => String(t.id) === query.svar);
  if (!task || !isAnsweredStatus(task.status)) return undefined;
  return { text: ANSWERED_TEXTS[task.status](page.organizerName, task.title), error: false };
}

/** Story 5.1: «N oppgaver venter på svaret ditt», singular for one; null when nothing waits. */
export function waitingText(open: number): string | null {
  if (open === 0) return null;
  return `${open} ${open === 1 ? 'oppgave' : 'oppgaver'} venter på svaret ditt`;
}

/** D9: Done tasks last in each event, the rest still in deadline order. */
function doneLast(page: HelperPage): HelperPage {
  const events = page.events.map((event) => ({
    ...event,
    tasks: [...event.tasks.filter((t) => t.status !== 'done'), ...event.tasks.filter((t) => t.status === 'done')],
  }));
  return { ...page, events };
}

/** FR-18: the reminder link's view, with only the Accepted tasks and no empty event groups. */
function onlyAccepted(page: HelperPage): HelperPage {
  const events = page.events
    .map((event) => ({ ...event, tasks: event.tasks.filter((t) => t.status === 'accepted') }))
    .filter((event) => event.tasks.length > 0);
  return { ...page, events };
}

function renderInvalid(res: Response): void {
  res.status(404).render('helper-invalid');
}

/**
 * AD-6: headers for every /h/ response, the invalid-link page, redirects and body-parser errors
 * included. app.ts mounts it on /h before the body parser.
 */
export const helperHeaders: RequestHandler = (_req, res, next) => {
  res.set('X-Robots-Tag', 'noindex');
  res.set('Referrer-Policy', 'no-referrer');
  next();
};

export function helperRoutes(db: Db, clock: Clock): Router {
  const router = Router();

  router.get(paths.helperPage(':token'), async (req, res) => {
    const fullPage = await helperPage(db, req.params.token as string);
    if (!fullPage) return renderInvalid(res);
    // Any other view value shows the full page.
    const reminderView = req.query.view === 'accepted';
    const page = reminderView ? onlyAccepted(fullPage) : doneLast(fullPage);
    const openCount = page.events.flatMap((e) => e.tasks).filter((t) => t.status === 'open').length;
    res.render('helper', {
      page,
      reminderView,
      header:
        page.eventNames.length > 0
          ? `Du er invitert til å hjelpe til med ${joinNames(page.eventNames)}`
          : 'Du er invitert til å hjelpe til',
      greeting: reminderView
        ? `Takk for at du hjelper til! – ${page.organizerName}`
        : `Så fint at du er med! – ${page.organizerName}`,
      waiting: reminderView ? null : waitingText(openCount),
      notice: noticeOf(req.query as Record<string, unknown>, fullPage),
      statusTexts: HELPER_STATUS_TEXTS,
      actionLabels: ACTION_LABELS,
      maxMessageLength: MAX_MESSAGE_LENGTH,
    });
  });

  router.post(paths.helperTask(':token', ':taskId'), async (req, res) => {
    const token = req.params.token as string;
    const parsed = commandSchema.safeParse({
      taskId: req.params.taskId,
      action: req.body?.action,
      message: typeof req.body?.message === 'string' ? req.body.message : undefined,
    });
    if (!parsed.success) {
      if (!(await findByToken(db, token))) return renderInvalid(res);
      const tooLong = parsed.error.issues.some((i) => i.path[0] === 'message');
      return res.redirect(paths.helperNotice(token, tooLong ? 'lang' : 'feil'));
    }

    const { taskId, action, message } = parsed.data;
    try {
      const result = await applyAsHelper(db, token, taskId, { action, message }, clock.now());
      if (result === 'invalidLink') return renderInvalid(res);
      res.redirect(paths.helperAnswered(token, taskId));
    } catch (err) {
      // Not his task, a task that does not exist, or a move that is no longer allowed.
      if (!(err instanceof DomainError)) throw err;
      res.redirect(paths.helperNotice(token, 'feil'));
    }
  });

  // Anything else under /h/ is an invalid link too, and reveals nothing.
  router.use('/h', (_req, res) => renderInvalid(res));

  return router;
}
