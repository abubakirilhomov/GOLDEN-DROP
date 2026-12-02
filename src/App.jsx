import React, { Suspense, useEffect } from 'react';
import { Toaster } from 'react-hot-toast';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { HelmetProvider } from 'react-helmet-async';
import ErrorBoundary from './components/ui/ErrorBoundary';
import { useAuthStore } from './store/useAuthStore';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      staleTime: 1000 * 60 * 5,
    },
  },
});

export default function App({ children }) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const fetchUser = useAuthStore((state) => state.fetchUser);

  useEffect(() => {
    if (isAuthenticated && localStorage.getItem('token')) {
      void fetchUser();
    }
  }, [fetchUser, isAuthenticated]);

  return (
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <ErrorBoundary><Suspense fallback={<div className="min-h-screen bg-[#13151A]" />} >{children}</Suspense></ErrorBoundary>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: {
              background: '#1B1E25',
              color: '#E8EAEE',
              border: '1px solid #2D323D',
              borderRadius: '4px',
            },
            success: {
              iconTheme: {
                primary: '#3FB67A',
                secondary: '#1B1E25',
              },
            },
            error: {
              iconTheme: {
                primary: '#EB4B4B',
                secondary: '#1B1E25',
              },
            },
          }}
        />
      </QueryClientProvider>
    </HelmetProvider>
  );
}
