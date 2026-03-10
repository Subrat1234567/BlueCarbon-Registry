import React from "react";
import { BrowserRouter, Routes as RouterRoutes, Route } from "react-router-dom";
import ScrollToTop from "components/ScrollToTop";
import ErrorBoundary from "components/ErrorBoundary";
import NotFound from "pages/NotFound";
import ProjectManagement from './pages/project-management';
import VerificationWorkflow from './pages/verification-workflow';
import Dashboard from './pages/dashboard';
import BlockchainIntegration from './pages/blockchain-integration';
import ProjectRegistration from './pages/project-registration';
import MRVDashboard from './pages/mrv-dashboard';
import IoTDashboard from './pages/iot-dashboard';
import BlockchainPage from './pages/blockchain';
import SettingsPage from './pages/settings';
import HelpPage from './pages/help';
import ProfilePage from './pages/profile';

const Routes = () => {
  return (
    <BrowserRouter>
      <ErrorBoundary>
      <ScrollToTop />
      <RouterRoutes>

        <Route path="/" element={<BlockchainIntegration />} />
        <Route path="/project-management" element={<ProjectManagement />} />
        <Route path="/verification-workflow" element={<VerificationWorkflow />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/blockchain-integration" element={<BlockchainIntegration />} />
        <Route path="/project-registration" element={<ProjectRegistration />} />
        <Route path="/mrv-dashboard" element={<MRVDashboard />} />
        <Route path="/iot-dashboard" element={<IoTDashboard />} />
        <Route path="/blockchain" element={<BlockchainPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/help" element={<HelpPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="*" element={<NotFound />} />
      </RouterRoutes>
      </ErrorBoundary>
    </BrowserRouter>
  );
};

export default Routes;
