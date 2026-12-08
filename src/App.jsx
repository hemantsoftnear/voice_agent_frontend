import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'sonner';
import Layout from './components/Layout';
import DashboardPage from './pages/DashboardPage';
import AgentsPage from './pages/AgentsPage';
import AgentEditorPage from './pages/AgentEditorPage';
import CallsPage from './pages/CallsPage';
import ExecutionsPage from './pages/ExecutionsPage';
import KnowledgeBasesPage from './pages/KnowledgeBasesPage';
import UsagePage from './pages/UsagePage';
import WebhooksPage from './pages/WebhooksPage';
import SettingsPage from './pages/SettingsPage';

export default function App() {
  return (
    <BrowserRouter>
      <Toaster richColors position="top-right" />
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<DashboardPage />} />
          <Route path="agents" element={<AgentsPage />} />
          <Route path="agents/new" element={<AgentEditorPage />} />
          <Route path="agents/:agentId/edit" element={<AgentEditorPage />} />
          <Route path="calls" element={<CallsPage />} />
          <Route path="executions" element={<ExecutionsPage />} />
          <Route path="knowledge-bases" element={<KnowledgeBasesPage />} />
          <Route path="usage" element={<UsagePage />} />
          <Route path="webhooks" element={<WebhooksPage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}