const PATHS: Record<string, string> = {
  Songbook: "M9 18V5l11-2v13 M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0 M20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0",
  Setlists: "M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z",
  Instruments: "M5 3v18 M12 3v18 M19 3v18 M2 15h6 M9 8h6 M16 13h6",
  Guitar: "M11 13l9-9 M17 3l4 4 M11 10c-2-2-5 0-5 2-3 0-4 3-2 6s6 4 7 0c3 0 4-3 2-4z",
  Keyboard: "M3 5h18v14H3z M9 5v14 M15 5v14 M8 5v8h2V5 M14 5v8h2V5",
  Flute: "M3 21L21 3 M8 14l.1 0 M11 11l.1 0 M14 8l.1 0",
};

export const Icon = ({ name }: { name: string }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={PATHS[name]} />
  </svg>
);

export const Backdrop = () => (
  <div className="backdrop" aria-hidden="true">
    <svg className="b1" viewBox="0 0 200 90">
      {[20, 32, 44, 56, 68].map((y) => <path key={y} d={`M0 ${y}q50-8 100 0t100 0`} />)}
      <path d="M30 29C30 14 58 14 58 31C58 50 42 62 22 69" strokeWidth="2.5" />
      <circle cx="31" cy="29" r="4" fill="#75B5B0" />
      <circle cx="66" cy="22" r="2.5" fill="#75B5B0" />
      <circle cx="66" cy="34" r="2.5" fill="#75B5B0" />
    </svg>
    <svg className="b2" viewBox="0 0 80 100">
      <path d="M10 25h60M10 40h60M10 55h60M10 70h60M10 85h60M10 25v60M22 25v60M34 25v60M46 25v60M58 25v60M70 25v60" />
      <circle cx="22" cy="48" r="4" /><circle cx="34" cy="62" r="4" /><circle cx="46" cy="62" r="4" />
      <text x="30" y="16">Em</text>
    </svg>
    <svg className="b3" viewBox="0 0 140 60">
      <path d="M0 0h140v60H0zM20 0v60M40 0v60M60 0v60M80 0v60M100 0v60M120 0v60M16 0v35h8V0M36 0v35h8V0M76 0v35h8V0M96 0v35h8V0M116 0v35h8V0" />
    </svg>
    <svg className="b4" viewBox="0 0 80 80">
      <text x="5" y="40">♪</text><text x="50" y="72">♫</text><text x="55" y="22">♩</text>
    </svg>
  </div>
);
