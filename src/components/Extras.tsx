import { NOTES } from "../theory/instruments";

export function Dial({ note }: { note: string }) {
  return (
    <svg className="dial" width="56" height="56" viewBox="0 0 56 56" aria-hidden="true">
      {NOTES.map((n, i) => <line key={n} x1="28" y1="2" x2="28" y2="7" stroke="#E0D6C5" strokeWidth="2" transform={`rotate(${i * 30} 28 28)`} />)}
      <circle cx="28" cy="28" r="18" fill="#1D3039" stroke="#B6A1D8" strokeWidth="2" />
      <path className="needle" d="M28 28V13" stroke="#EF987D" strokeWidth="4" strokeLinecap="round" style={{ transform: `rotate(${NOTES.indexOf(note) * 30}deg)` }} />
    </svg>
  );
}

export function EmptyBook({ onAdd }: { onAdd: () => void }) {
  return (
    <div className="empty">
      <svg viewBox="0 0 220 120" width="220" aria-hidden="true">
        <path d="M110 25C85 8 45 10 20 20v85c25-10 65-12 90 5 25-17 65-15 90-5V20c-25-10-65-12-90 5Z" fill="#F5E9D3" stroke="#253039" strokeWidth="2" />
        <path d="M110 25v85M35 40h55M35 52h55M35 64h55M35 76h55" stroke="#D4AFC1" strokeWidth="2" fill="none" />
        <g fill="#253039"><ellipse cx="140" cy="76" rx="9" ry="6" /><ellipse cx="170" cy="68" rx="9" ry="6" /></g>
        <path d="M148 76V42l30-8v34" stroke="#253039" strokeWidth="3" fill="none" />
      </svg>
      <p>Page one is blank. What will you play first?</p>
      <button className="new" onClick={onAdd}>Add your first song</button>
    </div>
  );
}

export function FluteStrip({ flute, halfHoled }: { flute: string; halfHoled: string[] }) {
  const sa = NOTES.indexOf(flute.split(" ")[0]);
  const open = [0, 2, 4, 6, 7, 9, 11];
  return (
    <>
      <p className="muted">{flute} flute, one octave from Sa. Filled: open fingering. Outlined: half hole needed.</p>
      <div className="strip">
        {NOTES.map((_, i) => {
          const note = NOTES[(sa + i) % 12];
          return <span key={i} className={halfHoled.includes(note) ? "half" : open.includes(i) ? "on" : ""}>{note}</span>;
        })}
      </div>
    </>
  );
}
