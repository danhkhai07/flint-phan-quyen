import { useState } from 'react';
import type { KindProps } from '../matrix';
import { ACTIONS, CrossTable, Icon, RoleHead, Thing } from '../parts';

/** All rights on one screen. Pick an action above to see only who has it. */
export function Tiles({ m }: KindProps) {
  const [only, setOnly] = useState(0);
  return <>
    <div className="legend" role="group" aria-label="Lọc theo thao tác">{ACTIONS.map((a) => <button key={a.key} type="button" className={'chip' + (only === a.bit ? ' on' : '')} aria-pressed={only === a.bit} onClick={() => setOnly(only === a.bit ? 0 : a.bit)}><Icon name={a.key} size={15} />{a.name}</button>)}</div>
    <CrossTable className="tiles" cols={m.roles.length}>
      <thead><tr><th />{m.roles.map((r) => <th key={r.id} className={r.locked ? 'locked' : ''}><RoleHead role={r} /></th>)}</tr></thead>
      <tbody>{m.features.map((f) => <tr key={f.id}>
        <th scope="row"><span className="feature"><Thing f={f} /><b>{f.name}</b></span></th>
        {m.roles.map((r) => <td key={r.id} className={r.locked ? 'locked' : ''}><div className="six">{ACTIONS.map((a) => {
          if (!(f.mask & a.bit)) return <span key={a.key} className="empty" />;
          const on = !!(m.get(r, f) & a.bit);
          return <button key={a.key} type="button" title={`${a.name} ${f.name}`} aria-label={`${r.name}: ${a.name} ${f.name}`} aria-pressed={on} disabled={r.locked} className={(on ? 'on' : '') + (only && only !== a.bit ? ' dim' : '')} onClick={() => m.toggle(r, f, a.bit, !on)}><Icon name={a.key} size={14} /></button>;
        })}</div></td>)}
      </tr>)}</tbody>
    </CrossTable></>;
}
