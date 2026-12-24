const ITEMS = [
  { type: 'sword', label: 'Sword' },
  { type: 'pickaxe', label: 'Pickaxe' },
  { type: 'block', label: 'Blocks', count: 64 },
  { type: 'apple', label: 'Apples', count: 12 },
  null,
  { type: 'pearl', label: 'Pearls', count: 2 },
  null,
  { type: 'block', label: 'Blocks', count: 32 },
  null,
];

function ItemIcon({ type }) {
  if (type === 'sword') {
    return (
      <svg viewBox="0 0 28 28" aria-hidden="true">
        <g transform="rotate(45 14 14)">
          <rect x="12.2" y="2" width="3.6" height="15" fill="#f6ecdd" />
          <rect x="12.2" y="2" width="1.5" height="15" fill="#d9c5a7" />
          <rect x="7.5" y="16.2" width="13" height="2.6" fill="#c08a5d" />
          <rect x="12.2" y="18.8" width="3.6" height="6.6" fill="#5b3722" />
        </g>
      </svg>
    );
  }
  if (type === 'pickaxe') {
    return (
      <svg viewBox="0 0 28 28" aria-hidden="true">
        <g transform="rotate(45 14 14)">
          <rect x="12.3" y="7" width="3.4" height="19" fill="#6f4a31" />
          <rect x="12.3" y="7" width="1.4" height="19" fill="#513320" />
          <path d="M3.5 10.5C8.5 4.5 19.5 4.5 24.5 10.5L22.5 12.6C18.5 8.5 9.5 8.5 5.5 12.6Z" fill="#e4d0b3" />
        </g>
      </svg>
    );
  }
  if (type === 'block') {
    return (
      <svg viewBox="0 0 28 28" aria-hidden="true">
        <rect x="4" y="5" width="20" height="19" fill="#a27044" />
        <rect x="4" y="5" width="20" height="6" fill="#f1e1ca" />
        <rect x="4" y="11" width="20" height="2" fill="#8d5c3b" />
        <rect x="9" y="15" width="4" height="4" fill="#8a5a3a" opacity="0.5" />
        <rect x="16" y="18" width="4" height="3" fill="#8a5a3a" opacity="0.5" />
      </svg>
    );
  }
  if (type === 'apple') {
    return (
      <svg viewBox="0 0 28 28" aria-hidden="true">
        <rect x="12.6" y="5" width="2.4" height="5" fill="#5b3722" />
        <rect x="15" y="5.5" width="5" height="2.8" fill="#d9c7a5" />
        <path
          d="M14 9.8c3.4 0 6.2 2.8 6.2 6.6 0 4-2.8 7-6.2 7s-6.2-3-6.2-7c0-3.8 2.8-6.6 6.2-6.6z"
          fill="#b76643"
        />
        <rect x="10.5" y="12" width="2" height="4" fill="#e0a37e" />
      </svg>
    );
  }
  if (type === 'pearl') {
    return (
      <svg viewBox="0 0 28 28" aria-hidden="true">
        <circle cx="14" cy="15" r="7.2" fill="#f2e7d5" />
        <circle cx="14" cy="15" r="5.5" fill="#fbf6ee" />
        <rect x="10.8" y="11.4" width="3" height="3" fill="#ffffff" opacity="0.9" />
        <circle cx="14" cy="15" r="7.2" fill="none" stroke="#b78a60" strokeWidth="1.2" />
      </svg>
    );
  }
  return null;
}

export default function Hotbar({ compact = false }) {
  return (
    <div className={`hotbar ${compact ? 'hotbar--compact' : ''}`} aria-hidden="true">
      {ITEMS.map((item, i) => (
        <span key={i} className={`hotbar__slot ${i === 0 ? 'is-selected' : ''}`}>
          {item && <ItemIcon type={item.type} />}
          {item?.count && <span className="hotbar__count">{item.count}</span>}
        </span>
      ))}
    </div>
  );
}
