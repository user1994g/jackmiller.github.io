import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

import App from './App';
import { isBirthdaySeason, isChristmasSeason, isHalloweenSeason } from './components/SeasonalTheme';
import { buildTranslationUrl, TRANSLATION_LANGUAGES } from './content/translationLanguages';

jest.mock('gsap', () => ({
  __esModule: true,
  default: {
    context: jest.fn((fn) => {
      if (typeof fn === 'function') fn();
      return { revert: jest.fn() };
    }),
    from: jest.fn(),
    to: jest.fn(),
    set: jest.fn(),
    timeline: jest.fn(),
    registerPlugin: jest.fn(),
    utils: { toArray: jest.fn(() => []) },
  },
}));

jest.mock('gsap/ScrollTrigger', () => ({
  __esModule: true,
  default: {
    refresh: jest.fn(),
  },
}));

jest.mock('animejs/lib/anime.es.js', () => ({
  __esModule: true,
  default: jest.fn(),
}));

const mutedProperty = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, 'muted');

beforeAll(() => {
  global.fetch = () => Promise.resolve({ ok: false });
  // jsdom fires volumechange synchronously while React sets the muted prop.
  // Store the actual prop on each element without that render-time event.
  Object.defineProperty(HTMLMediaElement.prototype, 'muted', {
    configurable: true, writable: true, value: false,
  });
});

beforeEach(() => {
  window.sessionStorage.clear();
  const gsap = require('gsap').default;
  gsap.context.mockImplementation((fn) => {
    if (typeof fn === 'function') fn();
    return { revert: jest.fn() };
  });
  gsap.utils.toArray.mockImplementation(() => []);
  gsap.timeline.mockImplementation(() => {
    const timeline = {
      set: jest.fn(() => timeline),
      fromTo: jest.fn(() => timeline),
      to: jest.fn(() => timeline),
      kill: jest.fn(),
    };
    return timeline;
  });
});

afterAll(() => {
  delete global.fetch;
  Object.defineProperty(HTMLMediaElement.prototype, 'muted', mutedProperty);
});

const renderRoute = (path = '/') => render(
  <MemoryRouter initialEntries={[path]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
    <App />
  </MemoryRouter>,
);

test('the homepage names the creator and directly links to the film and photographs', () => {
  renderRoute();

  const main = within(screen.getByRole('main'));
  expect(main.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  expect(main.getByRole('heading', { level: 1, name: /Jack Miller.*film & photography/i })).toBeInTheDocument();
  const watch = main.getByRole('link', { name: /^watch the dark echoes of 1939$/i });
  expect(watch).toHaveAttribute('href', '/fmp-level-2');
  expect(watch).not.toHaveTextContent('18+');
  expect(main.getByRole('link', { name: /^view my photographs$/i })).toHaveAttribute('href', '/photos');
  const films = within(main.getByRole('region', { name: /^short films\.?$/i }));
  expect(films.getByRole('link', { name: /the dark echoes of 1939/i })).toHaveAttribute('href', '/fmp-level-2');
  expect(films.getByRole('link', { name: /the final lesson/i })).toHaveAttribute('href', '/the-final-lesson');
});

const featuredWork = () => within(screen.getByRole('group', { name: 'Featured work' }));
const featureReel = () => within(screen.getByRole('region', { name: /Jack Miller.*film & photography/i }));
const chooseFeature = name => fireEvent.click(featuredWork().getByRole('button', { name }));
const lesson = 'The Final Lesson';
const echoes = 'The Dark Echoes of 1939';

test('selecting The Final Lesson labels it 18+ and leads to its viewer warning', async () => {
  renderRoute();
  chooseFeature(lesson);
  const watch = featureReel().getByRole('link', { name: /^watch the final lesson \(18\+\)$/i });
  expect(watch).toHaveTextContent('18+');
  fireEvent.click(watch);
  expect(await screen.findByRole('heading', { level: 1, name: lesson })).toBeInTheDocument();
  expect(screen.getByText(/18\+.*viewer discretion/i)).toBeInTheDocument();
});

test('choosing featured work updates the image, heading and destination in place', () => {
  renderRoute();
  const reel = featureReel();
  const strip = featuredWork();
  const sequence = [
    [echoes, /stone church/, '/fmp-level-2'],
    ['Another Train Coming', /railway crossing/, '/photos/countryside'],
    [lesson, /front door/, '/the-final-lesson'],
    ['Drift', /white swan/, '/photos/animals'],
  ];
  const buttons = strip.getAllByRole('button');
  expect(buttons).toHaveLength(sequence.length);
  for (const [index, [name, subject, path]] of sequence.entries()) {
    const button = buttons[index];
    expect(button).toHaveAccessibleName(name);
    button.focus();
    fireEvent.click(button);
    expect(button).toHaveFocus();
    expect(strip.getByRole('button', { pressed: true })).toBe(button);
    expect(reel.getByRole('heading', { level: 2, name })).toBeInTheDocument();
    expect(reel.getByRole('img', { name: subject })).toHaveAttribute('src');
    expect(reel.getByRole('link')).toHaveAttribute('href', path);
    if (name !== lesson) expect(reel.getByRole('link')).not.toHaveTextContent('18+');
  }
});

test('arrow keys wrap through featured work and Home and End select the extremes', () => {
  renderRoute();
  const [first, second, , last] = featuredWork().getAllByRole('button');
  first.focus();
  for (const [key, target] of [
    ['ArrowLeft', last], ['ArrowRight', first], ['ArrowRight', second], ['End', last], ['Home', first],
  ]) {
    fireEvent.keyDown(document.activeElement, { key });
    expect(target).toHaveFocus();
    expect(target).toHaveAttribute('aria-pressed', 'true');
  }
  expect(screen.queryByRole('dialog')).toBeNull();
});

test('a horizontal swipe selects a project, while vertical or cancelled gestures do not', () => {
  const { container } = renderRoute();
  const picture = container.querySelector('.reel__picture');
  const pointer = (type, clientX, clientY = 100) => fireEvent(picture, Object.assign(
    new Event(type, { bubbles: true }), { clientX, clientY, pointerId: 1, isPrimary: true, button: 0 },
  ));
  const railway = featuredWork().getByRole('button', { name: 'Another Train Coming' });
  pointer('pointerdown', 150);
  pointer('pointerup', 62);
  expect(railway).toHaveAttribute('aria-pressed', 'true');
  pointer('pointerdown', 150);
  pointer('pointerup', 62, 300);
  expect(railway).toHaveAttribute('aria-pressed', 'true');
  pointer('pointerdown', 150);
  pointer('pointercancel', 62);
  pointer('pointerup', 62);
  expect(railway).toHaveAttribute('aria-pressed', 'true');
});

test('dragging the timeline previews shots and cancelling restores the starting shot', () => {
  renderRoute();
  const strip = screen.getByRole('group', { name: 'Featured work' });
  strip.getBoundingClientRect = () => ({ left: 10, width: 400 });
  const point = (type, clientX) => fireEvent(strip, Object.assign(
    new Event(type, { bubbles: true }), { clientX, pointerId: 5, isPrimary: true, button: 0 },
  ));
  const selected = () => within(strip).getByRole('button', { pressed: true });
  point('pointerdown', 60);
  point('pointermove', 260);
  expect(selected()).toHaveAccessibleName(lesson);
  point('pointercancel', 260);
  expect(selected()).toHaveAccessibleName(echoes);
  point('pointerdown', 60);
  point('pointermove', 410);
  point('pointerup', 450);
  expect(selected()).toHaveAccessibleName('Drift');
  expect(selected()).toHaveFocus();
  expect(strip.style.getPropertyValue('--seek')).toBe('');
});

test('only the active film has a muted preview; photographs have none', () => {
  const { container } = renderRoute();
  expect(featuredWork().getByRole('button', { pressed: true })).toHaveAccessibleName(echoes);
  for (const [name, file] of [[echoes, 'rain.mp4'], [lesson, 'lesson.mp4']]) {
    if (name !== echoes) chooseFeature(name);
    const videos = container.querySelectorAll('video');
    expect(videos).toHaveLength(1);
    expect(videos[0].muted).toBe(true);
    expect(new URL(videos[0].src).pathname.split('/').pop()).toBe(file);
  }
  chooseFeature('Another Train Coming');
  expect(container.querySelector('video')).toBeNull();
});

test.each([
  [lesson, '/the-final-lesson', echoes],
  [echoes, '/fmp-level-2', lesson],
])('a preview error on %s leaves its still, watch link and the other preview intact', (failed, path, other) => {
  const { container } = renderRoute();
  chooseFeature(failed);
  const reel = featureReel();
  const still = reel.getByRole('img', { name: /\S/ }).getAttribute('src');
  fireEvent.error(container.querySelector('video'));
  expect(container.querySelector('video')).toBeNull();
  expect(reel.queryByRole('button', { name: /preview/i })).not.toBeInTheDocument();
  expect(reel.getByRole('img', { name: /\S/ })).toHaveAttribute('src', still);
  expect(reel.getByRole('link')).toHaveAttribute('href', path);
  chooseFeature(other);
  expect(container.querySelectorAll('video')).toHaveLength(1);
  expect(reel.getByRole('button', { name: /preview/i })).toBeInTheDocument();
});

const expectStillsOnly = () => {
  const { container } = renderRoute();
  const reel = featureReel();
  for (const [name, path] of [[lesson, '/the-final-lesson'], [echoes, '/fmp-level-2']]) {
    chooseFeature(name);
    expect(container.querySelector('video')).toBeNull();
    expect(reel.queryByRole('button', { name: /preview/i })).not.toBeInTheDocument();
    expect(reel.getByRole('img', { name: /\S/ })).toHaveAttribute('src');
    expect(reel.getByRole('link')).toHaveAttribute('href', path);
  }
};

test('reduced motion leaves both film stills and watch links without loading either preview', () => {
  const original = window.matchMedia;
  Object.defineProperty(window, 'matchMedia', {
    value: query => query === '(prefers-reduced-motion: reduce)'
      ? { ...original(query), matches: true } : original(query),
  });
  try {
    expectStillsOnly();
  } finally {
    Object.defineProperty(window, 'matchMedia', { value: original });
  }
});

test('Save Data leaves both film stills and watch links without loading either preview', () => {
  const original = Object.getOwnPropertyDescriptor(navigator, 'connection');
  Object.defineProperty(navigator, 'connection', { configurable: true, value: { saveData: true } });
  try {
    expectStillsOnly();
  } finally {
    if (original) Object.defineProperty(navigator, 'connection', original);
    else delete navigator.connection;
  }
});

test.each([
  ['Drift', 'Animals'],
  ['Another Train Coming', 'Countryside'],
])('opens the selected photograph %s in its own collection', async (title, collection) => {
  renderRoute();
  fireEvent.click(featuredWork().getByRole('button', { name: title }));
  fireEvent.click(screen.getByRole('link', { name: `View ${collection} photographs` }));
  expect(await screen.findByRole('button', { name: `Enlarge ${title}` })).toBeInTheDocument();
});

const openMenu = () => {
  const trigger = screen.getByRole('button', { name: /open navigation menu/i });
  trigger.focus();
  fireEvent.click(trigger);
  return trigger;
};

test('the helper opens from the navigation and Escape returns focus there', async () => {
  renderRoute('/');
  openMenu();
  const toggle = screen.getByRole('button', { name: 'Open site helper' });
  fireEvent.click(toggle);
  const input = await screen.findByRole('searchbox', { name: 'Find something on site' });
  fireEvent.keyDown(input, { key: 'Escape' });
  expect(toggle).toHaveFocus();
  expect(toggle).toHaveAttribute('aria-expanded', 'false');
});

test('a homepage print opens at its position in the full countryside collection', async () => {
  const { container } = renderRoute();
  const opener = screen.getByRole('button', { name: /^open footbridge ahead$/i });
  opener.focus();
  fireEvent.click(opener);

  const viewer = within(screen.getByRole('dialog', { name: /expanded view/i }));
  expect(viewer.getByText(/06 of 10/i)).toBeInTheDocument();
  expect(viewer.getByRole('img', { name: /grass footpath/i })).toBeInTheDocument();
  await waitFor(() => expect(container).toHaveAttribute('inert'));
  fireEvent.keyDown(document, { key: 'Home' });
  expect(viewer.getByText(/01 of 10/i)).toBeInTheDocument();
  expect(viewer.getByRole('img', { name: /woodland path/i })).toBeInTheDocument();
  fireEvent.keyDown(document, { key: 'Escape' });
  await waitFor(() => expect(container).not.toHaveAttribute('inert'));
  expect(opener).toHaveFocus();
});

test('previews each theme and returns to the automatic calendar without mixing styles', async () => {
  const { container } = renderRoute();
  const menuButton = openMenu();
  const trigger = screen.getByRole('button', { name: /choose website theme/i });
  trigger.focus();
  fireEvent.click(trigger);
  await screen.findByRole('dialog', { name: /choose a theme/i });
  expect(container).toHaveAttribute('inert');

  for (const [name, choice] of [
    [/birthday/i, 'birthday'], [/christmas/i, 'christmas'], [/halloween/i, 'halloween'], [/the original/i, 'original'],
  ]) {
    fireEvent.click(screen.getByRole('radio', { name }));
    for (const theme of ['birthday', 'christmas', 'halloween']) {
      expect(document.body.classList.contains(`season-${theme}`)).toBe(theme === choice);
    }
    expect(window.sessionStorage.getItem('jmm-visitor-theme')).toBe(choice);
  }
  fireEvent.click(screen.getByRole('radio', { name: /automatic/i }));
  expect(document.body.classList.contains('season-halloween')).toBe(isHalloweenSeason());
  expect(document.body.classList.contains('season-christmas')).toBe(isChristmasSeason());
  expect(document.body.classList.contains('season-birthday')).toBe(isBirthdaySeason());
  fireEvent.click(screen.getByRole('button', { name: /^done$/i }));
  expect(container).not.toHaveAttribute('inert');
  expect(menuButton).toHaveFocus();
  expect(document.body).not.toHaveClass('preferences-open');
});

test('remembers a valid theme across page loads in the same tab', () => {
  window.sessionStorage.setItem('jmm-visitor-theme', 'birthday');
  renderRoute('/photos/animals');
  expect(document.body).toHaveClass('season-birthday');
  expect(document.body).not.toHaveClass('season-halloween');
});

test('ignores unrecognised stored themes', () => {
  window.sessionStorage.setItem('jmm-visitor-theme', 'not-a-theme');
  renderRoute();
  expect(document.body.classList.contains('season-birthday')).toBe(isBirthdaySeason());
  expect(document.body.classList.contains('season-christmas')).toBe(isChristmasSeason());
  expect(document.body.classList.contains('season-halloween')).toBe(isHalloweenSeason());
});

test('theme changes still work when session storage cannot be written', async () => {
  const storage = jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('Storage disabled'); });
  try {
    renderRoute();
    openMenu();
    fireEvent.click(screen.getByRole('button', { name: /choose website theme/i }));
    await screen.findByRole('dialog', { name: /choose a theme/i });
    fireEvent.click(screen.getByRole('radio', { name: /birthday/i }));
    expect(document.body).toHaveClass('season-birthday');
  } finally { storage.mockRestore(); }
});

test('opens translation for the current public page without injecting Google scripts', async () => {
  renderRoute('/photos/animals');
  openMenu();
  fireEvent.click(screen.getByRole('button', { name: /translate this page/i }));
  await screen.findByRole('dialog', { name: /translate this page/i });
  fireEvent.change(screen.getByLabelText(/your language/i), { target: { value: 'es' } });
  const link = screen.getByRole('link', { name: /open translated page/i });
  const url = new URL(link.href);
  expect(url.origin).toBe('https://translate.google.com');
  expect(url.searchParams.get('tl')).toBe('es');
  expect(url.searchParams.get('u')).toBe('https://jackmillermedia.com/photos/animals');
  expect(link).toHaveAttribute('target', '_blank');
  expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  expect(document.querySelector('script[src*="translate.google"]')).toBeNull();
  for (const code of ['ru', 'ar', 'fa', 'bn', 'ur', 'id', 'ms', 'si']) {
    expect(TRANSLATION_LANGUAGES.some((language) => language.code === code)).toBe(false);
  }
});

test('translation links only accept curated languages and the site’s public routes', () => {
  expect(buildTranslationUrl('ru', '/')).toBeNull();
  expect(buildTranslationUrl('invalid', '/')).toBeNull();
  const url = new URL(buildTranslationUrl('fr', '/photos/?email=private@example.test#message'));
  expect(url.searchParams.get('u')).toBe('https://jackmillermedia.com/photos');
  const externalPath = new URL(buildTranslationUrl('de', 'https://evil.example/photos'));
  expect(externalPath.searchParams.get('u')).toBe('https://jackmillermedia.com/');
});

test('switches between preference panels and closes with Escape', async () => {
  const { container } = renderRoute();
  openMenu();
  fireEvent.click(screen.getByRole('button', { name: /choose website theme/i }));
  await screen.findByRole('dialog', { name: /choose a theme/i });
  fireEvent.click(screen.getByRole('button', { name: /^language$/i }));
  expect(screen.getByRole('dialog', { name: /translate this page/i })).toBeInTheDocument();
  expect(container).toHaveAttribute('inert');
  fireEvent.keyDown(document, { key: 'Escape' });
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(container).not.toHaveAttribute('inert');
});

test('opens preferences from the mobile menu without leaving the page locked', async () => {
  renderRoute();
  fireEvent.click(screen.getByRole('button', { name: /open navigation menu/i }));
  fireEvent.click(screen.getByRole('button', { name: /choose website theme/i }));
  await screen.findByRole('dialog', { name: /choose a theme/i });
  expect(screen.queryByRole('dialog', { name: /site index/i })).not.toBeInTheDocument();
  expect(document.body).not.toHaveClass('menu-open');
  fireEvent.click(screen.getByRole('button', { name: /close preferences/i }));
  expect(document.body).not.toHaveClass('dialog-open');
  expect(document.body.style.position).not.toBe('fixed');
});

test.each([
  ['/photos', /photographs/i],
  ['/photos/countryside', /countryside/i],
  ['/photos/sports', /sports/i],
  ['/photos/movies', /movies/i],
  ['/photos/animals', /animals/i],
  ['/about', /jack miller/i],
  ['/contact', /get in touch/i],
  ['/write-ups', /write ups/i],
  ['/fmp-level-2', /the dark echoes of 1939/i],
  ['/3d-art', /page under development/i],
  ['/the-final-lesson', /the final lesson/i],
  ['/privacy', /privacy policy/i],
  ['/terms', /terms and editorial standards/i],
])('renders the clean route %s', async (path, heading) => {
  renderRoute(path);

  expect(await screen.findByRole('heading', { level: 1, name: heading })).toBeInTheDocument();
  expect(screen.getByRole('main')).toHaveAttribute('id', 'main-content');

  const ids = [...document.querySelectorAll('[id]')].map((element) => element.id);
  expect(new Set(ids).size).toBe(ids.length);
});

test('opens the creative Photos collection dropdown from the main navigation', async () => {
  renderRoute();

  fireEvent.click(screen.getByRole('button', { name: /^photos/i }));

  const menu = within(screen.getByRole('region', { name: /photo collection selector/i }));
  expect(menu.getByRole('link', { name: /countryside/i })).toHaveAttribute(
    'href',
    '/photos/countryside',
  );
  expect(menu.getByRole('link', { name: /animals/i })).toHaveAttribute(
    'href',
    '/photos/animals',
  );
});

test('keeps the Movies collection blank without reusing portfolio photographs', async () => {
  const { container } = renderRoute('/photos/movies');

  expect(await screen.findByRole('heading', { level: 1, name: /movies/i })).toBeInTheDocument();
  expect(screen.getByRole('heading', { level: 2, name: /no movie photographs selected/i })).toBeInTheDocument();
  expect(screen.getByRole('main').querySelector('img')).toBeNull();
  expect(container.querySelector('.photo-print')).not.toBeInTheDocument();
  const schema = JSON.parse(document.getElementById('route-schema').textContent);
  expect(schema['@graph'].some((node) => node.associatedMedia?.length)).toBe(false);
});

test('does not show the old photo collage on FMP Level 2', async () => {
  renderRoute('/fmp-level-2');

  expect(await screen.findByRole('heading', { level: 1, name: /the dark echoes of 1939/i })).toBeInTheDocument();
  expect(screen.queryByLabelText(/film mood stills/i)).not.toBeInTheDocument();
  expect(screen.getByRole('main').querySelector('img')).toBeNull();
});

test('keeps the page behind the image lightbox out of the accessibility tree', async () => {
  const { container } = renderRoute();

  fireEvent.click(screen.getByRole('button', { name: /open portrait of jack miller/i }));

  expect(screen.getByRole('dialog', { name: /expanded view/i })).toBeInTheDocument();
  await waitFor(() => expect(container).toHaveAttribute('inert'));
  expect(container).toHaveAttribute('aria-hidden', 'true');

  fireEvent.click(screen.getByRole('button', { name: /close/i }));

  await waitFor(() => expect(container).not.toHaveAttribute('inert'));
  expect(container).not.toHaveAttribute('aria-hidden');
});

test('moves through every photo in an open gallery', async () => {
  renderRoute('/photos/countryside');

  fireEvent.click(await screen.findByRole('button', { name: /enlarge gate in the green/i }));

  expect(screen.getByRole('dialog', { name: /expanded view/i })).toBeInTheDocument();
  expect(screen.getByText(/01 of 10/i)).toBeInTheDocument();
  expect(screen.getByRole('img', { name: /woodland path bordered/i })).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: /next photo/i }));
  expect(screen.getByText(/02 of 10/i)).toBeInTheDocument();
  expect(screen.getByRole('img', { name: /narrow grass trail/i })).toBeInTheDocument();

  fireEvent.keyDown(document, { key: 'ArrowLeft' });
  expect(screen.getByText(/01 of 10/i)).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: /previous photo/i }));
  expect(screen.getByText(/10 of 10/i)).toBeInTheDocument();
  expect(screen.getByRole('img', { name: /quiet country road bending/i })).toBeInTheDocument();

  const stage = document.querySelector('.image-lightbox__stage');
  fireEvent.touchStart(stage, { touches: [{ clientX: 300, clientY: 180 }] });
  fireEvent.touchEnd(stage, { changedTouches: [{ clientX: 100, clientY: 188 }] });
  expect(screen.getByText(/01 of 10/i)).toBeInTheDocument();
  expect(screen.getByRole('img', { name: /woodland path bordered/i })).toBeInTheDocument();
});

test('redirects the legacy Final Lesson path to the canonical route', async () => {
  render(
    <MemoryRouter initialEntries={['/final-lesson']} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <App />
    </MemoryRouter>,
  );

  expect(await screen.findByRole('heading', { level: 1, name: /the final lesson/i })).toBeInTheDocument();
});

test('redirects the removed Videos path to home', async () => {
  renderRoute('/videos');

  expect(await screen.findByRole('heading', { level: 1, name: /film & photography/i })).toBeInTheDocument();
});

test('publishes indexable video metadata for The Final Lesson', async () => {
  renderRoute('/the-final-lesson');

  await screen.findByRole('heading', { level: 1, name: /the final lesson/i });
  await waitFor(() => expect(document.title).toBe('The Final Lesson (2024 Short Film) | Jack Miller'));

  expect(document.querySelector('link[rel="canonical"]')).toHaveAttribute(
    'href',
    'https://jackmillermedia.com/the-final-lesson/',
  );
  expect(document.querySelector('meta[name="robots"]')).toHaveAttribute(
    'content',
    'index, follow, max-image-preview:large, max-video-preview:-1',
  );

  const schemas = document.querySelectorAll('script[type="application/ld+json"]');
  expect(schemas).toHaveLength(1);
  const graph = JSON.parse(schemas[0].textContent)['@graph'];
  expect(graph.some((entry) => Array.isArray(entry['@type']) && entry['@type'].includes('VideoObject'))).toBe(true);
});

test('keeps the unfinished 3D placeholder out of search results', async () => {
  renderRoute('/3d-art');

  await screen.findByRole('heading', { level: 1, name: /page under development/i });
  await waitFor(() => {
    expect(document.querySelector('meta[name="robots"]')).toHaveAttribute('content', 'noindex, follow');
  });
});

test('loads the photography browser lead eagerly and keeps every collection reachable', async () => {
  renderRoute('/photos');

  expect(await screen.findByRole('heading', { level: 1, name: /photographs/i })).toBeInTheDocument();
  const lead = screen.getByRole('img', { name: /woodland path bordered by a timber fence/i });
  expect(lead).toHaveAttribute('loading', 'eager');
  expect(lead).toHaveAttribute('fetchpriority', 'high');
  expect(lead).toHaveAttribute('width', '1600');
  expect(lead).toHaveAttribute('height', '900');
  expect(screen.getAllByRole('button', { name: /^show /i })).toHaveLength(14);
  expect(screen.getByRole('button', { name: /^show gate in the green$/i })).toHaveAttribute('aria-pressed', 'true');
  expect(screen.getByRole('button', { name: /gallery view/i })).toHaveAttribute('aria-pressed', 'true');
  expect(screen.getByRole('button', { name: /grid view/i })).toHaveAttribute('aria-pressed', 'false');

  const index = screen.getByRole('navigation', { name: /^photo collections$/i });
  const destinations = Array.from(index.querySelectorAll('a')).map((link) => link.getAttribute('href'));
  expect(destinations).toEqual([
    '/photos/countryside', '/photos/sports', '/photos/movies', '/photos/animals',
  ]);
});

test('navigates the gallery stage, wraps, selects thumbnails and supports keyboard and swipe', async () => {
  renderRoute('/photos');
  await screen.findByRole('button', { name: /^enlarge gate in the green$/i });

  fireEvent.click(screen.getByRole('button', { name: /^previous photograph$/i }));
  expect(screen.getByRole('button', { name: /^enlarge drift$/i })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: /^next photograph$/i }));
  expect(screen.getByRole('button', { name: /^enlarge gate in the green$/i })).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: /^show meadow line$/i }));
  expect(screen.getByRole('button', { name: /^show meadow line$/i })).toHaveAttribute('aria-pressed', 'true');
  expect(screen.getByRole('button', { name: /^show gate in the green$/i })).toHaveAttribute('aria-pressed', 'false');
  expect(screen.getByRole('img', { name: /narrow grass trail/i })).toBeInTheDocument();

  fireEvent.keyDown(screen.getByRole('group', { name: /^photograph viewer$/i }), { key: 'ArrowRight' });
  expect(screen.getByRole('button', { name: /^enlarge another train coming$/i })).toBeInTheDocument();
  fireEvent.keyDown(screen.getByRole('group', { name: /^photograph viewer$/i }), { key: 'ArrowLeft' });
  const stage = screen.getByRole('button', { name: /^enlarge meadow line$/i });
  fireEvent.touchStart(stage, { touches: [{ clientX: 300, clientY: 180 }] });
  fireEvent.touchEnd(stage, { changedTouches: [{ clientX: 100, clientY: 185 }] });
  expect(screen.getByRole('button', { name: /^enlarge another train coming$/i })).toBeInTheDocument();
  expect(screen.queryByRole('dialog', { name: /expanded view/i })).not.toBeInTheDocument();
});

test('opens a selected photograph in the complete fourteen-photo archive and restores focus', async () => {
  const { container } = renderRoute('/photos');
  fireEvent.click(await screen.findByRole('button', { name: /^show another train coming$/i }));
  const opener = screen.getByRole('button', { name: /^enlarge another train coming$/i });
  opener.focus();
  fireEvent.click(opener);

  expect(screen.getByRole('dialog', { name: /expanded view/i })).toBeInTheDocument();
  expect(screen.getByText(/03 of 14/i)).toBeInTheDocument();
  expect(screen.getByRole('img', { name: /railway tracks curving through green trees/i })).toBeInTheDocument();
  await waitFor(() => expect(container).toHaveAttribute('inert'));
  expect(container).toHaveAttribute('aria-hidden', 'true');

  fireEvent.click(screen.getByRole('button', { name: /next photo/i }));
  expect(screen.getByText(/04 of 14/i)).toBeInTheDocument();
  expect(screen.getByRole('img', { name: /country pond edged with reeds/i })).toBeInTheDocument();
  fireEvent.keyDown(document, { key: 'End' });
  expect(screen.getByText(/14 of 14/i)).toBeInTheDocument();
  expect(screen.getByRole('img', { name: /a swan drifting across dark water/i })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: /next photo/i }));
  expect(screen.getByText(/01 of 14/i)).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: /^close/i }));
  await waitFor(() => expect(container).not.toHaveAttribute('inert'));
  expect(container).not.toHaveAttribute('aria-hidden');
  expect(screen.queryByRole('dialog', { name: /expanded view/i })).not.toBeInTheDocument();
  expect(opener).toHaveFocus();
  expect(opener).toHaveAttribute('aria-label', 'Enlarge Gate in the Green');
  expect(document.body.style.position).not.toBe('fixed');
});

test('shows all fourteen photographs in grid view and opens the selected photograph', async () => {
  const { container } = renderRoute('/photos');
  fireEvent.click(await screen.findByRole('button', { name: /^grid view$/i }));
  expect(screen.getByRole('button', { name: /^grid view$/i })).toHaveAttribute('aria-pressed', 'true');
  expect(screen.getByRole('button', { name: /^gallery view$/i })).toHaveAttribute('aria-pressed', 'false');
  expect(container.querySelectorAll('.photo-room__grid-photo')).toHaveLength(14);
  expect(screen.queryByRole('group', { name: /^photograph viewer$/i })).not.toBeInTheDocument();

  const opener = screen.getByRole('button', { name: /^open double take$/i });
  opener.focus();
  fireEvent.click(opener);
  expect(screen.getByText(/13 of 14/i)).toBeInTheDocument();
  expect(screen.getByRole('img', { name: /close wildlife portrait of a swan/i })).toBeInTheDocument();
  fireEvent.keyDown(document, { key: 'Escape' });
  await waitFor(() => expect(container).not.toHaveAttribute('inert'));
  expect(opener).toHaveFocus();

  fireEvent.click(screen.getByRole('button', { name: /^gallery view$/i }));
  expect(screen.getByRole('button', { name: /^gallery view$/i })).toHaveAttribute('aria-pressed', 'true');
  expect(screen.getByRole('button', { name: /^enlarge double take$/i })).toBeInTheDocument();
});

test('opens a wildlife photograph in the four-photo animal collection only', async () => {
  const { container } = renderRoute('/photos/animals');
  fireEvent.click(await screen.findByRole('button', { name: /^show double take$/i }));
  const opener = screen.getByRole('button', { name: /^enlarge double take$/i });
  opener.focus();
  fireEvent.click(opener);

  expect(screen.getByText(/03 of 04/i)).toBeInTheDocument();
  expect(screen.getByRole('img', { name: /close wildlife portrait of a swan/i })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: /next photo/i }));
  expect(screen.getByText(/04 of 04/i)).toBeInTheDocument();
  expect(screen.getByRole('img', { name: /a swan drifting across dark water/i })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: /next photo/i }));
  expect(screen.getByText(/01 of 04/i)).toBeInTheDocument();
  expect(screen.getByRole('img', { name: /white swan arriving across calm water/i })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: /previous photo/i }));
  expect(screen.getByText(/04 of 04/i)).toBeInTheDocument();

  fireEvent.keyDown(document, { key: 'Escape' });
  await waitFor(() => expect(container).not.toHaveAttribute('inert'));
  expect(container).not.toHaveAttribute('aria-hidden');
  expect(opener).toHaveFocus();
});

test('collection navigation resets the selected photograph and view mode', async () => {
  const { container } = renderRoute('/photos/countryside');
  fireEvent.click(await screen.findByRole('button', { name: /^show meadow line$/i }));
  expect(screen.getByRole('button', { name: /^enlarge meadow line$/i })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: /^grid view$/i }));
  expect(container.querySelectorAll('.photo-room__grid-photo')).toHaveLength(10);

  const collections = screen.getByRole('navigation', { name: /^photo collections$/i });
  const animalsLink = Array.from(collections.querySelectorAll('a')).find((link) => link.getAttribute('href') === '/photos/animals');
  fireEvent.click(animalsLink);
  expect(await screen.findByRole('heading', { level: 1, name: /^animals\b/i })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /^gallery view$/i })).toHaveAttribute('aria-pressed', 'true');
  expect(screen.getByRole('button', { name: /^enlarge arrival$/i })).toBeInTheDocument();
  expect(screen.getAllByRole('button', { name: /^show /i })).toHaveLength(4);
  expect(screen.getByRole('button', { name: /^show arrival$/i })).toHaveAttribute('aria-pressed', 'true');
  expect(screen.queryByRole('button', { name: /^show meadow line$/i })).not.toBeInTheDocument();
});

test('keeps the Sports photography collection image-free until photos are added', async () => {
  const { container } = renderRoute('/photos/sports');
  expect(await screen.findByRole('heading', { level: 1, name: /^sports\b/i })).toBeInTheDocument();
  expect(screen.getByRole('heading', { level: 2, name: /no sports photographs added yet/i })).toBeInTheDocument();
  expect(screen.getByRole('main').querySelector('img')).toBeNull();
  expect(screen.queryByRole('button', { name: /^gallery view$/i })).not.toBeInTheDocument();
  expect(container.querySelectorAll('.photo-room__grid-photo')).toHaveLength(0);
});

test('suppresses the synthetic click after a gallery swipe while allowing a later tap', async () => {
  renderRoute('/photos');
  const firstStage = await screen.findByRole('button', { name: /^enlarge gate in the green$/i });

  fireEvent.touchStart(firstStage, { touches: [{ clientX: 170, clientY: 100 }] });
  fireEvent.touchEnd(firstStage, { changedTouches: [{ clientX: 175, clientY: 300 }] });
  expect(screen.getByRole('button', { name: /^enlarge gate in the green$/i })).toBeInTheDocument();

  fireEvent.touchStart(firstStage, { touches: [{ clientX: 300, clientY: 180 }] });
  fireEvent.touchEnd(firstStage, { changedTouches: [{ clientX: 100, clientY: 185 }] });
  const secondStage = screen.getByRole('button', { name: /^enlarge meadow line$/i });
  fireEvent.click(secondStage, { detail: 1 });
  expect(screen.queryByRole('dialog', { name: /expanded view/i })).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: /^enlarge meadow line$/i })).toBeInTheDocument();

  fireEvent.touchStart(secondStage, { touches: [{ clientX: 150, clientY: 180 }] });
  fireEvent.touchEnd(secondStage, { changedTouches: [{ clientX: 152, clientY: 182 }] });
  fireEvent.click(secondStage, { detail: 1 });
  expect(screen.getByRole('dialog', { name: /expanded view/i })).toBeInTheDocument();
  expect(screen.getByRole('img', { name: /narrow grass trail/i })).toBeInTheDocument();
  expect(screen.getByText(/02 of 14/i)).toBeInTheDocument();
});
