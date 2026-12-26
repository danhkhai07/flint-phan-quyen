import { useEffect, useRef, type ReactNode } from 'react';

const PATHS: Record<string, string> = {
  down: 'M6 9.500l6 6 6-6', search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Zm5-2 4 4', close: 'M6 6l12 12M18 6 6 18', add: 'M12 5v14M5 12h14',
  copy: 'M9 9h11v11H9zM5 15H4V4h11v1', edit: 'M4 20l1-4.500L16.500 4 20 7.500 8.500 19 4 20Z', remove: 'M4.500 7h15M9.500 7V4.500h5V7M6.500 7l1 12.500h9l1-12.500',
  lock: 'M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3', save: 'M5 4h11l3 3v13H5zM8 4v5h7V4M8 20v-6h8v6', info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 11v5.500M12 7.500v.1', check: 'M5 12.500l4.500 4.500L19 7.500',
};
export const Icon = ({ name, size = 18 }: { name: string; size?: number }) => <svg className="icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.900" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={PATHS[name]} /></svg>;

export function Check({ on, some, disabled, blocked, label, onChange }: { on: boolean; some?: boolean; disabled?: boolean; blocked?: boolean; label?: string; onChange: (on: boolean) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => { ref.current!.indeterminate = !!some && !on; }, [some, on]);
  return <span className={'check' + (blocked ? ' blocked' : '')}><input ref={ref} type="checkbox" checked={on} disabled={disabled} aria-label={label} onChange={(e) => onChange(e.target.checked)} /><svg viewBox="0 0 24 24" aria-hidden="true"><path d={blocked ? 'M7 7l10 10M17 7 7 17' : some && !on ? 'M6.500 12h11' : 'M5.500 12.500l4.500 4.500L18.500 8'} /></svg></span>;
}

export function Dialog({ title, children, footer, wide, onClose }: { title: ReactNode; children: ReactNode; footer: ReactNode; wide?: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { ref.current!.showModal(); }, []);
  return <dialog ref={ref} className={wide ? 'wide' : ''} onCancel={(e) => { e.preventDefault(); onClose(); }} onMouseDown={(e) => { if (e.target === ref.current) onClose(); }}>
    <div className="dialog-box"><header><h2>{title}</h2><button type="button" className="square" aria-label="Đóng" onClick={onClose}><Icon name="close" size={20} /></button></header><div className="dialog-body">{children}</div><footer>{footer}</footer></div>
  </dialog>;
}
