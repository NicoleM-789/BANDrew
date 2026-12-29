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
          <dt>Credits</dt>
          <dd>Conceived, designed and developed independently, with AI-assisted coding.</dd>
          <dt>Built with</dt>
          <dd>React, TypeScript, Vite and Tonal.js</dd>
          <dt>Your songs</dt>
          <dd>Stored in this browser. Export a backup to keep them safe.</dd>
        </dl>
      </article>
    </>
  );
}