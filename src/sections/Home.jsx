import gsap from 'gsap';
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

import BirthdayArt from '../art/BirthdayArt';
import ChristmasArt from '../art/ChristmasArt';
import HalloweenArt from '../art/HalloweenArt';
import railway from '../assets/ArchivePhotos/railway-curve.jpg';
import rain from '../assets/Features/rain.jpg';
import rainLoop from '../assets/Features/rain.mp4';
import lessonLoop from '../assets/Features/lesson.mp4';
import doorway from '../assets/Features/lesson-doorway.jpg';
import drift from '../assets/Features/drift.jpg';
import { films } from './FilmProgramme';

const cuts = [
  { ...films[0], shot: 'echoes', preview: rainLoop, still: rain, lines: ['The Dark Echoes', <><i>of</i> 1939</>],
    alt: 'A figure approaching a stone church in the rain' },
  { title: 'Another Train Coming', lines: ['Another Train', 'Coming'], still: railway,
    alt: 'Tracks curving through trees at a railway crossing', collection: 'Countryside', path: '/photos/countryside' },
  { ...films[1], shot: 'lesson', still: doorway, preview: lessonLoop, rating: '18+',
    alt: 'A figure entering a hallway through the bright front door', lines: [<><i>The</i> Final</>, 'Lesson'] },
  { title: 'Drift', lines: ['Drift'], still: drift, alt: 'A white swan passing through reflected green branches',
    collection: 'Animals', path: '/photos/animals' },
];

const motionQuery = '(prefers-reduced-motion: reduce)';
const wrap = n => (n + cuts.length) % cuts.length;

const Home = () => {
  const [active, setActive] = useState(0);
  const [motion, setMotion] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState({});
  const picture = useRef(null);
  const scene = useRef(null);
  const title = useRef(null);
  const timeline = useRef(null);
  const previous = useRef(null);
  const scrub = useRef(null);
  const playhead = useRef(null);
  const pausedByUser = useRef(false);
  const cut = cuts[active];
  const preview = motion && !failed[active] ? cut.preview : undefined;
  const failPreview = () => setFailed(current => ({ ...current, [active]: true }));

  useEffect(() => {
    const pref = window.matchMedia(motionQuery);
    const update = () => setMotion(!pref.matches && !navigator.connection?.saveData);
    update();
    pref.addEventListener?.('change', update);
    return () => pref.removeEventListener?.('change', update);
  }, []);

  // Only mount the selected preview. Explicit pauses survive changing shots.
  useEffect(() => {
    const video = scene.current;
    timeline.current?.style.removeProperty('--played');
    setPlaying(false);
    if (!video || !window.IntersectionObserver) return;
    let visible = false;
    const update = () => {
      if (visible && !document.hidden && !pausedByUser.current) video.play()?.catch(() => {});
      else if (!video.paused) video.pause();
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    observer.observe(video);
    document.addEventListener('visibilitychange', update);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', update);
      if (!video.paused) video.pause();
    };
  }, [preview]);

  useLayoutEffect(() => {
    const outgoing = previous.current;
    previous.current = active;
    // Cut immediately while scrubbing, wipe between individually selected shots.
    if (outgoing === active || playhead.current?.moving || window.matchMedia(motionQuery).matches) return;
    const layers = picture.current.children;
    const right = active > outgoing;
    const ctx = gsap.context(() => {
      if (outgoing === null) {
        const root = picture.current.parentElement;
        gsap.from(title.current.querySelectorAll('.reel__line > span'), {
          yPercent: 125, duration: .92, stagger: .13, ease: 'power4.out', clearProps: 'transform',
        });
        gsap.from(root.querySelector('.reel__action'), {
          opacity: 0, x: -14, delay: .32, duration: .6, clearProps: 'opacity,transform',
        });
        gsap.from(root.querySelectorAll('.reel__strip button'), {
          y: 16, opacity: 0, duration: .56, stagger: .07, delay: .18, clearProps: 'opacity,transform',
        });
        return;
      }
      gsap.set(layers[outgoing], { visibility: 'visible' });
      gsap.from(layers[active], {
        clipPath: right ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)',
        ease: 'power3.inOut', duration: .68, clearProps: 'clipPath',
        onComplete: () => { layers[outgoing].style.visibility = ''; },
      });
      gsap.from(layers[active].firstChild, { scale: 1.08, ease: 'power3.out', duration: 1.15 });
      gsap.from(title.current.querySelectorAll('.reel__line > span'), {
        yPercent: 115, duration: .76, stagger: .075, ease: 'power3.out',
      });
    });
    return () => ctx.revert();
  }, [active]);

  const keys = (event, index) => {
    const next = { ArrowLeft: wrap(index - 1), ArrowRight: wrap(index + 1), Home: 0, End: cuts.length - 1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setActive(next);
    event.currentTarget.parentElement.children[next].focus({ preventScroll: true });
  };

  const seek = event => {
    const drag = playhead.current;
    if (!drag || drag.id !== event.pointerId) return;
    const strip = event.currentTarget;
    const moving = event.type === 'pointermove';
    if (moving && !drag.moving && Math.abs(event.clientX - drag.x) < 5) return;

    const { left, width } = strip.getBoundingClientRect();
    const fraction = Math.max(0, Math.min(1, (event.clientX - left) / width));
    const index = Math.min(cuts.length - 1, Math.floor(fraction * cuts.length));
    if (moving) {
      drag.moving = true;
      strip.style.setProperty('--seek', `${fraction * 100}%`);
    } else {
      strip.style.removeProperty('--seek');
      playhead.current = null;
      strip.children[index].focus({ preventScroll: true });
    }
    setActive(index);
  };

  const cancelSeek = event => {
    const drag = playhead.current;
    if (!drag || drag.id !== event.pointerId) return;
    playhead.current = null;
    event.currentTarget.style.removeProperty('--seek');
    setActive(drag.start);
  };

  return (
    <section id="home" className="reel" aria-labelledby="home-title">
      <h1 id="home-title" className="reel__name">Jack Miller — Film &amp; photography</h1>
      <div className="reel__picture" ref={picture}
        onPointerDown={event => {
          if (!event.isPrimary || event.button !== 0) return;
          scrub.current = { x: event.clientX, y: event.clientY, id: event.pointerId };
          event.currentTarget.setPointerCapture?.(event.pointerId);
        }}
        onPointerCancel={() => { scrub.current = null; }}
        onPointerUp={event => {
          const start = scrub.current;
          if (!start || start.id !== event.pointerId) return;
          scrub.current = null;
          const dx = start.x - event.clientX;
          if (Math.abs(dx) > Math.max(42, Math.abs(start.y - event.clientY))) setActive(wrap(active + Math.sign(dx)));
        }}>
        {cuts.map(({ still, alt, shot }, i) => (
          <div key={still} className="reel__shot" data-shot={shot} aria-hidden={active !== i}>
            <div>
              <img src={still} alt={alt} fetchpriority={i === 0 ? 'high' : 'low'} draggable="false" />
              {i === active && preview && (
                <video ref={scene} src={preview} poster={still} muted playsInline loop preload="none"
                  onTimeUpdate={({ currentTarget: v }) => {
                    if (v === scene.current && v.duration > 0) timeline.current?.style.setProperty('--played', v.currentTime / v.duration);
                  }}
                  aria-hidden="true" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
                  onError={failPreview} />
              )}
            </div>
          </div>
        ))}
      </div>
      <HalloweenArt /><ChristmasArt /><BirthdayArt />
      <div className="reel__lower">
        <div aria-live="polite" aria-atomic="true">
          <h2 className="reel__title" data-shot={cut.shot} ref={title} aria-label={cut.title}>
            {cut.lines.map((line, i) => <span className="reel__line" key={i}><span>{line}</span></span>)}
          </h2>
          <Link className="reel__action" to={cut.path}
            state={cut.collection ? { photograph: cut.title } : undefined}
            aria-label={cut.time ? 'Watch ' + cut.title + (cut.rating ? ' (' + cut.rating + ')' : '') : 'View ' + cut.collection + ' photographs'}>
            <i className={cut.time ? 'play-mark' : 'photo-mark'} aria-hidden="true" />
            {cut.time ? 'Watch film' : 'View photographs'}
            <span>{cut.time || cut.collection}{cut.rating && ' · ' + cut.rating}</span>
          </Link>
        </div>
        <div className="reel__deck">
          <div className="reel__index">
            <span>Films &amp; photography</span>
            {preview && (
              <button type="button" aria-label={playing ? 'Pause preview' : 'Play preview'}
                title={playing ? 'Pause preview' : 'Play preview'} onClick={() => {
                  const v = scene.current;
                  pausedByUser.current = !v.paused;
                  if (v.paused) v.play()?.catch(error => { if (error.name !== 'AbortError') failPreview(); });
                  else v.pause();
                }}>
                <svg viewBox="0 0 16 16" width="14" aria-hidden="true" fill="currentColor">
                  <path d={playing ? 'M3 2h3v12H3zM10 2h3v12h-3z' : 'M3 2v12l11-6z'} />
                </svg>
              </button>
            )}
            <span>0{active + 1} / 04</span>
          </div>
          <div className="reel__strip" ref={timeline} role="group" aria-label="Featured work" style={{ '--cut': active }}
            onPointerDown={event => {
              if (!event.isPrimary || event.button !== 0) return;
              playhead.current = { id: event.pointerId, x: event.clientX, start: active };
              // Deliver the release to the strip, not to the button where a drag began.
              event.currentTarget.setPointerCapture?.(event.pointerId);
            }}
            onPointerMove={seek} onPointerUp={seek} onPointerCancel={cancelSeek} onLostPointerCapture={cancelSeek}>
            {cuts.map((item, i) => (
              <button key={item.path} type="button" aria-pressed={i === active} aria-label={item.title}
                title={item.title} onKeyDown={event => keys(event, i)} onClick={() => setActive(i)}>
                <img src={item.still} alt="" draggable="false" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Home;
