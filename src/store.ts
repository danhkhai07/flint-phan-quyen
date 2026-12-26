import { useEffect, useMemo, useState } from 'react';
import { BRANCHES, PERMISSIONS, ROLES, USERS, type Branch, type Role, type User } from './data';

export type State = { branches: Branch[]; roles: Role[]; users: User[]; log: { at: number; text: string }[] };
const KEY = 'flint-phan-quyen-3';

/** Swap these two for calls to the server of the project. */
function load(): State {
  try { const s = JSON.parse(localStorage.getItem(KEY) ?? '') as State; if (s.roles && s.users.length && s.branches.length && s.log) return s; } catch { /* first visit, or storage is off */ }
  return { branches: BRANCHES, roles: ROLES, users: USERS, log: [] };
}
function save(s: State) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* kept until the tab closes */ } }

export function useStore() {
  const [state, setState] = useState(load);
  useEffect(() => save(state), [state]);
  return useMemo(() => ({
    ...state,
    /** Every change leaves a line in the history. */
    act: (text: string, change: (s: State) => Partial<State>) => setState((s) => ({ ...s, ...change(s), log: [{ at: Date.now(), text }, ...s.log].slice(0, 200) })),
    roleOf: (id: string) => state.roles.find((r) => r.id === id),
    usersOf: (role: string) => state.users.filter((u) => Object.values(u.posts).some((p) => p.role === role)),
  }), [state]);
}
export type Store = ReturnType<typeof useStore>;

export const put = <T extends { id: string }>(list: T[], item: T) => (list.some((x) => x.id === item.id) ? list.map((x) => (x.id === item.id ? item : x)) : [...list, item]);
export const inOrder = (s: Set<string>) => PERMISSIONS.filter((p) => s.has(p.id)).map((p) => p.id);
export const tick = (list: string[], ids: string[], on: boolean) => { const s = new Set(list); for (const id of ids) if (on) s.add(id); else s.delete(id); return inOrder(s); };
export const plain = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
export const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
export const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
