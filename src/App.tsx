import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';

const ExplorePage = lazy(() => import('./pages/ExplorePage').then((m) => ({ default: m.ExplorePage })));
const EducationPage = lazy(() => import('./pages/EducationPage').then((m) => ({ default: m.EducationPage })));
const LessonDetailPage = lazy(() => import('./pages/LessonDetailPage').then((m) => ({ default: m.LessonDetailPage })));
const LabIndexPage = lazy(() => import('./pages/LabIndexPage').then((m) => ({ default: m.LabIndexPage })));
const LabDetailPage = lazy(() => import('./pages/LabDetailPage').then((m) => ({ default: m.LabDetailPage })));
const RadarPage = lazy(() => import('./pages/RadarPage').then((m) => ({ default: m.RadarPage })));
const RadarDetailPage = lazy(() => import('./pages/RadarDetailPage').then((m) => ({ default: m.RadarDetailPage })));
const OpZeroParticipantPage = lazy(() =>
  import('./pages/OpZeroParticipantPage').then((m) => ({ default: m.OpZeroParticipantPage })),
);
const OpZeroFacilitatorPage = lazy(() =>
  import('./pages/OpZeroFacilitatorPage').then((m) => ({ default: m.OpZeroFacilitatorPage })),
);
const OpZeroDisplayPage = lazy(() =>
  import('./pages/OpZeroDisplayPage').then((m) => ({ default: m.OpZeroDisplayPage })),
);
const ChallengesPage = lazy(() => import('./pages/ChallengesPage').then((m) => ({ default: m.ChallengesPage })));
const SecurityScorePage = lazy(() =>
  import('./pages/SecurityScorePage').then((m) => ({ default: m.SecurityScorePage })),
);
const SafetyGuidePage = lazy(() => import('./pages/SafetyGuidePage').then((m) => ({ default: m.SafetyGuidePage })));
const AccountPage = lazy(() => import('./pages/AccountPage').then((m) => ({ default: m.AccountPage })));
const AboutPage = lazy(() => import('./pages/AboutPrivacyPages').then((m) => ({ default: m.AboutPage })));
const PrivacyPage = lazy(() => import('./pages/AboutPrivacyPages').then((m) => ({ default: m.PrivacyPage })));

const RouteFallback: React.FC = () => (
  <div className="mx-auto max-w-[1200px] px-4 py-20 text-center text-sm text-[var(--text-muted)]">
    Loading CyberZi module...
  </div>
);

export const App: React.FC = () => {
  return (
    <AppProvider>
      <BrowserRouter>
        <div className="min-h-screen flex flex-col bg-[var(--bg-primary)] text-[var(--text-primary)]">
          <Navbar />
          <main className="flex-1">
            <Suspense fallback={<RouteFallback />}>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/explore" element={<ExplorePage />} />
                <Route path="/academy" element={<EducationPage />} />
                <Route path="/academy/:topicId" element={<LessonDetailPage />} />
                <Route path="/education" element={<Navigate to="/academy" replace />} />
                <Route path="/education/:topicId" element={<LessonDetailPage />} />
                <Route path="/lab" element={<LabIndexPage />} />
                <Route path="/lab/:labId" element={<LabDetailPage />} />
                <Route path="/radar" element={<RadarPage />} />
                <Route path="/radar/:itemId" element={<RadarDetailPage />} />
                <Route path="/operation-zero" element={<OpZeroParticipantPage />} />
                <Route path="/operation-zero/facilitator" element={<OpZeroFacilitatorPage />} />
                <Route path="/operation-zero/display" element={<OpZeroDisplayPage />} />
                <Route path="/challenges" element={<ChallengesPage />} />
                <Route path="/security-score" element={<SecurityScorePage />} />
                <Route path="/safety-guide" element={<SafetyGuidePage />} />
                <Route path="/account" element={<AccountPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/privacy" element={<PrivacyPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </main>
          <Footer />
        </div>
      </BrowserRouter>
    </AppProvider>
  );
};

export default App;
