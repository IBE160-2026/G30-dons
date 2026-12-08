// AD-1: every URL in the app is built here. Absolute links use the configured APP_BASE_URL.

/** The cards on the event view that a task button returns to (the form's hidden «fra» field). */
export type EventCard = 'trenger' | 'oppgaver';

export const paths = {
  health: () => '/health',
  overview: () => '/',
  register: () => '/registrer',
  login: () => '/logg-inn',
  logout: () => '/logg-ut',
  newEvent: () => '/events/new',
  events: () => '/events',
  event: (eventId: number | string) => `/events/${eventId}`,
  /** AD-15: the event view with the Messages panel open; loading it marks the listed replies seen. */
  eventMessages: (eventId: number | string) => `/events/${eventId}?panel=messages`,
  /** The event view at the card a button was in: «Trenger deg nå» (top of the main column) or «Alle oppgaver». */
  eventCard: (eventId: number | string, card: EventCard) =>
    `/events/${eventId}#${card === 'trenger' ? 'trenger-deg' : 'tasks-card'}`,
  tasks: (eventId: number | string) => `/events/${eventId}/tasks`,
  task: (eventId: number | string, taskId: number | string) => `/events/${eventId}/tasks/${taskId}`,
  deleteTask: (eventId: number | string, taskId: number | string) => `/events/${eventId}/tasks/${taskId}/delete`,
  assignTask: (eventId: number | string, taskId: number | string) => `/events/${eventId}/tasks/${taskId}/assign`,
  helpers: (eventId: number | string) => `/events/${eventId}/helpers`,
  markDone: (eventId: number | string, taskId: number | string) => `/events/${eventId}/tasks/${taskId}/done`,
  /** FR-24: the organizer's test inbox (test mode only). */
  testInbox: () => '/test/innboks',
  /** FR-26: «Send påminnelser nå» (test mode only). */
  runReminders: () => '/test/paminnelser',
  helperPage: (token: string) => `/h/${token}`,
  /** The helper page with one of its fixed notices (the query only picks a text). */
  helperNotice: (token: string, notice: 'feil' | 'lang') => `/h/${token}?${notice === 'feil' ? 'feil=1' : 'feil=lang'}`,
  /** Story 3.3: back to the helper page after an answer, naming the task for the confirmation. */
  helperAnswered: (token: string, taskId: number) => `/h/${token}?svar=${taskId}`,
  helperTask: (token: string, taskId: number | string) => `/h/${token}/tasks/${taskId}`,
  /** FR-18: the reminder link, which shows only the helper's Accepted tasks. */
  helperReminder: (token: string) => `/h/${token}?view=accepted`,
} as const;

export function absoluteUrl(appBaseUrl: string, path: string): string {
  return `${appBaseUrl.replace(/\/+$/, '')}${path.startsWith('/') ? path : `/${path}`}`;
}
