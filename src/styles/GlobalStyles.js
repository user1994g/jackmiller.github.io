import { createGlobalStyle } from 'styled-components';

const GlobalStyles = createGlobalStyle`
  :root {
    --folio-ink: #151714;
    --folio-surface: #282a27;
    --folio-paper: #f8f8f6;
    --folio-muted: #c2c3bc;
    --folio-accent: #ff795e;
    --folio-on-accent: #151714;
    --folio-line: rgba(244, 244, 237, 0.25);
    --folio-paper-muted: #575955;
    --folio-paper-line: rgba(21, 23, 20, 0.25);
    --folio-paper-accent: #ac301c;
    --folio-paper-accent-hover: #782412;
    --folio-paper-soft: #e6e6df;
    --folio-paper-bright: #fff;
    --content-max: 1440px;
    --reading-max: 72ch;
    --gutter: clamp(1rem, 3.6vw, 3rem);
    --section-gap: clamp(5rem, 11vw, 10rem);
    --nav-height: 4.5rem;
    --notch: polygon(0 0, calc(100% - 1.15rem) 0, 100% 1.15rem, 100% 100%, 1.15rem 100%, 0 calc(100% - 1.15rem));
    --font-display: var(--font-body);
    --font-body: 'Helvetica Neue', Helvetica, Arial, sans-serif;
    --font-serif: 'Bodoni', Georgia, serif;
    --font-mono: ui-monospace, 'SFMono-Regular', Consolas, monospace;
  }

  /* Resolve the legacy aliases on body as well as :root, so dated and
     manually selected editions inherit the same palette on every route. */
  :root, body {
    --ink: var(--folio-ink);
    --ink-soft: var(--folio-surface);
    --ink-muted: var(--folio-paper-muted);
    --paper: var(--folio-paper);
    --paper-soft: var(--folio-paper-soft);
    --paper-bright: var(--folio-paper-bright);
    --violet: var(--folio-paper-accent);
    --violet-dark: var(--folio-paper-accent-hover);
    --poppy: var(--folio-accent);
    --acid: var(--folio-accent);
    --stone: var(--folio-muted);
    --signal: var(--folio-accent);
    --line: var(--folio-paper-line);
    --line-light: var(--folio-line);
  }

  body.season-halloween {
    --folio-ink: #17121c;
    --folio-surface: #2d2135;
    --folio-paper: #f3eadc;
    --folio-paper-soft: #ded2c2;
    --folio-paper-bright: #fff7e9;
    --folio-paper-accent: #62318b;
    --folio-paper-accent-hover: #401779;
    --folio-accent: #ff873f;
    --folio-muted: #c6b6aa;
  }

  body.season-christmas {
    --folio-ink: #102921;
    --folio-surface: #1b3a2f;
    --folio-paper: #f5efe0;
    --folio-paper-soft: #e4d7bb;
    --folio-paper-bright: #fffbef;
    --folio-paper-accent: #9f2638;
    --folio-paper-accent-hover: #742033;
    --folio-accent: #f2cd83;
    --folio-muted: #c9c8ad;
  }

  body.season-birthday {
    --folio-ink: #322c36;
    --folio-surface: #473c49;
    --folio-paper-muted: #605363;
    --folio-paper: #fff2dc;
    --folio-paper-soft: #e6dccb;
    --folio-paper-bright: #fffaf0;
    --folio-paper-accent: #67529c;
    --folio-paper-accent-hover: #4f3d7d;
    --folio-accent: #e5bee2;
    --folio-muted: #d1c4bf;
  }

  *,
  *::before,
  *::after {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
  }

  html {
    min-width: 320px;
    scroll-padding-top: calc(var(--nav-height) + 1rem);
    scroll-behavior: auto;
    background: var(--paper);
  }

  html,
  body,
  #root {
    width: 100%;
    min-height: 100%;
  }

  body {
    min-width: 320px;
    overflow-x: clip;
    color: var(--ink);
    background: var(--paper);
    font-family: var(--font-body);
    font-size: 16px;
    line-height: 1.55;
    text-rendering: optimizeLegibility;
    -webkit-font-smoothing: antialiased;
  }

  body.menu-open,
  body.dialog-open {
    overflow: hidden;
  }

  body.menu-open [data-site-helper='true'],
  body.dialog-open [data-site-helper='true'] {
    display: none;
  }

  ::selection {
    color: var(--folio-on-accent);
    background: var(--folio-accent);
  }

  h1,
  h2,
  h3,
  h4,
  h5,
  h6 {
    margin: 0;
    font-family: var(--font-display);
    line-height: 0.92;
    letter-spacing: -0.055em;
    text-wrap: balance;
  }

  p {
    margin: 0;
  }

  a {
    color: inherit;
    text-decoration: none;
  }

  img,
  video,
  svg,
  iframe {
    display: block;
    max-width: 100%;
  }

  button,
  input,
  textarea,
  select {
    font: inherit;
    color: inherit;
  }

  button {
    border: 0;
    background: none;
  }

  :focus-visible {
    outline: 2px solid currentColor;
    outline-offset: 4px;
  }

  .App {
    overflow: clip;
  }

  .skip-link {
    position: fixed;
    top: 0.75rem;
    left: 0.75rem;
    z-index: 10000;
    padding: 0.72rem 1rem;
    color: var(--paper-bright);
    background: var(--violet);
    font-size: 1rem;
    font-weight: 500;
    transform: translateY(-180%);
    transition: transform 0.2s ease;
  }

  .skip-link:focus {
    outline: none;
    transform: translateY(0);
  }

  @media (prefers-reduced-motion: reduce) {
    html {
      scroll-behavior: auto;
    }

    *,
    *::before,
    *::after {
      scroll-behavior: auto !important;
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
    }
  }
`;

export default GlobalStyles;
