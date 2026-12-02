import { createBrowserRouter } from 'react-router-dom';
import { lazy } from 'react';
import Layout from './components/layout/Layout';
import AuthGuard from './components/auth/AuthGuard';

const HomePage = lazy(() => import('./pages/HomePage'));
const CasesPage = lazy(() => import('./pages/CasesPage'));
const CaseOpenPage = lazy(() => import('./pages/CaseOpenPage'));
const MarketPage = lazy(() => import('./pages/MarketPage'));
const InventoryPage = lazy(() => import('./pages/InventoryPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const DepositPage = lazy(() => import('./pages/DepositPage'));
const LeaderboardPage = lazy(() => import('./pages/LeaderboardPage'));
const UpgraderPage = lazy(() => import('./pages/UpgraderPage'));
const BattlesPage = lazy(() => import('./pages/BattlesPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const RegisterPage = lazy(() => import('./pages/RegisterPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

export const routes = [
  {
    path: '/',
    element: <Layout />,
    errorElement: <NotFoundPage />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'cases', element: <CasesPage /> },
      {
        path: 'cases/:id',
        element: (
          <AuthGuard>
            <CaseOpenPage />
          </AuthGuard>
        ),
      },
      { path: 'market', element: <MarketPage /> },
      { path: 'leaderboard', element: <LeaderboardPage /> },
      {
        path: 'upgrade',
        element: (
          <AuthGuard>
            <UpgraderPage />
          </AuthGuard>
        ),
      },
      {
        path: 'battles',
        element: (
          <AuthGuard>
            <BattlesPage />
          </AuthGuard>
        ),
      },
      {
        path: 'inventory',
        element: (
          <AuthGuard>
            <InventoryPage />
          </AuthGuard>
        ),
      },
      {
        path: 'profile',
        element: (
          <AuthGuard>
            <ProfilePage />
          </AuthGuard>
        ),
      },
      {
        path: 'deposit',
        element: (
          <AuthGuard>
            <DepositPage />
          </AuthGuard>
        ),
      },
      { path: 'login', element: <LoginPage /> },
      { path: 'register', element: <RegisterPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
];

export const router = createBrowserRouter(routes);
export default router;
