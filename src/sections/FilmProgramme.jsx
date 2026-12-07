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
    <h2 id="film-programme-title">Short films</h2>
    {films.map(({ title, path, level, synopsis, still, alt, time }) => (
      <Link key={path} to={path}>
        <span className="film-list__still">
          <img src={still} width="1600" height="900" alt={alt} loading="lazy" />
          <i className="play-mark" aria-hidden="true" />
        </span>
        <div>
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
