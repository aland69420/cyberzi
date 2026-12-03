import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { EducationPage } from './pages/EducationPage';
import { LessonPlayerPage } from './pages/LessonPlayerPage';
import { CyberLabPage } from './pages/CyberLabPage';
import { LabWorkspacePage } from './pages/LabWorkspacePage';
import { CyberRadarPage } from './pages/CyberRadarPage';
import { OperationZeroPage } from './pages/OperationZeroPage';
import { OperationZeroFacilitatorPage } from './pages/OperationZeroFacilitatorPage';
import { OperationZeroDisplayPage } from './pages/OperationZeroDisplayPage';
import { ChallengesPage } from './pages/ChallengesPage';
import { SecurityScorePage } from './pages/SecurityScorePage';
import { LocalSafetyPage } from './pages/LocalSafetyPage';
import { AboutPage } from './pages/AboutPage';
import { PrivacyPage } from './pages/PrivacyPage';

export function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <div className="flex min-h-screen flex-col">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/education" element={<EducationPage />} />
              <Route path="/education/:topicId" element={<LessonPlayerPage />} />
              <Route path="/lab" element={<CyberLabPage />} />
              <Route path="/lab/:labId" element={<LabWorkspacePage />} />
              <Route path="/radar" element={<CyberRadarPage />} />
              <Route path="/operation-zero" element={<OperationZeroPage />} />
              <Route path="/operation-zero/join/:sessionCode" element={<OperationZeroPage />} />
              <Route path="/operation-zero/facilitator" element={<OperationZeroFacilitatorPage />} />
              <Route path="/operation-zero/display" element={<OperationZeroDisplayPage />} />
              <Route path="/operation-zero/display/:sessionCode" element={<OperationZeroDisplayPage />} />
              <Route path="/challenges" element={<ChallengesPage />} />
              <Route path="/security-score" element={<SecurityScorePage />} />
              <Route path="/local-safety" element={<LocalSafetyPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/privacy" element={<PrivacyPage />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
