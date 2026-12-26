import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { COLUMNS, SECTIONS, type Permission, type Resource } from './data';
import { Check, Icon } from './parts';
import { plain } from './store';

type Props = {
  rights: Set<string>;
  /** For one person: what the role gives, so that what differs can be marked. */
  base?: Set<string>;
  disabled?: boolean;
  onChange: (ids: string[], on: boolean) => void;
};

function Leaf({ p, rights, base, disabled, onChange }: Props & { p: Permission }) {
  const on = rights.has(p.id), own = base && base.has(p.id) !== on ? (on ? 'Cho riêng' : 'Chặn riêng') : '';
  return <div className="leaf">
    <label><Check on={on} blocked={own === 'Chặn riêng'} disabled={disabled} label={p.name} onChange={(x) => onChange([p.id], x)} /><span>{p.short}{own && <em className={on ? '' : 'no'}>{own}</em>}</span></label>
    {p.note && <button type="button" className="note" aria-label={`Giải thích: ${p.name}`}><Icon name="info" size={16} /><span role="tooltip">{p.note}</span></button>}
  </div>;
}

function Box({ r, ...rest }: Props & { r: Resource }) {
  const [open, setOpen] = useState(true);
  const ids = r.permissions.map((p) => p.id), has = ids.filter((id) => rest.rights.has(id)).length;
  const other = r.permissions.filter((p) => p.column === 'other'), verbs = r.permissions.length > other.length;
  return <div className="box">
    <div className="box-head"><label className="hit"><Check on={has === ids.length} some={has > 0} disabled={rest.disabled} label={`Mọi quyền ở ${r.name}`} onChange={(x) => rest.onChange(ids, x)} /></label>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}><b>{r.name}</b><small>{has}/{ids.length}</small><Icon name="down" /></button></div>
    {open && <div className="box-body">
      {verbs && <div className="verbs">{COLUMNS.slice(0, 4).map((c) => { const p = r.permissions.find((x) => x.column === c.key); return p && <div key={c.key} className={'at-' + c.key}><h5>{c.name}</h5><Leaf p={p} {...rest} /></div>; })}</div>}
      {other.length > 0 && <div><h5>Khác</h5><div className="others">{other.map((p) => <Leaf key={p.id} p={p} {...rest} />)}</div></div>}
    </div>}
  </div>;
}

/** Section after section of plain check boxes, with a search box and an index at the side. */
export const Editor = memo(function Editor(props: Props) {
  const [find, setFind] = useState(''), [at, setAt] = useState(SECTIONS[0].id);
  const root = useRef<HTMLDivElement>(null), search = useRef<HTMLInputElement>(null), index = useRef<HTMLElement>(null), hold = useRef(0);

  const shown = useMemo(() => {
    const words = plain(find.trim());
    if (!words) return SECTIONS;
    const hit = (s: string) => plain(s).includes(words);
    return SECTIONS.map((s) => hit(s.name) ? s : { ...s, cards: s.cards.map((c) => ({ ...c, resources: c.resources.map((r) => hit(r.name) || hit(c.name) ? r : { ...r, permissions: r.permissions.filter((p) => hit(p.name) || hit(p.note ?? '')) }).filter((r) => r.permissions.length) })).filter((c) => c.resources.length) }).filter((s) => s.cards.length);
  }, [find]);

  useEffect(() => {
    const track = () => { // the index follows the page
      if (Date.now() < hold.current) { hold.current = Date.now() + 200; return; } // still on the way to what was pressed
      const heads = [...root.current!.querySelectorAll<HTMLElement>('section')];
      const side = index.current!.getBoundingClientRect(), line = side.height < 150 ? side.bottom + 60 : side.top + 90; // a row above on phones, a column beside otherwise
      const now = heads.findLast((h) => h.getBoundingClientRect().top <= line) ?? heads[0];
      if (now) setAt(now.dataset.id!);
    };
    const key = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'f') { const d = document.querySelector('dialog[open]'); if (d && !d.contains(root.current)) return; e.preventDefault(); search.current!.focus(); search.current!.select(); } };
    document.addEventListener('scroll', track, { capture: true, passive: true }); addEventListener('keydown', key);
    return () => { document.removeEventListener('scroll', track, true); removeEventListener('keydown', key); };
  }, []);
  useEffect(() => { const row = index.current!.querySelector('ul')!, on = row.querySelector<HTMLElement>('[aria-current=true]'); if (on && row.scrollWidth > row.clientWidth) row.scrollTo({ left: on.offsetLeft - 40, behavior: 'smooth' }); }, [at]);

  const go = (id: string) => { hold.current = Date.now() + 800; setAt(id); root.current!.querySelector(`[data-id="${id}"]`)!.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); };

  return <div className="editor" ref={root}>
    <aside ref={index}>
      <label className="search"><Icon name="search" /><input ref={search} type="search" value={find} onChange={(e) => setFind(e.target.value)} placeholder="Tìm quyền" aria-label="Tìm quyền" /></label>
      <ul>{shown.map((s) => { const ids = s.cards.flatMap((c) => c.resources.flatMap((r) => r.permissions)); const has = ids.filter((p) => props.rights.has(p.id)).length;
        return <li key={s.id}><button type="button" aria-current={at === s.id} onClick={() => go(s.id)}>{s.name}<small>{has}/{ids.length}</small></button></li>; })}</ul>
    </aside>
    <div className="sections">
      {shown.length === 0 && <p className="empty">Không có quyền nào khớp với "{find.trim()}". <button type="button" className="link" onClick={() => setFind('')}>Xóa ô tìm</button></p>}
      {shown.map((s) => <section key={s.id} data-id={s.id}><h3><img src={`./things/${s.image}.webp`} width="38" height="38" alt="" />{s.name}</h3>
        {s.cards.map((c) => <div key={c.name} className="card">{s.cards.length > 1 && <h4>{c.name}</h4>}{c.resources.map((r) => <Box key={r.id} r={r} {...props} />)}</div>)}
      </section>)}
    </div>
  </div>;
});
