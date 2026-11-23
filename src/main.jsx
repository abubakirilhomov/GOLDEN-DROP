import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import './index.css';

import App from './App.jsx';
import Layout from './components/layout/Layout.jsx';
import AuthGuard from './components/auth/AuthGuard.jsx';

import HomePage from './pages/HomePage.jsx';
import CasesPage from './pages/CasesPage.jsx';
import CaseOpenPage from './pages/CaseOpenPage.jsx';
import MarketPage from './pages/MarketPage.jsx';
import InventoryPage from './pages/InventoryPage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';
import DepositPage from './pages/DepositPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    errorElement: <NotFoundPage />,
    children: [
      {
        index: true,
        element: <HomePage />,
      },
      {
        path: 'cases',
        element: <CasesPage />,
      },
      {
        path: 'cases/:id',
        element: (
          <AuthGuard>
            <CaseOpenPage />
          </AuthGuard>
        ),
      },
      {
        path: 'market',
        element: <MarketPage />,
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
      {
        path: 'login',
        element: <LoginPage />,
      },
      {
        path: 'register',
        element: <RegisterPage />,
      },
      {
        path: '*',
        element: <NotFoundPage />,
      },
    ],
  },
]);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App>
      <RouterProvider router={router} />
    </App>
  </StrictMode>,
);
