import { useState } from "react";
import { CATEGORIES, type Note } from "../storage/notes";
import "../notes.css";

export default function Notes({ notes = [], onChange }: { notes?: Note[]; onChange: (n: Note[]) => Promise<unknown> }) {
  const [draft, setDraft] = useState<Note | null>(null);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);

  const commit = async (next: Note[]) => {
    try {
      await onChange(next);
      setDraft(null);
      setError("");
    } catch {
      setError("Could not save the note. Please try again.");
    }
  };

  const save = () => {
    if (!draft) return;
    if (!draft.content.trim()) return setError("Write something in the note first.");
    const note = { ...draft, custom: draft.category === "Custom" ? draft.custom?.trim() : undefined };
    commit(notes.some((n) => n.id === note.id) ? notes.map((n) => (n.id === note.id ? note : n)) : [...notes, note]);
  };

  const edit = (part: Partial<Note>) => setDraft((d) => d && { ...d, ...part });

  const close = () => { setOpen(false); setDraft(null); setError(""); };

  if (!open)
    return (
      <button className="sticky-tab" onClick={() => setOpen(true)} aria-label={`Rehearsal notes (${notes.length})`}>
        Notes{notes.length > 0 && <b>{notes.length}</b>}
      </button>
    );

  return (
    <div className="overlay" onClick={(e) => e.target === e.currentTarget && !draft && close()} onKeyDown={(e) => e.key === "Escape" && close()}>
    <section className="notebook" role="dialog" aria-modal="true" aria-label="Rehearsal notes">
      <button className="close" onClick={close} aria-label="Close notes" autoFocus>✕</button>
      <h2>Rehearsal notes</h2>
      {!notes.length && !draft && <p>No notes yet. Jot down anything to remember at practice.</p>}

      {notes.filter((n) => n.id !== draft?.id).map((n) => (
        <article key={n.id}>
          <span className={`tag ${n.category}`}>{n.custom || n.category}</span>
          {n.title && <h3>{n.title}</h3>}
          <p className="body">{n.content}</p>
          <button onClick={() => { setDraft(n); setError(""); }}>Edit</button>
          <button onClick={() => confirm("Delete this note?") && commit(notes.filter((x) => x.id !== n.id))}>Delete</button>
        </article>
      ))}

      {draft ? (
        <div className="editor">
          <div className="chips" role="group" aria-label="Category">
            {CATEGORIES.map((c) => (
              <button key={c} className={`tag ${c}`} aria-pressed={draft.category === c} onClick={() => edit({ category: c })}>{c}</button>
            ))}
          </div>
          {draft.category === "Custom" && (
            <input placeholder="Category name" value={draft.custom ?? ""} onChange={(e) => edit({ custom: e.target.value })} />
          )}
          <input placeholder="Title (optional)" value={draft.title} onChange={(e) => edit({ title: e.target.value })} />
          <textarea rows={4} placeholder="Your note" value={draft.content} onChange={(e) => edit({ content: e.target.value })} />
          <div className="row">
            <button className="primary" onClick={save}>Save note</button>
            <button onClick={() => { setDraft(null); setError(""); }}>Cancel</button>
          </div>
        </div>
      ) : (
        <button className="primary" onClick={() => setDraft({ id: `${Date.now()}`, category: "General", title: "", content: "" })}>
          + Add note
        </button>
      )}
      {error && <p role="alert">{error}</p>}
    </section>
    </div>
  );
}
