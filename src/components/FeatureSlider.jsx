import { useCallback, useEffect, useRef, useState } from 'react';
import Hotbar from './Hotbar.jsx';
import usePrefersReducedMotion from '../hooks/usePrefersReducedMotion.js';
import { ArrowLeft, ArrowRight, Check, Pause, Play } from './Icons.jsx';

const AUTOPLAY_MS = 6500;

/* ---------------- Slide visuals ---------------- */

function ShotVisual({ src, width, height, label, chips }) {
  return (
    <div className="fv fv-shot" aria-hidden="true">
      <figure className="shot-frame">
        <figcaption className="shot-frame__bar">
          <span className="fps-dots">
            <i />
            <i />
            <i />
          </span>
          <span>{label}</span>
          <span className="fps-live">
            <i />
            in game
          </span>
        </figcaption>
        <img src={src} alt="" width={width} height={height} decoding="async" />
      </figure>
      {chips.map((chip) => (
        <span className={`fv-chip ${chip.pos} ${chip.solid ? 'is-solid' : ''}`} key={chip.text}>
          {chip.text}
        </span>
      ))}
    </div>
  );
}

function FpsVisual() {
  return (
    <ShotVisual
      src="/shots/hud-743-fps.webp"
      width={1746}
      height={901}
      label="FLX Client · HUD"
      chips={[
        { text: '743 FPS in game', pos: 'fv-chip--shot-b', solid: true },
        { text: 'Real screenshot', pos: 'fv-chip--shot-a' },
      ]}
    />
  );
}

function HudVisual() {
  return (
    <div className="fv fv-hud" aria-hidden="true">
      <div className="hud-mock">
        <div className="hud-sky">
          <span className="hud-sun" />
          <span className="hud-cloud hud-cloud--1" />
          <span className="hud-cloud hud-cloud--2" />
        </div>
        <div className="hud-ridge hud-ridge--back" />
        <div className="hud-ridge hud-ridge--front" />

        <div className="hud-widget hud-fps">
          <small>FPS</small>
          <strong>212</strong>
          <span className="hud-bars">
            <i />
            <i />
            <i />
          </span>
        </div>

        <div className="hud-widget hud-keystrokes hud-widget--selected">
          <span className="hud-select-tag">keystrokes</span>
          <div className="hud-keys">
            <span className="hud-key hud-key--w">W</span>
            <span className="hud-key">A</span>
            <span className="hud-key">S</span>
            <span className="hud-key">D</span>
            <span className="hud-key hud-key--space">space</span>
          </div>
          <i className="hud-handle hud-handle--tl" />
          <i className="hud-handle hud-handle--tr" />
          <i className="hud-handle hud-handle--bl" />
          <i className="hud-handle hud-handle--br" />
        </div>

        <div className="hud-widget hud-cps">
          <strong>12</strong>
          <small>CPS</small>
        </div>

        <Hotbar compact />
      </div>

      <div className="fv-chip fv-chip--drag">
        <span className="fv-chip__dot" />
        Drag to move
      </div>
      <div className="fv-chip fv-chip--snap">Snap · on</div>
    </div>
  );
}

const MODULE_ROWS = [
  { name: 'Sprint reset', tag: 'Combat', on: true },
  { name: 'Auto tool', tag: 'Utility', on: true },
  { name: 'Zoom', tag: 'Movement', on: true },
  { name: 'Fullbright', tag: 'Visuals', on: false },
  { name: 'Mouse tweaks', tag: 'Inventory', on: true },
  { name: 'Freelook', tag: 'Camera', on: false },
];

function ModulesVisual() {
  return (
    <ShotVisual
      src="/shots/modules-ui.webp"
      width={1366}
      height={705}
      label="FLX Client · Modules"
      chips={[
        { text: '112 modules', pos: 'fv-chip--shot-a' },
        { text: 'Real screenshot', pos: 'fv-chip--shot-b', solid: true },
      ]}
    />
  );
}

function CosmeticsVisual() {
  return (
    <ShotVisual
      src="/shots/sunset-duo.webp"
      width={1366}
      height={705}
      label="FLX Client · Cosmetics"
      chips={[
        { text: 'Hats · Wings · Capes', pos: 'fv-chip--shot-a' },
        { text: 'Real screenshot', pos: 'fv-chip--shot-b', solid: true },
      ]}
    />
  );
}

function ProfilesVisual() {
  return (
    <div className="fv fv-profiles" aria-hidden="true">
      <div className="profile-card profile-card--back profile-card--vanilla">
        <span className="profile-card__mini-label">Vanilla</span>
        <div className="profile-lines">
          <i />
          <i />
        </div>
      </div>
      <div className="profile-card profile-card--mid profile-card--build">
        <span className="profile-card__mini-label">Build</span>
        <div className="profile-lines">
          <i />
          <i />
          <i />
        </div>
      </div>
      <div className="profile-card profile-card--front">
        <div className="profile-card__head">
          <span className="profile-pill">Profile</span>
          <strong>PvP</strong>
          <kbd>F1</kbd>
        </div>
        <ul className="profile-rows">
          <li>
            <span>Sprint reset</span>
            <span className="profile-switch is-on">
              <i />
            </span>
          </li>
          <li>
            <span>CPS HUD</span>
            <span className="profile-switch is-on">
              <i />
            </span>
          </li>
          <li>
            <span>Field of view</span>
            <b>90</b>
          </li>
          <li>
            <span>Particles</span>
            <b>Minimal</b>
          </li>
        </ul>
        <div className="profile-colors">
          <span style={{ background: '#18181b' }} />
          <span style={{ background: '#1a6fff' }} />
          <span style={{ background: '#ffffff' }} />
          <em>Blue mono</em>
        </div>
      </div>

      <div className="fv-chip fv-chip--profile-a">1 click to switch</div>
      <div className="fv-chip fv-chip--profile-b">Auto-switch on join</div>
    </div>
  );
}

/* ---------------- Slide data ---------------- */

const SLIDES = [
  {
    id: 'fps',
    tab: 'Performance',
    kicker: 'Performance',
    tone: 'dark',
    title: (
      <>
        Frames that keep up with your <em>reflexes.</em>
      </>
    ),
    body: 'FLX trims the fat from rendering, so your world loads faster, runs cooler, and stays smooth in the middle of a fight.',
    points: ['Up to 3.2× more frames', 'Chunk loading, supercharged', 'No stutter spikes'],
    Visual: FpsVisual,
  },
  {
    id: 'hud',
    tab: 'HUD editor',
    kicker: 'HUD editor',
    tone: 'tan',
    title: (
      <>
        Your HUD, exactly where you <em>want it.</em>
      </>
    ),
    body: 'Drag, drop and resize every widget. Keep what helps you win and hide the rest. Your layout is saved per profile.',
    points: ['Keystrokes, CPS, FPS and more', 'Snap-to-grid alignment', 'Saved automatically'],
    Visual: HudVisual,
  },
  {
    id: 'modules',
    tab: 'Modules',
    kicker: 'Modules',
    tone: 'cream',
    title: (
      <>
        112 modules. <em>Zero clutter.</em>
      </>
    ),
    body: 'From sprint reset to zoom, every tool is one search away. Switch modules on mid-game without digging through clunky menus.',
    points: ['Search anything in one keystroke', 'Bind modules to any key', 'Lightweight by design'],
    Visual: ModulesVisual,
  },
  {
    id: 'cosmetics',
    tab: 'Cosmetics',
    kicker: 'Cosmetics',
    tone: 'dark',
    title: (
      <>
        Look like the <em>main character.</em>
      </>
    ),
    body: 'Capes, wings, halos and emotes that work on every server. Dress up your character without paying for it in frame rate.',
    points: ['40+ capes and accessories', 'Visible to every FLX player', 'New drops each season'],
    Visual: CosmeticsVisual,
  },
  {
    id: 'profiles',
    tab: 'Profiles',
    kicker: 'Profiles',
    tone: 'sand',
    title: (
      <>
        One click. <em>Completely different setup.</em>
      </>
    ),
    body: 'Save your HUD, modules and keybinds as a profile. Jump from sweaty PvP to a chilled building session without missing a beat.',
    points: ['Unlimited local profiles', 'Auto-switch when you join a world', 'Share a profile with a short code'],
    Visual: ProfilesVisual,
  },
];

/* ---------------- Carousel ---------------- */

export default function FeatureSlider() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [dragging, setDragging] = useState(false);
  const reducedMotion = usePrefersReducedMotion();
  const dragRef = useRef(null);
  const count = SLIDES.length;

  useEffect(() => {
    if (reducedMotion) setPaused(true);
  }, [reducedMotion]);

  const goTo = useCallback(
    (index) => {
      setActive(((index % count) + count) % count);
    },
    [count],
  );
  const next = useCallback(() => setActive((i) => (i + 1) % count), [count]);
  const prev = useCallback(() => setActive((i) => (i - 1 + count) % count), [count]);

  const isPaused = paused || hovered || focused || dragging;

  useEffect(() => {
    if (isPaused) return undefined;
    const timer = window.setInterval(() => {
      setActive((i) => (i + 1) % count);
    }, AUTOPLAY_MS);
    return () => window.clearInterval(timer);
  }, [isPaused, active, count]);

  const handlePointerDown = (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    dragRef.current = { x: event.clientX, y: event.clientY, id: event.pointerId };
    setDragging(true);
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      /* pointer capture is optional */
    }
  };

  const handlePointerUp = (event) => {
    const start = dragRef.current;
    dragRef.current = null;
    setDragging(false);
    if (!start) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      if (dx < 0) next();
      else prev();
    }
  };

  const handlePointerCancel = () => {
    dragRef.current = null;
    setDragging(false);
  };

  const handleKeyDown = (event) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      next();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      prev();
    } else if (event.key === 'Home') {
      event.preventDefault();
      goTo(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      goTo(count - 1);
    }
  };

  const handleFocus = (event) => {
    if (event.target.matches(':focus-visible')) setFocused(true);
  };

  const handleBlur = (event) => {
    if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
  };

  return (
    <section className="section features" id="features">
      <div className="container">
        <div className="features__head" data-reveal>
          <div>
            <span className="eyebrow">
              <span className="eyebrow__num">01</span>
              The good stuff
            </span>
            <h2 className="section-title">
              Everything you need.
              <br />
              <em>Nothing you don&rsquo;t.</em>
            </h2>
          </div>
          <div className="features__side">
            <p>Five reasons FLX feels different from the second you log in.</p>
            <div className="features__controls">
              <span className="slider-count" aria-live="polite">
                <strong>0{active + 1}</strong>
                <span>/ 0{count}</span>
              </span>
              <button
                type="button"
                className="round-btn round-btn--small"
                onClick={() => setPaused((value) => !value)}
                aria-label={paused ? 'Play slideshow' : 'Pause slideshow'}
                title={paused ? 'Play slideshow' : 'Pause slideshow'}
              >
                {paused ? <Play size={14} /> : <Pause size={14} />}
              </button>
              <button type="button" className="round-btn" onClick={prev} aria-label="Previous feature">
                <ArrowLeft size={19} />
              </button>
              <button type="button" className="round-btn round-btn--solid" onClick={next} aria-label="Next feature">
                <ArrowRight size={19} />
              </button>
            </div>
          </div>
        </div>

        <div
          className="slider-shell"
          data-reveal="zoom"
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          onFocusCapture={handleFocus}
          onBlurCapture={handleBlur}
        >
          <div
            className={`slider-viewport ${dragging ? 'is-dragging' : ''}`}
            tabIndex={0}
            role="region"
            aria-roledescription="carousel"
            aria-label="FLX feature highlights"
            onPointerDown={handlePointerDown}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerCancel}
            onKeyDown={handleKeyDown}
          >
            <div className="slider-track" style={{ transform: `translate3d(-${active * 100}%, 0, 0)` }}>
              {SLIDES.map((slide, index) => {
                const isActive = index === active;
                const Visual = slide.Visual;
                return (
                  <div
                    className="slider-slide"
                    key={slide.id}
                    role="group"
                    aria-roledescription="slide"
                    aria-label={`${index + 1} of ${count}: ${slide.tab}`}
                    aria-hidden={!isActive}
                    inert={isActive ? undefined : true}
                  >
                    <article
                      className={`slide-card slide-card--${slide.tone} ${isActive ? 'is-active' : ''}`}
                    >
                      <span className="slide-watermark" aria-hidden="true">
                        0{index + 1}
                      </span>

                      <div className="slide-card__copy">
                        <span className="slide-kicker">
                          <i>0{index + 1}</i>
                          {slide.kicker}
                        </span>
                        <h3 className="slide-title">{slide.title}</h3>
                        <p className="slide-body">{slide.body}</p>
                        <ul className="slide-points">
                          {slide.points.map((point) => (
                            <li key={point}>
                              <span className="slide-check">
                                <Check size={12} />
                              </span>
                              {point}
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="slide-card__visual">
                        <Visual />
                      </div>
                    </article>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="slider-tabs" role="tablist" aria-label="Choose a feature slide">
            {SLIDES.map((slide, index) => {
              const isActive = index === active;
              return (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`${slide.tab} slide`}
                  className={`slider-tab ${isActive ? 'is-active' : ''}`}
                  onClick={() => goTo(index)}
                >
                  <span className="slider-tab__line">
                    {isActive && (
                      <i
                        key={active}
                        style={{
                          animationDuration: `${AUTOPLAY_MS}ms`,
                          animationPlayState: isPaused ? 'paused' : 'running',
                        }}
                      />
                    )}
                  </span>
                  <span className="slider-tab__text">
                    <span className="slider-tab__num">0{index + 1}</span>
                    <span className="slider-tab__label">{slide.tab}</span>
                  </span>
                </button>
              );
            })}
          </div>

          <p className="slider-swipe-hint">
            Swipe or use <kbd>←</kbd> <kbd>→</kbd> to browse
          </p>
        </div>
      </div>
    </section>
  );
}
