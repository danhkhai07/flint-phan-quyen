import { useEffect, useRef, useState, type ComponentType, type ReactNode } from 'react';
import { ByRole } from './kinds/ByRole';
import { Compare } from './kinds/Compare';
import { Grid } from './kinds/Grid';
import { Keys } from './kinds/Keys';
import { Lanes } from './kinds/Lanes';
import { Signal } from './kinds/Signal';
import { Tiles } from './kinds/Tiles';
import { Words } from './kinds/Words';
import { useMatrix, type KindProps, type Matrix } from './matrix';
import { Icon } from './parts';

const box = (x: number, y: number, w: number, h: number, on = true, r = 1.5) => <rect key={`${x}-${y}`} x={x} y={y} width={w} height={h} rx={r} opacity={on ? 1 : 0.28} />;
const cells = (cols: number, rows: number, draw: (c: number, r: number) => ReactNode) => Array.from({ length: cols * rows }, (_, i) => draw(i % cols, Math.floor(i / cols)));

type Kind = { id: string; name: string; hint: string; touch?: string; view: ComponentType<KindProps>; art: ReactNode };
const KINDS: Kind[] = [
  { id: 'bang-tich', name: 'Bảng tích', hint: 'Giữ chuột và kéo để tích nhiều ô một lần.', touch: 'Vuốt ngang để xem các vai trò khác. Ô ở dòng đầu mỗi mục bật tắt hết mục đó.', view: Grid, art: cells(5, 4, (c, r) => box(8 + c * 9.5, 5 + r * 8, 6, 6, (c * 3 + r * 5) % 4 < 2 || c === 0)) },
  { id: 'cot-song', name: 'Cột sóng', hint: 'Càng nhiều vạch càng nhiều quyền. Bấm vào vạch để đổi mức, bấm vào chữ để chọn từng việc.', view: Signal, art: cells(3, 1, (c) => <g key={c}>{[0, 1, 2].map((i) => box(7 + c * 17 + i * 4.500, 26 - i * 8, 3.500, 8 + i * 8, i <= 2 - c))}</g>) },
  { id: 'o-gon', name: 'Ô gọn', hint: 'Thấy hết mọi quyền trên một màn hình. Bấm một thao tác để xem ai đang có.', view: Tiles, art: cells(3, 2, (c, r) => <g key={`${c}${r}`}>{cells(3, 2, (x, y) => box(6 + c * 18 + x * 5, 6 + r * 16 + y * 5.500, 4, 4, (x + y + c + r) % 3 > 0, 1))}</g>) },
  { id: 'vai-tro', name: 'Từng vai trò', hint: 'Chọn vai trò rồi chọn mức. Mở một mục để chọn từng việc.', view: ByRole, art: <>{[0, 1, 2].map((r) => box(5, 5 + r * 11, 14, 8, r === 1, 2))}{[0, 1, 2, 3].map((r) => box(24, 5 + r * 8, 30, 5, r !== 2, 2.500))}</> },
  { id: 'chia-khoa', name: 'Chìa khóa', hint: 'Mỗi vai trò cầm một chìa. Kéo răng xuống sâu hơn là mở thêm quyền.', view: Keys, art: <><path fillRule="evenodd" d="M13 7a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm-2 6.500a3.500 3.500 0 1 1 0 7 3.500 3.500 0 0 1 0-7Z" />{box(21, 12, 34, 7, true, 2)}{[4, 10, 2, 8].map((h, i) => box(26 + i * 7, 17, 5, h, true, 1))}</> },
  { id: 'keo-tha', name: 'Kéo thả', hint: 'Kéo vai trò sang cột khác để đổi mức. Bấm vào vai trò để chọn từng việc.', view: Lanes, art: <>{[0, 1, 2, 3].map((c) => box(5 + c * 13, 4, 11, 32, false, 3))}{[[0, 8], [1, 8], [1, 18], [3, 8], [2, 24]].map(([c, y]) => <circle key={`${c}${y}`} cx={10.500 + c * 13} cy={y + 2} r="3.800" />)}</> },
  { id: 'so-sanh', name: 'So sánh', hint: 'Đặt hai vai trò cạnh nhau, chép quyền sang bằng mũi tên.', view: Compare, art: <>{[16, 20, 9, 14].map((w, r) => <g key={r}>{box(27 - w, 5 + r * 8, w, 5)}{box(33, 5 + r * 8, [20, 12, 9, 22][r], 5, false)}</g>)}</> },
  { id: 'cau-chu', name: 'Câu chữ', hint: 'Đọc như lời nói. Bấm vào tên một mục trong câu để đổi.', view: Words, art: <>{[[5, 14, 1], [21, 32, 0], [5, 26, 0], [33, 20, 1], [5, 18, 1], [25, 24, 0], [5, 30, 0]].map(([x, w, on], i) => box(x, [6, 6, 14, 14, 22, 22, 30][i], w, 4, !!on, 2))}</> },
];

const COLORS = [['#226b4a', 'Xanh lá'], ['#1f5fb8', 'Xanh biển'], ['#0b7a75', 'Xanh ngọc'], ['#2b3850', 'Than']];
const read = () => KINDS.find((k) => k.id === location.hash.slice(1)) ?? KINDS[0];

export function App() {
  const m = useMatrix();
  const [kind, setKind] = useState(read);
  const [color, setColor] = useState(() => { try { return localStorage.getItem('flint-phan-quyen-mau') ?? COLORS[0][0]; } catch { return COLORS[0][0]; } });
  const [adding, setAdding] = useState(false);
  const [toast, setToast] = useState('');
  const strip = useRef<HTMLElement>(null);

  useEffect(() => { const f = () => setKind(read()); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);
  useEffect(() => { document.documentElement.style.setProperty('--accent', color); try { localStorage.setItem('flint-phan-quyen-mau', color); } catch { /* only for this visit */ } }, [color]);
  useEffect(() => { const s = strip.current!, on = s.querySelector<HTMLElement>('.on')!; s.scrollTo({ left: on.offsetLeft - s.clientWidth / 2 + on.offsetWidth / 2, behavior: 'smooth' }); }, [kind]);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(''), 2200); return () => clearTimeout(t); }, [toast]);

  const View = kind.view;
  return <>
    <header className="top">
      <img src="./flint.svg" alt="Flint" /><h1>Phân quyền</h1>
      <div className="colors" role="group" aria-label="Màu chính">{COLORS.map(([c, n]) => <button key={c} type="button" style={{ background: c }} aria-label={n} title={n} aria-pressed={c === color} onClick={() => setColor(c)} />)}</div>
      <button type="button" className="primary" onClick={() => setAdding(true)}><Icon name="add" />Thêm vai trò</button>
    </header>
    <nav className="strip" ref={strip} aria-label="Kiểu bảng">{KINDS.map((k) => <a key={k.id} href={'#' + k.id} className={k === kind ? 'on' : ''} aria-current={k === kind ? 'page' : undefined}><svg viewBox="0 0 60 40" fill="currentColor" aria-hidden="true">{k.art}</svg>{k.name}</a>)}</nav>
    <main><p className="hint">{(matchMedia('(pointer: coarse)').matches && kind.touch) || kind.hint}</p><View m={m} /></main>
    {m.changes.length > 0 && <SaveBar m={m} onSaved={() => setToast('Đã lưu quyền')} />}
    {toast && <div className="toast" role="status"><Icon name="approve" />{toast}</div>}
    {adding && <AddRole m={m} onClose={() => setAdding(false)} />}
  </>;
}

function SaveBar({ m, onSaved }: { m: Matrix; onSaved: () => void }) {
  const [open, setOpen] = useState(false);
  return <div className="save">
    {open && <ul>{m.changes.map((c) => <li key={c.role.id + (c.feature?.id ?? '')}><span><b>{c.role.name}</b>{c.feature && `, ${c.feature.name}`}: {c.text}</span><button type="button" className="soft" onClick={c.undo}>Hoàn lại</button></li>)}</ul>}
    <div><button type="button" className="count" aria-expanded={open} onClick={() => setOpen(!open)}><b key={m.changes.length}>{m.changes.length}</b> thay đổi<Icon name="down" size={16} /></button><button type="button" className="soft" onClick={m.cancel}>Bỏ hết</button><button type="button" className="primary" onClick={() => { m.save(); onSaved(); }}>Lưu</button></div>
  </div>;
}

function AddRole({ m, onClose }: { m: Matrix; onClose: () => void }) {
  const box = useRef<HTMLDialogElement>(null);
  const [name, setName] = useState(''), [from, setFrom] = useState(m.roles.find((r) => !r.locked)?.id ?? m.roles[0].id);
  const taken = m.roles.some((r) => r.name.toLowerCase() === name.trim().toLowerCase());
  useEffect(() => { box.current!.showModal(); }, []);
  return <dialog ref={box} onClose={onClose} onClick={(e) => { if (e.target === box.current) box.current!.close(); }}>
    <form onSubmit={(e) => { e.preventDefault(); if (!name.trim() || taken) return; m.addRole(name, from); box.current!.close(); }}>
      <h2>Thêm vai trò</h2>
      <label>Tên vai trò<input autoFocus value={name} maxLength={24} onChange={(e) => setName(e.target.value)} placeholder="Ví dụ: Trưởng ca" />{taken && <em>Đã có vai trò tên này.</em>}</label>
      <label>Bắt đầu với quyền của<select value={from} onChange={(e) => setFrom(e.target.value)}>{m.roles.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select></label>
      <footer><button type="button" className="soft" onClick={() => box.current!.close()}>Đóng</button><button className="primary" disabled={!name.trim() || taken}>Thêm vai trò</button></footer>
    </form>
  </dialog>;
}
