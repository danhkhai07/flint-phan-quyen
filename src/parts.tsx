import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { ACTIONS, type Feature, type Role } from './data';
import { actionsOf, levelOf, levelsOf, type Matrix } from './matrix';

const PATHS: Record<string, string> = {
  view: 'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Zm9.5 3a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z',
  add: 'M12 5v14M5 12h14',
  edit: 'M4 20l1-4.5L16.5 4 20 7.500 8.500 19 4 20ZM14 6.500 17.500 10',
  remove: 'M4.500 7h15M9.500 7V4.500h5V7M6.500 7l1 12.500h9l1-12.500M10.200 11v5M13.800 11v5',
  approve: 'M4.500 12.500l5 5L19.500 7',
  export: 'M12 4v11M7.500 11l4.500 4.500 4.500-4.500M5 20h14',
  lock: 'M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3',
  down: 'M6 9.500l6 6 6-6', left: 'M19 12H5M11 6l-6 6 6 6', right: 'M5 12h14M13 6l6 6-6 6',
  swap: 'M4 8.500h15M15.500 5 19 8.500 15.500 12M20 15.500H5M8.500 12 5 15.500 8.500 19', close: 'M6 6l12 12M18 6 6 18',
};
export const Icon = ({ name, size = 18 }: { name: string; size?: number }) => (
  <svg className="icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={PATHS[name]} /></svg>
);
export const Thing = ({ f, size = 40 }: { f: Feature; size?: number }) => <img className="thing" src={`./things/${f.image}.webp`} width={size} height={size} alt="" draggable={false} />;
export const Face = ({ role, size = 34 }: { role: Role; size?: number }) => <span className="face" style={{ width: size, height: size, fontSize: size * 0.36 }}>{role.locked ? <Icon name="lock" size={size * 0.5} /> : role.short}</span>;

export const RoleHead = ({ role }: { role: Role }) => <div className="role-head"><Face role={role} /><b>{role.name}</b><small>{role.people} người</small></div>;

/** A tick box that also works as part of a row painted with the mouse. */
export function Tick({ on, some, label, disabled }: { on: boolean; some?: boolean; label: string; disabled?: boolean }) {
  return <span className={'tick' + (on ? ' on' : some ? ' some' : '')} role="checkbox" aria-checked={some && !on ? 'mixed' : on} aria-label={label} aria-disabled={disabled} tabIndex={disabled ? -1 : 0}>
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d={some && !on ? 'M7 12h10' : 'M6 12.500l4 4L18 8'} /></svg>
  </span>;
}

export function Segments({ f, mask, disabled, onPick, label }: { f: Feature; mask: number; disabled?: boolean; onPick: (mask: number) => void; label: string }) {
  const levels = levelsOf(f), { level, exact } = levelOf(f, mask), at = levels.findIndex((l) => l.key === level.key);
  return <div className={'segments' + (exact ? '' : ' loose')} role="radiogroup" aria-label={label} style={{ '--n': levels.length, '--at': at } as React.CSSProperties}>
    <i className="thumb" />
    {levels.map((l, i) => <button key={l.key} type="button" role="radio" aria-checked={exact && i === at} className={i === at ? 'on' : ''} disabled={disabled} onClick={() => onPick(l.mask)}>{l.name}</button>)}
  </div>;
}

export function ActionChips({ m, role, f }: { m: Matrix; role: Role; f: Feature }) {
  const mask = m.get(role, f);
  return <div className="chips">{actionsOf(f).map((a) => {
    const on = !!(mask & a.bit);
    return <button key={a.key} type="button" className={'chip' + (on ? ' on' : '')} aria-pressed={on} disabled={role.locked} onClick={() => m.toggle(role, f, a.bit, !on)}><Icon name={a.key} size={15} />{a.name}</button>;
  })}</div>;
}

export type Spot = { role: Role; f: Feature; el: HTMLElement };
/** Opens next to what was pressed; on a phone it comes up from the bottom. */
export function CellMenu({ m, spot, onClose }: { m: Matrix; spot: Spot; onClose: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ left: number; top: number }>();
  const { role, f, el } = spot;
  useLayoutEffect(() => {
    const r = el.getBoundingClientRect(), b = box.current!;
    const top = r.bottom + 8 + b.offsetHeight > innerHeight - 8 ? Math.max(8, r.top - 8 - b.offsetHeight) : r.bottom + 8;
    setPos({ left: Math.min(Math.max(12, r.left + r.width / 2 - b.offsetWidth / 2), innerWidth - b.offsetWidth - 12), top });
    b.querySelector<HTMLElement>('[role=radio].on')?.focus({ preventScroll: true });
  }, [el]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { onClose(); el.focus(); } };
    addEventListener('keydown', key); addEventListener('resize', onClose);
    return () => { removeEventListener('keydown', key); removeEventListener('resize', onClose); };
  }, [el, onClose]);
  return <><div className="menu-back" onClick={onClose} onWheel={onClose} />
    <div ref={box} className="menu" role="dialog" aria-label={`${role.name}, ${f.name}`} style={pos ?? { visibility: 'hidden' }}>
      <header><Thing f={f} size={44} /><div><b>{f.name}</b><small>{role.name}</small></div><button type="button" className="ghost" onClick={onClose} aria-label="Đóng"><Icon name="close" /></button></header>
      <Segments f={f} mask={m.get(role, f)} onPick={(x) => m.set(role, f, x)} label="Mức quyền" />
      <ActionChips m={m} role={role} f={f} />
    </div></>;
}

export function useMenu(m: Matrix): [ReactNode, (role: Role, f: Feature, el: HTMLElement) => void] {
  const [spot, setSpot] = useState<Spot>();
  const [close] = useState(() => () => setSpot(undefined));
  return [spot && <CellMenu m={m} spot={spot} onClose={close} />, (role, f, el) => { if (!role.locked) setSpot({ role, f, el }); }];
}

/** Lights up the row and column under the pointer without drawing the table again. */
export function CrossTable({ children, className = '', cols }: { children: ReactNode; className?: string; cols: number }) {
  const ref = useRef<HTMLTableElement>(null);
  const over = (e: React.PointerEvent) => {
    const cell = (e.target as HTMLElement).closest('td,th') as HTMLTableCellElement | null;
    if (e.pointerType === 'mouse' && cell) ref.current!.dataset.col = String(cell.cellIndex + 1);
  };
  const css = Array.from({ length: cols }, (_, i) => `.cross[data-col="${i + 2}"] tr>:nth-child(${i + 2})`).join(',') + '{--col:1}';
  return <div className="scroller"><style>{css}</style><table ref={ref} className={'cross ' + className} onPointerOver={over} onPointerLeave={() => delete ref.current!.dataset.col}>{children}</table></div>;
}
export { ACTIONS };
