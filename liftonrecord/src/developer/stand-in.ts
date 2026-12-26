/**
 * Stand-in data for the Developer panel (screen 12, GYM-43, GYM-77, GYM-185).
 * No server exists yet. The ticket list, the developer list and the friends below are made up,
 * and nothing here reaches GitHub or Claude. The server functions in GYM-43.3 and the
 * developer status rules in GYM-43.1 and GYM-77.1 replace all of it.
 */

export type TicketKind = 'Bug' | 'Change' | 'New idea';
export type TicketStatus = 'Open' | 'In progress' | 'Done';

export type Ticket = {
  /** For example GYM-208. */
  number: string;
  title: string;
  status: TicketStatus;
  description: string;
  kind?: TicketKind;
  /** The screen the developer came from, when "Attach the screen I was on" was on. */
  attachedScreen?: string | null;
};

export type Developer = {
  name: string;
  owner?: boolean;
  /** The stand-in count. Server builds leave it out (the server does not count tickets per person yet). */
  ticketsSent?: number;
  /** Server builds: the account's user id, for grant_developer and remove_developer. */
  id?: string;
};

/** The newest stand-in tickets, newest first. */
export const standInTickets: Ticket[] = [
  {
    number: 'GYM-207',
    title: 'Delete all my photos button on the All my photos list',
    status: 'Open',
    description: '',
  },
  {
    number: 'GYM-206',
    title: 'Pick exercises: a Starred only switch on phone, tablet and computer',
    status: 'In progress',
    description: '',
  },
  {
    number: 'GYM-205',
    title: 'Remove button takes down a posted photo comparison',
    status: 'Done',
    description: '',
  },
];

/** The next GYM number the stand-in hands out. The server picks the real one. */
export const standInNextNumber = 208;

/** The owner of the stand-in account. The owner is never removed. */
export const standInOwner = 'TheBigOso#7777';

export const standInDevelopers: Developer[] = [
  { name: standInOwner, owner: true, ticketsSent: 41 },
  { name: 'Jordan#3141', ticketsSent: 6 },
  { name: 'Alex#5150', ticketsSent: 2 },
];

/** The owner's friends without developer status (GYM-185 mockup names). */
export const standInFriends = ['Sam#0088', 'Priya#2210', 'Marco#0519'];
