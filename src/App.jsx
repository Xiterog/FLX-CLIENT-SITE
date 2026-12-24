import { useEffect } from 'react';
import Navbar from './components/Navbar.jsx';
import Hero from './components/Hero.jsx';
import FeatureSlider from './components/FeatureSlider.jsx';
import ShotGallery from './components/ShotGallery.jsx';
import UnderTheHood from './components/UnderTheHood.jsx';
import Logo from './components/Logo.jsx';
import { ArrowUp, PixelStar } from './components/Icons.jsx';

const MARQUEE_ITEMS = [
  'FPS boost',
  '112 modules',
  'HUD editor',
  'Capes & cosmetics',
  'One-click profiles',
  '1.21.4 ready',
  'Zero ads',
  'Vanilla-safe',
];

function Marquee() {
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee__track">
        {[0, 1].map((copy) => (
          <div className="marquee__group" key={copy}>
            {MARQUEE_ITEMS.map((item, i) => (
              <span className="marquee__item" key={`${copy}-${item}`}>
                <PixelStar size={13} className={i % 2 === 0 ? 'is-hot' : 'is-soft'} />
                {item}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__grid">
        <div className="footer__brand">
          <a href="#top" aria-label="FLX Client — back to top">
            <Logo />
          </a>
          <p>
            Minecraft, but sharper.
            <br />
            Built for players who care about every frame.
          </p>
        </div>

        <nav className="footer__nav" aria-label="Footer">
          <span className="footer__nav-title">Explore</span>
          <a href="#features">Features</a>
          <a href="#gallery">Screenshots</a>
          <a href="#hud">HUD editor</a>
        </nav>

        <div className="footer__note">
          <span className="footer__nav-title">A small promise</span>
          <p>No ads. No telemetry. No pay-to-win. Just a faster way to play.</p>
        </div>

        <a className="footer__top" href="#top">
          Back to top
          <ArrowUp size={17} />
        </a>
      </div>

      <div className="container footer__bottom">
        <span>© 2026 FLX Client. All rights reserved.</span>
        <span>Not affiliated with Mojang Studios or Microsoft.</span>
      </div>
    </footer>
  );
}

export default function App() {
  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll('[data-reveal]'));
    if (!('IntersectionObserver' in window)) {
      nodes.forEach((node) => node.classList.add('is-visible'));
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -7% 0px', threshold: 0.06 },
    );

    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Navbar />
      <main id="main">
        <Hero />
        <Marquee />
        <FeatureSlider />
        <ShotGallery />
        <UnderTheHood />
      </main>
      <Footer />
    </>
  );
}
