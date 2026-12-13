/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import { MotionConfig } from 'motion/react';
import { RouterProvider, useRouter } from './lib/router';
import { DemoStoreProvider, useDemoStore } from './store/demoStore';
import { PublicSite } from './components/public/PublicSite';
import { WorkspaceShell } from './components/app/WorkspaceShell';
import { DashboardPage } from './components/app/DashboardPage';
import { CampaignsPage } from './components/app/CampaignsPage';
import { BudgetConflictsPage, BudgetIntelligencePage } from './components/app/BudgetPages';
import { EvidencePage } from './components/app/EvidencePage';
import { CreativePage } from './components/app/CreativePage';
import { ExperimentsPage } from './components/app/ExperimentsPage';
import { MeasurementDebtPage } from './components/app/MeasurementDebtPage';
import { SimulatorPage } from './components/app/SimulatorPage';
import { DecisionsPage } from './components/app/DecisionsPage';
import {
  ClientsPage,
  HelpPage,
  IntegrationsPage,
  NotificationsPage,
  SettingsPage,
  TeamPage,
} from './components/app/OrganizationPages';

const PUBLIC_ROUTES = new Set([
  '/',
  '/platform',
  '/solutions',
  '/how-it-works',
  '/about',
  '/contact',
  '/login',
  '/register',
  '/forgot-password',
  '/reset-password',
  '/verify-email',
  '/workspace-create',
  '/invitation',
]);

const AppRoutes: React.FC = () => {
  const { pathname, navigate } = useRouter();
  const { demoActive, enterDemoWorkspace } = useDemoStore();

  const normalized = pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
  const isAppRoute = normalized === '/app' || normalized.startsWith('/app/');

  useEffect(() => {
    if (normalized === '/app') {
      navigate('/app/dashboard');
    }
    if (isAppRoute && !demoActive) {
      enterDemoWorkspace();
    }
  }, [normalized, isAppRoute, demoActive, enterDemoWorkspace, navigate]);

  if (!isAppRoute) {
    const publicPath = PUBLIC_ROUTES.has(normalized) ? normalized : '/';
    return <PublicSite pathname={publicPath} />;
  }

  let content: React.ReactNode;
  if (normalized.startsWith('/app/campaigns/')) {
    const id = normalized.replace('/app/campaigns/', '').trim();
    content = <CampaignsPage campaignId={id} />;
  } else {
    switch (normalized) {
      case '/app/dashboard':
      case '/app':
        content = <DashboardPage />;
        break;
      case '/app/campaigns':
        content = <CampaignsPage />;
        break;
      case '/app/budget':
        content = <BudgetIntelligencePage />;
        break;
      case '/app/budget-conflicts':
        content = <BudgetConflictsPage />;
        break;
      case '/app/creative':
        content = <CreativePage />;
        break;
      case '/app/evidence':
        content = <EvidencePage />;
        break;
      case '/app/experiments':
        content = <ExperimentsPage />;
        break;
      case '/app/measurement-debt':
        content = <MeasurementDebtPage />;
        break;
      case '/app/simulator':
        content = <SimulatorPage />;
        break;
      case '/app/decisions':
        content = <DecisionsPage />;
        break;
      case '/app/clients':
        content = <ClientsPage />;
        break;
      case '/app/team':
        content = <TeamPage />;
        break;
      case '/app/integrations':
        content = <IntegrationsPage />;
        break;
      case '/app/notifications':
        content = <NotificationsPage />;
        break;
      case '/app/settings':
        content = <SettingsPage />;
        break;
      case '/app/help':
        content = <HelpPage />;
        break;
      default:
        content = <DashboardPage />;
        break;
    }
  }

  return <WorkspaceShell>{content}</WorkspaceShell>;
};

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <RouterProvider>
        <DemoStoreProvider>
          <AppRoutes />
        </DemoStoreProvider>
      </RouterProvider>
    </MotionConfig>
  );
}
