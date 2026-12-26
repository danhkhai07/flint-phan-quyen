import { useState } from 'react';
import { count, type KindProps } from '../matrix';
import { ActionChips, Face, Icon, Segments, Thing } from '../parts';

/** One role at a time: quick level first, single actions only when wanted. */
export function ByRole({ m }: KindProps) {
  const [id, setId] = useState('thungan');
  const [open, setOpen] = useState('don');
  const role = m.roles.find((r) => r.id === id) ?? m.roles[1] ?? m.roles[0];
  const total = m.features.reduce((n, f) => n + count(f.mask), 0);
  return <div className="by-role">
    <nav aria-label="Vai trò">{m.roles.map((r) => { const has = m.features.reduce((n, f) => n + count(m.get(r, f)), 0);
      return <button key={r.id} type="button" className={r.id === role.id ? 'on' : ''} aria-current={r.id === role.id} onClick={() => setId(r.id)}>
        <span className="ring" style={{ '--p': has / total } as React.CSSProperties}><Face role={r} size={38} /></span><span><b>{r.name}</b><small>{r.people} người, {has}/{total} quyền</small></span></button>; })}</nav>
    <section className="sheet">
      <header><h2>{role.name}</h2>{role.locked ? <p>Vai trò này luôn có mọi quyền.</p> : <button type="button" className="danger" onClick={() => { m.removeRole(role.id); setId(m.roles[1].id); }}>Xóa vai trò</button>}</header>
      {m.features.map((f) => <div key={f.id} className={'line' + (open === f.id ? ' open' : '')}>
        <button type="button" className="fold" aria-expanded={open === f.id} onClick={() => setOpen(open === f.id ? '' : f.id)}><Thing f={f} /><b>{f.name}</b><Icon name="down" size={16} /></button>
        <Segments f={f} mask={m.get(role, f)} disabled={role.locked} onPick={(x) => m.set(role, f, x)} label={`Mức quyền ở ${f.name}`} />
        {open === f.id && <ActionChips m={m} role={role} f={f} />}
      </div>)}
    </section>
  </div>;
}
