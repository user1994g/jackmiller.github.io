import React from 'react';
import { Link } from 'react-router-dom';

import usePageSeo from '../hooks/usePageSeo';
import { Interior } from './InteriorLayout';

const WireCube = () => (
  <svg className="edition-cube" viewBox="0 0 430 480" fill="none" aria-hidden="true">
    {Array.from({ length: 21 }, (_, i) => (
      <path
        key={i}
        d={`M215 ${20 + i * 11} l195 110 -195 110 -195 -110Z`}
        stroke="currentColor"
        strokeWidth="1.4"
      />
    ))}
  </svg>
);

const UnderDevelopmentPage = () => {
  usePageSeo({ url: 'https://jackmillermedia.com/3d-art/' });

  return (
    <Interior className="edition-development">
      <section className="studio-wrap edition-opening" aria-labelledby="wip-title">
        <div>
          <p className="edition-label">3D Art</p>
          <h1 id="wip-title">Page under development</h1>
          <p>I’m still working on my 3D gallery. You can see my photographs in the meantime.</p>
          <div className="edition-links"><Link to="/photos">Browse photographs</Link></div>
        </div>
        <WireCube />
      </section>
    </Interior>
  );
};

export default UnderDevelopmentPage;
