import React from 'react';

import usePageSeo from '../hooks/usePageSeo';
import { FilmCredits, Interior, Opening } from './InteriorLayout';

const FILM_STREAM =
  'https://clip-kingdom-play.lovable.app/api/public/stream/878b4496-ab7a-47fe-8e0f-0b489311241c';
const FILM_POSTER = `${process.env.PUBLIC_URL}/new-home/img/44.jpg`;

const credits = [
  ['Project', 'FMP Level 3 · Year 1'],
  ['Released', '2024'],
  ['Age rating', '18+'],
  ['Writer, director & producer', 'Jack Miller'],
];

const FinalLessonPage = () => {
  usePageSeo({ url: 'https://jackmillermedia.com/the-final-lesson/' });

  return (
    <Interior className="edition-film">
      <Opening title="The Final Lesson" label="Level 3 · Short film, 2024">
        <p>An independently made student film about a brutal fight for survival.</p>
        <div className="edition-links"><a href="#watch">Watch the film (18+)</a></div>
      </Opening>

      <section id="watch" className="edition-screen" aria-labelledby="lesson-watch-title">
        <div className="edition-screen__inner">
          <header>
            <h2 id="lesson-watch-title">Watch The Final Lesson</h2>
            <p>18+ · Viewer discretion is advised.</p>
          </header>
          <video
            src={FILM_STREAM}
            poster={FILM_POSTER}
            controls
            playsInline
            preload="metadata"
            controlsList="nodownload noplaybackrate"
            disablePictureInPicture
            disableRemotePlayback
            onContextMenu={(event) => event.preventDefault()}
            aria-label="Play The Final Lesson"
          />
        </div>
      </section>

      <section className="studio-wrap edition-film__notes" aria-labelledby="lesson-about-title">
        <FilmCredits items={credits} />
        <div>
          <p className="edition-label">About the film</p>
          <h2 id="lesson-about-title">A brutal fight for survival</h2>
          <p>
            I wrote, directed and produced The Final Lesson for my Level 3 final major project.
            I made the film independently, from the first idea to the final edit.
          </p>
          <figure className="edition-film__still">
            <img
              src={FILM_POSTER}
              alt="Production still from The Final Lesson"
              loading="lazy"
              decoding="async"
              width="1600"
              height="900"
            />
            <figcaption>The Final Lesson, 2024</figcaption>
          </figure>
        </div>
      </section>
    </Interior>
  );
};

export default FinalLessonPage;
