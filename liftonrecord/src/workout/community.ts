/**
 * Stand-in store for what people add on the Workout screen: comments, likes and YouTube links
 * waiting for review, by exercise. Kept for this session only. GYM-15 (comments) and GYM-39
 * (videos) keep them on the server.
 */

import { useSyncExternalStore } from 'react';

import { standInComments, type Comment } from './stand-in';

type Community = {
  comments: Record<string, Comment[]>;
  /** "exerciseId:commentId" for each comment this person liked. */
  liked: string[];
  /** YouTube video ids waiting for review, by exercise. */
  waiting: Record<string, string[]>;
};

let current: Community = { comments: {}, liked: [], waiting: {} };
const listeners = new Set<() => void>();

function set(change: Partial<Community>) {
  current = { ...current, ...change };
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useCommunity(): Community {
  return useSyncExternalStore(
    subscribe,
    () => current,
    () => current
  );
}

export function commentsFor(community: Community, id: string): Comment[] {
  return community.comments[id] ?? standInComments();
}

export function setComments(id: string, comments: Comment[]) {
  set({ comments: { ...current.comments, [id]: comments } });
}

export function toggleLike(id: string, commentId: string) {
  const key = `${id}:${commentId}`;
  const wasLiked = current.liked.includes(key);
  const list = commentsFor(current, id).map((c) => (c.id === commentId ? { ...c, likes: c.likes + (wasLiked ? -1 : 1) } : c));
  current = { ...current, liked: wasLiked ? current.liked.filter((k) => k !== key) : [...current.liked, key] };
  setComments(id, list);
}

export function addWaiting(id: string, videoId: string) {
  set({ waiting: { ...current.waiting, [id]: [...(current.waiting[id] ?? []), videoId] } });
}

let posted = 0;
/** A new id for a comment this person posts. */
export function newCommentId(): string {
  posted += 1;
  return `mine-${posted}`;
}
