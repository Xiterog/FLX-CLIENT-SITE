import HudCustomizer from './HudCustomizer.jsx';
import FpsCompare from './FpsCompare.jsx';
import useInView from '../hooks/useInView.js';
import useCountUp from '../hooks/useCountUp.js';
import { Sparkle } from './Icons.jsx';

const STATS = [
  { num: '212', unit: 'fps', text: 'Average on our mid-range test laptop.' },
  { num: '112', unit: 'modules', text: 'Every one toggleable, bindable and searchable.' },
  { num: '38', unit: 'MB', text: 'Lighter than most texture packs.' },
  { num: '0', unit: 'ads', text: 'No telemetry, no pop-ups, no nonsense.' },
];

function StatValue({ num, start }) {
  const value = useCountUp(Number(num), start, 1300);
  return <>{value}</>;
}

function StatsCard() {
  const [ref, inView] = useInView();

  return (
    <aside ref={ref} className="stats-card" data-reveal="right" style={{ '--delay': '120ms' }}>
      <div className="stats-card__head">
        <span className="stats-card__eyebrow">
          <Sparkle size={14} />
          By the numbers
        </span>
        <h3>
          Big gains.
          <br />
          <em>Small footprint.</em>
        </h3>
      </div>

      <div className="stats-grid">
        {STATS.map((stat) => (
          <div className="stat" key={stat.unit}>
            <div className="stat__value">
              <span className="stat__num">
                <StatValue num={stat.num} start={inView} />
              </span>
              <span className="stat__unit">{stat.unit}</span>
            </div>
            <p>{stat.text}</p>
          </div>
        ))}
      </div>

      <div className="stats-card__foot">
        <span className="stats-card__pixel" aria-hidden="true" />
        <p>Tested at 1080p, render distance 12, with 24 chunks loaded.</p>
      </div>
    </aside>
  );
}

export default function UnderTheHood() {
  return (
    <section className="section under" id="hud">
      <div className="container">
        <div className="under__head" data-reveal>
          <div>
            <span className="eyebrow">
              <span className="eyebrow__num">03</span>
              Under the hood
            </span>
            <h2 className="section-title">
              Fast where it <em>counts.</em>
            </h2>
          </div>
          <p className="under__lede">
            A tiny footprint, instant settings, and a HUD that stays out of your way. Try the editor yourself.
          </p>
        </div>

        <div className="bento">
          <HudCustomizer />
          <StatsCard />
          <FpsCompare />
        </div>
      </div>
    </section>
  );
}
