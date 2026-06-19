import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import PageLoader from './components/ui/PageLoader';

const Dashboard = lazy(() => import('./pages/Dashboard'));
const DecisionAIPage = lazy(() => import('./pages/DecisionAIPage'));
const AccessibilitePage = lazy(() => import('./pages/analyses/AccessibilitePage'));
const CooperativesPage = lazy(() => import('./pages/analyses/CooperativesPage'));
const ExploitationsPage = lazy(() => import('./pages/analyses/ExploitationsPage'));
const MarchesPage = lazy(() => import('./pages/analyses/MarchesPage'));
const PepinieresPage = lazy(() => import('./pages/analyses/PepinieresPage'));
const RuralDevelopmentPage = lazy(() => import('./pages/analyses/RuralDevelopmentPage'));
const ZaapPage = lazy(() => import('./pages/analyses/ZaapPage'));

function PageFallback() {
  return (
    <div className="p-6">
      <PageLoader />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<PageFallback />}>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="analyses/exploitations" element={<ExploitationsPage />} />
            <Route path="analyses/cooperatives" element={<CooperativesPage />} />
            <Route path="analyses/zaap" element={<ZaapPage />} />
            <Route path="analyses/marches" element={<MarchesPage />} />
            <Route path="analyses/pepinieres" element={<PepinieresPage />} />
            <Route path="analyses/accessibilite" element={<AccessibilitePage />} />
            <Route path="analyses/agriculture-rurale" element={<RuralDevelopmentPage />} />
            <Route path="ia" element={<DecisionAIPage />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
