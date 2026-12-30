import { useEffect, useState, type ReactNode } from "react";
import { fromChordPro, parseBackup, toBackup, toChordPro } from "../storage/backup";
import { db, listSetlists, saveSetlist, saveSong, type Song } from "../storage/songs";

const MAX = 15 * 1024 * 1024;

function download(name: string, text: string) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

export const exportSong = (song: Song) =>
  download(`${song.title.replace(/[^\w -]/g, "") || "song"}.cho`, toChordPro(song));

export default function DataTools({ songs, onChange, children }: { songs: Song[]; onChange: () => void; children: ReactNode }) {
  const [message, setMessage] = useState("");
  // asks the browser not to clear our songs when space runs low
  useEffect(() => { navigator.storage?.persist?.(); }, []);

  const importFile = async (file?: File) => {
    if (!file) return;
    setMessage("Importing…");
    try {
      if (!/\.(json|cho|chopro|chordpro|pro)$/i.test(file.name)) throw new Error("Use a .json or .cho file");
      if (file.size > MAX) throw new Error("File is larger than 15 MB");
      const text = await file.text();
      const data = /\.json$/i.test(file.name)
        ? parseBackup(text)
        : { songs: [fromChordPro(text, Date.now().toString())], setlists: [] };
      // an older backup without notes must not wipe the ones saved here
      for (const s of data.songs) await saveSong({ ...s, notes: s.notes ?? songs.find((x) => x.id === s.id)?.notes });
      for (const l of data.setlists) await saveSetlist(l);
      onChange();
      setMessage(`Imported ${data.songs.length} songs and ${data.setlists.length} setlists`);
    } catch (e) {
      setMessage(`Import failed: ${e instanceof Error ? e.message : "unreadable file"}`);
    }
  };

  const exportAll = async () => {
    try {
      download("bandrew-backup.json", toBackup({ songs, setlists: await listSetlists() }));
      setMessage("Backup downloaded");
    } catch {
      setMessage("Export failed");
    }
  };

  const wipe = async () => {
    if (!confirm("Delete ALL songs and setlists on this device? Export a backup first.")) return;
    try {
      const d = await db();
      await d.clear("songs");
      await d.clear("setlists");
      localStorage.removeItem("bandrew-last");
      location.reload();
    } catch {
      setMessage("Delete failed");
    }
  };

  return (
    <>
      <div className="row">
        <label className="button">
          Import
          <input hidden type="file" accept=".json,.cho,.chopro,.chordpro,.pro"
            onChange={(e) => { importFile(e.target.files?.[0]); e.target.value = ""; }} />
        </label>
        <button onClick={exportAll}>Export</button>
        {children}
      </div>
      <p className="muted" role="status">{message}</p>
      <details>
        <summary>Manage data</summary>
        <button onClick={wipe}>Delete all data on this device</button>
      </details>
    </>
  );
}
