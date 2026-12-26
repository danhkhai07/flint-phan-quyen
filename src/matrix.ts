import { useMemo, useState } from 'react';
import { ACTIONS, FEATURES, GRANTS, ROLES, type Feature, type Grants, type Role } from './data';

export type Level = { key: 0 | 1 | 2 | 3; name: string; mask: number };
const LEVEL_NAMES = ['Không', 'Xem', 'Sửa', 'Toàn quyền'] as const;

/** The ready-made levels of a feature. Reports cannot be edited, so they have no "Sửa". */
export function levelsOf(f: Feature): Level[] {
  const all = [0, 1, 7, 63].map((m, i) => ({ key: i as Level['key'], name: LEVEL_NAMES[i], mask: m & f.mask }));
  return all.filter((l, i) => i === 3 || !all.slice(0, i).some((o) => o.mask === l.mask)).filter((l, i, a) => i === a.length - 1 || l.mask !== f.mask);
}
/** The highest level fully inside what is granted. `exact` is false when single actions were picked by hand. */
export function levelOf(f: Feature, mask: number): { level: Level; exact: boolean } {
  const level = levelsOf(f).filter((l) => (l.mask & mask) === l.mask).at(-1)!;
  return { level, exact: level.mask === mask };
}
export const actionsOf = (f: Feature) => ACTIONS.filter((a) => f.mask & a.bit);
export const wordsOf = (mask: number) => ACTIONS.filter((a) => mask & a.bit).map((a) => a.name.toLowerCase());
export const count = (mask: number) => ACTIONS.filter((a) => mask & a.bit).length;
/** Nothing can be done in a place that cannot be seen: giving any action gives "Xem", taking "Xem" takes all. */
export const withAction = (mask: number, bit: number, on: boolean) => (on ? mask | bit | 1 : bit === 1 ? 0 : mask & ~bit);

type State = { roles: Role[]; grants: Grants };
export type Change = { role: Role; feature?: Feature; text: string; undo: () => void };

const KEY = 'flint-phan-quyen';
const sample: State = { roles: ROLES, grants: GRANTS };
function load(): State {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? '') as State;
    if (Array.isArray(s.roles) && s.roles.every((r) => FEATURES.every((f) => typeof s.grants[r.id]?.[f.id] === 'number'))) return s;
  } catch { /* first visit, or storage is off */ }
  return sample;
}

export function useMatrix() {
  const [saved, setSaved] = useState(load);
  const [now, setNow] = useState(saved);

  return useMemo(() => {
    const get = (role: Role, f: Feature) => now.grants[role.id][f.id];
    const set = (role: Role, f: Feature, mask: number) => {
      if (role.locked) return;
      setNow((s) => ({ ...s, grants: { ...s.grants, [role.id]: { ...s.grants[role.id], [f.id]: mask & f.mask } } }));
    };
    const toggle = (role: Role, f: Feature, bit: number, on: boolean) => {
      if (role.locked) return;
      setNow((s) => ({ ...s, grants: { ...s.grants, [role.id]: { ...s.grants[role.id], [f.id]: withAction(s.grants[role.id][f.id], bit, on) & f.mask } } }));
    };
    const addRole = (name: string, from: string) => {
      const id = 'r' + Date.now().toString(36);
      const words = name.trim().split(/\s+/);
      const short = (words.length > 1 ? words[0][0] + words.at(-1)![0] : name.trim().slice(0, 2)).toUpperCase();
      setNow((s) => ({ roles: [...s.roles, { id, name: name.trim(), short, people: 0 }], grants: { ...s.grants, [id]: { ...s.grants[from] } } }));
      return id;
    };
    const removeRole = (id: string) => setNow((s) => ({ ...s, roles: s.roles.filter((r) => r.id !== id) }));

    const changes: Change[] = [];
    for (const role of now.roles) {
      const before = saved.roles.some((r) => r.id === role.id) ? saved.grants[role.id] : undefined;
      if (!before) { changes.push({ role, text: 'vai trò mới', undo: () => removeRole(role.id) }); continue; }
      for (const f of FEATURES) {
        const was = before[f.id], is = now.grants[role.id][f.id];
        if (was === is) continue;
        const more = wordsOf(is & ~was), less = wordsOf(was & ~is);
        changes.push({ role, feature: f, text: [more.length && 'thêm ' + more.join(', '), less.length && 'bỏ ' + less.join(', ')].filter(Boolean).join('; '), undo: () => set(role, f, was) });
      }
    }
    for (const role of saved.roles) {
      if (!now.roles.some((r) => r.id === role.id)) {
        changes.push({ role, text: 'xóa vai trò', undo: () => setNow((s) => ({ roles: saved.roles.filter((r) => r.id === role.id || s.roles.some((o) => o.id === r.id)).concat(s.roles.filter((r) => !saved.roles.some((o) => o.id === r.id))), grants: { ...s.grants, [role.id]: saved.grants[role.id] } })) });
      }
    }
    return {
      roles: now.roles, features: FEATURES, get, set, toggle, addRole, removeRole, changes,
      save: () => { try { localStorage.setItem(KEY, JSON.stringify(now)); } catch { /* kept until the tab closes */ } setSaved(now); },
      cancel: () => setNow(saved),
      reset: () => setNow(sample),
    };
  }, [now, saved]);
}
export type Matrix = ReturnType<typeof useMatrix>;
export type KindProps = { m: Matrix };
