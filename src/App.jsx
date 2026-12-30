import {BangladeshCollection,FlerixServer} from './components/Collection.jsx';
import Emotes from './components/Emotes.jsx';
import { useEffect, useRef } from 'react';
import Navbar from './components/Navbar.jsx';
import Hero from './components/Hero.jsx';
import FeatureSlider from './components/FeatureSlider.jsx';
import ShotGallery from './components/ShotGallery.jsx';
import UnderTheHood from './components/UnderTheHood.jsx';
import About from './components/About.jsx';
import Faq from './components/Faq.jsx';
import Logo from './components/Logo.jsx';
import { DISCORD_URL, TAGLINE } from './config.js';
import { ArrowUp, PixelStar } from './components/Icons.jsx';

const MARQUEE_ITEMS = [
  'FPS boost', '10 emotes',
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
        <div className="footer__brand" data-reveal="left">
          <a href="#top" aria-label="FLX Client — back to top">
            <Logo />
          </a>
          <p>
            FLX Client is a Minecraft client and launcher by FLX Studio.
            <br />
            {TAGLINE}
          </p>
        </div>

        <nav className="footer__nav" aria-label="Footer" data-reveal style={{ '--delay': '90ms' }}>
          <span className="footer__nav-title">Explore</span>
          <a href="#features">Features</a>
          <a href="#cosmetics">Cosmetics</a>
          <a href="#emotes">Emotes</a>
          <a href="#gallery">Screenshots</a>
          <a href="#hud">HUD editor</a>
          <a href="#about">About</a>
          <a href="#faq">FAQ</a>
          <a href={DISCORD_URL} target="_blank" rel="noopener noreferrer">
            Official Discord
          </a>
        </nav>

        <div className="footer__note" data-reveal style={{ '--delay': '180ms' }}>
          <span className="footer__nav-title">A small promise</span>
          <p>No ads. No telemetry. No pay-to-win. Just a faster way to play.</p>
        </div>

        <a className="footer__top" href="#top" data-reveal="fade" style={{ '--delay': '240ms' }}>
          Back to top
          <ArrowUp size={17} />
        </a>
      </div>

      <div className="container footer__bottom">
        <span>© 2026 FLX Client · Developed by FLX Studio in Bangladesh.</span>
        <span>Not affiliated with Mojang Studios or Microsoft.</span>
      </div>
    </footer>
  );
}

export default function App() {
  useEffect(()=>{if(location.pathname==='/cosmetics'||location.hash==='#cosmetics')document.getElementById('cosmetics')?.scrollIntoView()},[]);
  const progressRef = useRef(null);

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
      { rootMargin: '0px 0px -8% 0px', threshold: 0.05 },
    );

    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const nodes = Array.from(document.querySelectorAll('[data-parallax]'));
    const bar = progressRef.current;
    if (reduced || (!nodes.length && !bar)) return undefined;

    let frame = 0;
    const update = () => {
      frame = 0;
      if (bar) {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
        bar.style.transform = `scaleX(${progress.toFixed(4)})`;
      }
      if (!nodes.length) return;
      const viewport = window.innerHeight;
      nodes.forEach((node) => {
        const rect = node.getBoundingClientRect();
        if (rect.bottom < -120 || rect.top > viewport + 120) return;
        const speed = parseFloat(node.dataset.parallax) || 0.06;
        const middle = rect.top + rect.height / 2 - viewport / 2;
        node.style.setProperty('--parallax', `${(-middle * speed).toFixed(1)}px`);
      });
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <>
      <div ref={progressRef} className="scroll-progress" aria-hidden="true" />
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Navbar />
      <main id="main">
        <Hero />
        <Marquee />
        <FeatureSlider />
        <div className="bd-wrap"><FlerixServer /><BangladeshCollection /></div>
        <Emotes />
        <ShotGallery />
        <UnderTheHood />
        <About />
        <Faq />
      </main>
      <Footer />
    </>
  );
}
