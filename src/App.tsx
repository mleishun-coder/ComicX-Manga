import React, { useCallback, useEffect, useState } from 'react';
import { AuthProvider } from './context/AuthContext.tsx';
import { DataProvider, useData } from './context/DataContext.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import { Navbar } from './components/Navbar.tsx';
import { Footer } from './components/Footer.tsx';
import { AuthModal } from './components/AuthModal.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { CatalogPage } from './pages/CatalogPage.tsx';
import { ContentDetailPage } from './pages/ContentDetailPage.tsx';
import { SummaryReaderPage } from './pages/SummaryReaderPage.tsx';
import { CharactersPage } from './pages/CharactersPage.tsx';
import { CharacterDetailPage } from './pages/CharacterDetailPage.tsx';
import { StoryArcsPage } from './pages/StoryArcsPage.tsx';
import { StoryArcDetailPage } from './pages/StoryArcDetailPage.tsx';
import { SearchPage } from './pages/SearchPage.tsx';
import { UserDashboardPage } from './pages/UserDashboardPage.tsx';
import { AdminDashboardPage } from './pages/AdminDashboardPage.tsx';
import type { AppRoute } from './types/domain.ts';

function ToastBanner() {
  const { toast } = useData();
  if (!toast) return null;
  return (
    <div
      role="status"
      className="fixed bottom-6 right-6 z-[80] px-4 py-3 rounded-xl bg-[#161729] border border-[#34365a] text-sm text-white shadow-xl"
    >
      {toast}
    </div>
  );
}

function AppShell() {
  const [route, setRoute] = useState<AppRoute>({ page: 'home' });

  const navigate = useCallback((next: AppRoute) => {
    setRoute(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        navigate({ page: 'search' });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [navigate]);

  return (
    <div className="min-h-screen flex flex-col bg-[#07070c] text-[#f4f4f8]">
      <Navbar route={route} navigate={navigate} />

      <main className="flex-1">
        {route.page === 'home' && <HomePage navigate={navigate} />}
        {route.page === 'catalog' && (
          <CatalogPage initialCategory={route.category} navigate={navigate} />
        )}
        {route.page === 'content' && (
          <ContentDetailPage id={route.id} navigate={navigate} />
        )}
        {route.page === 'reader' && (
          <SummaryReaderPage chapterId={route.chapterId} navigate={navigate} />
        )}
        {route.page === 'characters' && <CharactersPage navigate={navigate} />}
        {route.page === 'character' && (
          <CharacterDetailPage id={route.id} navigate={navigate} />
        )}
        {route.page === 'storyArcs' && <StoryArcsPage navigate={navigate} />}
        {route.page === 'storyArc' && (
          <StoryArcDetailPage id={route.id} navigate={navigate} />
        )}
        {route.page === 'search' && (
          <SearchPage initialQuery={route.initialQuery} navigate={navigate} />
        )}
        {route.page === 'dashboard' && (
          <UserDashboardPage initialTab={route.tab} navigate={navigate} />
        )}
        {route.page === 'admin' && (
          <AdminDashboardPage initialSection={route.section} navigate={navigate} />
        )}
      </main>

      <Footer navigate={navigate} />
      <AuthModal />
      <ToastBanner />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <DataProvider>
          <AppShell />
        </DataProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
