import { ArrowRight, Sparkle } from './Icons.jsx';
import { DISCORD_URL, SITE_URL } from '../config.js';

const HIGHLIGHTS = [
  {
    title: 'FPS optimization',
    text: 'Rendering and chunk work are trimmed so Minecraft runs faster and smoother, even in busy fights.',
  },
  {
    title: 'PvP modules',
    text: 'Combat and utility modules like sprint reset, auto tool, zoom and mouse tweaks, each ready to bind to a key.',
  },
  {
    title: 'Customizable HUDs',
    text: 'Drag, drop, resize and toggle widgets like keystrokes, CPS, FPS and coordinates. Your layout saves per profile.',
  },
  {
    title: 'Cosmetics',
    text: 'Capes, wings, halos and emotes that work on every server, without paying for them in frame rate.',
  },
  {
    title: 'Capes',
    text: 'Capes and back accessories for your character, visible to every FLX player.',
  },
  {
    title: 'Modpacks',
    text: 'Modpacks and extra modules to shape your Minecraft setup the way you play.',
  },
  {
    title: 'Minecraft 1.8.9 – 1.21.4',
    text: 'One client for Minecraft versions 1.8.9 through 1.21.4, from old PvP servers to the newest release.',
  },
];

const FACTS = [
  ['Product name', 'FLX Client'],
  ['Also known as', 'Flerix Client'],
  ['Developer', 'FLX Studio'],
  ['Country of origin', 'Bangladesh'],
  ['Category', 'Minecraft Client and Launcher'],
  ['Supported versions', 'Minecraft 1.8.9 – 1.21.4'],
  ['Platforms', 'Windows · macOS · Linux'],
  ['Price', 'Free in open beta'],
];

export default function About() {
  return (
    <section className="section about" id="about" aria-labelledby="about-title">
      <div className="container">
        <div className="about__head" data-reveal>
          <span className="eyebrow">
            <span className="eyebrow__num">04</span>
            About FLX Client
          </span>
          <h2 className="section-title" id="about-title">
            Made in Bangladesh.
            <br />
            <em>Built for Minecraft Players Worldwide.</em>
          </h2>
        </div>

        <div className="about__grid">
          <div className="about__story" data-reveal="left">
            <span className="about__tag">
              <i aria-hidden="true" />
              Developed by FLX Studio · Bangladesh
            </span>
            <p>
              <strong>FLX Client</strong> (also known as <strong>Flerix Client</strong>) is a Minecraft client and
              launcher developed by FLX Studio in Bangladesh. It is made for players around the world who want a
              faster, cleaner way to play Minecraft.
            </p>
            <p>
              FLX Studio designs and builds FLX Client in Bangladesh. The client focuses on FPS optimization, PvP
              modules, customizable HUDs, cosmetics, capes and modpacks, with no ads, no telemetry and no
              pay-to-win.
            </p>
            <p>
              FLX Client supports Minecraft 1.8.9 through 1.21.4, so one client covers old PvP servers and the
              newest releases. It is free during the open beta and is available for Windows, macOS and Linux.
            </p>
            <div className="about__actions">
              <a className="btn btn--ghost" href={DISCORD_URL} target="_blank" rel="noopener noreferrer">
                Join the official Discord
                <ArrowRight size={15} />
              </a>
            </div>
          </div>

          <aside className="about__facts" data-reveal="right" style={{ '--delay': '120ms' }} aria-label="FLX Client brand facts">
            <div className="about__facts-head">
              <span className="about__facts-eyebrow">
                <Sparkle size={14} />
                Brand facts
              </span>
              <h3>FLX Client at a glance</h3>
            </div>
            <dl className="about__facts-list">
              {FACTS.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
              <div>
                <dt>Official website</dt>
                <dd>
                  <a href={SITE_URL}>www.flerix.cc</a>
                </dd>
              </div>
              <div>
                <dt>Official Discord</dt>
                <dd>
                  <a href={DISCORD_URL} target="_blank" rel="noopener noreferrer">
                    dsc.gg/flxclient
                  </a>
                </dd>
              </div>
            </dl>
          </aside>
        </div>

        <div className="about__highlights">
          {HIGHLIGHTS.map((item, index) => (
            <article
              className="about__card"
              key={item.title}
              data-reveal="zoom"
              style={{ '--delay': `${Math.min(index, 6) * 80}ms` }}
            >
              <span className="about__card-num">0{index + 1}</span>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
