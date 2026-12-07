import React from 'react';
import { Link } from 'react-router-dom';

import Stats from './Stats';

const paths = [
  ['Photographs', 'Countryside and wildlife', '/photos'],
  ['Write ups', 'Planning, shooting and editing', '/write-ups'],
  ['3D Art', 'In development', '/3d-art'],
  ['About me', 'My background in creative media', '/about'],
];

const HeroButtons = () => (
  <section className="edition-index studio-wrap" id="explore" aria-labelledby="explore-title">
    <header>
      <h2 id="explore-title">Index</h2>
      <Stats />
    </header>
    <nav aria-label="Explore the portfolio">
      <a href="#films"><span>Short films</span>Final major projects</a>
      {paths.map(([title, description, path]) => (
        <Link to={path} key={path}>
          <span>{title}</span>{description}
        </Link>
      ))}
    </nav>
  </section>
);

export default HeroButtons;
