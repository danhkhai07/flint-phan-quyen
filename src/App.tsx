import { useCallback, useEffect, useMemo, useState } from 'react';
import { PERMISSIONS, SECTIONS, type Person, type Role } from './data';
import { Editor } from './Editor';
import { Dialog, Icon } from './parts';
import { inOrder, rightsOf, same, useStore, type Store } from './store';

const TABS = [['vai-tro', 'Vai trò'], ['tai-khoan', 'Tài khoản'], ['so-sanh', 'So sánh vai trò']] as const;
type Tab = (typeof TABS)[number][0];
type Ask = { title: string; text: string; yes: string; danger?: boolean; run: () => void; save?: () => void };
const readTab = (): Tab => TABS.find(([id]) => id === location.hash.slice(1))?.[0] ?? 'vai-tro';

function useDraft(from: Set<string>, key: string) {
  const [draft, setDraft] = useState({ key, rights: from });
  const rights = draft.key === key ? draft.rights : from; // another role starts from what is saved
  const change = useCallback((ids: string[], on: boolean) => setDraft((d) => { const s = new Set(d.key === key ? d.rights : from); for (const id of ids) if (on) s.add(id); else s.delete(id); return { key, rights: s }; }), [key, from]);
  return { rights, change, put: (s: Set<string>) => setDraft({ key, rights: s }), dirty: !same(rights, from) };
}

export function App() {
  const store = useStore();
  const [tab, setTab] = useState(readTab), [roleId, setRoleId] = useState('ban-hang');
  const [toast, setToast] = useState(''), [ask, setAsk] = useState<Ask>();
  const role = store.roles.find((r) => r.id === roleId) ?? store.roles[0];
  const saved = useMemo(() => new Set(role.grants), [role]);
  const draft = useDraft(saved, role.id);

  const save = () => { store.putRole({ ...role, grants: inOrder(draft.rights) }); setToast(`Đã lưu quyền của ${role.name}`); };
  /** Nothing unsaved is lost without asking. */
  const leave = (then: () => void) => {
    if (!draft.dirty) return then();
    setAsk({ title: 'Chưa lưu thay đổi', text: `Quyền của vai trò ${role.name} đã đổi nhưng chưa lưu.`, yes: 'Bỏ thay đổi', run: () => { draft.put(saved); then(); }, save: () => { save(); then(); } });
  };
  useEffect(() => { const f = () => setTab(readTab()); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(''), 2400); return () => clearTimeout(t); }, [toast]);
  useEffect(() => { if (!draft.dirty) return; const f = (e: BeforeUnloadEvent) => e.preventDefault(); addEventListener('beforeunload', f); return () => removeEventListener('beforeunload', f); }, [draft.dirty]);
  const openTab = (id: Tab) => leave(() => { location.hash = id; setTab(id); scrollTo(0, 0); });

  return <>
    <header className="top"><img src="./flint.svg" alt="Flint" /><h1>Phân quyền</h1>
      <nav>{TABS.map(([id, name]) => <a key={id} href={'#' + id} aria-current={tab === id ? 'page' : undefined} onClick={(e) => { e.preventDefault(); openTab(id); }}>{name}</a>)}</nav></header>
    {tab === 'vai-tro' && <Roles store={store} role={role} draft={draft} onPick={(id) => leave(() => { setRoleId(id); scrollTo(0, 0); })} onSave={save} onCancel={() => draft.put(saved)} onAsk={setAsk} onToast={setToast} />}
    {tab === 'tai-khoan' && <People store={store} onAsk={setAsk} onToast={setToast} />}
    {tab === 'so-sanh' && <Compare store={store} onOpen={(id) => { setRoleId(id); openTab('vai-tro'); }} />}
    {ask && <Dialog title={ask.title} onClose={() => setAsk(undefined)} footer={<><button type="button" className="btn" onClick={() => setAsk(undefined)}>Ở lại</button><button type="button" className={'btn' + (ask.danger ? ' danger' : '')} onClick={() => { setAsk(undefined); ask.run(); }}>{ask.yes}</button>{ask.save && <button type="button" className="btn primary" onClick={() => { setAsk(undefined); ask.save!(); }}>Lưu rồi tiếp tục</button>}</>}><p>{ask.text}</p></Dialog>}
    {toast && <div className="toast" role="status"><Icon name="check" />{toast}</div>}
  </>;
}

type RolesProps = { store: Store; role: Role; draft: ReturnType<typeof useDraft>; onPick: (id: string) => void; onSave: () => void; onCancel: () => void; onAsk: (a: Ask) => void; onToast: (s: string) => void };
function Roles({ store, role, draft, onPick, onSave, onCancel, onAsk, onToast }: RolesProps) {
  const [form, setForm] = useState<Role>();
  const { roles, people } = store, users = people.filter((p) => p.role === role.id);
  const fresh = (from?: Role): Role => ({ id: 'r' + Date.now().toString(36), name: from ? `${from.name} - Bản sao` : '', about: from && !from.locked ? from.about : '', grants: from ? from.grants : [] });
  const drop = () => users.length
    ? onAsk({ title: 'Chưa xóa được vai trò', text: `${users.map((u) => u.name).join(', ')} đang dùng vai trò ${role.name}. Đổi vai trò của họ ở mục Tài khoản trước.`, yes: 'Tới mục Tài khoản', run: () => { location.hash = 'tai-khoan'; } })
    : onAsk({ title: `Xóa vai trò ${role.name}?`, text: 'Vai trò đã xóa không lấy lại được.', yes: 'Xóa vai trò', danger: true, run: () => { store.dropRole(role.id); onPick('ban-hang'); onToast(`Đã xóa vai trò ${role.name}`); } });
  return <main className="roles">
    <div className="role-list">
      <label className="role-select">Vai trò<select value={role.id} onChange={(e) => onPick(e.target.value)}>{roles.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select></label>
      <ul>{roles.map((r) => <li key={r.id}><button type="button" aria-current={r.id === role.id} onClick={() => { if (r.id !== role.id) onPick(r.id); }}><b>{r.name}{r.locked && <Icon name="lock" size={15} />}</b><small>{r.id === role.id ? draft.rights.size : r.grants.length} quyền, {people.filter((p) => p.role === r.id).length} người</small></button></li>)}</ul>
      <div className="role-tools"><button type="button" className="btn primary" disabled={draft.dirty} onClick={() => setForm(fresh())}><Icon name="add" />Tạo vai trò</button><button type="button" className="btn" disabled={draft.dirty} onClick={() => setForm(fresh(role))}><Icon name="copy" />Sao chép</button></div>
    </div>
    <div className="role-main">
      <div className="role-title"><div><h2>{role.name}</h2><p>{role.about}</p></div>
        {!role.system && <div><button type="button" className="btn" onClick={() => setForm(role)}><Icon name="edit" />Sửa tên</button><button type="button" className="square danger" aria-label="Xóa vai trò" title="Xóa vai trò" disabled={draft.dirty} onClick={drop}><Icon name="remove" /></button></div>}</div>
      <Editor key={role.id} rights={draft.rights} disabled={role.locked} onChange={draft.change} />
    </div>
    {!role.locked && <footer className="save"><span>{draft.dirty ? 'Có thay đổi chưa lưu' : ''}</span><button type="button" className="btn" disabled={!draft.dirty} onClick={onCancel}>Bỏ qua</button><button type="button" className="btn primary" disabled={!draft.dirty} onClick={onSave}><Icon name="save" />Lưu</button></footer>}
    {form && <RoleForm role={form} taken={roles.filter((r) => r.id !== form.id).map((r) => r.name.toLowerCase())} isNew={!roles.some((r) => r.id === form.id)} onClose={() => setForm(undefined)} onSave={(r) => { store.putRole(r); setForm(undefined); if (r.id !== role.id) onPick(r.id); onToast(`Đã lưu vai trò ${r.name}`); }} />}
  </main>;
}

function RoleForm({ role, taken, isNew, onClose, onSave }: { role: Role; taken: string[]; isNew: boolean; onClose: () => void; onSave: (r: Role) => void }) {
  const [name, setName] = useState(role.name), [about, setAbout] = useState(role.about);
  const used = taken.includes(name.trim().toLowerCase()), ok = !!name.trim() && !used;
  return <Dialog title={isNew ? 'Tạo vai trò' : 'Sửa vai trò'} onClose={onClose} footer={<><button type="button" className="btn" onClick={onClose}>Hủy</button><button form="role-form" className="btn primary" disabled={!ok}>Lưu vai trò</button></>}>
    <form id="role-form" onSubmit={(e) => { e.preventDefault(); if (ok) onSave({ ...role, name: name.trim(), about: about.trim() }); }}>
      <label>Tên vai trò<input autoFocus maxLength={40} value={name} onChange={(e) => setName(e.target.value)} placeholder="Ví dụ: Trưởng ca" />{used && <em>Đã có vai trò tên này.</em>}</label>
      <label>Mô tả<textarea rows={3} maxLength={160} value={about} onChange={(e) => setAbout(e.target.value)} placeholder="Người này làm việc gì" /></label>
    </form></Dialog>;
}

function People({ store, onAsk, onToast }: { store: Store; onAsk: (a: Ask) => void; onToast: (s: string) => void }) {
  const [open, setOpen] = useState<Person>();
  return <main><ul className="people">{store.people.map((p) => { const role = store.roles.find((r) => r.id === p.role)!, own = p.allow.length + p.deny.length;
    return <li key={p.id}><div><b>{p.name}</b><small>{p.login}</small></div><div>{role.name}{own > 0 && <em>{own} quyền riêng</em>}</div><small>{rightsOf(p, role).size} quyền</small><button type="button" className="btn" onClick={() => setOpen(p)}>Sửa quyền</button></li>; })}</ul>
    {open && <PersonDialog store={store} person={open} onAsk={onAsk} onClose={() => setOpen(undefined)} onSaved={(p) => { store.putPerson(p); setOpen(undefined); onToast(`Đã lưu quyền của ${p.name}`); }} />}
  </main>;
}

function PersonDialog({ store, person, onAsk, onClose, onSaved }: { store: Store; person: Person; onAsk: (a: Ask) => void; onClose: () => void; onSaved: (p: Person) => void }) {
  const [roleId, setRoleId] = useState(person.role);
  const [own, setOwn] = useState({ allow: person.allow, deny: person.deny });
  const role = store.roles.find((r) => r.id === roleId)!, base = useMemo(() => new Set(role.grants), [role]);
  const rights = useMemo(() => rightsOf(own, role), [own, role]);
  const owners = store.people.filter((p) => store.roles.find((r) => r.id === p.role)?.locked), last = owners.length === 1 && owners[0].id === person.id;
  const change = useCallback((ids: string[], on: boolean) => setOwn((o) => { // only what differs from the role is kept
    const allow = new Set(o.allow), deny = new Set(o.deny);
    for (const id of ids) { allow.delete(id); deny.delete(id); if (on && !base.has(id)) allow.add(id); if (!on && base.has(id)) deny.add(id); }
    return { allow: [...allow], deny: [...deny] };
  }), [base]);
  const count = own.allow.length + own.deny.length;
  const key = (r: string, a: string[], d: string[]) => [r, [...a].sort(), '-', [...d].sort()].join();
  const dirty = key(roleId, own.allow, own.deny) !== key(person.role, person.allow, person.deny);
  const setRole = (id: string) => { const next = store.roles.find((r) => r.id === id)!, has = new Set(next.grants); setRoleId(id); setOwn((o) => next.locked ? { allow: [], deny: [] } : { allow: o.allow.filter((x) => !has.has(x)), deny: o.deny.filter((x) => has.has(x)) }); };
  const close = () => dirty ? onAsk({ title: 'Chưa lưu thay đổi', text: `Quyền của ${person.name} đã đổi nhưng chưa lưu.`, yes: 'Bỏ thay đổi', run: onClose }) : onClose();
  return <Dialog wide title={`Phân quyền của ${person.name}`} onClose={close} footer={<><span>{dirty ? 'Có thay đổi chưa lưu' : ''}</span><button type="button" className="btn" onClick={close}>Bỏ qua</button><button type="button" className="btn primary" disabled={!dirty} onClick={() => onSaved({ ...person, role: roleId, ...own })}><Icon name="save" />Lưu</button></>}>
    <div className="person-role"><label>Vai trò<select value={roleId} disabled={last} onChange={(e) => setRole(e.target.value)}>{store.roles.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select></label>
      <p>{last ? 'Cửa hàng phải có ít nhất một chủ, nên không đổi được vai trò này.' : role.locked ? 'Vai trò này luôn có mọi quyền.' : count ? <>{count} quyền khác với vai trò. <button type="button" className="link" onClick={() => setOwn({ allow: [], deny: [] })}>Trả về theo vai trò</button></> : 'Đang theo đúng vai trò. Tích hoặc bỏ tích bên dưới chỉ đổi cho riêng người này.'}</p></div>
    <Editor rights={rights} base={base} disabled={role.locked} onChange={change} />
  </Dialog>;
}

function Compare({ store, onOpen }: { store: Store; onOpen: (id: string) => void }) {
  const [open, setOpen] = useState(() => new Set(['hoa-don']));
  const has = useMemo(() => store.roles.map((r) => new Set(r.grants)), [store.roles]);
  return <main><div className="table"><table><thead><tr><th>{PERMISSIONS.length} quyền</th>{store.roles.map((r) => <th key={r.id}><button type="button" className="link" onClick={() => onOpen(r.id)}>{r.name}</button></th>)}</tr></thead>
    {SECTIONS.map((s) => <tbody key={s.id}><tr className="group"><th colSpan={store.roles.length + 1}><span>{s.name}</span></th></tr>
      {s.cards.flatMap((c) => c.resources).flatMap((r) => [
        <tr key={r.id}><th><button type="button" aria-expanded={open.has(r.id)} onClick={() => setOpen((o) => { const n = new Set(o); if (!n.delete(r.id)) n.add(r.id); return n; })}><Icon name="down" size={16} />{r.name}</button></th>{has.map((h, i) => { const n = r.permissions.filter((p) => h.has(p.id)).length; return <td key={i} className={n === r.permissions.length ? 'full' : n ? '' : 'none'}>{n === r.permissions.length ? 'Tất cả' : n ? `${n}/${r.permissions.length}` : 'Không'}</td>; })}</tr>,
        ...(open.has(r.id) ? r.permissions.map((p) => <tr key={p.id} className="one"><th>{p.name}</th>{has.map((h, i) => <td key={i} aria-label={h.has(p.id) ? 'Có' : 'Không'}>{h.has(p.id) && <Icon name="check" />}</td>)}</tr>) : []),
      ])}</tbody>)}</table></div></main>;
}
