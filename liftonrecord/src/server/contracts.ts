/**
 * The shapes the Rust api answers (server wave 2 plan, part 6). Types only: importing this file adds nothing to
 * a bundle, so any file may `import type` from it.
 *
 * Every error body is {"error": {"code", "message"}}; fetchApi (./api) turns it into an ApiError.
 */

/** The error codes the app handles. "offline" is made by the app when the request never got an answer. */
export type ApiErrorCode =
  | 'needs_pro'
  | 'daily_limit'
  | 'coach_busy'
  | 'needs_two_factor'
  | 'not_developer'
  | 'not_owner'
  | 'owner_protected'
  | 'not_configured'
  | 'bad_request'
  | 'unauthorized'
  // POST /v1/billing/refresh: one call per person per 10 seconds (429).
  | 'rate_limited'
  | 'offline'
  // Generic answers the api can also give (see services/crates/common/src/error.rs).
  | 'forbidden'
  | 'not_found'
  | 'not_implemented'
  | 'unavailable'
  | 'internal';

export type ApiErrorBody = { error: { code: ApiErrorCode; message: string } };

/** An ISO 8601 time, as the api sends it. */
export type IsoTime = string;
/** A calendar day, YYYY-MM-DD. */
export type IsoDay = string;
/** A UUID made on the phone, sent again unchanged on a retry so the server applies the request once. */
export type ClientId = string;

// POST /v1/webhooks/revenuecat (RevenueCat calls it, never the app).
export type RevenueCatWebhookReply = { ok: true; outcome: 'applied' | 'duplicate' | 'ignored' };

// POST /v1/billing/refresh (signed in, no body).
export type Entitlement = {
  plan: 'free' | 'pro';
  billing_period: 'monthly' | 'yearly' | null;
  store: 'app_store' | 'play_store' | 'web' | null;
  will_renew: boolean;
  renews_at: IsoTime | null;
  ends_at: IsoTime | null;
  payment_problem: boolean;
};

// POST /v1/coach/messages (signed in). Refusals: 402 needs_pro, 429 daily_limit, 503 coach_busy.
export type CoachMessageRequest = {
  client_id: ClientId;
  /** 1 to 2000 characters. */
  message: string;
  about?: { exercise_id?: string; workout_name?: string };
  critique?: boolean;
};

export type SuggestedPlanExercise = { exercise_id: string; sets: number; reps: number; weight: number; unit: 'lb' | 'kg' };
export type SuggestedPlan = { name: string; exercises: SuggestedPlanExercise[] };

export type CoachReply = {
  id: string;
  reply: string;
  suggested_plan: SuggestedPlan | null;
  messages_left: number;
  model: string;
  cost_cents: number;
};

export const COACH_MESSAGE_MAX = 2000;

// Developer panel: every route needs a developer with two-step sign in (403 needs_two_factor, 403 not_developer).
export type DevTicket = {
  number: number;
  title: string;
  kind: string;
  status: string;
  github_issue: number | null;
  attached_screen: string | null;
  created_at: IsoTime;
};

// GET /v1/dev/tickets?limit=20
export type DevTicketList = { tickets: DevTicket[]; next_number: number };

// POST /v1/dev/tickets/draft
export type DevTicketDraftRequest = { text: string; kind?: string; attached_screen?: string };
export type DevTicketDraft = { title: string; description: string; kind: string };

// POST /v1/dev/tickets
export type DevTicketCreateRequest = {
  client_id: ClientId;
  title: string;
  description: string;
  kind: string;
  attached_screen?: string;
};
export type DevTicketCreated = { number: number; github_issue: number; url: string };

// GET /v1/dev/costs?days=30
export type DevCostDay = { day: IsoDay; messages: number; tokens_in: number; tokens_out: number; cost_cents: number };
export type DevCosts = { days: DevCostDay[]; total_cents: number };

// DELETE /v1/account with {"confirm": true}. Refusal: 403 owner_protected.
export type DeleteAccountRequest = { confirm: true };
export type DeleteAccountReply = { deleted: true };

/** Every api path the app calls, in one place. */
export const API_PATHS = {
  billingRefresh: '/v1/billing/refresh',
  coachMessages: '/v1/coach/messages',
  devTickets: '/v1/dev/tickets',
  devTicketDraft: '/v1/dev/tickets/draft',
  devCosts: '/v1/dev/costs',
  account: '/v1/account',
} as const;
