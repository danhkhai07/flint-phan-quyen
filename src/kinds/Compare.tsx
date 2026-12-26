import { useState } from 'react';
import type { Feature, Role } from '../data';
import { actionsOf, type KindProps } from '../matrix';
import { Face, Icon, Thing } from '../parts';

/** Two roles face to face; what differs stands out and can be copied across. */
export function Compare({ m }: KindProps) {
  const [ids, setIds] = useState(['thungan', 'banhang']);
  const [only, setOnly] = useState(false);
  const pick = (i: number) => m.roles.find((r) => r.id === ids[i]) ?? m.roles[i];
  const a = pick(0), b = pick(1);
  const differ = m.features.filter((f) => m.get(a, f) !== m.get(b, f));
  const select = (i: number, role: Role) => <label className="who"><Face role={role} size={54} /><span><select value={role.id} aria-label={i ? 'Vai trò bên phải' : 'Vai trò bên trái'} onChange={(e) => setIds(ids.map((x, j) => (j === i ? e.target.value : x)))}>{m.roles.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select><small>{role.people} người</small></span></label>;
  const side = (role: Role, other: Role, f: Feature) => <div className="acts">{actionsOf(f).map((x) => { const on = !!(m.get(role, f) & x.bit), odd = on !== !!(m.get(other, f) & x.bit);
    return <button key={x.key} type="button" disabled={role.locked} aria-pressed={on} aria-label={`${role.name}: ${x.name} ${f.name}`} title={x.name} className={(on ? 'on' : '') + (odd ? ' odd' : '')} onClick={() => m.toggle(role, f, x.bit, !on)}><Icon name={x.key} size={17} /><small>{x.name}</small></button>; })}</div>;
  return <div className="compare">
    <header>{select(0, a)}<button type="button" className="swap" aria-label="Đổi hai bên" onClick={() => setIds([b.id, a.id])}><Icon name="swap" size={20} /></button>{select(1, b)}</header>
    <div className="compare-sum"><p>{differ.length ? <><b>{differ.length}</b> mục khác nhau</> : 'Hai vai trò có quyền giống hệt nhau.'}</p><label className="switch"><input type="checkbox" checked={only} onChange={(e) => setOnly(e.target.checked)} /><i />Chỉ hiện chỗ khác nhau</label></div>
    {m.features.filter((f) => !only || differ.includes(f)).map((f) => { const odd = differ.includes(f);
      return <div key={f.id} className={'duel' + (odd ? ' odd' : '')}>
        {side(a, b, f)}
        <div className="mid"><button type="button" className="copy" disabled={!odd || a.locked} aria-label={`Chép quyền ${f.name} sang ${a.name}`} title={`Chép sang ${a.name}`} onClick={() => m.set(a, f, m.get(b, f))}><Icon name="left" size={16} /></button>
          <span><Thing f={f} size={52} /><b>{f.name}</b></span>
          <button type="button" className="copy" disabled={!odd || b.locked} aria-label={`Chép quyền ${f.name} sang ${b.name}`} title={`Chép sang ${b.name}`} onClick={() => m.set(b, f, m.get(a, f))}><Icon name="right" size={16} /></button></div>
        {side(b, a, f)}
      </div>; })}
  </div>;
}
