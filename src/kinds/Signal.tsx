import { levelOf, levelsOf, type KindProps } from '../matrix';
import { CrossTable, RoleHead, Thing, useMenu } from '../parts';

/** Read like phone signal: more bars, more rights. Press a bar to set that level, press it again to go one lower. */
export function Signal({ m }: KindProps) {
  const [menu, openMenu] = useMenu(m);
  return <><CrossTable className="signal" cols={m.roles.length}>
    <thead><tr><th />{m.roles.map((r) => <th key={r.id} className={r.locked ? 'locked' : ''}><RoleHead role={r} /></th>)}</tr></thead>
    <tbody>{m.features.map((f) => <tr key={f.id}>
      <th scope="row"><span className="feature"><Thing f={f} /><b>{f.name}</b></span></th>
      {m.roles.map((r) => { const { level, exact } = levelOf(f, m.get(r, f)), levels = levelsOf(f);
        return <td key={r.id} className={r.locked ? 'locked' : ''}><div className="bars">
          {levels.slice(1).map((l, i) => <button key={l.key} type="button" disabled={r.locked} className={l.key <= level.key ? 'on' : ''} aria-label={`${r.name}, ${f.name}: ${l.name}`} aria-pressed={l.key <= level.key}
            onClick={() => m.set(r, f, exact && l.key === level.key ? levels[i].mask : l.mask)}><i style={{ height: 10 + l.key * 8, transitionDelay: `${i * 35}ms` }} /></button>)}
        </div><button type="button" className={'word' + (level.key ? '' : ' none')} disabled={r.locked} onClick={(e) => openMenu(r, f, e.currentTarget)}>{level.name}{exact ? '' : ' +'}</button></td>; })}
    </tr>)}</tbody>
  </CrossTable>{menu}</>;
}
