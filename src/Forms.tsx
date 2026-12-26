import { useState } from 'react';
import { GROUPS, type Post, type Slot, type User } from './data';
import { Editor } from './Editor';
import { Buttons, Check, Dialog, Icon, Note, Tabs, useTell } from './parts';
import { newId, plain, put, same, type Store } from './store';

export const DAYS = ['Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy', 'Chủ nhật'];
export const GENERAL = 'Xem thông tin chung của hàng hóa, giao dịch, đối tác', OTHERS = 'Xem, chỉnh sửa giao dịch và xem báo cáo cuối ngày của nhân viên khác';
const GENERAL_NOTE = 'Thấy tồn kho, giao dịch và đối tác của mọi chi nhánh, không chỉ chi nhánh mình làm.';
const TIMES = [...Array.from({ length: 48 }, (_, i) => `${String(i >> 1).padStart(2, '0')}:${i % 2 ? '30' : '00'}`), '23:59'];
type Line = { key: string; branches: string[]; role: string };

function useClose(dirty: boolean, onClose: () => void) {
  const { ask } = useTell();
  return () => dirty ? ask({ title: 'Bỏ thay đổi?', text: 'Các thay đổi chưa được lưu.', yes: 'Đồng ý', run: onClose }) : onClose();
}
function Password({ label, value, error, onChange }: { label: string; value: string; error?: string; onChange: (s: string) => void }) {
  const [show, setShow] = useState(false);
  return <label className={error ? 'bad' : ''}>{label}<span className="secret"><input type={show ? 'text' : 'password'} autoComplete="new-password" value={value} placeholder="Bắt buộc" onChange={(e) => onChange(e.target.value)} /><button type="button" aria-label={show ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'} aria-pressed={show} onClick={() => setShow(!show)}><Icon name="eye" /></button></span>{error && <em role="alert">{error}</em>}</label>;
}
const Fold = ({ title, children }: { title: string; children: React.ReactNode }) => <details className="panel"><summary>{title}<Icon name="down" size={16} /></summary><div>{children}</div></details>;

/** Creating, copying and editing an account. Permissions are asked for only when it is new. */
export function UserForm({ store, user, title, isNew, onClose }: { store: Store; user: User; title: string; isNew: boolean; onClose: () => void }) {
  const { toast } = useTell();
  const [draft, setDraft] = useState(user), [pass, setPass] = useState(['', '']), [hours, setHours] = useState(false), [bad, setBad] = useState<Record<string, string>>({});
  const start = (): Line[] => { const by = new Map<string, Line>(); for (const [b, p] of Object.entries(user.posts)) { const l = by.get(p.role); if (l) l.branches.push(b); else by.set(p.role, { key: p.role, branches: [b], role: p.role }); } return by.size ? [...by.values()] : [{ key: '0', branches: store.branches.length === 1 ? [store.branches[0].id] : [], role: '' }]; };
  const [lines, setLines] = useState(start), [first] = useState(lines);
  const field = (k: 'name' | 'login' | 'phone' | 'email' | 'birthday' | 'address' | 'note') => ({ value: draft[k], onChange: (e: { target: { value: string } }) => { setDraft((d) => ({ ...d, [k]: e.target.value })); setBad((b) => ({ ...b, [k]: '' })); } });
  const close = useClose(!same(draft, user) || pass.some(Boolean) || !same(lines, first), onClose);
  const edit = (key: string, change: Partial<Line>) => { setLines((ls) => ls.map((l) => (l.key === key ? { ...l, ...change } : l))); setBad((b) => ({ ...b, lines: '' })); };
  const free = (l: Line) => store.branches.filter((b) => !lines.some((o) => o.branches.includes(b.id)) || l.branches.includes(b.id));
  const submit = () => {
    const e: Record<string, string> = {}, login = draft.login.trim();
    if (!draft.name.trim()) e.name = 'Bạn chưa nhập tên hiển thị';
    if (!login) e.login = 'Bạn chưa nhập tên đăng nhập'; else if (/\s/.test(login)) e.login = 'Tên đăng nhập không có dấu cách'; else if (store.users.some((u) => u.id !== user.id && u.login.toLowerCase() === login.toLowerCase())) e.login = 'Tên đăng nhập đã có';
    if (draft.email && !/^\S+@\S+\.\S+$/.test(draft.email)) e.email = 'Email chưa đúng';
    if (isNew && pass[0].length < 8) e.pass = 'Mật khẩu cần ít nhất 8 ký tự'; else if (pass[0] !== pass[1]) e.again = 'Mật khẩu nhập lại chưa khớp';
    if (isNew && lines.some((l) => !l.branches.length || !l.role)) e.lines = 'Bạn chưa chọn đủ chi nhánh và vai trò';
    setBad(e); if (Object.values(e).some(Boolean)) return;
    const posts: Record<string, Post> = isNew ? Object.fromEntries(lines.flatMap((l) => l.branches.map((b) => [b, user.posts[b]?.role === l.role ? user.posts[b] : { role: l.role, grants: store.roleOf(l.role)!.grants }]))) : draft.posts;
    store.act(`${isNew ? 'Tạo' : 'Sửa thông tin'} tài khoản ${login}`, (s) => ({ users: put(s.users, { ...draft, name: draft.name.trim(), login, posts }) }));
    toast(isNew ? 'Tạo tài khoản thành công' : 'Cập nhật tài khoản thành công'); onClose();
  };
  const err = (k: string) => bad[k] && <em role="alert">{bad[k]}</em>, cls = (k: string) => (bad[k] ? 'bad' : '');
  return <Dialog size="form" title={title} onClose={close} footer={<Buttons no="Hủy" onNo={close} onYes={submit} />}>
    <div className="fields three">
      <label className={cls('name')}>Tên hiển thị<input autoFocus maxLength={60} placeholder="Bắt buộc" {...field('name')} />{err('name')}</label>
      <label>Điện thoại<input type="tel" maxLength={15} placeholder="0912 345 678" {...field('phone')} /></label>
      <label className={cls('email')}>Email<input type="email" placeholder="email@gmail.com" {...field('email')} />{err('email')}</label>
      <label className={cls('login')}>Tên đăng nhập<input maxLength={40} autoComplete="off" placeholder="Bắt buộc" {...field('login')} />{err('login')}</label>
      {isNew && <><Password label="Mật khẩu" value={pass[0]} error={bad.pass} onChange={(v) => { setPass([v, pass[1]]); setBad({ ...bad, pass: '', again: '' }); }} /><Password label="Nhập lại mật khẩu" value={pass[1]} error={bad.again} onChange={(v) => { setPass([pass[0], v]); setBad({ ...bad, again: '' }); }} /></>}
    </div>
    {isNew && <div className="panel"><b>Phân quyền</b><p className="muted">Chọn chi nhánh và phân quyền cho người dùng này</p>
      {lines.map((l, i) => <div key={l.key} className="post-line"><div className="field">Chi nhánh làm việc<div className="picks">{l.branches.map((id) => <span key={id}>{store.branches.find((b) => b.id === id)?.name}<button type="button" aria-label="Bỏ chi nhánh" onClick={() => edit(l.key, { branches: l.branches.filter((b) => b !== id) })}><Icon name="close" size={14} /></button></span>)}
        {free(l).some((b) => !l.branches.includes(b.id)) && <select aria-label="Chọn chi nhánh" value="" onChange={(e) => edit(l.key, { branches: [...l.branches, e.target.value] })}><option value="">{l.branches.length ? 'Thêm chi nhánh' : 'Chọn chi nhánh'}</option>{free(l).filter((b) => !l.branches.includes(b.id)).map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select>}</div></div>
        <label>Vai trò<select value={l.role} onChange={(e) => edit(l.key, { role: e.target.value })}><option value="">Chọn vai trò</option>{store.roles.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select></label>
        {i > 0 && <button type="button" className="square" aria-label="Bỏ dòng này" onClick={() => setLines(lines.filter((x) => x !== l))}><Icon name="trash" /></button>}</div>)}
      {bad.lines && <em role="alert" className="line">{bad.lines}</em>}
      {lines.flatMap((l) => l.branches).length < store.branches.length && <button type="button" className="link" onClick={() => setLines([...lines, { key: newId(), branches: [], role: '' }])}><Icon name="add" size={15} />Thêm phân quyền</button>}
      <hr /><Rights user={draft} onChange={(c) => setDraft((d) => ({ ...d, ...c }))} /></div>}
    {isNew && <div className="panel row"><div><b>Thời gian truy cập</b><p className="muted">{draft.hours ? 'Tài khoản chỉ được truy cập trong khung giờ cố định' : 'Tài khoản được phép truy cập toàn thời gian'}</p></div><button type="button" className="btn outline" onClick={() => setHours(true)}>Thiết lập</button></div>}
    <Fold title="Thông tin khác"><div className="fields two"><label>Sinh nhật<input type="date" {...field('birthday')} /></label><label>Địa chỉ<input maxLength={200} placeholder="Nhập địa chỉ" {...field('address')} /></label></div></Fold>
    <Fold title="Ghi chú"><div className="fields"><textarea rows={3} maxLength={500} aria-label="Ghi chú" placeholder="Nhập ghi chú" {...field('note')} /></div></Fold>
    {hours && <Hours value={draft.hours} onClose={() => setHours(false)} onSave={(h) => { setDraft((d) => ({ ...d, hours: h })); setHours(false); }} />}
  </Dialog>;
}

function Rights({ user, onChange }: { user: User; onChange: (c: Partial<User>) => void }) {
  return <><div className="with-note"><Check on={user.general} onChange={(general) => onChange({ general })}>{GENERAL}</Check><Note>{GENERAL_NOTE}</Note></div><Check on={user.others} onChange={(others) => onChange({ others })}>{OTHERS}</Check></>;
}

const Time = ({ label, value, off, onChange }: { label: string; value: string; off: boolean; onChange: (s: string) => void }) => <select aria-label={label} disabled={off} value={value} onChange={(e) => onChange(e.target.value)}>{off && <option value="">--:--</option>}{TIMES.map((t) => <option key={t}>{t}</option>)}</select>;

/** Limits an account to some product groups, everywhere in the software. */
function GroupRights({ user, onChange }: { user: User; onChange: (groups?: string[]) => void }) {
  const { ask } = useTell(), [pick, setPick] = useState(false), all = GROUPS.flatMap((g) => g.children);
  const choose = () => user.groups ? setPick(true) : ask({ title: 'Xác nhận phân quyền', text: <>Khi phân quyền theo nhóm hàng cụ thể, người dùng này sẽ không vào được: Thiết lập giá, Khuyến mại, Voucher, Coupon và các báo cáo trừ báo cáo cuối ngày. Ở các chức năng khác, họ chỉ làm việc với hàng hóa thuộc nhóm được chọn. Bạn có muốn tiếp tục không?</>, yes: 'Xác nhận', run: () => setPick(true) });
  return <div className="groups"><b>Nhóm hàng được phép truy cập</b><p className="muted">Áp dụng cho tất cả chức năng (hàng hóa, đơn hàng, báo cáo...)</p>
    <div className="radios"><label><input type="radio" name="groups" checked={!user.groups} onChange={() => onChange(undefined)} />Tất cả nhóm hàng</label><label><input type="radio" name="groups" checked={!!user.groups} onChange={choose} />Nhóm hàng cụ thể</label></div>
    {user.groups && <p className="chosen">{all.filter((g) => user.groups!.includes(g.id)).map((g) => <span key={g.id}>{g.name}</span>)}<button type="button" className="link" onClick={() => setPick(true)}>Chọn lại</button></p>}
    {pick && <GroupPicker value={user.groups ?? []} onClose={() => setPick(false)} onDone={(g) => { onChange(g); setPick(false); }} />}</div>;
}

function GroupPicker({ value, onClose, onDone }: { value: string[]; onClose: () => void; onDone: (groups: string[]) => void }) {
  const [on, setOn] = useState(value), [find, setFind] = useState(''), words = plain(find.trim());
  const set = (ids: string[], yes: boolean) => setOn(yes ? [...new Set([...on, ...ids])] : on.filter((id) => !ids.includes(id)));
  const shown = GROUPS.map((g) => (plain(g.name).includes(words) ? g : { ...g, children: g.children.filter((c) => plain(c.name).includes(words)) })).filter((g) => g.children.length);
  return <Dialog title="Chọn nhóm hàng" onClose={onClose} left={<button type="button" className="plain" disabled={!on.length} onClick={() => setOn([])}>Bỏ chọn tất cả</button>} footer={<Buttons yes="Xong" off={!on.length} onNo={onClose} onYes={() => onDone(on)} />}>
    <label className="find"><Icon name="search" /><input type="search" value={find} placeholder="Tìm kiếm nhóm hàng" aria-label="Tìm kiếm nhóm hàng" onChange={(e) => setFind(e.target.value)} /></label>
    <div className="tree">{shown.map((g) => { const ids = g.children.map((c) => c.id), n = ids.filter((id) => on.includes(id)).length; return <div key={g.id}><Check on={n === ids.length} some={n > 0} onChange={(yes) => set(ids, yes)}>{g.name}</Check><div>{g.children.map((c) => <Check key={c.id} on={on.includes(c.id)} onChange={(yes) => set([c.id], yes)}>{c.name}</Check>)}</div></div>; })}{!shown.length && <p className="empty">Không có nhóm hàng nào phù hợp</p>}</div>
  </Dialog>;
}

export function Hours({ value, onClose, onSave }: { value?: Slot[][]; onClose: () => void; onSave: (h?: Slot[][]) => void }) {
  const [fixed, setFixed] = useState(!!value), [days, setDays] = useState<Slot[][]>(value ?? DAYS.map((_, i) => (i < 5 ? [['08:00', '18:00']] : [])));
  const [error, setError] = useState('');
  const put = (d: number, slots: Slot[]) => { setError(''); setDays(days.map((x, i) => (i === d ? slots : x))); };
  const submit = () => {
    if (!fixed) return onSave(undefined);
    if (days.every((d) => !d.length)) return setError('Chọn ít nhất một ngày');
    for (const [i, d] of days.entries()) { const s = [...d].sort((a, b) => a[0].localeCompare(b[0])); if (s.some(([a, b], k) => !a || !b || a >= b || (k > 0 && a < s[k - 1][1]))) return setError(`${DAYS[i]}: giờ kết thúc phải sau giờ bắt đầu và các khung giờ không trùng nhau`); }
    onSave(days);
  };
  return <Dialog title="Thời gian truy cập" onClose={onClose} footer={<Buttons no="Hủy" onNo={onClose} onYes={submit} />}>
    <b>Thiết lập thời gian truy cập</b>
    <div className="radios"><label><input type="radio" name="hours" checked={!fixed} onChange={() => setFixed(false)} />Cho phép truy cập toàn thời gian</label><label><input type="radio" name="hours" checked={fixed} onChange={() => setFixed(true)} />Chỉ phép truy cập trong khung giờ cố định</label></div>
    {fixed && <div className="days">{DAYS.map((name, d) => <div key={name} className="day"><Check on={days[d].length > 0} onChange={(on) => put(d, on ? [['08:00', '18:00']] : [])}>{name}</Check><div>
      {(days[d].length ? days[d] : [['', ''] as Slot]).map((s, i) => <div key={i} className="slot">Từ<Time label={`${name}, từ`} off={!days[d].length} value={s[0]} onChange={(v) => put(d, days[d].map((x, k) => (k === i ? [v, x[1]] : x)))} />đến<Time label={`${name}, đến`} off={!days[d].length} value={s[1]} onChange={(v) => put(d, days[d].map((x, k) => (k === i ? [x[0], v] : x)))} />{i > 0 && <button type="button" className="square" aria-label="Bỏ khung giờ" onClick={() => put(d, days[d].filter((_, k) => k !== i))}><Icon name="close" size={16} /></button>}</div>)}
      {days[d].length > 0 && days[d].length < 3 && <button type="button" className="link" onClick={() => put(d, [...days[d], ['19:00', '22:00']])}><Icon name="add" size={15} />Thêm khung giờ</button>}</div></div>)}</div>}
    {error && <em role="alert">{error}</em>}
  </Dialog>;
}

export function NewPassword({ user, onClose, store }: { user: User; onClose: () => void; store: Store }) {
  const { toast } = useTell(), [pass, setPass] = useState(['', '']), [bad, setBad] = useState(['', '']);
  const submit = () => { const e = [pass[0].length < 8 ? 'Mật khẩu cần ít nhất 8 ký tự' : '', pass[0] !== pass[1] ? 'Mật khẩu nhập lại chưa khớp' : '']; setBad(e); if (e.some(Boolean)) return; store.act(`Đổi mật khẩu tài khoản ${user.login}`, () => ({})); toast('Đổi mật khẩu thành công'); onClose(); };
  return <Dialog title={`Đổi mật khẩu của ${user.name}`} onClose={onClose} footer={<Buttons no="Hủy" onNo={onClose} onYes={submit} />}><div className="fields"><Password label="Mật khẩu mới" value={pass[0]} error={bad[0]} onChange={(v) => setPass([v, pass[1]])} /><Password label="Nhập lại mật khẩu" value={pass[1]} error={bad[1]} onChange={(v) => setPass([pass[0], v])} /></div></Dialog>;
}

/** Permissions of one account, branch by branch. */
export function UserRights({ store, user, onClose }: { store: Store; user: User; onClose: () => void }) {
  const { toast, ask } = useTell();
  const [tab, setTab] = useState<'role' | 'other'>('role'), [draft, setDraft] = useState(user), [at, setAt] = useState(Object.keys(user.posts)[0] ?? store.branches[0].id);
  const close = useClose(!same(draft, user), onClose), post = draft.posts[at];
  const setPost = (p?: Post) => setDraft((d) => { const posts = { ...d.posts }; if (p) posts[at] = p; else delete posts[at]; return { ...d, posts }; });
  const save = () => {
    if (same(draft, user)) return onClose();
    if (!Object.keys(draft.posts).length) return toast('Chọn vai trò ở ít nhất một chi nhánh');
    ask({ title: 'Xác nhận thay đổi phân quyền?', text: <>Tài khoản của <b>{user.name}</b> sẽ tự động đăng xuất khỏi các thiết bị đang sử dụng để áp dụng quyền mới.</>, yes: 'Đồng ý', run: () => { store.act(`Sửa phân quyền tài khoản ${user.login}`, (s) => ({ users: put(s.users, { ...draft, devices: [] }) })); toast('Cập nhật phân quyền thành công'); onClose(); } });
  };
  const roleBar = <div className="role-pick"><label>Vai trò<select value={post?.role ?? ''} onChange={(e) => { const r = store.roleOf(e.target.value); setPost(r && { role: r.id, grants: r.grants }); }}><option value="">Chọn vai trò</option>{store.roles.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select></label>{post && <button type="button" className="round" aria-label="Bỏ vai trò ở chi nhánh này" title="Bỏ vai trò" onClick={() => setPost()}><Icon name="close" size={15} /></button>}</div>;
  return <Dialog size="wide" title={`Sửa phân quyền của ${user.name}`} onClose={close} footer={<Buttons onNo={close} onYes={save} />}>
    <Tabs tabs={[['role', 'Phân quyền theo vai trò'], ['other', 'Phân quyền khác']] as const} at={tab} onPick={setTab} />
    {tab === 'other' ? <div className="other-rights"><Rights user={draft} onChange={(c) => setDraft((d) => ({ ...d, ...c }))} /><GroupRights user={draft} onChange={(groups) => setDraft((d) => ({ ...d, groups }))} /></div>
      : <div className="by-branch"><ul className="branches">{store.branches.map((b) => <li key={b.id}><button type="button" aria-current={b.id === at} onClick={() => setAt(b.id)}>{b.name}<small>{store.roleOf(draft.posts[b.id]?.role)?.name ?? 'Chưa phân vai trò'}</small></button></li>)}</ul>
        {post ? <Editor key={at} grants={post.grants} onChange={(grants) => setPost({ ...post, grants })} head={roleBar} /> : <div className="no-role">{roleBar}<p className="empty">Chọn vai trò để phân quyền cho {user.name} ở chi nhánh này</p></div>}</div>}
  </Dialog>;
}
