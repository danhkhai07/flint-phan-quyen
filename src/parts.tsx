import { createContext, useContext, useEffect, useRef, type ReactNode } from 'react';

const PATHS: Record<string, string> = {
  down: 'M6 9.5l6 6 6-6', search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Zm5-2 4 4', close: 'M6 6l12 12M18 6 6 18', add: 'M12 5v14M5 12h14',
  copy: 'M9 8h11v13H9zM5 16H4V3h11v1.5', edit: 'M4 20l1-4.5L16.5 4 20 7.5 8.5 19 4 20ZM12 20h8', trash: 'M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 12.5h9l1-12.5M10.2 11v5M13.8 11v5',
  lock: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3', key: 'M15.5 13a4.5 4.5 0 1 0-4.3-3.2L4 17v3h3l1-1v-2h2l3-3c.7.6 1.6 1 2.5 1ZM16.5 7.5v.1', check: 'M5 12.5l4.5 4.5L19 7.5',
  filter: 'M4 7h16M7 12h10M10 17h4', columns: 'M5 7h4M13 7h6M5 12h4M13 12h6M5 17h4M13 17h6', user: 'M6 3h12v18H6zM12 12a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.4ZM8.5 17c.6-3 6.4-3 7 0', pin: 'M12 21s6.5-6 6.5-11a6.5 6.5 0 0 0-13 0c0 5 6.5 11 6.5 11Zm0-8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z',
  history: 'M4 12a8 8 0 1 0 2.5-5.8M4 4v4h4M12 8v4.5l3 2', bulb: 'M9 17h6M10 20.5h4M12 3a6 6 0 0 0-3.5 10.9V15h7v-1.1A6 6 0 0 0 12 3Z', info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 11v5.5M12 7.5v.1', up: 'M12 19V5M6 11l6-6 6 6',
  eye: 'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Zm9.5 3a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z', note: 'M19 12v8H4V5h8M9.5 14.5l1-3.5L18 3.5 20.5 6 13 13.5l-3.5 1Z', unlock: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 6.7-1.4',
};
export const Icon = ({ name, size = 18 }: { name: string; size?: number }) => <svg className="icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={PATHS[name]} /></svg>;

export function Check({ on, some, label, children, onChange }: { on: boolean; some?: boolean; label?: string; children?: ReactNode; onChange: (on: boolean) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => { ref.current!.indeterminate = !!some && !on; }, [some, on]);
  return <label className="check"><span><input ref={ref} type="checkbox" checked={on} aria-label={label} onChange={(e) => onChange(e.target.checked)} /><svg viewBox="0 0 24 24" aria-hidden="true"><path d={some && !on ? 'M6.5 12h11' : 'M5.5 12.5l4.5 4.5L18.5 8'} /></svg></span>{children && <span>{children}</span>}</label>;
}

export function Note({ children }: { children: string }) { return <button type="button" className="note" aria-label="Giải thích"><Icon name="info" size={16} /><span role="tooltip">{children}</span></button>; }

type DialogProps = { title: ReactNode; children: ReactNode; footer: ReactNode; left?: ReactNode; size?: 'small' | 'form' | 'wide'; onClose: () => void };
export function Dialog({ title, children, footer, left, size = 'small', onClose }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { ref.current!.showModal(); }, []);
  return <dialog ref={ref} className={size} onCancel={(e) => { e.preventDefault(); if (e.target === ref.current) onClose(); }}>
    <div className="dialog-box"><header><h2>{title}</h2><button type="button" className="square" aria-label="Đóng" onClick={onClose}><Icon name="close" size={20} /></button></header><div className="scroll">{children}</div><footer><div>{left}</div>{footer}</footer></div>
  </dialog>;
}

export type Ask = { title: string; text: ReactNode; yes: string; run: () => void };
export const Tell = createContext<{ toast: (s: string) => void; ask: (a: Ask) => void }>({ toast: () => {}, ask: () => {} });
export const useTell = () => useContext(Tell);

export const Buttons = ({ onNo, onYes, no = 'Bỏ qua', yes = 'Lưu', off }: { onNo: () => void; onYes: () => void; no?: string; yes?: string; off?: boolean }) => <><button type="button" className="btn big" onClick={onNo}>{no}</button><button type="button" className="btn big primary" disabled={off} onClick={onYes}>{yes}</button></>;
export function Tabs<T extends string>({ tabs, at, onPick }: { tabs: readonly (readonly [T, string])[]; at: T; onPick: (t: T) => void }) {
  return <div className="tabs" role="tablist">{tabs.map(([id, name]) => <button key={id} type="button" role="tab" aria-selected={at === id} onClick={() => onPick(id)}>{name}</button>)}</div>;
}
