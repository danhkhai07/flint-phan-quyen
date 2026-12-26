import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { SECTIONS, type Permission, type Resource } from './data';
import { Check, Icon, Note } from './parts';
import { plain, tick } from './store';

type Props = { grants: string[]; onChange: (grants: string[]) => void };
type Give = { has: Set<string>; set: (ids: string[], on: boolean) => void };

const HEADS = [['view', 'Xem'], ['add', 'Tạo'], ['edit', 'Chỉnh sửa'], ['remove', '']] as const;
const Leaf = ({ p, has, set }: Give & { p: Permission }) => <Check on={has.has(p.id)} onChange={(on) => set([p.id], on)}>{p.name}</Check>;

function Box({ r, force, ...give }: Give & { r: Resource; force: boolean }) {
  const [open, setOpen] = useState(false), shown = open || force;
  const ids = r.permissions.map((p) => p.id), n = ids.filter((id) => give.has.has(id)).length;
  const other = r.permissions.filter((p) => p.column === 'other');
  return <div className="box">
    <div className="box-head"><Check on={n === ids.length} some={n > 0} label={`Mọi quyền ở ${r.name}`} onChange={(on) => give.set(ids, on)} />
      <button type="button" aria-expanded={shown} onClick={() => setOpen(!open)}>{r.name}</button>{r.note && <Note>{r.note}</Note>}<button type="button" className="chevron" tabIndex={-1} aria-hidden="true" onClick={() => setOpen(!open)}><Icon name="down" size={16} /></button></div>
    {shown && <div className="box-body"><div className="box-grid">
      <div className="cols">{HEADS.map(([c, name]) => { const list = r.permissions.filter((p) => p.column === c); return list.length > 0 && <div key={c} className={'at-' + c}><h5>{name || r.last}</h5>{list.map((p) => <Leaf key={p.id} p={p} {...give} />)}</div>; })}</div>
      {other.length > 0 && <div><h5>Khác</h5><div className="others">{other.map((p) => <Leaf key={p.id} p={p} {...give} />)}</div></div>}
    </div></div>}
  </div>;
}

/** The long list of permissions, with a search box and an index that follows the scrolling. `head` stays on top of the list. */
export function Editor({ grants, onChange, head }: Props & { head: ReactNode }) {
  const [find, setFind] = useState(''), [at, setAt] = useState(SECTIONS[0].id);
  const root = useRef<HTMLDivElement>(null), search = useRef<HTMLInputElement>(null), hold = useRef(0);
  const has = useMemo(() => new Set(grants), [grants]);
  const give: Give = { has, set: (ids, on) => onChange(tick(grants, ids, on)) };
  const words = plain(find.trim());
  const shown = useMemo(() => {
    if (!words) return SECTIONS;
    const hit = (s: string) => plain(s).includes(words);
    return SECTIONS.map((s) => hit(s.name) ? s : { ...s, single: s.single && hit(s.single.name) ? s.single : undefined, cards: s.cards.map((c) => hit(c.name) ? c : { ...c, resources: c.resources.filter((r) => hit(r.name) || r.permissions.some((p) => hit(p.name))) }).filter((c) => c.resources.length) }).filter((s) => s.cards.length || s.single);
  }, [words]);

  const line = () => { const h = root.current!.querySelector('.editor-head')!.getBoundingClientRect(), a = root.current!.querySelector('aside')!.getBoundingClientRect(); return a.left < h.right - 40 ? Math.max(a.bottom, h.bottom) : h.bottom; }; // on phones the index lies above the list
  useEffect(() => {
    const box = root.current!.closest('.scroll')!;
    const track = () => {
      if (Date.now() < hold.current) { hold.current = Date.now() + 200; return; } // still on the way to what was pressed
      const now = [...root.current!.querySelectorAll<HTMLElement>('section')].findLast((h) => h.getBoundingClientRect().top <= line() + 60);
      if (now) setAt(now.dataset.id!);
    };
    const key = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'f') { e.preventDefault(); search.current!.focus(); search.current!.select(); } };
    box.addEventListener('scroll', track, { passive: true }); addEventListener('keydown', key);
    return () => { box.removeEventListener('scroll', track); removeEventListener('keydown', key); };
  }, []);
  useEffect(() => { const row = root.current!.querySelector('aside ul')!, on = row.querySelector<HTMLElement>('[aria-current=true]'); if (on && row.scrollWidth > row.clientWidth) row.scrollTo({ left: on.offsetLeft - 60, behavior: 'smooth' }); }, [at]);
  const go = (id: string) => { hold.current = Date.now() + 500; setAt(id); const box = root.current!.closest('.scroll')!, el = root.current!.querySelector(`[data-id="${id}"]`)!; box.scrollBy({ top: el.getBoundingClientRect().top - line() - 10, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); };

  return <div className="editor" ref={root}>
    <div className="editor-head">{head}</div>
    <aside><label className="find"><Icon name="search" /><input ref={search} type="search" value={find} onChange={(e) => setFind(e.target.value)} placeholder="Tìm phân quyền" aria-label="Tìm phân quyền" /></label>
      <ul>{shown.map((s) => <li key={s.id}><button type="button" aria-current={at === s.id} onClick={() => go(s.id)}>{s.name}</button></li>)}</ul></aside>
    <div className="sections">
      {shown.length === 0 && <p className="empty">Không tìm thấy phân quyền "{find.trim()}"</p>}
      {shown.map((s) => <section key={s.id} data-id={s.id}><h3>{s.name}</h3>
        {s.single && <div className="card single"><div className="box-head"><Leaf p={s.single} {...give} /></div></div>}
        {s.cards.map((c) => <div key={c.name} className="card"><header><h4>{c.name}</h4><p>{c.resources.map((r) => r.name).join(', ')}</p></header>{c.resources.map((r) => <Box key={r.id} r={r} force={!!words} {...give} />)}</div>)}
      </section>)}
    </div>
  </div>;
}
