import React, { Suspense, lazy } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from 'styled-components';

import ClarityTracker from './components/ClarityTracker';
import Navbar from './components/Navbar';
import ScrollProgress from './components/ScrollProgress';
import RouteEffects from './components/RouteEffects';
import SeasonalTheme from './components/SeasonalTheme';
import VisitorPreferencesDialog from './components/VisitorPreferences';
import { VisitorPreferencesProvider } from './context/VisitorPreferences';
import Footer from './sections/Footer';
import HomePage from './pages/HomePage';
import GlobalStyles from './styles/GlobalStyles';
import { dark } from './styles/Themes';

const WriteUpsPage = lazy(() => import('./pages/WriteUpsPage'));
const PolicyPage = lazy(() => import('./pages/PolicyPage'));
const UnderDevelopmentPage = lazy(() => import('./pages/UnderDevelopmentPage'));
const FinalLessonPage = lazy(() => import('./pages/FinalLessonPage'));
const FmpLevelTwoPage = lazy(() => import('./pages/FmpLevelTwoPage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const PhotosPage = lazy(() => import('./pages/PhotosPage'));
const PhotoCollectionPage = lazy(() => import('./pages/PhotoCollectionPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));

const PageFallback = () => (
  <div className="route-fallback" role="status" aria-live="polite">
    <span>Loading…</span>
  </div>
);

function App() {
  return (
    <VisitorPreferencesProvider>
      <GlobalStyles />
      <SeasonalTheme />
      <a className="skip-link" href="#main-content">Skip to main content</a>
      <ThemeProvider theme={dark}>
        <ScrollProgress />
        <ClarityTracker />
        <RouteEffects />
        <Navbar />
        <Suspense fallback={<PageFallback />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/videos" element={<Navigate to="/" replace />} />
            <Route path="/photos" element={<PhotosPage />} />
            <Route path="/photos/countryside" element={<PhotoCollectionPage collectionKey="countryside" />} />
            <Route path="/photos/sports" element={<PhotoCollectionPage collectionKey="sports" />} />
            <Route path="/photos/movies" element={<PhotoCollectionPage collectionKey="movies" />} />
            <Route path="/photos/animals" element={<PhotoCollectionPage collectionKey="animals" />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/write-ups" element={<WriteUpsPage />} />
            <Route path="/privacy" element={<PolicyPage variant="privacy" />} />
            <Route path="/terms" element={<PolicyPage variant="terms" />} />
            <Route path="/the-final-lesson" element={<FinalLessonPage />} />
            <Route path="/final-lesson" element={<Navigate to="/the-final-lesson" replace />} />
            <Route path="/fmp-level-2" element={<FmpLevelTwoPage />} />
            <Route path="/3d-art" element={<UnderDevelopmentPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
        <Footer />
        <VisitorPreferencesDialog />
      </ThemeProvider>
    </VisitorPreferencesProvider>
  );
}

export default App;
