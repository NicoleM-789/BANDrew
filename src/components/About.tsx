import Record from "./Record";

export default function About({ onBack }: { onBack: () => void }) {
  return (
    <>
      <button onClick={onBack}>← Back to the music</button>
      <article className="sheet sleeve">
        <Record size={96} disc />
        <p className="liner">Liner notes</p>
        <h1>BANDrew</h1>
        <p className="byline">
        <strong>Created by Nicole Mathew</strong>
        </p>
        <p>A rehearsal workspace for small bands: chord sheets, keys, instruments and setlists in one place.</p>
        <dl>
          <dt>Built with</dt>
          <dd>React, TypeScript, Vite and Tonal.js</dd>
          <dt>Your songs</dt>
          <dd>Stored in this browser. Export a backup to keep them safe.</dd>
          <dt>A note on the music</dt>
          <dd>
            BANDrew is a personal music organisation and rehearsal utility. Users are responsible for ensuring they have the rights to content they upload, store or share.
          </dd>
        </dl>
      </article>
    </>
  );
}