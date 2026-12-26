import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, CloseIcon } from './Icons.jsx';

export const SHOTS = [
  {
    src: '/shots/hud-743-fps.webp',
    width: 1746,
    height: 901,
    tag: 'HUD',
    title: '743 FPS in the lobby',
    alt: 'FLX Client HUD in a Minecraft lobby, with 743 FPS, keystrokes, session stats and the hotbar on screen.',
  },
  {
    src: '/shots/cosmetics-ui.webp',
    width: 1366,
    height: 768,
    tag: 'Cosmetics',
    title: 'Cosmetics menu',
    alt: 'FLX Client Cosmetics menu with hats, wings, capes, back, pets and props tabs.',
  },
  {
    src: '/shots/closeup.webp',
    width: 1366,
    height: 768,
    tag: 'Cosmetics',
    title: 'Antlers up close',
    alt: 'Player character facing the camera with reindeer antlers equipped.',
  },
  {
    src: '/shots/wings.webp',
    width: 1366,
    height: 768,
    tag: 'Cosmetics',
    title: 'Wings, third person',
    alt: 'Player character seen from behind with wings and antlers in a server lobby.',
  },
  {
    src: '/shots/flight.webp',
    width: 1366,
    height: 768,
    tag: 'Cosmetics',
    title: 'Take off',
    alt: 'Player gliding through trees with wings equipped.',
  },
  {
    src: '/shots/cape.webp',
    width: 1366,
    height: 705,
    tag: 'Cosmetics',
    title: 'Cape showcase',
    alt: 'Player seen from above wearing a black cape with white artwork.',
  },
  {
    src: '/shots/captain.webp',
    width: 1366,
    height: 705,
    tag: 'Cosmetics',
    title: 'Captain hat and pet',
    alt: 'Player in a captain hat with a small penguin pet nearby.',
  },
  {
    src: '/shots/lobby.webp',
    width: 1366,
    height: 768,
    tag: 'In game',
    title: 'Server lobby',
    alt: 'Minecraft server lobby seen in game, with no HUD widgets shown.',
  },
  {
    src: '/shots/modules-ui.webp',
    width: 1366,
    height: 705,
    tag: 'Modules',
    title: 'Modules menu',
    alt: 'FLX Client Modules menu listing FPS, Ping, Coordinates, Keystrokes and more HUD modules.',
  },
  {
    src: '/shots/crosshair-settings.webp',
    width: 1366,
    height: 705,
    tag: 'HUD style',
    title: 'Crosshair editor',
    alt: 'FLX Client crosshair settings dialog with shape, size, color and opacity controls.',
  },
  {
    src: '/shots/cosmetics-luffy.webp',
    width: 1366,
    height: 705,
    tag: 'Cosmetics',
    title: 'Luffy hat preview',
    alt: 'FLX Client Cosmetics menu previewing a character wearing a Luffy straw hat with a back accessory.',
  },
  {
    src: '/shots/sunset-duo.webp',
    width: 1366,
    height: 705,
    tag: 'Cosmetics',
    title: 'Sunset duo',
    alt: 'Two FLX Client characters standing together at sunset, one in a Luffy straw hat and one with skeletal wings.',
  },
];

export default function ShotGallery() {
  const [open, setOpen] = useState(null);
  const isOpen = open !== null;
  const closeRef = useRef(null);
  const shot = isOpen ? SHOTS[open] : null;

  useEffect(() => {
    if (!isOpen) return undefined;
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();

    const onKey = (event) => {
      if (event.key === 'Escape') {
        setOpen(null);
      } else if (event.key === 'ArrowRight') {
        setOpen((i) => (i === null ? i : (i + 1) % SHOTS.length));
      } else if (event.key === 'ArrowLeft') {
        setOpen((i) => (i === null ? i : (i - 1 + SHOTS.length) % SHOTS.length));
      }
    };
    window.addEventListener('keydown', onKey);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKey);
      if (previousFocus instanceof HTMLElement) previousFocus.focus();
    };
  }, [isOpen]);

  const step = (delta) => {
    setOpen((i) => (i === null ? i : (i + delta + SHOTS.length) % SHOTS.length));
  };

  return (
    <section className="section gallery" id="gallery">
      <div className="container">
        <div className="gallery__head" data-reveal>
          <div>
            <span className="eyebrow">
              <span className="eyebrow__num">02</span>
              Real shots
            </span>
            <h2 className="section-title">
              Straight from the <em>game.</em>
            </h2>
          </div>
          <p className="gallery__lede">
            Twelve real screenshots of FLX Client, taken in game. Click a shot to see it full size.
          </p>
        </div>

        <div className="gallery__grid">
          {SHOTS.map((item, index) => (
            <button
              key={item.src}
              type="button"
              className="shot"
              data-reveal="zoom"
              style={{ '--delay': `${Math.min(index, 9) * 70}ms` }}
              onClick={() => setOpen(index)}
              aria-label={`Open screenshot: ${item.title}`}
            >
              <span className="shot__media">
                <img
                  src={item.src}
                  alt={item.alt}
                  width={item.width}
                  height={item.height}
                  loading="lazy"
                  decoding="async"
                />
              </span>
              <span className="shot__meta">
                <span className="shot__title">{item.title}</span>
                <span className="shot__tag">{item.tag}</span>
              </span>
            </button>
          ))}
        </div>
      </div>

      {shot && (
        <div
          className="shotbox"
          role="dialog"
          aria-modal="true"
          aria-label={`Screenshot: ${shot.title}`}
          onClick={(event) => {
            if (event.target === event.currentTarget) setOpen(null);
          }}
        >
          <button
            ref={closeRef}
            type="button"
            className="shotbox__close"
            onClick={() => setOpen(null)}
            aria-label="Close screenshot"
          >
            <CloseIcon size={18} />
          </button>

          <div className="shotbox__frame">
            <img src={shot.src} alt={shot.alt} width={shot.width} height={shot.height} />
            <div className="shotbox__bar">
              <button type="button" className="shotbox__nav" onClick={() => step(-1)} aria-label="Previous screenshot">
                <ArrowLeft size={17} />
              </button>
              <div className="shotbox__meta">
                <strong>{shot.title}</strong>
                <span>
                  {shot.tag} · 0{open + 1} / 0{SHOTS.length}
                </span>
              </div>
              <button type="button" className="shotbox__nav" onClick={() => step(1)} aria-label="Next screenshot">
                <ArrowRight size={17} />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
