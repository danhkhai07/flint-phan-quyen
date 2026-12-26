import { useState } from 'react';
import { GROUPS, type User } from './data';
import { DAYS, GENERAL, Hours, NewPassword, OTHERS, UserForm, UserRights } from './Forms';
import { Check, Icon, Tabs, useTell } from './parts';
import { newId, plain, put, type Store } from './store';

export type Filter = { find: string; branch: string; role: string; state: 'all' | 'on' | 'off' };
export const NO_FILTER: Filter = { find: '', branch: '', role: '', state: 'on' };

export function FilterPanel({ store, value, onChange, onClose }: { store: Store; value: Filter; onChange: (f: Filter) => void; onClose: () => void }) {
  const set = (c: Partial<Filter>) => onChange({ ...value, ...c });
  return <aside className="side filter"><h2>Bộ lọc</h2>
    <div>Tìm kiếm<label className="find"><Icon name="search" /><input type="search" value={value.find} placeholder="Tên, đăng nhập, điện thoại" aria-label="Tìm kiếm" onChange={(e) => set({ find: e.target.value })} /></label></div>
    <label>Chi nhánh<select value={value.branch} onChange={(e) => set({ branch: e.target.value })}><option value="">Chọn chi nhánh</option>{store.branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select></label>
    <label>Vai trò<select value={value.role} onChange={(e) => set({ role: e.target.value })}><option value="">Chọn vai trò</option>{store.roles.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select></label>
    <div>Trạng thái<div className="pills">{([['all', 'Tất cả'], ['on', 'Đang hoạt động'], ['off', 'Ngừng hoạt động']] as const).map(([k, n]) => <button key={k} type="button" aria-pressed={value.state === k} onClick={() => set({ state: k })}>{n}</button>)}</div></div>
    <footer><button type="button" className="link" onClick={() => onChange(NO_FILTER)}>Đặt lại</button><button type="button" className="btn" onClick={onClose}>Đóng</button></footer></aside>;
}

const COLS = [['name', 'Tên hiển thị'], ['login', 'Tên đăng nhập'], ['phone', 'Điện thoại'], ['role', 'Vai trò'], ['state', 'Trạng thái'], ['email', 'Email'], ['birthday', 'Sinh nhật'], ['address', 'Địa chỉ'], ['note', 'Ghi chú']] as const;
type Col = (typeof COLS)[number][0];
const day = (s: string) => s && s.split('-').reverse().join('/');

export function Users({ store, filter, filterOn, onFilter }: { store: Store; filter: Filter; filterOn: boolean; onFilter: () => void }) {
  const { toast, ask } = useTell();
  const [cols, setCols] = useState<Col[]>(['name', 'login', 'phone', 'role', 'state']), [menu, setMenu] = useState(false);
  const [sort, setSort] = useState<{ by: Col; up: boolean }>(), [open, setOpen] = useState(''), [marked, setMarked] = useState<string[]>([]);
  const [form, setForm] = useState<{ user: User; title: string; isNew: boolean }>();
  const text = (u: User, c: Col): string => c === 'role' ? [...new Set(Object.values(u.posts).map((p) => store.roleOf(p.role)?.name ?? ''))].join(', ') : c === 'state' ? (u.active ? 'Đang hoạt động' : 'Ngừng hoạt động') : c === 'birthday' ? day(u.birthday) : u[c];
  const words = plain(filter.find.trim());
  let rows = store.users.filter((u) => (filter.state === 'all' || u.active === (filter.state === 'on')) && (!words || plain([u.name, u.login, u.phone, u.email].join(' ')).includes(words)) && (!filter.branch || u.owner || u.posts[filter.branch]) && (!filter.role || Object.values(u.posts).some((p) => p.role === filter.role)));
  if (sort) rows = [...rows].sort((a, b) => text(a, sort.by).localeCompare(text(b, sort.by), 'vi') * (sort.up ? 1 : -1));
  const can = rows.filter((u) => !u.owner), picked = can.filter((u) => marked.includes(u.id));
  const blank = (): User => ({ id: newId(), name: '', login: '', phone: '', email: '', birthday: '', address: '', note: '', active: true, posts: {}, general: true, others: true, devices: [] });
  const turn = (users: User[], active: boolean) => {
    const run = () => { store.act(`${active ? 'Cho phép hoạt động' : 'Ngừng hoạt động'} ${users.map((u) => u.login).join(', ')}`, (s) => ({ users: s.users.map((u) => (users.some((x) => x.id === u.id) ? { ...u, active, devices: active ? u.devices : [] } : u)) })); setMarked([]); toast(active ? 'Tài khoản đã hoạt động lại' : 'Đã ngừng hoạt động'); };
    if (active) run(); else ask({ title: 'Ngừng hoạt động người dùng?', text: <>Tài khoản của <b>{users.map((u) => u.name).join(', ')}</b> sẽ bị vô hiệu hóa nhưng thông tin và giao dịch vẫn được giữ.</>, yes: 'Ngừng hoạt động', run });
  };
  const copy = (u: User) => { let n = 1; while (store.users.some((o) => o.login === `${u.login}_${n}`)) n++; setForm({ title: 'Sao chép tài khoản người dùng', isNew: true, user: { ...blank(), name: `${u.name}_${n}`, login: `${u.login}_${n}`, posts: u.posts, general: u.general, others: u.others, groups: u.groups, hours: u.hours } }); };
  const drop = (u: User) => ask({ title: 'Xóa người dùng?', text: <>Tài khoản của <b>{u.name}</b> sẽ bị xóa. Các giao dịch cũ vẫn được giữ.</>, yes: 'Xóa', run: () => { store.act(`Xóa tài khoản ${u.login}`, (s) => ({ users: s.users.filter((x) => x.id !== u.id) })); setOpen(''); toast('Đã xóa tài khoản'); } });

  return <>
    <div className="bar"><div><button type="button" className={'btn' + (filterOn ? ' outline' : '')} aria-pressed={filterOn} onClick={onFilter}><Icon name="filter" />Lọc</button>{picked.length > 0 && <><span>Đã chọn {picked.length}</span><button type="button" className="btn" onClick={() => turn(picked, false)}>Ngừng hoạt động</button><button type="button" className="btn" onClick={() => turn(picked, true)}>Cho phép hoạt động</button></>}</div>
      <div><button type="button" className="btn" onClick={() => setForm({ user: blank(), title: 'Tạo tài khoản người dùng', isNew: true })}><Icon name="add" />Tạo tài khoản</button>
        <div className="col-menu"><button type="button" className="btn only" aria-label="Chọn cột" aria-expanded={menu} onClick={() => setMenu(!menu)}><Icon name="columns" /></button>{menu && <><div className="behind" onClick={() => setMenu(false)} /><div className="pop">{COLS.map(([k, n]) => <Check key={k} on={cols.includes(k)} onChange={(on) => { if (k !== 'name') setCols(COLS.map(([c]) => c).filter((c) => (c === k ? on : cols.includes(c)))); }}>{n}</Check>)}</div></>}</div></div></div>
    <div className="table users" style={{ '--cols': cols.map((c) => (c === 'name' ? '1.6fr' : c === 'state' ? '124px' : '1fr')).join(' ') } as React.CSSProperties}>
      <div className="tr th"><Check label="Chọn tất cả" on={can.length > 0 && picked.length === can.length} some={picked.length > 0} onChange={(on) => setMarked(on ? can.map((u) => u.id) : [])} />{cols.map((c) => <button key={c} type="button" onClick={() => setSort(sort?.by === c ? (sort.up ? { by: c, up: false } : undefined) : { by: c, up: true })}>{COLS.find(([k]) => k === c)![1]}{sort?.by === c && <span className={sort.up ? '' : 'flip'}><Icon name="up" size={14} /></span>}</button>)}</div>
      {rows.map((u) => <div key={u.id} className={'user' + (open === u.id ? ' open' : '')}>
        <div className="tr">{u.owner ? <span /> : <Check label={`Chọn ${u.name}`} on={marked.includes(u.id)} onChange={(on) => setMarked(on ? [...marked, u.id] : marked.filter((x) => x !== u.id))} />}
          <button type="button" className="row" aria-expanded={open === u.id} onClick={() => setOpen(open === u.id ? '' : u.id)}>{cols.map((c) => <span key={c} className={'c-' + c}>{c === 'state' ? <i className={'state' + (u.active ? '' : ' off')}>{text(u, c)}</i> : text(u, c)}{c === 'name' && u.owner && <i className="state">Tôi</i>}</span>)}</button></div>
        {open === u.id && <Detail store={store} user={u} onEdit={() => setForm({ user: u, title: `Sửa thông tin của ${u.login}`, isNew: false })} onCopy={() => copy(u)} onDrop={() => drop(u)} onTurn={() => turn([u], !u.active)} />}
      </div>)}
      {rows.length === 0 && <p className="empty">Không có tài khoản nào phù hợp</p>}</div>
    {form && <UserForm key={form.user.id} store={store} {...form} onClose={() => setForm(undefined)} />}
  </>;
}

function Detail({ store, user: u, onEdit, onCopy, onDrop, onTurn }: { store: Store; user: User; onEdit: () => void; onCopy: () => void; onDrop: () => void; onTurn: () => void }) {
  const { toast } = useTell();
  const [tab, setTab] = useState<'info' | 'rights' | 'hours' | 'devices'>('info'), [box, setBox] = useState<'pass' | 'rights' | 'hours'>();
  const posts = Object.entries(u.posts), show = (label: string, v: string, wide = false) => <div className={wide ? 'wide-cell' : ''}><small>{label}</small>{v || <i>Chưa có</i>}</div>;
  const Edit = ({ to }: { to: 'rights' | 'hours' }) => u.owner ? null : <footer><span /><button type="button" className="btn primary" onClick={() => setBox(to)}><Icon name="edit" />Chỉnh sửa</button></footer>;
  return <div className="detail"><Tabs tabs={[['info', 'Thông tin'], ['rights', 'Phân quyền'], ['hours', 'Thời gian truy cập'], ['devices', 'Thiết bị đăng nhập']] as const} at={tab} onPick={setTab} />
    {tab === 'info' && <><div className="info">{show('Tên hiển thị', u.name)}{show('Tên đăng nhập', u.login)}{show('Email', u.email)}{show('Điện thoại', u.phone)}{show('Sinh nhật', day(u.birthday))}{show('Trạng thái', u.active ? 'Đang hoạt động' : 'Ngừng hoạt động')}{show('Địa chỉ', u.address, true)}<div className="memo"><Icon name="note" />{u.note || 'Chưa có ghi chú'}</div></div>
      <footer>{u.owner ? <span /> : <div><button type="button" className="plain" onClick={onDrop}><Icon name="trash" />Xóa</button><button type="button" className="plain" onClick={onCopy}><Icon name="copy" />Sao chép</button></div>}
        <div><button type="button" className="btn primary" onClick={onEdit}><Icon name="edit" />Chỉnh sửa</button><button type="button" className="btn" onClick={() => setBox('pass')}><Icon name="key" />Đổi mật khẩu</button>{!u.owner && <button type="button" className="btn" onClick={onTurn}><Icon name={u.active ? 'lock' : 'unlock'} />{u.active ? 'Ngừng hoạt động' : 'Cho phép hoạt động'}</button>}</div></footer></>}
    {tab === 'rights' && <><div className="pad">{u.owner ? <p>Tài khoản chủ cửa hàng có toàn quyền trên mọi chi nhánh.</p> : <><p>Người dùng này có quyền trên {posts.length}/{store.branches.length} chi nhánh</p><div className="mini"><div><b>Chi nhánh</b><b>Vai trò</b></div>{posts.map(([b, p]) => <div key={b}><span>{store.branches.find((x) => x.id === b)?.name}</span><span>{store.roleOf(p.role)?.name}</span></div>)}</div>{[[u.general, GENERAL], [u.others, OTHERS]].map(([on, t]) => <p key={String(t)} className={'yes' + (on ? '' : ' no')}><Icon name={on ? 'check' : 'close'} size={16} />{t}</p>)}<p className="yes"><Icon name="check" size={16} />{u.groups ? `Chỉ nhóm hàng: ${GROUPS.flatMap((g) => g.children).filter((g) => u.groups!.includes(g.id)).map((g) => g.name).join(', ')}` : 'Tất cả nhóm hàng'}</p></>}</div><Edit to="rights" /></>}
    {tab === 'hours' && <><div className="pad">{u.hours ? <div className="mini">{<div><b>Ngày</b><b>Khung giờ</b></div>}{u.hours.map((d, i) => <div key={i}><span>{DAYS[i]}</span><span>{d.length ? d.map((s) => s.join(' - ')).join(', ') : <i>Không truy cập</i>}</span></div>)}</div> : <p>Tài khoản được phép truy cập toàn thời gian.</p>}</div><Edit to="hours" /></>}
    {tab === 'devices' && <div className="pad">{u.devices.length ? <div className="mini"><div><b>Thiết bị</b><b>Truy cập gần nhất</b></div>{u.devices.map((d) => <div key={d.id}><span>{d.name}</span><span>{d.seen}{!u.owner && <button type="button" className="link" onClick={() => { store.act(`Đăng xuất ${d.name} của ${u.login}`, (s) => ({ users: put(s.users, { ...u, devices: u.devices.filter((x) => x.id !== d.id) }) })); toast('Đã đăng xuất thiết bị'); }}>Đăng xuất</button>}</span></div>)}</div> : <p>Chưa có thiết bị nào đang đăng nhập.</p>}</div>}
    {box === 'pass' && <NewPassword store={store} user={u} onClose={() => setBox(undefined)} />}
    {box === 'rights' && <UserRights store={store} user={u} onClose={() => setBox(undefined)} />}
    {box === 'hours' && <Hours value={u.hours} onClose={() => setBox(undefined)} onSave={(hours) => { store.act(`Sửa thời gian truy cập của ${u.login}`, (s) => ({ users: put(s.users, { ...u, hours }) })); setBox(undefined); toast('Cập nhật thời gian truy cập thành công'); }} />}
  </div>;
}
