import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';

import leafyPath from '../assets/ArchivePhotos/leafy-path.jpg';
import { PumpkinMark } from '../art/HalloweenArt';
import { HollyMark } from '../art/ChristmasArt';
import { BirthdaySun } from '../art/BirthdayArt';
import { PreferenceTriggers } from './VisitorPreferences';
import { focusableSelector, makeOutsideContentInert } from '../utils/dialogAccessibility';
import '../styles/Navigation.css';

const Chat = React.lazy(() => import('./SiteHelperChat'));

function HelperLauncher({ menuOpen }) {
  const [open, setOpen] = useState(false);
  const [used, setUsed] = useState(false);
  const root = useRef(null);
  const trigger = useRef(null);
  const close = () => {
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  };

  useEffect(() => { if (!menuOpen) setOpen(false); }, [menuOpen]);
  useEffect(() => {
    if (!open) return;
    const dismiss = (event) => {
      if (!root.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('focusin', dismiss);
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('focusin', dismiss);
    };
  }, [open]);

  return (
    <div className="cut-helper" ref={root} onKeyDown={(event) => {
      if (open && event.key === 'Escape') {
        event.stopPropagation();
        close();
      }
    }}>
      <button ref={trigger} type="button" aria-expanded={open} title="Site helper"
        aria-controls={open ? 'site-helper-panel' : undefined}
        aria-label={open ? 'Close site helper' : 'Open site helper'}
        onClick={() => {
          trigger.current.focus({ preventScroll: true });
          setUsed(true);
          setOpen(!open);
        }}>
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M3 4h18v13H10l-5 4v-4H3zM7 9h10M7 12h6" />
        </svg>
        Site helper
      </button>
      {used && (
        <React.Suspense fallback={open ? <span role="status">Opening helper…</span> : null}>
          <Chat open={open} close={close} />
        </React.Suspense>
      )}
    </div>
  );
}

const primaryLinks = [
  { label: 'Home', to: '/', end: true },
  { label: 'About', to: '/about' },
  { label: '3D Art', to: '/3d-art' },
  { label: 'Write Ups', to: '/write-ups' },
];

const photoLinks = [
  {
    label: 'Countryside',
    note: '10 photographs',
    to: '/photos/countryside',
    image: leafyPath,
  },
  {
    label: 'Animals',
    note: '4 photographs',
    to: '/photos/animals',
    image: `${process.env.PUBLIC_URL || ''}/photo-collections/animals/swan-arrival.jpg`,
  },
  {
    label: 'Sports',
    note: 'In progress',
    to: '/photos/sports',
  },
  {
    label: 'Movies',
    note: 'No photos yet',
    to: '/photos/movies',
  },
];

const PhotoMenuEntry = ({ item }) => (
  <>
    {item.image && <img src={item.image} width="1600" height="900" alt="" decoding="async" />}
    <span><strong>{item.label}</strong><small>{item.note}</small></span>
  </>
);

const fmpLinks = [
  { label: 'Level 2', note: 'The Dark Echoes of 1939', to: '/fmp-level-2' },
  {
    label: 'The Final Lesson',
    note: 'Level 3 · Year 1',
    to: '/the-final-lesson',
  },
];

const activeLinkClass = ({ isActive }) =>
  `cut-nav__link${isActive ? ' cut-nav__link--active' : ''}`;

const mobileLinkClass = ({ isActive }) =>
  `cut-menu__link${isActive ? ' cut-menu__link--active' : ''}`;

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobilePhotosOpen, setMobilePhotosOpen] = useState(false);
  const [desktopPhotosOpen, setDesktopPhotosOpen] = useState(false);
  const [desktopFmpOpen, setDesktopFmpOpen] = useState(false);
  const location = useLocation();
  const entry = useRef(location.key);
  const home = location.pathname === '/';
  const [scrolled, setScrolled] = useState(false);
  const menuRef = useRef(null);
  const menuCloseRef = useRef(null);
  const menuButtonRef = useRef(null);
  const desktopPhotosRef = useRef(null);
  const desktopPhotosButtonRef = useRef(null);
  const desktopPhotosFirstLinkRef = useRef(null);
  const desktopFmpRef = useRef(null);
  const desktopFmpButtonRef = useRef(null);
  const desktopFmpFirstLinkRef = useRef(null);

  const closeMenu = useCallback(() => setMenuOpen(false), []);

  React.useLayoutEffect(() => {
    entry.current = location.key;
  }, [location.key]);

  useEffect(() => {
    closeMenu();
    setMobilePhotosOpen(false);
    setDesktopPhotosOpen(false);
    setDesktopFmpOpen(false);
  }, [closeMenu, location.key]);

  useEffect(() => {
    if (!home) return undefined;
    const followCover = () => {
      // Locking the body for a menu or lightbox temporarily resets scrollY.
      if (document.body.style.position !== 'fixed') setScrolled(window.scrollY > 70);
    };
    followCover();
    window.addEventListener('scroll', followCover, { passive: true });
    return () => window.removeEventListener('scroll', followCover);
  }, [home, menuOpen]);

  useEffect(() => {
    const desktopQuery = window.matchMedia('(min-width: 68rem)');
    const handleBreakpointChange = (event) => {
      if (!event.matches) {
        setDesktopPhotosOpen(false);
        setDesktopFmpOpen(false);
      }
    };

    if (desktopQuery.addEventListener) {
      desktopQuery.addEventListener('change', handleBreakpointChange);
      return () => desktopQuery.removeEventListener('change', handleBreakpointChange);
    }

    desktopQuery.addListener(handleBreakpointChange);
    return () => desktopQuery.removeListener(handleBreakpointChange);
  }, []);

  useEffect(() => {
    if (!menuOpen) return undefined;

    const opener = menuButtonRef.current;
    const savedScrollY = window.scrollY;
    const openedEntry = entry.current;
    const previousBodyPosition = document.body.style.position;
    const previousBodyTop = document.body.style.top;
    const previousBodyWidth = document.body.style.width;
    const previousBodyOverflow = document.body.style.overflow;

    document.body.classList.add('menu-open');
    document.body.style.position = 'fixed';
    document.body.style.top = `-${savedScrollY}px`;
    document.body.style.width = '100%';
    document.body.style.overflow = 'hidden';

    menuRef.current.scrollTop = 0;
    menuCloseRef.current?.focus({ preventScroll: true });
    const restoreOutsideContent = makeOutsideContentInert(menuRef.current);

    const focusFrame = window.requestAnimationFrame(() => {
      if (!menuRef.current?.contains(document.activeElement)) {
        menuCloseRef.current?.focus({ preventScroll: true });
      }
    });

    const handleKeydown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeMenu();
        return;
      }

      if (event.key !== 'Tab' || !menuRef.current) return;

      const focusable = Array.from(menuRef.current.querySelectorAll(focusableSelector)).filter(
        (element) => !element.hasAttribute('disabled') && element.getAttribute('aria-hidden') !== 'true',
      );

      if (!focusable.length) {
        event.preventDefault();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (!menuRef.current.contains(document.activeElement)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeydown);

    return () => {
      window.cancelAnimationFrame(focusFrame);
      document.removeEventListener('keydown', handleKeydown);
      restoreOutsideContent();
      document.body.classList.remove('menu-open');
      document.body.style.position = previousBodyPosition;
      document.body.style.top = previousBodyTop;
      document.body.style.width = previousBodyWidth;
      document.body.style.overflow = previousBodyOverflow;
      const routeChanged = entry.current !== openedEntry;
      window.scrollTo(0, routeChanged ? 0 : savedScrollY);

      if (!routeChanged && opener?.isConnected) {
        opener.focus({ preventScroll: true });
      }
    };
  }, [closeMenu, menuOpen]);

  useEffect(() => {
    if (!desktopPhotosOpen) return undefined;

    const handlePointerDown = (event) => {
      if (!desktopPhotosRef.current?.contains(event.target)) {
        setDesktopPhotosOpen(false);
      }
    };

    const handleKeydown = (event) => {
      if (event.key === 'Escape') {
        setDesktopPhotosOpen(false);
        desktopPhotosButtonRef.current?.focus();
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeydown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeydown);
    };
  }, [desktopPhotosOpen]);

  useEffect(() => {
    if (!desktopFmpOpen) return undefined;

    const handlePointerDown = (event) => {
      if (!desktopFmpRef.current?.contains(event.target)) {
        setDesktopFmpOpen(false);
      }
    };

    const handleKeydown = (event) => {
      if (event.key === 'Escape') {
        setDesktopFmpOpen(false);
        desktopFmpButtonRef.current?.focus();
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeydown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeydown);
    };
  }, [desktopFmpOpen]);

  const fmpActive = fmpLinks.some(({ to }) => location.pathname.replace(/\/+$/, '') === to);
  const photosActive = location.pathname === '/photos' || location.pathname.startsWith('/photos/');

  return (
    <header
      className="cut-nav cinema-nav"
      data-home={home}
      data-cover={home && !scrolled}
      data-menu-open={menuOpen}
    >
      <nav className="cut-nav__bar studio-wrap" aria-label="Primary navigation">
        <Link className="cut-nav__brand" to="/" aria-label="Jack Miller Media home">
          <span className="cut-nav__brand-copy">Jack Miller</span>
          <PumpkinMark className="halloween-nav-pumpkin" />
          <HollyMark className="christmas-nav-holly" />
          <BirthdaySun className="birthday-nav-sun" />
        </Link>

        <div className="cut-nav__desktop">
          <div className="cut-nav__links">
            <div
              className="cut-nav__photos"
              ref={desktopPhotosRef}
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) {
                  setDesktopPhotosOpen(false);
                }
              }}
            >
              <button
                ref={desktopPhotosButtonRef}
                className={`cut-nav__link cut-nav__photos-toggle${photosActive ? ' cut-nav__link--active' : ''}`}
                type="button"
                aria-expanded={desktopPhotosOpen}
                aria-controls="desktop-photos-menu"
                onClick={() => {
                  setDesktopFmpOpen(false);
                  setDesktopPhotosOpen((current) => !current);
                }}
                onKeyDown={(event) => {
                  if (event.key === 'ArrowDown') {
                    event.preventDefault();
                    setDesktopPhotosOpen(true);
                    window.requestAnimationFrame(() => desktopPhotosFirstLinkRef.current?.focus());
                  }
                }}
              >
                Photos
                <span aria-hidden="true">{desktopPhotosOpen ? '−' : '+'}</span>
              </button>

              {desktopPhotosOpen ? (
                <div
                  id="desktop-photos-menu"
                  className="cut-nav__photo-menu"
                  role="region"
                  aria-label="Photo collection selector"
                >
                  <div className="cut-nav__photo-menu-head">
                    <b>Photography</b>
                    <Link to="/photos" onClick={() => setDesktopPhotosOpen(false)}>Open photo gallery</Link>
                  </div>
                  <div className="cut-nav__photo-menu-grid">
                    {photoLinks.map((item, index) => (
                      <NavLink
                        key={item.to}
                        ref={index === 0 ? desktopPhotosFirstLinkRef : undefined}
                        className="collection-entry"
                        to={item.to}
                        onClick={() => setDesktopPhotosOpen(false)}
                      >
                        <PhotoMenuEntry item={item} />
                      </NavLink>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>

            <div className="cut-nav__fmp" ref={desktopFmpRef} onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) setDesktopFmpOpen(false);
            }}>
              <button
                ref={desktopFmpButtonRef}
                className={`cut-nav__link cut-nav__fmp-toggle${fmpActive ? ' cut-nav__link--active' : ''}`}
                type="button"
                aria-expanded={desktopFmpOpen}
                aria-controls="desktop-fmp-menu"
                onClick={() => {
                  setDesktopPhotosOpen(false);
                  setDesktopFmpOpen((current) => !current);
                }}
                onKeyDown={(event) => {
                  if (event.key === 'ArrowDown') {
                    event.preventDefault();
                    setDesktopFmpOpen(true);
                    window.requestAnimationFrame(() => desktopFmpFirstLinkRef.current?.focus());
                  }
                }}
              >
                Films
                <span aria-hidden="true">{desktopFmpOpen ? '−' : '+'}</span>
              </button>

              {desktopFmpOpen ? (
                <div id="desktop-fmp-menu" className="cut-nav__fmp-menu" role="region" aria-label="Final major projects">
                  <p className="cut-menu__section-head">Final Major Projects</p>
                  {fmpLinks.map((item, index) => (
                    <NavLink
                      key={item.to}
                      ref={index === 0 ? desktopFmpFirstLinkRef : undefined}
                      className="cut-nav__fmp-item"
                      to={item.to}
                      state={item.state}
                      onClick={() => setDesktopFmpOpen(false)}
                    >
                      <span>{item.label}</span>
                      <small>{item.note}</small>
                    </NavLink>
                  ))}
                  <span className="cut-nav__fmp-item cut-nav__fmp-item--disabled" aria-disabled="true">
                    <span>Level 3 · Year 2</span>
                    <small>In development</small>
                  </span>
                </div>
              ) : null}
            </div>
            <NavLink className={activeLinkClass} to="/about">About</NavLink>
            <NavLink className={activeLinkClass} to="/contact">Contact</NavLink>
          </div>
        </div>

        <button
          ref={menuButtonRef}
          className="cut-nav__menu-button"
          type="button"
          aria-expanded={menuOpen}
          aria-controls="cut-room-menu"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          onClick={() => {
            setDesktopPhotosOpen(false);
            setDesktopFmpOpen(false);
            setMenuOpen((current) => !current);
          }}
        >
          <span>{menuOpen ? 'Close' : 'Menu'}</span>
          <span className="cut-nav__menu-icon" aria-hidden="true">
            <i />
            <i />
          </span>
        </button>
      </nav>

      {/* Keep the helper conversation when the index closes. */}
      <div
        hidden={!menuOpen}
        id="cut-room-menu"
        ref={menuRef}
        className="cut-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Site index"
      >
        <div className="cut-menu__top studio-wrap">
          <p className="cut-nav__brand-copy">Jack Miller</p>
          <button ref={menuCloseRef} className="cut-menu__close" type="button" onClick={closeMenu}>
            Close <span aria-hidden="true">×</span>
          </button>
        </div>

        <div className="cut-menu__body studio-wrap">
          <nav className="cut-menu__primary" aria-label="Site navigation">
            {primaryLinks.slice(0, 1).map((item) => (
              <NavLink
                key={item.to}
                className={mobileLinkClass}
                end={item.end}
                to={item.to}
                onClick={closeMenu}
              >
                <span>{item.label}</span>
              </NavLink>
            ))}

            <button
              className={`cut-menu__link cut-menu__photo-toggle${photosActive ? ' cut-menu__link--active' : ''}`}
              type="button"
              aria-expanded={mobilePhotosOpen}
              aria-controls="mobile-photo-choices"
              onClick={() => setMobilePhotosOpen((current) => !current)}
            >
              <span>Photos</span>
              <span className="cut-menu__arrow" aria-hidden="true">{mobilePhotosOpen ? '−' : '+'}</span>
            </button>

            {mobilePhotosOpen ? (
              <div id="mobile-photo-choices" className="cut-menu__photo-panel">
                <Link className="cut-menu__photo-home" to="/photos" onClick={closeMenu}>
                  Open photo gallery
                </Link>
                {photoLinks.map((item) => (
                  <NavLink
                    key={item.to}
                    className="collection-entry"
                    to={item.to}
                    onClick={closeMenu}
                  >
                    <PhotoMenuEntry item={item} />
                  </NavLink>
                ))}
              </div>
            ) : null}

            {primaryLinks.slice(1).map((item) => (
              <NavLink
                key={item.to}
                className={mobileLinkClass}
                end={item.end}
                to={item.to}
                onClick={closeMenu}
              >
                <span>{item.label}</span>
              </NavLink>
            ))}
            <NavLink className={mobileLinkClass} to="/contact" onClick={closeMenu}>Contact</NavLink>
          </nav>

          <section className="cut-menu__fmp" aria-labelledby="mobile-fmp-title">
            <div className="cut-menu__section-head">
              <p id="mobile-fmp-title">Final Major Projects</p>
            </div>
            {fmpLinks.map((item) => (
              <NavLink
                key={item.to}
                className="cut-menu__project"
                to={item.to}
                state={item.state}
                onClick={closeMenu}
              >
                <strong>{item.label}</strong>
                <span>{item.note}</span>
              </NavLink>
            ))}
            <span className="cut-menu__project cut-menu__project--disabled" aria-disabled="true">
              <strong>Level 3 · Year 2</strong>
              <span>Page under development</span>
            </span>
          </section>
        </div>

        <div className="cut-menu__foot studio-wrap">
          <PreferenceTriggers className="visitor-preference-triggers--mobile" beforeOpen={closeMenu} />
          <HelperLauncher menuOpen={menuOpen} />
        </div>
      </div>
    </header>
  );
};

export default Navbar;
