import { useEffect, useState } from 'react';
import Logo from './Logo.jsx';
import { ArrowRight, CloseIcon, DownloadIcon, MenuIcon } from './Icons.jsx';
import { DOWNLOAD_LABEL, DOWNLOAD_URL } from '../config.js';

const LINKS = [
  { label: 'Cosmetics', href: '/cosmetics' },
  { label: 'Emotes', href: '#emotes' },
  { label: 'Features', href: '#features' },
  { label: 'Screenshots', href: '#gallery' },
  { label: 'HUD editor', href: '#hud' },
  { label: 'About', href: '#about' },
  { label: 'FAQ', href: '#faq' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth > 900) setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    return () => {
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onResize);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <>
      <header className={`site-header ${scrolled ? 'is-scrolled' : ''} ${open ? 'menu-open' : ''}`}>
        <div className="container site-header__inner">
          <a href="#top" className="site-header__brand" aria-label="FLX Client — back to top" onClick={close}>
            <Logo />
          </a>

          <nav className="site-nav" aria-label="Primary">
            {LINKS.map((link) => (
              <a key={link.href} href={link.href}>
                {link.label}
              </a>
            ))}
          </nav>

          <div className="site-header__actions">
            <a
              className="btn btn--primary btn--nav"
              href={DOWNLOAD_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              <DownloadIcon size={16} />
              <span>{DOWNLOAD_LABEL}</span>
            </a>
            <button
              type="button"
              className="site-header__menu-btn"
              onClick={() => setOpen((value) => !value)}
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
              aria-controls="mobile-menu"
            >
              {open ? <CloseIcon /> : <MenuIcon />}
            </button>
          </div>
        </div>
      </header>

      {open && <div className="mobile-backdrop" onClick={close} aria-hidden="true" />}

      <div id="mobile-menu" className={`mobile-menu ${open ? 'is-open' : ''}`} aria-hidden={!open}>
        <nav className="mobile-menu__nav" aria-label="Mobile">
          {LINKS.map((link, index) => (
            <a key={link.href} href={link.href} onClick={close} tabIndex={open ? 0 : -1}>
              <span>0{index + 1}</span>
              {link.label}
              <ArrowRight size={20} />
            </a>
          ))}
        </nav>
        <a
          className="btn btn--primary btn--wide"
          href={DOWNLOAD_URL}
          target="_blank"
          rel="noopener noreferrer"
          onClick={close}
          tabIndex={open ? 0 : -1}
        >
          <DownloadIcon size={18} />
          <span>{DOWNLOAD_LABEL}</span>
        </a>
        <p className="mobile-menu__note">Open beta · Windows, macOS and Linux</p>
      </div>
    </>
  );
}
