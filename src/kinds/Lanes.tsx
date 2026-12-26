import { useLayoutEffect, useRef, useState } from 'react';
import type { Feature, Role } from '../data';
import { levelOf, levelsOf, type KindProps } from '../matrix';
import { Face, Thing, useMenu } from '../parts';

const NAMES = ['Không vào được', 'Chỉ xem', 'Được sửa', 'Toàn quyền'];
type Drag = { id: string; x: number; y: number; dx: number; dy: number; over: number };

/** Roles stand in the lane of what they may do. Drag one to another lane, or press it for single actions. */
export function Lanes({ m }: KindProps) {
  const [menu, openMenu] = useMenu(m);
  const [drag, setDrag] = useState<Drag>();
  const root = useRef<HTMLDivElement>(null), spots = useRef(new Map<string, DOMRect>()), moved = useRef(false);

  useLayoutEffect(() => { // people slide to their new place
    if (drag) return;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const next = new Map<string, DOMRect>(), base = root.current!.getBoundingClientRect();
    for (const el of root.current!.querySelectorAll<HTMLElement>('[data-man]')) {
      const b = el.getBoundingClientRect(), r = new DOMRect(b.x - base.x, b.y - base.y), was = spots.current.get(el.dataset.man!);
      next.set(el.dataset.man!, r);
      if (was && !still && (Math.abs(was.x - r.x) > 1 || Math.abs(was.y - r.y) > 1)) el.animate([{ transform: `translate(${was.x - r.x}px,${was.y - r.y}px)` }, { transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.16,1,.3,1)' });
    }
    spots.current = next;
  });

  const laneAt = (f: Feature, x: number, y: number) => {
    const lane = document.elementsFromPoint(x, y).find((e): e is HTMLElement => e.matches('[data-lane]'));
    return lane?.dataset.feature === f.id && levelsOf(f).some((l) => l.key === Number(lane.dataset.lane)) ? Number(lane.dataset.lane) : -1;
  };
  const man = (role: Role, f: Feature) => {
    const id = `${role.id}-${f.id}`, d = drag?.id === id ? drag : undefined;
    const { exact, level } = levelOf(f, m.get(role, f)), levels = levelsOf(f);
    return <button key={role.id} type="button" data-man={id} disabled={role.locked} className={'man' + (d ? ' held' : '')} style={d && { transform: `translate(${d.dx}px,${d.dy}px) scale(1.06)` }} aria-label={`${role.name}, ${f.name}: ${level.name}`}
      onPointerDown={(e) => { if (e.button) return; moved.current = false; e.currentTarget.setPointerCapture(e.pointerId); setDrag({ id, x: e.clientX, y: e.clientY, dx: 0, dy: 0, over: -1 }); }}
      onPointerMove={(e) => { if (!d) return; const dx = e.clientX - d.x, dy = e.clientY - d.y; if (Math.hypot(dx, dy) > 5) moved.current = true; if (moved.current) setDrag({ ...d, dx, dy, over: laneAt(f, e.clientX, e.clientY) }); }}
      onPointerUp={(e) => { if (!d) return; const b = e.currentTarget.getBoundingClientRect(), base = root.current!.getBoundingClientRect(); spots.current.set(id, new DOMRect(b.x - base.x, b.y - base.y)); const to = levels.find((l) => l.key === d.over); if (moved.current && to && to.key !== level.key) m.set(role, f, to.mask); setDrag(undefined); }}
      onPointerCancel={() => setDrag(undefined)}
      onKeyDown={(e) => { const s = { ArrowRight: 1, ArrowLeft: -1 }[e.key], to = s && levels[levels.indexOf(levels.find((l) => l.key === level.key)!) + s]; if (to) m.set(role, f, to.mask); }}
      onClick={(e) => { if (!moved.current) openMenu(role, f, e.currentTarget); }}>
      <Face role={role} size={30} /><span>{role.name}{exact ? '' : ' +'}</span></button>;
  };
  return <><div className="lanes" ref={root}>
    <div className="lane-row lane-heads"><span />{NAMES.map((n) => <b key={n}>{n}</b>)}</div>
    {m.features.map((f) => { const can = levelsOf(f).map((l) => l.key as number);
      return <div key={f.id} className={'lane-row' + (drag?.id.endsWith('-' + f.id) && moved.current ? ' busy' : '')}>
        <span className="feature"><Thing f={f} size={48} /><b>{f.name}</b></span>
        {NAMES.map((n, i) => <div key={n} data-lane={i} data-feature={f.id} data-name={n} className={'lane' + (can.includes(i) ? '' : ' shut') + (drag?.id.endsWith('-' + f.id) && drag.over === i ? ' over' : '')}>
          {m.roles.filter((r) => levelOf(f, m.get(r, f)).level.key === i).map((r) => man(r, f))}</div>)}
      </div>; })}
  </div>{menu}</>;
}
