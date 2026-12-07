import React, { useState } from 'react';
import { Link } from 'react-router-dom';

import pfp from '../assets/Images/pfp-display.jpg';
import ImageLightbox from '../components/ImageLightbox';

const About = () => {
  const [expanded, setExpanded] = useState(false);

  return (
    <section className="edition-profile studio-wrap" id="about" aria-labelledby="about-title">
      <figure>
        <button type="button" aria-label="Open portrait of Jack Miller" onClick={() => setExpanded(true)}>
          <img src={pfp} alt="Portrait of Jack Miller" width="1600" height="1064" loading="lazy" decoding="async" />
        </button>
      </figure>
      <div>
        <h2 id="about-title">Jack Miller</h2>
        <p>I study creative media in the UK. I make short films and take photographs. I also write about the shoots and what I change in the edit.</p>
        <Link className="edition-link" to="/about">About me</Link>
        <Link className="edition-link" to="/write-ups">Read my write ups</Link>
      </div>
      {expanded && <ImageLightbox image={{ src: pfp, alt: 'Portrait of Jack Miller' }} onClose={() => setExpanded(false)} />}
    </section>
  );
};

export default About;
