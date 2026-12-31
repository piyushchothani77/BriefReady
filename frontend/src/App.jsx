import { Routes, Route, Navigate } from 'react-router-dom';
import LandingPage from './pages/LandingPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import NewProjectPage from './pages/NewProjectPage.jsx';
import AnalysisPage from './pages/AnalysisPage.jsx';
import FinalBriefPage from './pages/FinalBriefPage.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/dashboard" element={<DashboardPage />} />
      <Route path="/new" element={<NewProjectPage />} />
      <Route path="/briefs/:id" element={<AnalysisPage />} />
      <Route path="/briefs/:id/brief" element={<FinalBriefPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
