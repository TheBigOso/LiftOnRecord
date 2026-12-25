/**
 * Comment threads on the Workout screen (GYM-15.4): an App team reply sits under the comment it answers.
 * Pure functions, no React, so src/workout/comment-threads.test.ts can run them with node.
 */

import type { Comment } from './stand-in';

export type CommentSort = 'newest' | 'liked';

export type Thread = { comment: Comment; replies: Comment[] };

/**
 * The comments as threads: top-level comments in the chosen order, each with its replies under it,
 * oldest reply first. A reply whose comment was deleted shows as a top-level comment, so nothing is hidden.
 */
export function commentThreads(list: Comment[], sort: CommentSort): Thread[] {
  const ids = new Set(list.map((c) => c.id));
  const isReply = (c: Comment) => !!c.replyTo && c.replyTo !== c.id && ids.has(c.replyTo);
  const top = list.filter((c) => !isReply(c));
  top.sort((a, b) => (sort === 'newest' ? a.minutesAgo - b.minutesAgo : b.likes - a.likes));
  return top.map((comment) => ({
    comment,
    replies: list.filter((c) => isReply(c) && c.replyTo === comment.id).sort((a, b) => b.minutesAgo - a.minutesAgo),
  }));
}

/** The admin can answer as the App team on any comment that is not an App team reply and not their own. */
export function canReplyAsAppTeam(isAdmin: boolean, comment: Comment): boolean {
  return isAdmin && !comment.appTeam && !comment.mine && !comment.replyTo;
}

/** What the box holds when Reply as app team is tapped: the commenter's name and number, as Reply does. */
export function appTeamDraft(parent: Comment): string {
  return `@${parent.author} `;
}

/** A new App team reply to `parent`, posted now by the admin's profile name. Empty text gives null. */
export function appTeamReply(parent: Comment, text: string, author: string, id: string): Comment | null {
  const words = text.trim();
  if (!words) return null;
  return { id, author, text: words, minutesAgo: 0, likes: 0, mine: true, appTeam: true, replyTo: parent.id };
}

/** The line shown after an App team reply is posted: the commenter is told about it (GYM-15, GYM-136). */
export function appTeamPostedText(parent: Comment): string {
  return `Posted as the app team. ${parent.author} gets a notice about your reply.`;
}
