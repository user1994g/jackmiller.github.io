import React, { useState } from 'react';
import { Link } from 'react-router-dom';

import ImageLightbox from '../components/ImageLightbox';
import galleryPhotos from '../content/gallery';

const Shop = () => {
  const [activeIndex, setActiveIndex] = useState(null);

  const renderPhoto = (photo, index) => (
    <figure key={photo.title}>
      <button type="button" aria-label={`Open ${photo.title}`} onClick={() => setActiveIndex(index)}>
        <img src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} loading="lazy" decoding="async" />
      </button>
      <figcaption>{photo.title}<span>{photo.note}</span></figcaption>
    </figure>
  );

  return (
    <section className="edition-stills studio-wrap" id="photos" aria-labelledby="gallery-title">
      <header className="edition-heading">
        <h2 id="gallery-title">Country walks</h2>
        <p>Photographs from the English countryside.</p>
      </header>
      <div className="edition-stills__spread">
        {[1, 5, 4].map(i => renderPhoto(galleryPhotos[i], i))}
        <Link className="edition-link" to="/photos">View my photographs</Link>
      </div>
      {activeIndex !== null && (
        <ImageLightbox images={galleryPhotos} initialIndex={activeIndex} onClose={() => setActiveIndex(null)} />
      )}
    </section>
  );
};

export default Shop;
