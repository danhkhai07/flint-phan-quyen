import { useEffect, useRef, useState } from 'react';
import type { Feature, Role } from '../data';
import { actionsOf, count, type KindProps } from '../matrix';
import { CrossTable, Icon, RoleHead, Thing, Tick } from '../parts';

/** Every single action is a row. Hold the mouse and drag to tick many boxes. */
export function Grid({ m }: KindProps) {
  const [open, setOpen] = useState(() => new Set(m.features.slice(0, 2).map((f) => f.id)));
  const paint = useRef<boolean | null>(null), byMouse = useRef(false);
  useEffect(() => { const up = () => { paint.current = null; }; addEventListener('pointerup', up); return () => removeEventListener('pointerup', up); }, []);
  const all = open.size === m.features.length;

  /** Mouse: change on press, then on every box entered. Touch and keyboard: change on click. */
  const cell = (role: Role, on: boolean, put: (on: boolean) => void) => role.locked ? {} : {
    onPointerDown: (e: React.PointerEvent) => { if (e.pointerType !== 'mouse' || e.button) return; byMouse.current = true; paint.current = !on; put(!on); },
    onPointerEnter: () => { if (paint.current !== null && paint.current !== on) put(paint.current); },
    onClick: () => { if (byMouse.current) byMouse.current = false; else put(!on); },
    onKeyDown: (e: React.KeyboardEvent) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); put(!on); } },
  };
  const fold = (f: Feature) => setOpen((s) => { const n = new Set(s); if (!n.delete(f.id)) n.add(f.id); return n; });

  return <CrossTable className="grid" cols={m.roles.length}>
    <thead><tr><th><button type="button" className="soft" onClick={() => setOpen(new Set(all ? [] : m.features.map((f) => f.id)))}>{all ? 'Thu gọn hết' : 'Mở hết'}</button></th>
      {m.roles.map((r) => <th key={r.id} className={r.locked ? 'locked' : ''}><RoleHead role={r} /></th>)}</tr></thead>
    {m.features.map((f) => <tbody key={f.id}>
      <tr className="lead">
        <th scope="rowgroup"><button type="button" className="fold" aria-expanded={open.has(f.id)} onClick={() => fold(f)}><Thing f={f} /><b>{f.name}</b><Icon name="down" size={16} /></button></th>
        {m.roles.map((r) => { const mask = m.get(r, f), on = mask === f.mask;
          return <td key={r.id} className={r.locked ? 'locked' : ''} {...cell(r, on, (x) => m.set(r, f, x ? f.mask : 0))}><span className="lead-cell"><Tick on={on} some={mask > 0} disabled={r.locked} label={`${r.name}: mọi quyền ở ${f.name}`} /><small>{count(mask)}/{count(f.mask)}</small></span></td>; })}
      </tr>
      {open.has(f.id) && actionsOf(f).map((a) => <tr key={a.key} className="act">
        <th scope="row"><span><Icon name={a.key} size={16} />{a.name}</span></th>
        {m.roles.map((r) => { const on = !!(m.get(r, f) & a.bit);
          return <td key={r.id} className={r.locked ? 'locked' : ''} {...cell(r, on, (x) => m.toggle(r, f, a.bit, x))}><Tick on={on} disabled={r.locked} label={`${r.name}: ${a.name} ${f.name}`} /></td>; })}
      </tr>)}
    </tbody>)}
  </CrossTable>;
}
