import React from 'react';
import { Link } from 'react-router-dom';
import aisle from '../assets/Features/aisle.jpg';
import clock from '../assets/Features/clock.jpg';

export const films = [
  { title: 'The Dark Echoes of 1939', path: '/fmp-level-2', level: 'Level 2', time: '03:20',
    synopsis: 'A short film about losing a mum, set in 1939.', still: aisle,
    alt: 'A lone figure walking up the aisle of a church' },
  { title: 'The Final Lesson', path: '/the-final-lesson', level: 'Level 3, Year 1 · 18+', time: '06:00',
    synopsis: 'I wrote, directed and produced this film about a fight for survival.', still: clock,
    alt: 'A figure at a kitchen counter, silhouetted against a window' },
];

const FilmProgramme = () => (
  <section className="film-list studio-wrap" id="films" aria-labelledby="film-programme-title">
    <header className="film-list__heading">
      <h2 id="film-programme-title">Short films</h2>
      <svg className="programme-reels" viewBox="0 0 134 54" fill="none" aria-hidden="true" focusable="false">
        <path d="M24 7h82M24 45l28 5h26l28-5" stroke="currentColor" />
        {[25, 107].map((x, i) => (
          <g key={x} transform={`translate(${x} 26)`}>
            <circle r="21" fill="var(--paper)" stroke="currentColor" />
            <g className="programme-reels__wheel">
              <circle r="19" fill="currentColor" />
              {[0, 72, 144, 216, 288].map(a => (
                <circle key={a} cy="-11" r="4.5" fill="var(--paper)" transform={`rotate(${a + i * 35})`} />
              ))}
              <path d="M0-18v5" stroke="var(--poppy)" strokeWidth="2" />
            </g>
            <circle r="2.5" fill="var(--paper)" />
          </g>
        ))}
      </svg>
    </header>
    {films.map(({ title, path, level, synopsis, still, alt, time }) => (
      <Link key={path} to={path}>
        <span className="film-list__still">
          <img src={still} width="1600" height="900" alt={alt} loading="lazy" />
          <i className="play-mark" aria-hidden="true" />
        </span>
        <div className="film-list__credit">
          <h3>{title}</h3>
          <p>{synopsis}</p>
          <small>FMP · {level}</small>
        </div>
        <span className="film-list__time">{time}</span>
      </Link>
    ))}
  </section>
);

export default FilmProgramme;
