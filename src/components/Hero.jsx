import { ArrowDown, ArrowRight, DownloadIcon, Sparkle } from './Icons.jsx';
import { COSMETICS_URL, DOWNLOAD_LABEL, DOWNLOAD_URL } from '../config.js';

export default function Hero() {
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

          <p className="hero__tagline">
            <span className="hero__tagline-mark" aria-hidden="true" />
            Made in Bangladesh. Built for Minecraft Players Worldwide.
          </p>

          <div className="hero__actions">
            <a
              className="btn btn--primary"
              href={DOWNLOAD_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              <DownloadIcon size={18} />
              <span>{DOWNLOAD_LABEL}</span>
            </a>
            <span className="hero__actions-break" aria-hidden="true" />
            <a className="btn btn--ghost" href="#features">
              Explore features
              <ArrowDown size={17} />
            </a>
            <a className="btn btn--ghost btn--ghost-right" href={COSMETICS_URL}>
              Cosmetics
              <ArrowRight size={17} />
            </a>
          </div>

          <ul className="hero__meta" aria-label="Client details">
            <li>By FLX Studio · Bangladesh</li>
            <li>Windows · macOS · Linux</li>
            <li>Minecraft 1.8.9 – 1.21.4</li>
            <li>Free in open beta</li>
          </ul>
        </div>

        <div className="hero__visual">
          <div className="stage stage--gui" data-parallax="0.09">
            <figure className="stage__gui">
              <img
                src="/shots/modules-ui.webp"
                alt="FLX Client Modules GUI with the module list and on/off switches"
                width="1366"
                height="705"
                loading="eager"
                decoding="async"
              />
              <figcaption className="stage__gui-label">
                <span className="stage__live" />
                Modules GUI
              </figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>
  );
}
