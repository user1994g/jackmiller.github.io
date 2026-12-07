import React from 'react';
import { photoCollections } from '../content/photoCollections';
import { films } from './FilmProgramme';

const published = Object.values(photoCollections).filter((collection) => collection.photos.length > 0);
const count = published.reduce((total, collection) => total + collection.photos.length, 0);

const Stats = () => (
  <p aria-label="Portfolio snapshot">
    {films.length} short films, {count} photographs in {published.length} collections and 4 write ups.
  </p>
);

export default Stats;
