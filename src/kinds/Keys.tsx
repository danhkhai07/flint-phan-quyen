import type { Feature, Role } from '../data';
import { levelOf, levelsOf, type KindProps, type Matrix } from '../matrix';
import { Face, Thing, useMenu } from '../parts';

const TOOTH = 17; // how much deeper each level is cut

function Tooth({ m, role, f, onMenu }: { m: Matrix; role: Role; f: Feature; onMenu: (el: HTMLElement) => void }) {
  const levels = levelsOf(f), { level, exact } = levelOf(f, m.get(role, f)), at = levels.findIndex((l) => l.key === level.key);
  const pick = (i: number) => { const l = levels[Math.max(0, Math.min(levels.length - 1, i))]; if (l.mask !== m.get(role, f)) m.set(role, f, l.mask); };
  const pull = (e: React.PointerEvent) => {
    const y = e.clientY - e.currentTarget.getBoundingClientRect().top - 30; // the blade is 30px high
    const depth = Math.max(0, Math.min(3, Math.ceil(y / TOOTH)));
    pick(levels.findLastIndex((l) => l.key <= depth));
  };
  return <div className="tooth-cell">
    <div className="tooth" role="slider" tabIndex={role.locked ? -1 : 0} aria-label={`${role.name}, ${f.name}`} aria-valuemin={0} aria-valuemax={levels.length - 1} aria-valuenow={at} aria-valuetext={level.name} aria-disabled={role.locked}
      onPointerDown={(e) => { if (role.locked || e.button) return; e.currentTarget.setPointerCapture(e.pointerId); pull(e); }}
      onPointerMove={(e) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) pull(e); }}
      onKeyDown={(e) => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (d && !role.locked) { e.preventDefault(); pick(at + d); } }}>
      <i style={{ height: level.key * TOOTH }} />
    </div>
    <button type="button" className={'word' + (level.key ? '' : ' none')} disabled={role.locked} onClick={(e) => onMenu(e.currentTarget)}>{level.name}{exact ? '' : ' +'}</button>
  </div>;
}

/** Each role carries a key. The deeper a tooth is cut, the more that feature opens. */
export function Keys({ m }: KindProps) {
  const [menu, openMenu] = useMenu(m);
  return <><div className="scroller keys" style={{ '--n': m.features.length } as React.CSSProperties}>
    <div className="key-row key-heads"><span />{m.features.map((f) => <div key={f.id}><Thing f={f} size={52} /><b>{f.name}</b></div>)}<span /></div>
    {m.roles.map((r) => <div key={r.id} className={'key-row' + (r.locked ? ' locked' : '')}>
      <div className="bow"><span className="bow-ring"><Face role={r} size={46} /></span><b>{r.name}</b></div>
      {m.features.map((f) => <Tooth key={f.id} m={m} role={r} f={f} onMenu={(el) => openMenu(r, f, el)} />)}
      <span className="tip" />
    </div>)}
  </div>{menu}</>;
}
