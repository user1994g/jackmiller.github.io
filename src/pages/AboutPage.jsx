import React from 'react';
import { Link } from 'react-router-dom';

import portrait from '../assets/Images/pfp-display.jpg';
import usePageSeo from '../hooks/usePageSeo';
import { Interior, Opening } from './InteriorLayout';

const disciplines = [
  {
    title: 'Film',
    text: 'Writing and directing short films',
  },
  {
    title: 'Photography',
    text: 'Countryside, wildlife and portraits',
  },
  {
    title: 'Videography',
    text: 'Camera work, sound, colour and editing',
  },
  {
    title: 'Portfolio',
    text: 'Finished work, experiments and notes from the edit',
  },
];

const AboutPage = () => {
  usePageSeo({ url: 'https://jackmillermedia.com/about/' });

  return (
    <Interior>
      <Opening label="About" title="Jack Miller">
        <p>I’m a creative media student. I make short films, take photographs and edit my own work.</p>
      </Opening>

      <section className="studio-wrap edition-profile__body" aria-labelledby="profile-story-title">
        <figure className="edition-portrait">
          <img
            src={portrait}
            alt="Portrait of Jack Miller"
            width="1600"
            height="1064"
            decoding="async"
            fetchpriority="high"
          />
          <figcaption>Jack Miller</figcaption>
        </figure>

        <div className="edition-profile__copy">
          <h2 id="profile-story-title">Behind the camera</h2>
          <p>
            The two films I made for my course are quite different. The Dark Echoes of 1939
            is about losing your mum. The Final Lesson is a fight for survival. I wrote,
            directed and produced that one myself.
          </p>
          <p>I took the countryside and swan photos on an iPhone 15 Pro Max. Most are from walks in the English countryside.</p>
          <dl className="edition-credits" aria-label="Creative disciplines">
            {disciplines.map(({ title, text }) => (
              <div key={title}><dt>{title}</dt><dd>{text}</dd></div>
            ))}
          </dl>
          <div className="edition-links">
            <Link to="/fmp-level-2">Watch The Dark Echoes of 1939</Link>
            <Link to="/photos">Browse photos</Link>
          </div>
        </div>
      </section>
    </Interior>
  );
};

export default AboutPage;
