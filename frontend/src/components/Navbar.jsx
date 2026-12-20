import { Link, useNavigate } from 'react-router-dom';
import { Sun, Moon, Feather, LogOut, User, Wind, Shield } from 'lucide-react';
import useStore from '../store/useStore';

export default function Navbar() {
  const { user, logout, darkMode, toggleTheme, sakuraWind, toggleSakura } = useStore();
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-40 border-b border-stone-300 dark:border-zinc-800 bg-[#f4f1ea]/95 dark:bg-[#0a0a0b]/95 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3.5 group">
          <div className="w-10 h-10 bg-zinc-950 dark:bg-stone-100 text-stone-100 dark:text-zinc-950 flex items-center justify-center border border-red-700 transition-transform group-hover:scale-105">
            <svg viewBox="0 0 40 40" className="w-8 h-8 fill-current">
              <polygon points="20,5 6,14 34,14" />
              <path d="M14,16 L26,16 L29,24 L25,25 L23,20 L23,34 L19.5,34 L19.5,26 L18.5,26 L18.5,34 L15,34 L15,20 L13,25 L10,24 Z" />
              <line x1="12" y1="23" x2="4" y2="33" stroke="currentColor" strokeWidth="1.8" />
            </svg>
          </div>
          <div className="flex flex-col"><div className="font-jp-title font-black text-lg tracking-[0.2em] text-zinc-900 dark:text-stone-100 flex items-center leading-none"><span>DE-LIMA</span><span className="mx-2 text-red-700 font-bold">//</span><span className="text-sm tracking-[0.18em] text-zinc-500">DEV</span></div><span className="text-[9px] tracking-[0.3em] uppercase text-red-700 font-bold mt-1">TECH & ARCHITECTURE JOURNAL</span></div></Link>

        <div className="flex items-center gap-2">
          <button onClick={toggleSakura} title="Ветер сакуры"
            className={`p-2 border transition ${sakuraWind ? 'border-red-700 bg-red-700/10 text-red-700' : 'border-stone-300 dark:border-zinc-800 text-zinc-500'}`}>
            <Wind className="w-4 h-4" />
          </button>
          <button onClick={toggleTheme} title="Бумага Васи / Ночь Суми-э"
            className="p-2 border border-stone-300 dark:border-zinc-800 hover:border-red-700 transition">
            {darkMode ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4 text-zinc-800" />}
          </button>

          {user ? (
            <>
              <Link to="/create" className="flex items-center gap-1.5 px-4 py-2 bg-red-700 hover:bg-red-800 text-stone-100 text-xs uppercase tracking-widest font-bold transition">
                <Feather className="w-3.5 h-3.5" /> <span className="hidden sm:inline">Написать статью</span>
              </Link>
              {user.role === 'ADMIN' && (<Link to="/admin" className="flex items-center gap-1.5 px-3 py-2 border border-red-700/70 text-red-700 dark:text-red-400 hover:bg-red-700 hover:text-white text-xs uppercase tracking-wider font-bold transition"><Shield className="w-3.5 h-3.5" /><span className="hidden md:inline">Модерация</span></Link>)}
              <Link to="/profile" className="flex items-center gap-1.5 px-3 py-2 border border-stone-300 dark:border-zinc-800 hover:border-red-700 text-xs uppercase tracking-wider font-bold transition">
                <User className="w-3.5 h-3.5 text-red-700" /> <span>{user.name.split(' ')[0]}</span>
              </Link>
              <button onClick={async () => { await logout(); navigate('/'); }} className="p-2 text-zinc-500 hover:text-red-600 transition">
                <LogOut className="w-4 h-4" />
              </button>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login" className="px-3.5 py-2 text-xs uppercase tracking-widest font-bold hover:text-red-700">Вход</Link>
              <Link to="/register" className="px-4 py-2 bg-red-700 hover:bg-red-800 text-stone-100 text-xs uppercase tracking-widest font-bold">Вступить</Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}