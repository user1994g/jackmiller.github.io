import React, { useRef } from 'react';
import { act, fireEvent, render, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import gsap from 'gsap';
import FilmProgramme from '../sections/FilmProgramme';
import Shop from '../sections/Shop';
import About from '../sections/About';
import useHomeScroll from './useHomeScroll';

jest.mock('gsap', () => ({
  __esModule: true,
  default: { registerPlugin: jest.fn(), timeline: jest.fn(), context: jest.fn() },
}));
jest.mock('gsap/ScrollTrigger', () => ({ __esModule: true, default: { refresh: jest.fn() } }));

const REDUCED = '(prefers-reduced-motion: reduce)';
const originalMedia = window.matchMedia;

function installMedia(reduced = false) {
  const queries = new Map();
  const media = query => {
    if (!queries.has(query)) {
      const record = Object.assign(new EventTarget(), {
        media: query, matches: query === REDUCED ? reduced : query.includes('min-width'),
      });
      queries.set(query, record);
    }
    return queries.get(query);
  };
  Object.defineProperty(window, 'matchMedia', { configurable: true, value: media });
  return value => {
    const pref = media(REDUCED);
    pref.matches = value;
    act(() => { pref.dispatchEvent(Object.assign(new Event('change'), { matches: value, media: REDUCED })); });
  };
}

function Page() {
  const ref = useRef(null);
  useHomeScroll(ref);
  return (
    <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <aside aria-label="Outside the homepage"><FilmProgramme /></aside>
      <main ref={ref}><FilmProgramme /><Shop /><About /></main>
    </MemoryRouter>
  );
}

const triggers = () => gsap.timeline.mock.calls.map(([config]) => config?.scrollTrigger).filter(Boolean);

beforeEach(() => {
  gsap.context.mockImplementation(fn => { fn(); return { revert: jest.fn() }; });
  gsap.timeline.mockImplementation(() => {
    const timeline = { fromTo: () => timeline, to: () => timeline, from: () => timeline };
    return timeline;
  });
});

afterEach(() => {
  Object.defineProperty(window, 'matchMedia', { configurable: true, value: originalMedia });
});

test('scroll-linked scenes belong to this homepage and leave scrolling and links native', () => {
  installMedia();
  const view = render(<Page />);
  const main = view.getByRole('main');
  const scenes = triggers();
  expect(scenes.length).toBeGreaterThan(0);
  expect(scenes.some(scene => scene.scrub)).toBe(true);
  scenes.forEach(scene => {
    expect(main).toContainElement(scene.trigger);
    expect(scene.pin).toBeFalsy();
    expect(scene.snap).toBeFalsy();
  });
  expect(fireEvent.wheel(main, { deltaY: 180, cancelable: true })).toBe(true);
  expect(fireEvent.touchMove(main, { cancelable: true })).toBe(true);
  expect(within(main).getByRole('link', { name: /The Dark Echoes of 1939/ }))
    .toHaveAttribute('href', '/fmp-level-2');
  const contexts = gsap.context.mock.results.map(result => result.value);
  view.unmount();
  contexts.forEach(ctx => expect(ctx.revert).toHaveBeenCalled());
});

test('reduced motion keeps the portfolio readable without creating any scroll timelines', () => {
  installMedia(true);
  const view = render(<Page />);
  expect(triggers()).toHaveLength(0);
  const main = within(view.getByRole('main'));
  expect(main.getByRole('heading', { name: 'Short films' })).toBeVisible();
  expect(main.getByRole('button', { name: /Open Footbridge Ahead/ })).toBeVisible();
});

test('changing motion preference removes the existing scenes and stops observing after leaving', () => {
  const reduce = installMedia();
  const view = render(<Page />);
  const count = triggers().length;
  expect(count).toBeGreaterThan(0);
  const contexts = gsap.context.mock.results.map(result => result.value);
  reduce(true);
  contexts.forEach(ctx => expect(ctx.revert).toHaveBeenCalled());
  expect(triggers()).toHaveLength(count);
  reduce(false);
  expect(triggers().length).toBeGreaterThan(count);
  view.unmount();
  const afterLeaving = triggers().length;
  reduce(true);
  reduce(false);
  expect(triggers()).toHaveLength(afterLeaving);
});
