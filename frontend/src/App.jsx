import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import useStore from './store/useStore';
import Navbar from './components/Navbar';
import SakuraPetals from './components/SakuraPetals';
import HomePage from './pages/HomePage';
import PostDetailPage from './pages/PostDetailPage';
import PostEditorPage from './pages/PostEditorPage';
import AuthPage from './pages/AuthPage';
import ProfilePage from './pages/ProfilePage';
import AdminPage from './pages/AdminPage';

function PrivateRoute({ children }) {
  const { user, isAuthReady } = useStore();
  if (!isAuthReady) return null;
  return user ? children : <Navigate to="/login" />;
}

export default function App() {
  const { initAuth } = useStore();
  useEffect(() => { initAuth(); }, [initAuth]);

  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
        <SakuraPetals />
        <Navbar />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/posts/:id" element={<PostDetailPage />} />
            <Route path="/login" element={<AuthPage mode="login" />} />
            <Route path="/register" element={<AuthPage mode="register" />} />
            <Route path="/create" element={<PrivateRoute><PostEditorPage /></PrivateRoute>} />
            <Route path="/edit/:id" element={<PrivateRoute><PostEditorPage /></PrivateRoute>} />
            <Route path="/profile" element={<PrivateRoute><ProfilePage /></PrivateRoute>} />
            <Route path="/admin" element={<PrivateRoute><AdminPage /></PrivateRoute>} />
          </Routes>
        </main>
        <footer className="border-t border-zinc-200 dark:border-zinc-900 py-6 text-center text-xs text-zinc-500">
          YŌTEI//DEV © 2026 • Путь чистого кода (React + Express + Prisma)
        </footer>
      </div>
    </BrowserRouter>
  );
}