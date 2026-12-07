import React from 'react';

import usePageSeo from '../hooks/usePageSeo';
import { FilmCredits, Interior, Opening } from './InteriorLayout';

const facts = [
  ['Project', 'FMP Level 2'],
  ['Format', 'Short film'],
  ['Setting', '1939'],
  ['Status', 'Available to watch'],
];

const PressedFlower = () => (
  <svg viewBox="0 0 160 250" fill="none" aria-hidden="true">
    <path d="M82 238c-8-61 4-111-1-168" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    <path d="M82 132c-22-17-39-17-52-8 11 17 28 24 51 20" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
    <path d="M82 164c22-16 40-14 51-4-12 17-29 22-51 16" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
    <path d="M81 72c-15-13-18-30-6-42 15 8 21 22 16 41" stroke="currentColor" strokeWidth="2" />
    <path d="M81 72c10-18 25-25 41-17-2 17-14 27-33 29" stroke="currentColor" strokeWidth="2" />
    <path d="M81 72c-20 2-34-6-37-23 14-10 29-5 43 10" stroke="currentColor" strokeWidth="2" />
    <circle cx="82" cy="73" r="8" fill="currentColor" />
  </svg>
);

const FmpLevelTwoPage = () => {
  usePageSeo({ url: 'https://jackmillermedia.com/fmp-level-2/' });

  return (
    <Interior className="edition-film">
      <Opening title="The Dark Echoes of 1939" label="Level 2 · Short film">
        <p>A short film about losing a mum, set in 1939.</p>
        <div className="edition-links"><a href="#watch">Watch the film</a></div>
      </Opening>

      <section id="watch" className="edition-screen" aria-label="Watch The Dark Echoes of 1939">
        <div className="edition-screen__inner">
          <iframe
            title="The Dark Echoes of 1939"
            src="https://clip-kingdom-play.lovable.app/embed/21230af6-5a84-4072-befc-276e5f349145"
            allow="autoplay; fullscreen; picture-in-picture"
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer"
            sandbox="allow-scripts allow-same-origin allow-presentation"
          />
        </div>
      </section>

      <section className="studio-wrap edition-film__notes" aria-labelledby="archive-story-title">
        <FilmCredits items={facts} />
        <div>
          <p className="edition-label">About the film</p>
          <h2 id="archive-story-title">Remembering a mother</h2>
          <p>
            I made this film for my Level 2 final major project. I wanted to show what it’s
            like to miss your mum. Sometimes it’s a sound you recognise. Sometimes it’s
            finding something of hers in a room that feels too quiet.
          </p>
          <div className="edition-film__flower"><PressedFlower /></div>
        </div>
      </section>
    </Interior>
  );
};

export default FmpLevelTwoPage;
