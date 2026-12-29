export default function Record({ size = 120, disc = false }: { size?: number; disc?: boolean }) {
  return (
    <svg width={size} height={size} viewBox={disc ? "8 16 92 92" : "0 0 120 120"} aria-hidden="true" style={{ flex: "none" }}>
      {!disc && <rect width="120" height="120" rx="10" fill="#1D3039" stroke="#354B53" />}
      <circle cx="54" cy="62" r="46" fill="#0d181d" />
      {[39, 32, 25].map((r) => <circle key={r} cx="54" cy="62" r={r} fill="none" stroke="#354B53" />)}
      <radialGradient id="silver" cx="35%" cy="30%" r="80%">
        <stop offset="0" stopColor="#F4F6F7" /><stop offset=".35" stopColor="#BFC4C6" /><stop offset="1" stopColor="#858E92" />
      </radialGradient>
      <circle cx="54" cy="62" r="17" fill="url(#silver)" />
      <circle cx="54" cy="62" r="3" fill="#F5E9D3" />
      {!disc && (
        <>
          <path d="M105 18 V55 L80 82" fill="none" stroke="#F5E9D3" strokeWidth="4" strokeLinecap="round" />
          <circle cx="105" cy="18" r="8" fill="#E9B44C" />
        </>
      )}
    </svg>
  );
}
