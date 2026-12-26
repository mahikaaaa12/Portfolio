import { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import ErrorBoundary from './components/ErrorBoundary';
import Navbar from './components/Navbar';
import ScrollToTop from './components/ScrollToTop';
import {
  BackgroundEffects,
  IceFlowerProgress,
  ScrollManager,
} from './components/effects';
import Home from './pages/Home';
import { initAnalytics } from './services/analytics';

const Projects = lazy(() => import('./pages/Projects'));
const ProjectDetails = lazy(() => import('./pages/ProjectDetails'));

function RouteFallback() {
  return (
    <div className="route-loading container" role="status" aria-live="polite">
      Loading page...
    </div>
  );
}

export default function App() {
  useEffect(() => {
    initAnalytics();
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <ErrorBoundary>
          <ScrollManager>
            <ErrorBoundary fallback={null}>
              <BackgroundEffects />
            </ErrorBoundary>
            <ErrorBoundary fallback={null}>
              <IceFlowerProgress />
            </ErrorBoundary>
            <a href="#main-content" className="skip-link">
              Skip to main content
            </a>
            <ScrollToTop />
            <Navbar />
            <Suspense fallback={<RouteFallback />}>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/projects" element={<Projects />} />
                <Route path="/projects/:slug" element={<ProjectDetails />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </ScrollManager>
        </ErrorBoundary>
      </BrowserRouter>
    </MotionConfig>
  );
}
