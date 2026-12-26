import { useState } from 'react';
import type { Role } from './data';
import { Editor } from './Editor';
import { Buttons, Dialog, Icon, useTell } from './parts';
import { newId, put, same, type Store } from './store';

export function Roles({ store, onSee }: { store: Store; onSee: (role: string) => void }) {
  const [open, setOpen] = useState<{ role: Role; title: string }>();
  const copy = (r: Role): Role => { let n = 1; while (store.roles.some((o) => o.name === `${r.name}_${n}`)) n++; return { ...r, id: newId(), name: `${r.name}_${n}` }; };
  return <>
    <div className="bar"><span /><button type="button" className="btn" onClick={() => setOpen({ role: { id: newId(), name: '', about: '', grants: [] }, title: 'Tạo vai trò' })}><Icon name="add" />Tạo vai trò</button></div>
    <div className="table roles"><div className="tr th"><span>Vai trò</span><span>Mô tả</span><span>Tài khoản</span><span>Thao tác</span></div>
      {store.roles.map((r) => { const users = store.usersOf(r.id); return <div key={r.id} className="tr">
        <span><button type="button" className="name" onClick={() => setOpen({ role: r, title: 'Sửa vai trò' })}>{r.name}</button></span><span className="muted">{r.about}</span>
        <span title={users.map((u) => u.name).join(', ')}>{users.length === 0 ? <i>Chưa có</i> : users.length === 1 ? users[0].login : <>{users.length} tài khoản. <button type="button" className="link" aria-label={`Xem tài khoản ${r.name}`} onClick={() => onSee(r.id)}>Xem</button></>}</span>
        <span className="tools"><button type="button" className="square" aria-label={`Sửa vai trò ${r.name}`} title="Sửa" onClick={() => setOpen({ role: r, title: 'Sửa vai trò' })}><Icon name="edit" /></button><button type="button" className="square" aria-label={`Sao chép vai trò ${r.name}`} title="Sao chép" onClick={() => setOpen({ role: copy(r), title: 'Sao chép vai trò' })}><Icon name="copy" /></button></span></div>; })}
      {store.roles.length === 0 && <p className="empty">Chưa có vai trò nào</p>}</div>
    {open && <RoleDialog key={open.role.id} store={store} {...open} onClose={() => setOpen(undefined)} />}
  </>;
}

function RoleDialog({ store, role, title, onClose }: { store: Store; role: Role; title: string; onClose: () => void }) {
  const { toast, ask } = useTell();
  const [draft, setDraft] = useState(role), [scope, setScope] = useState(false), [error, setError] = useState('');
  const old = store.roleOf(role.id), users = store.usersOf(role.id), dirty = !same(draft, role);
  const close = () => dirty ? ask({ title: 'Bỏ thay đổi?', text: 'Các thay đổi của vai trò này chưa được lưu.', yes: 'Đồng ý', run: onClose }) : onClose();
  const save = (all: boolean) => {
    const next = { ...draft, name: draft.name.trim(), about: draft.about.trim() };
    store.act(`${old ? 'Sửa' : 'Tạo'} vai trò ${next.name}${all ? `, áp dụng cho ${users.length} tài khoản` : ''}`, (s) => ({ roles: put(s.roles, next), users: all ? s.users.map((u) => ({ ...u, posts: Object.fromEntries(Object.entries(u.posts).map(([b, p]) => [b, p.role === next.id ? { ...p, grants: next.grants } : p])) })) : s.users }));
    toast(old ? 'Cập nhật vai trò thành công' : 'Tạo vai trò thành công'); onClose();
  };
  const submit = () => {
    const name = draft.name.trim().toLowerCase();
    if (!name) return setError('Bạn chưa nhập tên vai trò');
    if (store.roles.some((r) => r.id !== role.id && r.name.toLowerCase() === name)) return setError('Tên vai trò đã có');
    if (old && users.length && !same(old.grants, draft.grants)) setScope(true); else save(false);
  };
  const drop = () => users.length
    ? ask({ title: 'Chưa xóa được vai trò', text: <>Vai trò <b>{role.name}</b> đang gán cho {users.map((u) => u.name).join(', ')}. Đổi vai trò của các tài khoản này trước.</>, yes: 'Đã hiểu', run: () => {} })
    : ask({ title: 'Xóa vai trò?', text: <>Vai trò <b>{role.name}</b> sẽ bị xóa và không khôi phục được.</>, yes: 'Xóa', run: () => { store.act(`Xóa vai trò ${role.name}`, (s) => ({ roles: s.roles.filter((r) => r.id !== role.id) })); toast('Đã xóa vai trò'); onClose(); } });
  return <Dialog size="wide" title={title} onClose={close} left={old && <button type="button" className="plain" onClick={drop}><Icon name="trash" />Xóa vai trò</button>} footer={<Buttons onNo={close} onYes={submit} />}>
    <Editor grants={draft.grants} onChange={(grants) => setDraft((d) => ({ ...d, grants }))} head={<div className="role-fields">
      <label className={error ? 'bad' : ''}>Tên vai trò<input value={draft.name} maxLength={50} placeholder="Bắt buộc" autoFocus={!old} aria-invalid={!!error} onChange={(e) => { setError(''); setDraft({ ...draft, name: e.target.value }); }} />{error && <em role="alert">{error}</em>}</label>
      <label>Mô tả<input value={draft.about} maxLength={200} placeholder="Nhập mô tả" onChange={(e) => setDraft({ ...draft, about: e.target.value })} /></label></div>} />
    {scope && <Scope name={draft.name.trim()} count={users.length} onClose={() => setScope(false)} onDone={save} />}
  </Dialog>;
}

function Scope({ name, count, onClose, onDone }: { name: string; count: number; onClose: () => void; onDone: (all: boolean) => void }) {
  const [all, setAll] = useState(false);
  return <Dialog title="Chọn phạm vi áp dụng" onClose={onClose} footer={<Buttons onNo={onClose} yes="Xong" onYes={() => onDone(all)} />}>
    <p>Có {count} tài khoản đang sử dụng phân quyền <b>{name}</b>. Bạn có muốn thay đổi phân quyền cho {count} tài khoản này không?</p>
    <div className="radios"><label><input type="radio" name="scope" checked={!all} onChange={() => setAll(false)} />Giữ nguyên phân quyền</label><label><input type="radio" name="scope" checked={all} onChange={() => setAll(true)} />Thay đổi cho toàn bộ {count} tài khoản</label></div>
    <p className="muted">Lưu ý: người dùng bị thay đổi quyền sẽ phải đăng nhập lại để nhận quyền mới.</p>
  </Dialog>;
}
