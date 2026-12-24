export default function Logo({ tone = 'dark', compact = false }) {
  return (
    <span className={`logo logo--${tone}`}>
      <span className="logo__tile" aria-hidden="true">
        <svg viewBox="0 0 32 32" width="26" height="26">
          <path d="M7 5h19v6H15v3h9v6h-9v7H7z" fill="currentColor" />
          <rect x="22" y="21" width="4" height="6" fill="var(--logo-accent, #1a6fff)" />
        </svg>
      </span>
      {!compact && (
        <>
          <span className="logo__word">FLX</span>
          <span className="logo__tag">Client</span>
        </>
      )}
    </span>
  );
}
