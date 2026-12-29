import { useState } from "react";
import { Note } from "tonal";
import { transposeChord } from "../theory/transpose";
import { FluteStrip } from "./Extras";
import { NOTES, barreFrets, bassNote, inversions, rankFlutes } from "../theory/instruments";

function Fretboard({ capo }: { capo: number }) {
  return (
    <svg viewBox="0 0 260 44" width="100%" role="img" aria-label={capo ? `Capo on fret ${capo}` : "No capo"}>
      {[4, 11, 18, 25, 32, 39].map((y) => <line key={y} x1="0" x2="260" y1={y} y2={y} stroke="#B4C0BE" strokeWidth=".6" />)}
      {Array.from({ length: 14 }, (_, i) => <line key={i} x1={i * 20} x2={i * 20} y1="4" y2="39" stroke="#354B53" strokeWidth="2" />)}
      {[3, 5, 7, 9, 12].map((f) => <circle key={f} cx={f * 20 - 10} cy="21.5" r="2.5" fill="#F5E9D3" />)}
      {capo > 0 && <rect x={capo * 20 - 13} y="1" width="7" height="42" rx="3" fill="#75B5B0" />}
    </svg>
  );
}

function Piano({ notes }: { notes: string[] }) {
  let last = -1;
  const lit = notes.map((n) => {
    let key = Note.chroma(n)!;
    while (key <= last) key += 12;
    last = key;
    return key % 24;
  });
  const whites = [0, 2, 4, 5, 7, 9, 11];
  const keys = Array.from({ length: 24 }, (_, i) => i);
  const x = (i: number) => Math.floor(i / 12) * 7 + whites.filter((w) => w < i % 12).length;
  return (
    <svg viewBox="0 0 280 80" width="100%" role="img" aria-label={`Keys ${notes.join(" ")}`}>
      {[true, false].flatMap((white) =>
        keys.filter((i) => whites.includes(i % 12) === white).map((i) => (
          <rect key={i} x={white ? x(i) * 20 : x(i) * 20 - 6} width={white ? 20 : 12} height={white ? 80 : 48}
            fill={lit.includes(i) ? "#75B5B0" : white ? "#F5E9D3" : "#0d181d"} stroke="#354B53" />
        )),
      )}
    </svg>
  );
}

const OWNED = ["C", "C#", "E", "F", "F bass", "F#", "G#", "A", "A#"];

export default function InstrumentViews({ chords, songKey }: { chords: string[]; songKey: string }) {
  const [view, setView] = useState("Guitar");
  const [tuning, setTuning] = useState(0);
  const [capo, setCapo] = useState(0);
  const [flutes, setFlutes] = useState(OWNED);
  const [picked, setPicked] = useState("");
  const [turn, setTurn] = useState(0);
  const chord = chords.includes(picked) ? picked : (chords[0] ?? "");
  const voicings = inversions(chord);

  const toggle = (f: string) =>
    setFlutes(flutes.includes(f) ? flutes.filter((x) => x !== f) : [...flutes, f]);

  return (
    <section className="desk" data-view={view}>
      <h2>Arrangement desk</h2>
      <p className="note" key={songKey}>Arranged in {songKey}</p>
      {["Guitar", "Keyboard", "Flute"].map((v) => (
        <button key={v} onClick={() => setView(v)} disabled={v === view}>{v}</button>
      ))}

      {view === "Guitar" && (
        <>
          <p>
            <select value={tuning} onChange={(e) => setTuning(Number(e.target.value))}>
              <option value={0}>Standard tuning</option>
              <option value={-1}>Half step down</option>
            </select>{" "}
            Capo <input type="number" min={0} max={11} value={capo} onChange={(e) => setCapo(Number(e.target.value))} />
          </p>
          <Fretboard capo={capo} />
          <table>
            <thead><tr><th>Shape</th><th>Sounds</th><th>6th</th><th>5th</th></tr></thead>
            <tbody>
              {chords.map((c) => {
                const f = barreFrets(c, tuning, capo);
                return f && (
                  <tr key={c}>
                    <td>{transposeChord(c, NOTES[(capo + tuning + 12) % 12], "C")}</td>
                    <td><b>{c}</b></td><td>{f.eShape}</td><td>{f.aShape}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="muted">Barre root frets, counted from the capo.</p>
        </>
      )}

      {view === "Keyboard" && (
        <>
          <select aria-label="Chord" value={chord} onChange={(e) => { setPicked(e.target.value); setTurn(0); }}>
            {chords.map((c) => <option key={c}>{c}</option>)}
          </select>
          {voicings.length > 0 ? (
            <>
              <Piano notes={voicings[turn % voicings.length]} />
              <p className="muted">Bass {bassNote(chord)}</p>
              {voicings.map((n, i) => (
                <button key={i} className={i === turn ? "voicing primary" : "voicing"} onClick={() => setTurn(i)}>
                  <span>{i ? `Inversion ${i}` : "Root position"}</span><span>{n.join(" – ")}</span>
                </button>
              ))}
            </>
          ) : <p className="muted">{chord ? "Chord type not recognised." : "Choose a song with chords."}</p>}
        </>
      )}

      {view === "Flute" && (
        <>
          <p>Flutes you have:</p>
          {OWNED.map((f) => (
            <label key={f}>
              <input type="checkbox" checked={flutes.includes(f)} onChange={() => toggle(f)} />{f}{" "}
            </label>
          ))}
          <p>For {songKey} major:</p>
          {rankFlutes(songKey, flutes).slice(0, 1).map((r) => <FluteStrip key={r.flute + songKey} {...r} />)}
          <ol>
            {rankFlutes(songKey, flutes).slice(0, 4).map((r) => (
              <li key={r.flute}>
                {r.flute} flute: {r.halfHoled.length ? `half-hole ${r.halfHoled.join(", ")}` : "no half holes"}
              </li>
            ))}
          </ol>
        </>
      )}
    </section>
  );
}
