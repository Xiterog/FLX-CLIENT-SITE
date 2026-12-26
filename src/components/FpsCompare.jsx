import { useEffect, useState } from 'react';
import useInView from '../hooks/useInView.js';
import useCountUp from '../hooks/useCountUp.js';
import usePrefersReducedMotion from '../hooks/usePrefersReducedMotion.js';
import { Sparkle } from './Icons.jsx';

const CLIENTS = [
  {
    id: 'flx',
    name: 'FLX Client',
    short: 'FLX',
    fps: 212,
    tone: 'hot',
    graph: [152, 174, 168, 192, 184, 206, 198, 214, 202, 220, 208, 212],
  },
  {
    id: 'lunar',
    name: 'Lunar Client',
    short: 'Lunar',
    fps: 164,
    tone: 'mid',
    graph: [118, 132, 126, 144, 138, 152, 146, 160, 154, 170, 158, 164],
  },
  {
    id: 'dawn',
    name: 'Dawn Client',
    short: 'Dawn',
    fps: 142,
    tone: 'soft',
    graph: [102, 116, 108, 124, 118, 132, 128, 140, 134, 148, 138, 142],
  },
  {
    id: 'vanilla',
    name: 'Vanilla',
    short: 'Vanilla',
    fps: 68,
    tone: 'muted',
    graph: [48, 56, 52, 60, 55, 64, 58, 66, 61, 70, 63, 68],
  },
];

const CYCLE_MS = 3200;
const MAX_FPS = 240;
const GRAPH_W = 560;
const GRAPH_H = 170;
const PAD_X = 12;
const TOP = 16;
const BASE = 150;

function graphPoints(values) {
  return values.map((value, i) => ({
    x: PAD_X + (i * (GRAPH_W - PAD_X * 2)) / (values.length - 1),
    y: BASE - (value / MAX_FPS) * (BASE - TOP),
  }));
}

function smoothPath(points) {
  let d = `M${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[i - 1] || points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] || p2;
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

function FpsBar({ client, index, best, active, inView, onSelect }) {
  const value = useCountUp(client.fps, inView, 1200 + index * 90);
  const percent = Math.round((client.fps / best) * 100);

  return (
    <button
      type="button"
      className={`fpsx-bar fpsx-bar--${client.tone} ${active ? 'is-active' : ''}`}
      style={{ '--h': `${percent}%`, '--i': index }}
      aria-pressed={active}
      aria-label={`Show ${client.name} FPS graph: ${client.fps} frames per second`}
      onClick={onSelect}
    >
      <span className="fpsx-bar__track">
        <i className="fpsx-bar__fill" />
        <span className="fpsx-bar__value" aria-hidden="true">
          {value}
        </span>
      </span>
      <span className="fpsx-bar__name" aria-hidden="true">
        {client.short}
        {client.id === 'flx' && <em>Best</em>}
      </span>
    </button>
  );
}

function FpsGraph({ client, count }) {
  const points = graphPoints(client.graph);
  const line = smoothPath(points);
  const area = `${line} L${GRAPH_W - PAD_X} ${GRAPH_H} L${PAD_X} ${GRAPH_H} Z`;
  const last = points[points.length - 1];
  const low = Math.round(client.fps * 0.86);

  return (
    <div className={`fpsx-graph fpsx-graph--${client.tone}`}>
      <div className="fpsx-graph__head">
        <span className="fpsx-graph__dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span>FPS graph</span>
        <span className="fpsx-graph__live">
          <i />
          live
        </span>
      </div>

      <div className="fpsx-graph__main">
        <strong>{count}</strong>
        <div>
          <span>FPS</span>
          <small>{client.name} · average</small>
        </div>
      </div>

      <div className="fpsx-graph__plot" key={client.id}>
        <span className="fpsx-graph__tag">Last 12 seconds</span>
        <svg viewBox={`0 0 ${GRAPH_W} ${GRAPH_H}`} aria-hidden="true">
          <defs>
            <linearGradient id="fpsxArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="currentColor" stopOpacity="0.36" />
              <stop offset="1" stopColor="currentColor" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path className="fpsx-graph__area" d={area} fill="url(#fpsxArea)" />
          <path className="fpsx-graph__line" d={line} />
          <circle className="fpsx-graph__halo" cx={last.x} cy={last.y} r="7" />
          <circle className="fpsx-graph__dot" cx={last.x} cy={last.y} r="5" />
        </svg>
      </div>

      <div className="fpsx-graph__foot">
        <span>
          <i className="fpsx-dot" aria-hidden="true" />
          {client.name}
        </span>
        <span>1% low · {low} fps</span>
      </div>
    </div>
  );
}

export default function FpsCompare() {
  const [rootRef, inView] = useInView();
  const [selected, setSelected] = useState(0);
  const [manual, setManual] = useState(false);
  const [paused, setPaused] = useState(false);
  const reducedMotion = usePrefersReducedMotion();

  const client = CLIENTS[selected];
  const best = Math.max(...CLIENTS.map((item) => item.fps));
  const vanilla = CLIENTS.find((item) => item.id === 'vanilla');
  const gain = Math.round((best / vanilla.fps - 1) * 100);
  const count = useCountUp(client.fps, inView, 900);

  useEffect(() => {
    if (!inView || reducedMotion || manual || paused) return undefined;
    const timer = window.setInterval(() => {
      setSelected((i) => (i + 1) % CLIENTS.length);
    }, CYCLE_MS);
    return () => window.clearInterval(timer);
  }, [inView, reducedMotion, manual, paused]);

  const pick = (index) => {
    setSelected(index);
    setManual(true);
  };

  return (
    <article
      ref={rootRef}
      className="fpsx"
      data-reveal="zoom"
      style={{ '--delay': '180ms' }}
      data-ready={inView ? '' : undefined}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={(event) => {
        if (!event.currentTarget.contains(document.activeElement)) setPaused(false);
      }}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false);
      }}
    >
      <span className="fpsx__pixel fpsx__pixel--a" aria-hidden="true" />
      <span className="fpsx__pixel fpsx__pixel--b" aria-hidden="true" />

      <div className="fpsx__head">
        <div>
          <span className="fpsx__eyebrow">
            <Sparkle size={14} />
            FPS showdown
          </span>
          <h3>
            More frames than <em>the rest.</em>
          </h3>
        </div>
        <p>Average frames per second in the same test world. Pick a bar to see its live graph.</p>
      </div>

      <div className="fpsx__body">
        <FpsGraph client={client} count={count} />
        <div
          className="fpsx-bars"
          role="group"
          aria-label="FPS comparison: FLX Client, Lunar Client, Dawn Client and Vanilla"
        >
          {CLIENTS.map((item, index) => (
            <FpsBar
              key={item.id}
              client={item}
              index={index}
              best={best}
              active={index === selected}
              inView={inView}
              onSelect={() => pick(index)}
            />
          ))}
        </div>
      </div>

      <div className="fpsx__foot">
        <span>Tested at 1080p, render distance 12, 24 chunks loaded.</span>
        <span className="fpsx__foot-best">
          <b>+{gain}%</b> over Vanilla
        </span>
      </div>
    </article>
  );
}
