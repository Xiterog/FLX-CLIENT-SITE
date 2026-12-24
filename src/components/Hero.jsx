import { useCallback, useEffect, useRef, useState } from 'react';
import { createFlxEngine } from './HeroScene.js';
import usePrefersReducedMotion from '../hooks/usePrefersReducedMotion.js';
import {
  ArrowDown,
  ArrowRight,
  Pause,
  Play,
  RotateIcon,
  Sparkle,
  Star,
} from './Icons.jsx';

const VIEW_TABS = [
  { id: 'iso', label: 'Iso' },
  { id: 'front', label: 'Front' },
  { id: 'top', label: 'Top' },
  { id: 'low', label: 'Low' },
];

const FPS_BARS = [34, 46, 40, 58, 52, 66, 62, 74, 68, 86, 80, 96, 90, 100];

const FACES = [
  { skin: '#e8c7a0', hair: '#3a2115', shirt: '#b98055' },
  { skin: '#f0d8ba', hair: '#6b4226', shirt: '#8f5d3c' },
  { skin: '#d9b68c', hair: '#2c1a11', shirt: '#c8915f' },
];

function MiniFace({ skin, hair, shirt }) {
  return (
    <svg viewBox="0 0 8 8" shapeRendering="crispEdges" aria-hidden="true">
      <rect width="8" height="8" fill={skin} />
      <rect width="8" height="2" fill={hair} />
      <rect y="2" width="1.3" height="2" fill={hair} />
      <rect x="6.7" y="2" width="1.3" height="2" fill={hair} />
      <rect x="1.4" y="2" width="1.6" height="1.5" fill={hair} />
      <rect x="4.6" y="2" width="1.6" height="1.5" fill={hair} />
      <rect x="1.8" y="4" width="1.3" height="1.2" fill="#2b1910" />
      <rect x="4.9" y="4" width="1.3" height="1.2" fill="#2b1910" />
      <rect x="3.3" y="5.4" width="1.4" height="0.7" fill="#a2704e" />
      <rect y="6.4" width="8" height="1.6" fill={shirt} />
      <rect x="3.2" y="6.4" width="1.6" height="1.6" fill={skin} />
    </svg>
  );
}

function SceneStage({ view, autoRotate, onUserStart }) {
  const mountRef = useRef(null);
  const engineRef = useRef(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const engine = createFlxEngine(mountRef.current, { onStart: onUserStart });
    if (!engine) {
      setFailed(true);
      return undefined;
    }
    engineRef.current = engine;
    return () => {
      engineRef.current = null;
      engine.dispose();
    };
  }, [onUserStart]);

  useEffect(() => {
    engineRef.current?.gotoView(view.name);
  }, [view]);

  useEffect(() => {
    engineRef.current?.setAutoRotate(autoRotate);
  }, [autoRotate]);

  return (
    <div className="stage__canvas" ref={mountRef}>
      {failed && (
        <div className="stage__fallback">
          <strong>3D preview needs WebGL.</strong>
          <span>Turn on hardware acceleration to spin the island.</span>
        </div>
      )}
    </div>
  );
}

export default function Hero() {
  const [view, setView] = useState({ name: 'iso', nonce: 0 });
  const [autoRotate, setAutoRotate] = useState(true);
  const [hasDragged, setHasDragged] = useState(false);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (reducedMotion) setAutoRotate(false);
  }, [reducedMotion]);

  const selectView = (name) => {
    setView((current) => ({ name, nonce: current.nonce + 1 }));
  };

  const handleUserStart = useCallback(() => setHasDragged(true), []);

  return (
    <section className="hero" id="top">
      <div className="hero__glow" aria-hidden="true" />
      <div className="container hero__grid">
        <div className="hero__copy">
          <a className="hero__badge" href="#features">
            <span className="hero__badge-dot" />
            Open beta · v1.0 is live
            <ArrowRight size={14} />
          </a>

          <h1 className="hero__title">
            <span className="hero__line">Minecraft,</span>
            <span className="hero__line hero__line--accent">
              but <em>sharper.</em>
              <Sparkle className="hero__spark" size={28} />
              <svg className="hero__underline" viewBox="0 0 300 22" preserveAspectRatio="none" aria-hidden="true">
                <path
                  d="M5 15C55 5 112 20 164 11C214 2 258 14 295 7"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h1>

          <p className="hero__lead">
            FLX is a lightweight Minecraft client with the mods you actually use, a HUD that bends to your
            style, and frame rates that keep up with your reflexes.
          </p>

          <div className="hero__actions">
            <a className="btn btn--primary" href="#features">
              <ArrowDown size={18} />
              <span>Explore features</span>
            </a>
            <a className="btn btn--ghost" href="#features">
              Explore features
              <ArrowDown size={17} />
            </a>
          </div>

          <ul className="hero__meta" aria-label="Client details">
            <li>Windows · macOS · Linux</li>
            <li>Minecraft 1.8.9 – 1.21.4</li>
            <li>Free in open beta</li>
          </ul>

          <div className="hero__proof">
            <div className="avatar-stack" aria-hidden="true">
              {FACES.map((face, i) => (
                <span className="avatar-stack__item" key={i}>
                  <MiniFace {...face} />
                </span>
              ))}
              <span className="avatar-stack__more">+</span>
            </div>
            <div>
              <div className="hero__stars" aria-label="Rated 4.9 out of 5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} size={13} />
                ))}
                <span>4.9</span>
              </div>
              <p>
                Loved by <strong>128,000+</strong> players.
              </p>
            </div>
          </div>
        </div>

        <div className="hero__visual">
          <div className="stage">
            <div className="stage__bg" aria-hidden="true">
              <span className="stage__halo" />
              <span className="stage__dots" />
            </div>

            <SceneStage view={view} autoRotate={autoRotate} onUserStart={handleUserStart} />

            <div className="stage__shot" aria-hidden="true">
              <img src="/shots/sunset-duo.webp" alt="" width={1366} height={705} loading="lazy" decoding="async" />
              <span className="stage__shot-label">In game · sunset duo</span>
            </div>

            <div className="stage__top">
              <span className="stage__label">
                <span className="stage__live" />
                3D project view
              </span>
              <button
                type="button"
                className="stage__icon-btn"
                onClick={() => setAutoRotate((value) => !value)}
                aria-label={autoRotate ? 'Pause 3D rotation' : 'Play 3D rotation'}
                aria-pressed={!autoRotate}
                title={autoRotate ? 'Pause rotation' : 'Play rotation'}
              >
                {autoRotate ? <Pause size={13} /> : <Play size={13} />}
              </button>
            </div>

            <div className="stage__fps" aria-hidden="true">
              <div className="stage__fps-head">
                <span>Frame rate</span>
                <span className="stage__fps-badge">+212%</span>
              </div>
              <div className="stage__fps-main">
                <strong>212</strong>
                <span>fps</span>
              </div>
              <div className="stage__fps-bars">
                {FPS_BARS.map((height, i) => (
                  <i key={i} style={{ height: `${height}%`, '--i': i }} />
                ))}
              </div>
            </div>

            <div className={`stage__hint ${hasDragged ? 'is-dragged' : ''}`}>
              <RotateIcon size={15} />
              <span>{hasDragged ? 'Nice. Keep spinning.' : 'Drag to rotate'}</span>
            </div>

            <div className="stage__views" role="group" aria-label="Choose a 3D camera view">
              {VIEW_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  className={view.name === tab.id ? 'is-active' : ''}
                  onClick={() => selectView(tab.id)}
                  aria-pressed={view.name === tab.id}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
