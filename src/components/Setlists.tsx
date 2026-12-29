import { useEffect, useState } from "react";
import { ExportMenu, ImportSetlist } from "./Share";
import Cropper from "./Cropper";
import { deleteSetlist, listSetlists, saveSetlist, type Setlist, type Song } from "../storage/songs";

const COLOURS = ["#75B5B0", "#EF987D", "#B6A1D8", "#D4AFC1"];

function Cover({ list }: { list: Setlist }) {
  if (list.cover) return <img className="cover" src={list.cover} alt="" />;
  return (
    <svg className="cover" viewBox="0 0 100 100" aria-hidden="true">
      <rect width="100" height="100" fill={COLOURS[Number(list.id) % COLOURS.length]} />
      {[46, 36, 26].map((r) => <circle key={r} cx="72" cy="72" r={r} fill="none" stroke="#14232B" strokeWidth="3" />)}
      <circle cx="72" cy="72" r="12" fill="#F5E9D3" />
    </svg>
  );
}

export default function Setlists({ songs, onOpen, onImported }: { songs: Song[]; onOpen: (s: Song) => void; onImported: () => void }) {
  const [lists, setLists] = useState<Setlist[]>([]);
  const [activeId, setActiveId] = useState("");
  const [query, setQuery] = useState("");
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");
  const [date, setDate] = useState(new Date().toLocaleDateString("en-CA"));
  const [error, setError] = useState("");
  const [picked, setPicked] = useState<ImageBitmap | null>(null);
  const refresh = () => listSetlists().then(setLists);
  useEffect(() => { refresh(); }, []);

  const active = lists.find((l) => l.id === activeId);
  const save = (list: Setlist) => saveSetlist(list).then(refresh);
  const inSet = active?.songIds.flatMap((id) => songs.find((s) => s.id === id) ?? []) ?? [];
  const setSongs = (next: Song[]) => active && save({ ...active, songIds: next.map((s) => s.id) });
  const shown = lists.filter((l) => l.name.toLowerCase().includes(query.trim().toLowerCase()));

  const create = () => {
    const id = Date.now().toString();
    save({ id, name: name.trim() || "Just for fun", date, songIds: [] });
    setActiveId(id);
    setAdding(false);
    setName("");
  };

  const upload = async (file?: File) => {
    if (!file || !active) return;
    try {
      setPicked(await createImageBitmap(file));
      setError("");
    } catch {
      setError("That image could not be used. Try a JPG or PNG.");
    }
  };

  if (active)
    return (
      <>
        <button onClick={() => { setActiveId(""); setError(""); setPicked(null); }}>All setlists</button>
        <div className="hero">
          <div><h1>{active.name}</h1><p className="muted">{active.date}</p></div>
          <div className="thumb"><Cover list={active} /></div>
        </div>
        <div className="row">
          <label className="button">
            Change cover
            <input hidden type="file" accept="image/*" onChange={(e) => { upload(e.target.files?.[0]); e.target.value = ""; }} />
          </label>
          {active.cover && <button onClick={() => save({ ...active, cover: undefined })}>Remove cover</button>}
        </div>
        {error && <p role="alert">{error}</p>}
        {picked && (
          <Cropper image={picked} onCancel={() => setPicked(null)}
            onSave={(cover) => { save({ ...active, cover }); setPicked(null); }} />
        )}
        <ExportMenu key={active.id} list={active} songs={inSet} />
        <div className="sheet">
          {!inSet.length && <p>No songs in this set yet. Add some below.</p>}
          {inSet.map((s, i) => (
            <div className="item track" key={s.id}>
              <button className="link" onClick={() => onOpen(s)}>{i + 1}. {s.title}</button>
              <span>{s.performanceKey}</span>
              <button className="link" disabled={!i} aria-label="Move up"
                onClick={() => setSongs(inSet.map((x, j) => (j === i - 1 ? s : j === i ? inSet[i - 1] : x)))}>↑</button>
              <button className="link" onClick={() => setSongs(inSet.filter((x) => x !== s))}>Remove</button>
            </div>
          ))}
        </div>
        <div className="row">
          {songs.filter((s) => !inSet.includes(s)).map((s) => (
            <button key={s.id} onClick={() => setSongs([...inSet, s])}>+ {s.title}</button>
          ))}
        </div>
        <button onClick={() => confirm("Delete this setlist?") && deleteSetlist(active.id).then(refresh)}>Delete setlist</button>
      </>
    );

  return (
    <>
      <h1>Setlists</h1>
      <input type="search" placeholder="Search setlists" value={query} onChange={(e) => setQuery(e.target.value)} />
      <div className="row"><button className="lilac" onClick={() => setAdding(!adding)}>+ New setlist</button><ImportSetlist onDone={() => { refresh(); onImported(); }} /></div>
      {adding && (
        <div className="row">
          <input placeholder="Show or jam name" value={name} onChange={(e) => setName(e.target.value)} />
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          <button className="lilac" onClick={create}>Create</button>
        </div>
      )}
      {!lists.length && <p className="muted">Your shelf is empty. Make a setlist for your next show.</p>}
      {lists.length > 0 && !shown.length && <p className="muted">No setlist matches “{query}”.</p>}
      <div className="albums">
        {shown.map((l) => {
          const count = l.songIds.filter((id) => songs.some((s) => s.id === id)).length;
          return (
            <button className="album" key={l.id} onClick={() => setActiveId(l.id)}>
              <Cover list={l} />
              <strong>{l.name}</strong>
              <small>{count} {count === 1 ? "song" : "songs"} · {l.date}</small>
            </button>
          );
        })}
      </div>
    </>
  );
}
