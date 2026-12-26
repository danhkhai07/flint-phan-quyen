import type { ReactNode } from 'react';
import type { Feature, Role } from '../data';
import { levelOf, wordsOf, type KindProps } from '../matrix';
import { Face, Thing, useMenu } from '../parts';

/** Rights written the way an owner would say them. Press a name in the text to change it. */
export function Words({ m }: KindProps) {
  const [menu, openMenu] = useMenu(m);
  const text = (r: Role) => {
    const chip = (f: Feature) => <button key={f.id} type="button" className="noun" onClick={(e) => openMenu(r, f, e.currentTarget)}><Thing f={f} size={24} />{f.name}</button>;
    const list = (fs: Feature[]) => fs.map((f, i): ReactNode => <span key={f.id}>{i ? (i === fs.length - 1 ? ' và ' : ', ') : ''}{chip(f)}</span>);
    const at = (k: number) => m.features.filter((f) => { const l = levelOf(f, m.get(r, f)); return l.exact && l.level.key === k; });
    const loose = m.features.filter((f) => !levelOf(f, m.get(r, f)).exact);
    const say = [[3, 'Toàn quyền với '], [2, 'Được xem, thêm và sửa '], [1, 'Chỉ xem được ']] as const;
    return <>{say.map(([k, s]) => at(k).length > 0 && <p key={k}><b>{s}</b>{list(at(k))}.</p>)}
      {[...Map.groupBy(loose, (f) => m.get(r, f))].map(([mask, fs]) => { const w = wordsOf(mask); return <p key={mask}>Riêng {list(fs)} thì được <b>{w.slice(0, -1).join(', ')}{w.length > 1 ? ' và ' : ''}{w.at(-1)}</b>.</p>; })}
      {at(0).length > 0 && <p className="no"><b>Không vào được </b>{list(at(0))}.</p>}</>;
  };
  return <><div className="words">{m.roles.map((r) => <article key={r.id}>
    <header><Face role={r} size={48} /><div><h2>{r.name}</h2><small>{r.people} người</small></div></header>
    {r.locked ? <p>Làm được mọi việc, ở mọi mục. Quyền này không đổi được.</p> : text(r)}
  </article>)}</div>{menu}</>;
}
