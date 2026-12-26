import { useEffect, useMemo, useState } from 'react';
import type { Branch } from './data';
import { Buttons, Dialog, Icon, Tabs, Tell, useTell, type Ask } from './parts';
import { Roles } from './Roles';
import { newId, put, useStore, type Store } from './store';
import { FilterPanel, NO_FILTER, Users } from './Users';

const PAGES = [['nguoi-dung', 'Quản lý người dùng', 'user', 'Cửa hàng'], ['chi-nhanh', 'Quản lý chi nhánh', 'pin', 'Cửa hàng'], ['lich-su', 'Lịch sử thao tác', 'history', 'Dữ liệu']] as const;
type Place = { page: (typeof PAGES)[number][0]; tab: 'tai-khoan' | 'vai-tro' };
const read = (): Place => { const h = location.hash.slice(1); return { page: PAGES.find((p) => p[0] === h)?.[0] ?? 'nguoi-dung', tab: h === 'vai-tro' ? 'vai-tro' : 'tai-khoan' }; };

export function App() {
  const store = useStore();
  const [at, setAt] = useState(read), [filter, setFilter] = useState(NO_FILTER), [filterOn, setFilterOn] = useState(false);
  const [toast, setToast] = useState(''), [ask, setAsk] = useState<Ask>();
  useEffect(() => { const f = () => setAt(read()); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(''), 2600); return () => clearTimeout(t); }, [toast]);
  const tell = useMemo(() => ({ toast: setToast, ask: setAsk }), []);
  const users = at.page === 'nguoi-dung' && at.tab === 'tai-khoan', showFilter = users && filterOn;
  return <Tell value={tell}>
    <header className="top"><img src="./flint.svg" alt="Flint" /><span><Icon name="user" size={20} />Admin</span></header>
    <div className="band"><b>Thiết lập</b></div>
    <div className="page"><h1>Thiết lập</h1>
      {showFilter ? <FilterPanel store={store} value={filter} onChange={setFilter} onClose={() => setFilterOn(false)} />
        : <nav className="side" aria-label="Thiết lập">{PAGES.map(([id, name, icon, group], i) => <div key={id}>{PAGES[i - 1]?.[3] !== group && <small>{group}</small>}<a href={'#' + id} aria-current={at.page === id ? 'page' : undefined}><Icon name={icon} />{name}</a></div>)}</nav>}
      <main>{at.page === 'nguoi-dung' && <><Tabs tabs={[['tai-khoan', 'Tài khoản người dùng'], ['vai-tro', 'Quản lý vai trò']] as const} at={at.tab} onPick={(t) => { location.hash = t; }} />{at.tab === 'vai-tro' ? <Roles store={store} onSee={(role) => { setFilter({ ...NO_FILTER, role, state: 'all' }); setFilterOn(true); location.hash = 'tai-khoan'; }} /> : <Users store={store} filter={filter} filterOn={filterOn} onFilter={() => setFilterOn(!filterOn)} />}</>}
        {at.page === 'chi-nhanh' && <Branches store={store} />}{at.page === 'lich-su' && <Log store={store} />}</main>
      <aside className="tip"><b><Icon name="bulb" />Gợi ý</b><p>{at.page === 'nguoi-dung' ? 'Tạo sẵn vai trò với các quyền hay dùng, rồi gán vai trò cho từng tài khoản để phân quyền nhanh.' : at.page === 'chi-nhanh' ? 'Mỗi tài khoản có thể giữ một vai trò khác nhau ở từng chi nhánh.' : 'Mọi thay đổi về tài khoản và vai trò đều được ghi lại ở đây.'}</p></aside></div>
    {ask && <Dialog title={ask.title} onClose={() => setAsk(undefined)} footer={<Buttons yes={ask.yes} onNo={() => setAsk(undefined)} onYes={() => { setAsk(undefined); ask.run(); }} />}><p>{ask.text}</p></Dialog>}
    {toast && <div className="toast" role="status" popover="manual" ref={(e) => { e?.showPopover(); }}><Icon name="check" />{toast}</div>}
  </Tell>;
}

function Branches({ store }: { store: Store }) {
  const { toast, ask } = useTell(), [open, setOpen] = useState<Branch>(), [name, setName] = useState(''), [error, setError] = useState('');
  const count = (id: string) => store.users.filter((u) => u.posts[id]).length;
  const edit = (b: Branch) => { setOpen(b); setName(b.name); setError(''); };
  const save = () => { const n = name.trim(); if (!n) return setError('Bạn chưa nhập tên chi nhánh'); if (store.branches.some((b) => b.id !== open!.id && b.name.toLowerCase() === n.toLowerCase())) return setError('Tên chi nhánh đã có'); store.act(`${open!.name ? 'Sửa' : 'Thêm'} chi nhánh ${n}`, (s) => ({ branches: put(s.branches, { ...open!, name: n }) })); setOpen(undefined); toast('Đã lưu chi nhánh'); };
  const drop = (b: Branch) => count(b.id) || store.branches.length === 1 ? ask({ title: 'Chưa xóa được chi nhánh', text: count(b.id) ? <><b>{b.name}</b> đang có {count(b.id)} tài khoản làm việc. Chuyển các tài khoản này trước.</> : 'Cửa hàng phải có ít nhất một chi nhánh.', yes: 'Đã hiểu', run: () => {} }) : ask({ title: 'Xóa chi nhánh?', text: <><b>{b.name}</b> sẽ bị xóa và không khôi phục được.</>, yes: 'Xóa', run: () => { store.act(`Xóa chi nhánh ${b.name}`, (s) => ({ branches: s.branches.filter((x) => x.id !== b.id) })); toast('Đã xóa chi nhánh'); } });
  return <><div className="bar title"><h2>Quản lý chi nhánh</h2><button type="button" className="btn" onClick={() => edit({ id: newId(), name: '' })}><Icon name="add" />Thêm chi nhánh</button></div>
    <div className="table places"><div className="tr th"><span>Tên chi nhánh</span><span>Tài khoản</span><span>Thao tác</span></div>{store.branches.map((b) => <div key={b.id} className="tr"><span>{b.name}</span><span>{count(b.id)}</span><span className="tools"><button type="button" className="square" aria-label={`Sửa ${b.name}`} onClick={() => edit(b)}><Icon name="edit" /></button><button type="button" className="square" aria-label={`Xóa ${b.name}`} onClick={() => drop(b)}><Icon name="trash" /></button></span></div>)}</div>
    {open && <Dialog title={open.name ? 'Sửa chi nhánh' : 'Thêm chi nhánh'} onClose={() => setOpen(undefined)} footer={<Buttons onNo={() => setOpen(undefined)} onYes={save} />}><div className="fields"><label className={error ? 'bad' : ''}>Tên chi nhánh<input autoFocus value={name} maxLength={60} placeholder="Bắt buộc" onChange={(e) => { setName(e.target.value); setError(''); }} />{error && <em role="alert">{error}</em>}</label></div></Dialog>}</>;
}

function Log({ store }: { store: Store }) {
  return <><div className="bar title"><h2>Lịch sử thao tác</h2></div><div className="table log"><div className="tr th"><span>Thời gian</span><span>Nội dung</span></div>{store.log.map((l) => <div key={l.at + l.text} className="tr"><span>{new Date(l.at).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric' })}</span><span>{l.text}</span></div>)}{store.log.length === 0 && <p className="empty">Chưa có thao tác nào</p>}</div></>;
}
