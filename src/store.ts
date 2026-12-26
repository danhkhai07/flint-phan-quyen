import { useEffect, useState } from 'react';
import { PEOPLE, PERMISSIONS, ROLES, type Person, type Role } from './data';

export type State = { roles: Role[]; people: Person[] };
const KEY = 'flint-phan-quyen-2';

/** Swap these two for calls to the server of the project. */
function load(): State {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? '') as State;
    if (s.roles.length && s.people.every((p) => s.roles.some((r) => r.id === p.role))) return s;
  } catch { /* first visit, or storage is off */ }
  return { roles: ROLES, people: PEOPLE };
}
function save(s: State) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* kept until the tab closes */ } }

export function useStore() {
  const [state, setState] = useState(load);
  useEffect(() => save(state), [state]);
  const putRole = (role: Role) => setState((s) => ({ ...s, roles: s.roles.some((r) => r.id === role.id) ? s.roles.map((r) => (r.id === role.id ? role : r)) : [...s.roles, role] }));
  const dropRole = (id: string) => setState((s) => ({ ...s, roles: s.roles.filter((r) => r.id !== id) }));
  const putPerson = (p: Person) => setState((s) => ({ ...s, people: s.people.map((o) => (o.id === p.id ? p : o)) }));
  return { ...state, putRole, dropRole, putPerson };
}
export type Store = ReturnType<typeof useStore>;

/** What a person may really do: the role, plus what was given to them alone, minus what was blocked for them alone. */
export function rightsOf(p: Pick<Person, 'allow' | 'deny'>, role: Role) {
  const deny = new Set(p.deny);
  return new Set([...role.grants, ...p.allow].filter((id) => !deny.has(id)));
}
export const same = (a: Set<string>, b: Set<string>) => a.size === b.size && [...a].every((x) => b.has(x));
export const inOrder = (s: Set<string>) => PERMISSIONS.filter((p) => s.has(p.id)).map((p) => p.id);
export const plain = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
