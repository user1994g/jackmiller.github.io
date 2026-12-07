import React from 'react';

const BackToTop = () => (
  <button className="cut-back-top" type="button" onClick={() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.querySelector('.cut-nav__brand')?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, left: 0, behavior: reduce ? 'auto' : 'smooth' });
  }}>
    Back to top <span aria-hidden="true">↑</span>
  </button>
);

export default BackToTop;
