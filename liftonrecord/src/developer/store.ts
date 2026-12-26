/**
 * The Developer panel's own record (screen 12, GYM-43, GYM-77, GYM-184, GYM-185).
 * It keeps the chat, the Add a ticket form, the recent tickets and who has developer status
 * while the person moves between screens, and resets on reload, like the rest of the stand-in.
 * Everything here is local stand-in data: it creates no GitHub issue and calls no server.
 * The server functions (GYM-43.1, GYM-43.3) replace it, and they, not this file, decide who may do what.
 * On the web a test can open the panel as a developer who is not the owner with ?owner=0.
 *
 * Server builds (server wave 2): with the switch on, the tickets, drafts, new tickets, coach costs and who has
 * developer status come from the server through ./server.ts (loadLivePanel below). The owner view is then the
 * server's answer (the signed-in account is the owner in developer_list), never ?owner=0.
 * A needs_two_factor answer shows a line with a button to the two-step sign in step (stream s6, twoFactorPath).
 */

import { Platform } from 'react-native';
import { useSyncExternalStore } from 'react';

import { currentUserId } from '@/server/auth';
import type { DevCosts } from '@/server/contracts';

import { draftFor, type Draft } from './draft';
import {
  standInDevelopers,
  standInFriends,
  standInNextNumber,
  standInTickets,
  type Developer,
  type Ticket,
  type TicketKind,
} from './stand-in';

export type ChatEntry = {
  id: number;
  message: string;
  draft: Draft;
  /**
   * waiting: Approve and Edit first show. created: Approve was pressed. moved: Edit first was pressed.
   * Server builds: drafting while Claude writes the draft, failed when it could not.
   */
  state: 'waiting' | 'created' | 'moved' | 'drafting' | 'failed';
  /** The GYM number made by Approve. */
  created?: string;
  /** Server builds: why the draft or the create did not work, in plain words. */
  error?: string;
  /** Server builds: Approve is on its way. */
  sending?: boolean;
};

export type TicketForm = {
  title: string;
  description: string;
  kind: TicketKind;
  attachScreen: boolean;
};

export type DeveloperPanel = {
  chat: ChatEntry[];
  chatText: string;
  form: TicketForm;
  /** The line under Create ticket: the empty title message, or the confirmation. */
  formMessage: { tone: 'error' | 'done'; text: string } | null;
  tickets: Ticket[];
  nextNumber: number;
  developers: Developer[];
  friends: string[];
  friendsOpen: boolean;
  /** Stand-in for "the signed-in account is the owner". Only the owner gives and removes status (GYM-185). */
  ownerView: boolean;
  /** Server builds: the switch is on and the panel's data comes from the server. */
  live: boolean;
  /** Server builds: a refusal for the whole panel, such as two-step sign in needed. */
  notice: { text: string; twoFactor: boolean } | null;
  /** Server builds: AI coach cost for the last 30 days (null: not loaded). */
  costs: DevCosts | null;
  /** Server builds: user ids of the friends listed by name in `friends`. */
  friendIds: Record<string, string>;
  /** Server builds: Create ticket is on its way. */
  creating: boolean;
};

// Server builds only. The flag is read here as written, not through serverBuild from @/server/gate: the build
// inlines process.env.EXPO_PUBLIC_USE_SERVER in this file, so with the switch off the condition is a constant and
// the minifier drops the require (a serverBuild imported from another module is not folded, so the adapter and
// supabase-js stayed in the switch-off bundle; check-sync.py step 4 caught it).
const liveModule: typeof import('./server') | null = process.env.EXPO_PUBLIC_USE_SERVER === '1'
  ? // eslint-disable-next-line @typescript-eslint/no-require-imports
    require('./server')
  : null;

/** The panel's server adapter when the switch is on and set up, otherwise null (the stand-in answers). */
export function livePanel() {
  const server = liveModule?.developerServer() ?? null;
  return server && server.isOn() ? server : null;
}

/** Where needs_two_factor sends the person: the two-step sign in step on Sign in (stream s6 owns that step). */
export { twoFactorPath } from '@/server/auth';

const emptyForm: TicketForm = { title: '', description: '', kind: 'Bug', attachScreen: true };

function startingPanel(): DeveloperPanel {
  let ownerView = true;
  const live = livePanel() !== null;
  if (live) {
    // Server builds: nothing from the stand-in shows; loadLivePanel fills the lists, and only the owner is owner.
    return {
      chat: [],
      chatText: '',
      form: emptyForm,
      formMessage: null,
      tickets: [],
      nextNumber: 0,
      developers: [],
      friends: [],
      friendsOpen: false,
      ownerView: false,
      live,
      notice: null,
      costs: null,
      friendIds: {},
      creating: false,
    };
  }
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    if (new URLSearchParams(window.location.search).get('owner') === '0') ownerView = false;
  }
  return {
    chat: [],
    chatText: '',
    form: emptyForm,
    formMessage: null,
    tickets: standInTickets,
    nextNumber: standInNextNumber,
    developers: standInDevelopers,
    friends: standInFriends,
    friendsOpen: false,
    ownerView,
    live,
    notice: null,
    costs: null,
    friendIds: {},
    creating: false,
  };
}

let current: DeveloperPanel = startingPanel();
const listeners = new Set<() => void>();

function set(change: Partial<DeveloperPanel>) {
  current = { ...current, ...change };
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useDeveloperPanel(): DeveloperPanel {
  return useSyncExternalStore(
    subscribe,
    () => current,
    () => current
  );
}

/** Adds a ticket at the top of Recent tickets and hands out the next number. */
function addTicket(ticket: Omit<Ticket, 'number' | 'status'>): string {
  const number = `GYM-${current.nextNumber}`;
  const developers = current.ownerView
    ? current.developers.map((person) =>
        person.owner ? { ...person, ticketsSent: (person.ticketsSent ?? 0) + 1 } : person
      )
    : current.developers;
  set({
    tickets: [{ ...ticket, number, status: 'Open' }, ...current.tickets],
    nextNumber: current.nextNumber + 1,
    developers,
  });
  return number;
}

export function setChatText(chatText: string) {
  set({ chatText });
}

function updateEntry(id: number, change: Partial<ChatEntry>) {
  set({ chat: current.chat.map((item) => (item.id === id ? { ...item, ...change } : item)) });
}

/** A refusal for the whole panel (two-step sign in, no developer status) shows at the top. */
function panelNotice(result: { code: string; line: string; needsTwoFactor: boolean }) {
  if (result.needsTwoFactor || result.code === 'not_developer') set({ notice: { text: result.line, twoFactor: result.needsTwoFactor } });
}

/** Sends the message in the box. An empty box or only spaces sends nothing. */
export function sendMessage(): boolean {
  const message = current.chatText.trim();
  if (message === '') return false;
  const id = (current.chat[current.chat.length - 1]?.id ?? 0) + 1;
  const server = livePanel();
  if (server) {
    // Server builds: Claude drafts the ticket through the api; nothing is created until Approve.
    const waiting: Draft = { title: '', layer: '', description: '', kind: 'Change' };
    set({ chat: [...current.chat, { id, message, draft: waiting, state: 'drafting' }], chatText: '' });
    void server.draft(message, null).then((result) => {
      if (result.ok) {
        updateEntry(id, { draft: result.draft, state: 'waiting', error: undefined });
      } else {
        updateEntry(id, { state: 'failed', error: result.line });
        panelNotice(result);
      }
    });
    return true;
  }
  set({
    chat: [...current.chat, { id, message, draft: draftFor(message), state: 'waiting' }],
    chatText: '',
  });
  return true;
}

/** Approve: creates the drafted ticket once. A second press does nothing. */
export function approveDraft(id: number) {
  const entry = current.chat.find((item) => item.id === id);
  if (!entry || entry.state !== 'waiting') return;
  const server = livePanel();
  if (server) {
    if (entry.sending) return;
    updateEntry(id, { sending: true, error: undefined });
    void server
      .create({ title: entry.draft.title, description: entry.draft.description, kind: entry.draft.kind, attachedScreen: null })
      .then((result) => {
        if (result.ok) {
          updateEntry(id, { sending: false, state: 'created', created: result.number });
          void refreshTickets();
        } else {
          // Stays waiting: pressing Approve again sends the same ticket under the same client_id.
          updateEntry(id, { sending: false, error: result.line });
          panelNotice(result);
        }
      });
    return;
  }
  const number = addTicket({ title: entry.draft.title, description: entry.draft.description });
  set({
    chat: current.chat.map((item) => (item.id === id ? { ...item, state: 'created', created: number } : item)),
  });
}

/**
 * Edit first: the draft's title goes into Title and its description into "What should happen?" (GYM-184).
 * Text already in the form is replaced, and the draft's kind is copied too (Ryan, 2026-12-07).
 * Nothing is created until Create ticket.
 */
export function editDraftFirst(id: number) {
  const entry = current.chat.find((item) => item.id === id);
  if (!entry || entry.state !== 'waiting') return;
  set({
    form: { ...current.form, title: entry.draft.title, description: entry.draft.description, kind: entry.draft.kind },
    formMessage: null,
    chat: current.chat.map((item) => (item.id === id ? { ...item, state: 'moved' } : item)),
  });
}

export function setForm(change: Partial<TicketForm>) {
  set({ form: { ...current.form, ...change }, formMessage: null });
}

/**
 * Create ticket: refuses an empty title, otherwise adds the ticket, confirms it and clears the form.
 * `cameFrom` is the screen the developer came from, sent only while the switch is on.
 */
export function createTicket(cameFrom: string) {
  const { title, description, kind, attachScreen } = current.form;
  if (title.trim() === '') {
    // A second press right after a create finds the form empty: keep the "Created" message.
    if (current.formMessage?.tone !== 'error' && current.formMessage) return;
    set({ formMessage: { tone: 'error', text: 'Give the ticket a title first.' } });
    return;
  }
  const attachedScreen = attachScreen ? cameFrom : null;
  const server = livePanel();
  if (server) {
    if (current.creating) return;
    set({ creating: true, formMessage: null });
    void server.create({ title, description, kind, attachedScreen }).then((result) => {
      if (result.ok) {
        set({
          creating: false,
          form: emptyForm,
          formMessage: {
            tone: 'done',
            text: attachedScreen ? `Created ${result.number}. The screen ${attachedScreen} is named on it.` : `Created ${result.number}. No screen attached.`,
          },
        });
        void refreshTickets();
      } else {
        // The form keeps everything typed; Create ticket again reuses the same client_id.
        set({ creating: false, formMessage: { tone: 'error', text: result.line } });
        panelNotice(result);
      }
    });
    return;
  }
  const number = addTicket({ title: title.trim(), description: description.trim(), kind, attachedScreen });
  set({
    form: emptyForm,
    formMessage: {
      tone: 'done',
      text: attachedScreen
        ? `Created ${number}. A screenshot of ${attachedScreen} is attached.`
        : `Created ${number}. No screen attached.`,
    },
  });
}

/** Owner only, and never the owner: removes developer status at once, back into the friend list. */
export function removeDeveloper(name: string) {
  if (!current.ownerView) return;
  const person = current.developers.find((item) => item.name === name);
  if (!person || person.owner) return;
  const server = livePanel();
  if (server) {
    if (!person.id) return;
    void server.remove(person.id).then((result) => {
      if (result.ok) void refreshPeople();
      else {
        set({ formMessage: null, notice: { text: result.line, twoFactor: result.needsTwoFactor } });
      }
    });
    return;
  }
  set({
    developers: current.developers.filter((item) => item.name !== name),
    friends: [...current.friends, name],
  });
}

/** Owner only: opens and closes the friend list under Give developer status. */
export function toggleFriends() {
  if (!current.ownerView) return;
  set({ friendsOpen: !current.friendsOpen });
}

/** Owner only: gives a friend developer status at once. */
export function giveDeveloper(name: string) {
  if (!current.ownerView || !current.friends.includes(name)) return;
  const server = livePanel();
  if (server) {
    const id = current.friendIds[name];
    if (!id) return;
    void server.grant(id).then((result) => {
      if (result.ok) void refreshPeople();
      else set({ notice: { text: result.line, twoFactor: result.needsTwoFactor } });
    });
    return;
  }
  set({
    friends: current.friends.filter((item) => item !== name),
    developers: [...current.developers, { name, ticketsSent: 0 }],
  });
}

/** Stand-in switch: look at the panel as the owner or as another developer. */
export function setOwnerView(ownerView: boolean) {
  set({ ownerView, friendsOpen: ownerView ? current.friendsOpen : false });
}

/** Server builds: Recent tickets and the next number from the api. */
async function refreshTickets() {
  const server = livePanel();
  if (!server) return;
  const result = await server.tickets(20);
  if (result.ok) set({ tickets: result.tickets, nextNumber: result.nextNumber });
  else panelNotice(result);
}

/** Server builds: who has developer status, whether this account is the owner, and the friends without it. */
async function refreshPeople() {
  const server = livePanel();
  if (!server) return;
  const people = await server.developers();
  if (!people.ok) {
    panelNotice(people);
    return;
  }
  const me = currentUserId();
  const ownerView = people.developers.some((person) => person.owner && person.id === me);
  set({ developers: people.developers, ownerView, friendsOpen: ownerView ? current.friendsOpen : false });
  if (!ownerView) {
    set({ friends: [], friendIds: {} });
    return;
  }
  const friends = await server.friendsWithoutStatus(people.developers.map((person) => person.id));
  if (friends.ok) {
    set({
      friends: friends.friends.map((friend) => friend.name),
      friendIds: Object.fromEntries(friends.friends.map((friend) => [friend.name, friend.id])),
    });
  }
}

/** Server builds: AI coach cost for the last 30 days. */
async function refreshCosts() {
  const server = livePanel();
  if (!server) return;
  const result = await server.costs(30);
  if (result.ok) set({ costs: result.costs });
}

/** Server builds: loads everything the panel shows. Does nothing with the switch off. */
export async function loadLivePanel() {
  if (!livePanel()) return;
  set({ notice: null });
  await Promise.all([refreshTickets(), refreshPeople(), refreshCosts()]);
}
