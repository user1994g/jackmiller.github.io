import gsap from 'gsap';
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

import { photoCategories, photoCollections } from '../content/photoCollections';
import usePageSeo from '../hooks/usePageSeo';
import ImageLightbox from './ImageLightbox';
import '../styles/Photos.css';

const entriesFor = (key) => photoCollections[key].photos.map((photo) => ({ ...photo, collection: key }));
const allPhotographs = photoCategories.flatMap(({ slug }) => entriesFor(slug));
const number = (value) => String(value).padStart(2, '0');

const CollectionNav = ({ active }) => (
  <div className="photo-room__filters">
    <Link to="/photos" aria-label="All photographs" aria-current={!active ? 'page' : undefined}>
      All <sup>{allPhotographs.length}</sup>
    </Link>
    <nav className="photo-room__collections" aria-label="Photo collections">
      {photoCategories.map(({ slug, label }) => (
        <Link key={slug} to={`/photos/${slug}`} aria-current={active === slug ? 'page' : undefined}>
          {label}<sup>{photoCollections[slug].photos.length}</sup>
        </Link>
      ))}
    </nav>
  </div>
);

const LayoutSelector = ({ mode, setMode }) => (
  <div className="photo-room__views" role="group" aria-label="Photograph layout">
    <button type="button" aria-label="Gallery view" aria-pressed={mode === 'gallery'} onClick={() => setMode('gallery')}>
      <svg viewBox="0 0 18 18" aria-hidden="true"><path d="M1 3h16v12H1z" /></svg>
      Gallery
    </button>
    <button type="button" aria-label="Grid view" aria-pressed={mode === 'grid'} onClick={() => setMode('grid')}>
      <svg viewBox="0 0 18 18" aria-hidden="true"><path d="M1 1h7v7H1zm9 0h7v7h-7zM1 10h7v7H1zm9 0h7v7h-7z" /></svg>
      Grid
    </button>
  </div>
);

const PhotographyGallery = ({ collectionKey = null }) => {
  const collection = photoCollections[collectionKey];
  const images = useMemo(() => collectionKey ? entriesFor(collectionKey) : allPhotographs, [collectionKey]);
  const { state } = useLocation();
  const [index, setIndex] = useState(() => Math.max(0, images.findIndex(photo => photo.title === state?.photograph)));
  const [mode, setMode] = useState('gallery');
  const [expandedIndex, setExpandedIndex] = useState(null);
  const workspaceRef = useRef(null);
  const stripRef = useRef(null);
  const touchRef = useRef(null);
  const swipedRef = useRef(false);
  const directionRef = useRef(0);
  const current = images[index];
  const label = collection?.label || 'Photographs';

  usePageSeo({ url: `https://jackmillermedia.com/photos/${collectionKey ? `${collectionKey}/` : ''}` });

  useLayoutEffect(() => {
    if (!images.length || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const context = gsap.context(() => {
      if (mode === 'grid') {
        gsap.from('.photo-room__grid-photo', {
          y: 12, opacity: .2, stagger: .022, duration: .44, ease: 'power3.out', clearProps: 'transform,opacity',
        });
      } else if (directionRef.current) {
        // Reveal from the edge the visitor moved towards. Leave the photograph
        // intact once the cut is over; no panning, zooming or horizontal page scroll.
        gsap.from('.photo-room__stage img', {
          clipPath: directionRef.current > 0 ? 'inset(0 0 0 52%)' : 'inset(0 52% 0 0)',
          duration: .48, ease: 'power3.out', clearProps: 'clipPath',
        });
      }
    }, workspaceRef);
    return () => context.revert();
  }, [images.length, index, mode]);

  useEffect(() => {
    const strip = stripRef.current;
    const thumbnail = strip?.children[index];
    if (!thumbnail) return undefined;
    const align = () => {
      const left = thumbnail.offsetLeft;
      if (left < strip.scrollLeft || left + thumbnail.offsetWidth > strip.scrollLeft + strip.clientWidth) {
        strip.scrollTo?.({ left: Math.max(0, left - strip.clientWidth / 2 + thumbnail.offsetWidth / 2), behavior: 'auto' });
      }
    };
    align();
    window.addEventListener('resize', align);
    return () => window.removeEventListener('resize', align);
  }, [index, mode]);

  const move = (direction) => {
    directionRef.current = direction;
    setIndex((value) => (value + direction + images.length) % images.length);
  };

  const stageKeyDown = (event) => {
    if (event.key === 'ArrowLeft') { event.preventDefault(); move(-1); }
    if (event.key === 'ArrowRight') { event.preventDefault(); move(1); }
  };

  const startSwipe = (event) => {
    swipedRef.current = false;
    const touch = event.touches[0];
    touchRef.current = event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null;
  };

  const endSwipe = (event) => {
    const start = touchRef.current;
    touchRef.current = null;
    const touch = event.changedTouches[0];
    if (!start || !touch) return;
    const x = touch.clientX - start.x;
    const y = touch.clientY - start.y;
    if (Math.abs(x) > 48 && Math.abs(x) > Math.abs(y)) {
      event.preventDefault();
      swipedRef.current = true;
      move(x < 0 ? 1 : -1);
    }
  };

  const enlarge = (event) => {
    if (event.detail !== 0 && swipedRef.current) {
      swipedRef.current = false;
      return;
    }
    setExpandedIndex(index);
  };

  return (
    <>
      <main id="main-content" className="photo-room folio-page">
        <section className="studio-wrap" aria-labelledby="photography-title">
          <header className="photo-room__header">
            <h1 id="photography-title">{label}</h1>
            {images.length > 0 && <LayoutSelector mode={mode} setMode={setMode} />}
          </header>
          <CollectionNav active={collectionKey} />

          <div ref={workspaceRef}>
            {!images.length ? (
              <section className="photo-room__empty" aria-labelledby="empty-collection-title">
                <h2 id="empty-collection-title">{collectionKey === 'movies' ? 'No movie photographs selected.' : 'No sports photographs added yet.'}</h2>
                <div className="edition-links"><Link to="/photos">View the photographs</Link></div>
              </section>
            ) : mode === 'gallery' ? (
              <div className="photo-room__viewer" role="group" aria-label="Photograph viewer" onKeyDown={stageKeyDown}>
                <button
                  className="photo-room__stage"
                  type="button"
                  aria-label={`Enlarge ${current.title}`}
                  onClick={enlarge}
                  onTouchStart={startSwipe}
                  onTouchEnd={endSwipe}
                  onTouchCancel={() => { touchRef.current = null; }}
                >
                  <img
                    key={current.src}
                    src={current.src}
                    alt={current.alt}
                    width={current.width}
                    height={current.height}
                    loading="eager"
                    decoding="async"
                    fetchpriority={index === 0 ? 'high' : undefined}
                  />
                </button>

                <div className="photo-room__sidebar">
                  <div className="photo-room__tools">
                    <span>{number(index + 1)} / {number(images.length)}</span>
                    <button type="button" aria-label="Previous photograph" onClick={() => move(-1)}>Previous</button>
                    <button type="button" aria-label="Next photograph" onClick={() => move(1)}>Next</button>
                    <button type="button" aria-label="Full screen" onClick={() => setExpandedIndex(index)}>
                      <svg viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6">
                        <path d="M2 8V2h6m4 0h6v6m0 4v6h-6m-4 0H2v-6" />
                      </svg>
                    </button>
                  </div>
                  <div className="photo-room__caption" aria-live="polite" aria-atomic="true">
                    <h2>{current.title}</h2>
                    <p>{photoCollections[current.collection].label} · {current.note}</p>
                  </div>
                  <div className="photo-room__filmstrip" ref={stripRef} role="group" aria-label="Choose a photograph">
                    {images.map((photo, photoIndex) => (
                      <button
                        type="button"
                        key={photo.src}
                        aria-label={`Show ${photo.title}`}
                        aria-pressed={index === photoIndex}
                        onClick={() => { directionRef.current = photoIndex - index; setIndex(photoIndex); }}
                      >
                        <img src={photo.src} alt="" width={photo.width} height={photo.height} loading="lazy" decoding="async" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="photo-room__grid" role="group" aria-label="All photographs in this collection">
                {images.map((photo, photoIndex) => (
                  <button className="photo-room__grid-photo" type="button" key={photo.src} aria-label={`Open ${photo.title}`} onClick={() => setExpandedIndex(photoIndex)}>
                    <img src={photo.src} alt="" width={photo.width} height={photo.height} loading="lazy" decoding="async" />
                    <span>{photo.title}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>

        <section className="photo-room__notes studio-wrap" aria-labelledby="photo-notes-title">
          <h2 id="photo-notes-title">About the photographs</h2>
          <div>
            <p>{collectionKey === 'countryside' ? 'Ten photographs from woodland paths, fields, railway crossings and quiet water.' : collectionKey === 'animals' ? 'Four photographs following one swan through reeds and reflections on the water.' : images.length ? 'The countryside set has ten photographs. The wildlife set follows one swan over four photographs. Sports and movie photographs will be added later.' : 'There are countryside and wildlife photographs to see in the other collections.'}</p>
            <div className="edition-links"><Link to="/about">About Jack</Link></div>
          </div>
        </section>
      </main>
      {expandedIndex !== null && (
        <ImageLightbox images={images} initialIndex={expandedIndex} onClose={(lastIndex) => {
          directionRef.current = 0;
          setIndex(lastIndex);
          setExpandedIndex(null);
        }} />
      )}
    </>
  );
};

export default PhotographyGallery;
