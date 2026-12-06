
import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/layout/Layout.jsx';
import LoadingSpinner from './components/common/LoadingSpinner.jsx';
import HomePage from './pages/HomePage.jsx';
import PasswordPage from './pages/PasswordPage.jsx';
import URLPage from './pages/URLPage.jsx';
import IncidentResponsePage from './pages/IncidentResponsePage.jsx';
import HistoryPage from './pages/HistoryPage.jsx';
import ReportsPage from './pages/ReportsPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import ScamMessagePage from './pages/ScamMessagePage.jsx';
// Dashboard pulls in the charting library, so it is code-split
const DashboardPage = lazy(() => import('./pages/DashboardPage.jsx'));

const App = () => (
  <BrowserRouter>
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="password" element={<PasswordPage />} />
        <Route path="url" element={<URLPage />} />
        <Route path="incident-response" element={<IncidentResponsePage />} />
        <Route path="scam-detector" element={<ScamMessagePage />} />
        <Route
          path="dashboard"
          element={<Suspense fallback={<LoadingSpinner text="Loading dashboard…" />}><DashboardPage /></Suspense>}
        />
        <Route path="history" element={<HistoryPage />} />
        <Route path="reports" element={<ReportsPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  </BrowserRouter>
);

export default App;

