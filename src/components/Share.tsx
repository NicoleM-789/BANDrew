import { useState } from "react";
import { coverFile, fileName, makeZip, planImport, readZip, writeImport, type Bundle } from "../export/bundle";
import { listSetlists, listSongs, type Setlist, type Song } from "../storage/songs";
import "../export.css";

function download(name: string, data: Uint8Array, type: string) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([data as BlobPart], { type }));
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

export function ExportMenu({ list, songs }: { list: Setlist; songs: Song[] }) {
  const [status, setStatus] = useState("");
  const art = coverFile(list.cover);
  const base = "BANDrew_" + fileName(list.name);
  const run = async (job: () => unknown) => {
    setStatus("Preparing…");
    try { await job(); setStatus("Downloaded"); } catch { setStatus("Export failed. Please try again."); }
  };
  const pdf = (sheets: boolean) => run(async () => {
    const { makePdf } = await import("../export/pdf");
    makePdf(list, songs, sheets).save(base + ".pdf");
  });

  return (
    <details className="sleeve-menu">
      <summary>Export &amp; share</summary>
      <button onClick={() => pdf(false)}>PDF: tracklist only</button>
      <button onClick={() => pdf(true)}>PDF: with chord sheets</button>
      <button onClick={() => run(() => download(base + ".zip", makeZip(list, songs), "application/zip"))}>Setlist ZIP (to share)</button>
      <button disabled={!art} onClick={() => art && run(() => download(`${base}_${art.name}`, art.bytes, art.type))}>Cover image</button>
      <p role="status">{status}</p>
    </details>
  );
}

export function ImportSetlist({ onDone }: { onDone: () => void }) {
  const [bundle, setBundle] = useState<Bundle | null>(null);
  const [status, setStatus] = useState("");

  const pick = async (file?: File) => {
    if (!file) return;
    setStatus("Reading…");
    try {
      setBundle(readZip(new Uint8Array(await file.arrayBuffer())));
      setStatus("");
    } catch (e) {
      setStatus(e instanceof Error ? e.message : "Could not read that file");
    }
  };

  const confirmImport = async () => {
    if (!bundle) return;
    try {
      const plan = planImport(bundle, await listSongs(), await listSetlists());
      await writeImport(plan);
      setStatus(`Imported “${plan.setlist.name}”: ${plan.added.length} new songs`);
      setBundle(null);
      onDone();
    } catch {
      setStatus("Import failed. Nothing was saved.");
    }
  };

  return (
    <>
      <label className="button">
        Import setlist
        <input hidden type="file" accept=".zip" onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ""; }} />
      </label>
      <p className="muted" role="status">{status}</p>
      {bundle && (
        <div className="sheet preview">
          {bundle.setlist.cover && <img src={bundle.setlist.cover} alt="Cover" />}
          <h2>{bundle.setlist.name}</h2>
          <ol>{bundle.songs.map((s, i) => <li key={i}>{s.title} {s.artist && `– ${s.artist}`} ({s.performanceKey})</li>)}</ol>
          <p>Songs you already have are reused. Nothing is overwritten.</p>
          <div className="row">
            <button className="lilac" onClick={confirmImport}>Add to my setlists</button>
            <button onClick={() => setBundle(null)}>Cancel</button>
          </div>
        </div>
      )}
    </>
  );
}
