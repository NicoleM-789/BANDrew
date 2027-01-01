import ChordSheet from "./components/ChordSheet";
import Record from "./components/Record";
import Setlists from "./components/Setlists";
import "./styles.css";
import "./skin.css";
import "./refine.css";
import { Backdrop, Icon } from "./components/Icons";
import { Dial, EmptyBook } from "./components/Extras";
import { useEffect, useState } from "react";
import { toSharp, transposeChord } from "./theory/transpose";
import { parseSheet } from "./import/parseSheet";
import InstrumentViews from "./components/InstrumentViews";
import DataTools, { exportSong } from "./components/DataTools";
import { deleteSong, listSongs, saveSong, type Song } from "./storage/songs";
import About from "./components/About";
import Notes from "./components/Notes";
import type { Note } from "./storage/notes";
import AutoScroll from "./components/AutoScroll";

const KEYS = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];

const newSong = (): Song => ({
  id: Date.now().toString(), title: "", artist: "", sheet: "", originalKey: "G", performanceKey: "G",
});

export default function App() {
  const [songs, setSongs] = useState<Song[]>([]);
  const [song, setSong] = useState<Song>(newSong);
  const [status, setStatus] = useState("");
  const [query, setQuery] = useState("");

  const [tab, setTab] = useState("Songbook");
  const [last, setLast] = useState(() => { try { return localStorage.getItem("bandrew-last"); } catch { return null; } });
  const [screen, setScreen] = useState<"list" | "view" | "edit" | "stage">("list");

  const refresh = () => listSongs().then(setSongs).catch(() => setStatus("Could not load songs"));
  useEffect(() => { refresh(); }, []);

  const change = (part: Partial<Song>) => {
    setSong({ ...song, ...part });
    setStatus("Not saved");
  };

  const save = async () => {
    if (!song.title.trim()) return setStatus("Add a title first");
    try {
      await saveSong(song);
      await refresh();
      setStatus("Saved");
      setScreen("view");
    } catch {
      setStatus("Save failed");
    }
  };

  const remove = async () => {
    if (!confirm("Delete this song?")) return;
    await deleteSong(song.id);
    await refresh();
    setSong(newSong());
    setStatus("");
    setScreen("list");
  };
  const saveNotes = async (notes: Note[]) => {
    const stored = songs.find((s) => s.id === song.id);
    if (stored) { await saveSong({ ...stored, notes }); await refresh(); }
    setSong((current) => ({ ...current, notes }));
  };

  const open = (s: Song) => { setLast(s.id); try { localStorage.setItem("bandrew-last", s.id); } catch { /* optional */ } setSong(s); setStatus(""); setTab("Songbook"); setScreen("view"); };
  const create = () => { setSong(newSong()); setStatus(""); setTab("Songbook"); setScreen("edit"); };

  // key changes on a saved song are stored straight away
  const playIn = async (key: string) => {
    const next = { ...song, performanceKey: key };
    setSong(next);
    if (songs.some((s) => s.id === next.id)) { await saveSong(next); await refresh(); }
  };
  const step = (n: number) => playIn(KEYS[(KEYS.indexOf(toSharp(song.performanceKey)) + n + 12) % 12]);

  const picker = (label: string, field: "originalKey" | "performanceKey") => (
    <label>
      {label}{" "}
      <select value={toSharp(song[field])} onChange={(e) => change({ [field]: e.target.value })}>
        {KEYS.map((k) => <option key={k}>{k}</option>)}
      </select>{" "}
    </label>
  );

  const chords = [...new Set(parseSheet(song.sheet).flatMap((line) =>
    line.type === "lyric"
      ? line.chords.map((c) => transposeChord(c.symbol, song.originalKey, song.performanceKey))
      : [],
  ))];

  if (screen === "stage")
    return (
      <main className="stage">
        <header>
          <h2>{song.title} · {song.performanceKey}</h2>
          <button onClick={() => setScreen("view")}>Exit</button>
        </header>
        <ChordSheet song={song} />
        <AutoScroll />
      </main>
    );

  const keyBar = (
    <div className="row">
      <button onClick={() => step(-1)} aria-label="Down a semitone">−</button>
      <select className="key" aria-label="Play in" value={toSharp(song.performanceKey)} onChange={(e) => playIn(e.target.value)}>
        {KEYS.map((k) => <option key={k}>{k}</option>)}
      </select>
      <button onClick={() => step(1)} aria-label="Up a semitone">+</button>
      <Dial note={toSharp(song.performanceKey)} />
      <span className="muted">Original {song.originalKey}</span>
    </div>
  );

    return (
    <>
      <Backdrop />
      <header className="top">
        <div className="logo"><Record size={34} disc /><h2>BANDrew</h2></div>
      </header>
      <main>
        {tab === "Songbook" && screen === "list" && (
          <>
            <div className="hero">
              <div>
                <h1>Your songbook</h1>
                <p className="muted">The songs you keep coming back to. {songs.length} tracks.</p>
              </div>
              <Record size={150} />
            </div>
            <DataTools songs={songs} onChange={refresh}>
              <button className="new" onClick={create}>+ New song</button>
            </DataTools>
            <input type="search" placeholder="Search songs, artists or keys" value={query} onChange={(e) => setQuery(e.target.value)} />
            <div className="sheet">
              {!songs.length && <EmptyBook onAdd={create} />}
              <div className="item head"><span>Song / artist</span><span>Original</span><span>Play in</span></div>
              {songs
                .filter((s) => `${s.title} ${s.artist} ${s.performanceKey}`.toLowerCase().includes(query.trim().toLowerCase()))
                .map((s) => (
                  <button className="item" key={s.id} onClick={() => open(s)}>
                    <span><strong>{s.title}</strong><small>{s.artist}</small>{s.id === last && <em>Last opened</em>}</span>
                    <span>{s.originalKey}</span>
                    <mark className={`k${Math.max(0, KEYS.indexOf(toSharp(s.performanceKey))) % 4}`}>{s.performanceKey}</mark>
                  </button>
                ))}
            </div>
          </>
        )}

        {tab === "Songbook" && screen === "view" && (
          <>
            <div className="hero">
              <div>
                <h1>{song.title}</h1>
                <p className="muted">{song.artist}</p>
              </div>
              <Record size={96} />
            </div>
            <div className="row">
              <button className="primary" onClick={() => setScreen("stage")}>Performance mode</button>
              <button onClick={() => setScreen("edit")}>Edit song</button>
              <button onClick={() => exportSong(song)}>Export .cho</button>
              <button onClick={() => setScreen("list")}>Back</button>
            </div>
            <Notes key={song.id} notes={song.notes} onChange={saveNotes} />
            <div className="split">
              <aside>
                {keyBar}
                <InstrumentViews chords={chords} songKey={toSharp(song.performanceKey)} />
              </aside>
              <ChordSheet song={song} />
            </div>
          </>
        )}

        {tab === "Songbook" && screen === "edit" && (
          <>
            <h1>Edit song</h1>
            <input placeholder="Title" value={song.title} onChange={(e) => change({ title: e.target.value })} />
            <input placeholder="Artist" value={song.artist} onChange={(e) => change({ artist: e.target.value })} />
            <textarea rows={12} placeholder="Paste chords and lyrics" value={song.sheet} onChange={(e) => change({ sheet: e.target.value })} />
            <div className="row">{picker("Original key", "originalKey")}{picker("Play in", "performanceKey")}</div>
            <div className="row">
              <button className="primary" onClick={save}>Save song</button>
              <button onClick={() => { setSong(songs.find((s) => s.id === song.id) ?? newSong()); setScreen("list"); }}>Cancel</button>
              <button onClick={remove}>Delete</button>
              <Notes key={song.id} notes={song.notes} onChange={saveNotes} />
              <span className="muted">{status}</span>
            </div>
          </>
        )}

        {tab === "Setlists" && <Setlists songs={songs} onOpen={open} onImported={refresh} />}

        {tab === "Instruments" && (
          <>
            <h1>Instruments</h1>
            <p className="muted">Check shapes, voicings and flutes before the count-in.</p>
            <select value={songs.some((s) => s.id === song.id) ? song.id : ""} onChange={(e) => setSong(songs.find((s) => s.id === e.target.value) ?? song)}>
              <option value="" disabled>Choose a song</option>
              {songs.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}
            </select>
            {keyBar}
            <InstrumentViews chords={chords} songKey={toSharp(song.performanceKey)} />
          </>
        )}

        {tab === "About" && <About onBack={() => setTab("Songbook")} />}
        {tab === "Songbook" && screen === "list" && (
          <button className="about-link" onClick={() => { setTab("About"); window.scrollTo(0, 0); }}>
            About / Credits
          </button>
        )}
      </main>
      <nav>
        <div className="brand">
          <Record size={44} disc />
          <h2>BANDrew</h2>
        </div>
        {["Songbook", "Setlists", "Instruments"].map((t) => (
          <button key={t} className={t === tab ? "active" : ""} onClick={() => { setTab(t); setScreen("list"); }}><Icon name={t} />{t}</button>
        ))}
        <div className="rotation">
          <p className="muted">In rotation</p>
          {songs.slice(0, 6).map((x) => (
            <button key={x.id} onClick={() => open(x)}><span>{x.title}</span><b>{x.performanceKey}</b></button>
          ))}
        </div>
      </nav>
    </>
  );
}