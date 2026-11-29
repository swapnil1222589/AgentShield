import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/layout/Layout';
import { OverviewPage } from './pages/OverviewPage';
import { LiveMonitorPage } from './pages/LiveMonitorPage';
import { ThreatDetectionPage } from './pages/ThreatDetectionPage';
import { PromptScannerPage } from './pages/PromptScannerPage';
import { AgentManagementPage } from './pages/AgentManagementPage';
import { ToolPermissionsPage } from './pages/ToolPermissionsPage';
import { PolicyEnginePage } from './pages/PolicyEnginePage';
import { RAGSecurityPage } from './pages/RAGSecurityPage';
import { DataLeakagePage } from './pages/DataLeakagePage';
import { IncidentManagementPage } from './pages/IncidentManagementPage';
import { HumanApprovalsPage } from './pages/HumanApprovalsPage';
import { AttackSimulatorPage } from './pages/AttackSimulatorPage';
import { RedTeamLabPage } from './pages/RedTeamLabPage';
import { AttackReplayPage } from './pages/AttackReplayPage';
import { SecurityAnalyticsPage } from './pages/SecurityAnalyticsPage';
import { ThreatIntelPage } from './pages/ThreatIntelPage';
import { AuditLogsPage } from './pages/AuditLogsPage';
import { IntegrationsPage } from './pages/IntegrationsPage';
import { APIPlaygroundPage } from './pages/APIPlaygroundPage';
import { SettingsPage } from './pages/SettingsPage';
import { SecurityConfigPage } from './pages/SecurityConfigPage';
import { UserManagementPage } from './pages/UserManagementPage';
import { DocumentationPage } from './pages/DocumentationPage';

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<OverviewPage />} />
          <Route path="monitor" element={<LiveMonitorPage />} />
          <Route path="threats" element={<ThreatDetectionPage />} />
          <Route path="scanner" element={<PromptScannerPage />} />
          <Route path="agents" element={<AgentManagementPage />} />
          <Route path="tools" element={<ToolPermissionsPage />} />
          <Route path="policies" element={<PolicyEnginePage />} />
          <Route path="rag" element={<RAGSecurityPage />} />
          <Route path="dlp" element={<DataLeakagePage />} />
          <Route path="incidents" element={<IncidentManagementPage />} />
          <Route path="approvals" element={<HumanApprovalsPage />} />
          <Route path="simulator" element={<AttackSimulatorPage />} />
          <Route path="benchmark" element={<RedTeamLabPage />} />
          <Route path="replay" element={<AttackReplayPage />} />
          <Route path="analytics" element={<SecurityAnalyticsPage />} />
          <Route path="intel" element={<ThreatIntelPage />} />
          <Route path="audit" element={<AuditLogsPage />} />
          <Route path="integrations" element={<IntegrationsPage />} />
          <Route path="playground" element={<APIPlaygroundPage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="settings/security" element={<SecurityConfigPage />} />
          <Route path="settings/users" element={<UserManagementPage />} />
          <Route path="docs" element={<DocumentationPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
};

export default App;
