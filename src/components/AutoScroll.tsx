import { useEffect, useState } from "react";

const DEFAULT_SECONDS = 150;

export default function AutoScroll() {
  const [playing, setPlaying] = useState(false);
  const [seconds, setSeconds] = useState(DEFAULT_SECONDS); // time for the whole song

  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    let last = performance.now();
    let position = window.scrollY;

    const tick = (now: number) => {
      const distance = document.documentElement.scrollHeight - window.innerHeight;
      // if you scrolled by hand, carry on from there
      if (Math.abs(window.scrollY - position) > 3) position = window.scrollY;
      position += (distance / seconds) * Math.min((now - last) / 1000, 0.1);
      last = now;
      window.scrollTo(0, position);
      if (position >= distance) setPlaying(false);
      else frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, seconds]);

  const time = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

  return (
    <div className="autoscroll">
      <button onClick={() => setSeconds((s) => Math.min(s + 15, 480))} aria-label="Slower">−</button>
      <button className="primary" onClick={() => setPlaying((p) => !p)}>{playing ? "Pause" : "Scroll"}</button>
      <button onClick={() => setSeconds((s) => Math.max(s - 15, 45))} aria-label="Faster">+</button>
      <span>{time}</span>
    </div>
  );
}