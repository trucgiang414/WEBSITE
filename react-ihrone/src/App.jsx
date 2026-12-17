import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { RecruitmentProvider } from './context/RecruitmentContext';
import DashboardPage from './pages/DashboardPage';
import RequisitionsPage from './pages/RequisitionsPage';
import CandidatesPage from './pages/CandidatesPage';
import InterviewsPage from './pages/InterviewsPage';
import TalentPoolPage from './pages/TalentPoolPage';
import CareersPage from './pages/CareersPage';

export default function App() {
  return (
    <BrowserRouter>
      <RecruitmentProvider>
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/requisitions" element={<RequisitionsPage />} />
          <Route path="/candidates" element={<CandidatesPage />} />
          <Route path="/interviews" element={<InterviewsPage />} />
          <Route path="/talent-pool" element={<TalentPoolPage />} />
          <Route path="/careers" element={<CareersPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </RecruitmentProvider>
    </BrowserRouter>
  );
}
