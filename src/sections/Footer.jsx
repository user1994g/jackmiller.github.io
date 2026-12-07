import React from 'react';
import { Link } from 'react-router-dom';
import BackToTop from '../components/BackToTop';

const Footer = () => (
  <footer className="site-footer" id="site-footer">
    <div className="site-footer__main studio-wrap">
      <div>
        <img src="/logo192.png" alt="" width="56" height="56" loading="lazy" />
        <Link to="/contact" className="site-footer__availability">Get in touch</Link>
      </div>

      <nav id="explore" className="site-footer__links" aria-label="Footer navigation">
        <Link to="/3d-art">3D Art</Link>
        <Link to="/photos">Photos</Link>
        <Link to="/fmp-level-2">The Dark Echoes of 1939</Link>
        <Link to="/the-final-lesson">The Final Lesson</Link>
        <Link to="/about">About</Link>
        <Link to="/write-ups">Write Ups</Link>
      </nav>
    </div>

    <div className="site-footer__bottom studio-wrap">
      <span>© {new Date().getFullYear()} Jack Miller Media</span>
      <span>Film &amp; photography · UK</span>
      <span className="site-footer__policies">
        <Link to="/privacy">Privacy</Link>
        <Link to="/terms">Terms</Link>
        <BackToTop />
      </span>
    </div>
  </footer>
);

export default Footer;
