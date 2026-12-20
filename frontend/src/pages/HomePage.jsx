import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, MessageSquare, ChevronLeft, ChevronRight, Clock, ArrowUpRight, Eye, Heart, Flame, Sparkles } from 'lucide-react';
import api, { API_URL } from '../api/axios';

const FALLBACK_COVERS = ['/cover-1.png', '/cover-2.jpg', '/cover-3.jpg'];

function getReadTime(text = '') {
  return Math.max(1, Math.ceil(text.trim().split(/\s+/).length / 150));
}

export default function HomePage() {
  const [posts, setPosts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/posts/categories').then((res) => setCategories(res.data));
  }, []);

  useEffect(() => {
    setLoading(true);
    api
      .get('/posts', { params: { page, limit: 6, search, categoryId: categoryId || undefined, sort } })
      .then((res) => {
        setPosts(res.data.posts);
        setTotalPages(res.data.totalPages || 1);
      })
      .finally(() => setLoading(false));
  }, [page, search, categoryId, sort]);

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-seigaiha-light dark:bg-seigaiha-dark text-zinc-900 dark:text-stone-100 transition-colors">
      <section className="relative overflow-hidden border-b border-stone-300 dark:border-zinc-800 bg-zinc-950 py-24 sm:py-32">
        <img
          src="/hero-bg.jpg"
          alt="Дуэль под багровыми клёнами"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-70 scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#f4f1ea] via-zinc-950/55 to-zinc-950/75 dark:from-[#0a0a0b] dark:via-zinc-950/50 dark:to-zinc-950/80" />

        <div className="max-w-5xl mx-auto px-4 text-center relative z-10">
          <p className="text-[11px] uppercase tracking-[0.42em] text-amber-300 font-bold mb-4 drop-shadow">
            CODE • ARCHITECTURE • DESIGN
          </p>
          <h1 className="font-jp-title text-4xl sm:text-6xl font-black tracking-[0.14em] uppercase mb-5 text-stone-100 drop-shadow-md">
            Пространство <span className="text-red-500">чистого</span> кода
          </h1>
          <div className="w-24 h-0.5 bg-red-600 mx-auto mb-5" />
          <p className="font-jp-serif text-sm sm:text-base text-stone-200/90 max-w-xl mx-auto leading-relaxed drop-shadow">
            Личный техноблог DE-LIMA: заметки о веб-разработке, проектировании интерфейсов и работе с ИИ.
          </p>
        </div>
      </section>
      <div className="max-w-6xl mx-auto px-4 py-12 relative z-10">
        <div className="flex flex-col lg:flex-row gap-4 justify-between items-center mb-10 p-4 bg-[#f9f7f2]/95 dark:bg-zinc-950/95 backdrop-blur-md border border-stone-300 dark:border-zinc-800 shadow-sm">
          <div className="flex flex-wrap gap-1.5 justify-center">
            <button onClick={() => { setCategoryId(''); setPage(1); }}
              className={`px-4 py-2 text-xs uppercase tracking-widest font-bold border transition ${categoryId === '' ? 'bg-zinc-950 text-stone-100 border-zinc-950 dark:bg-red-700 dark:border-red-700' : 'border-transparent text-zinc-600 dark:text-zinc-400 hover:border-stone-400'}`}>
              Все статьи
            </button>
            {categories.map((cat) => (
              <button key={cat.id} onClick={() => { setCategoryId(String(cat.id)); setPage(1); }}
                className={`px-4 py-2 text-xs uppercase tracking-widest font-bold border transition ${categoryId === String(cat.id) ? 'bg-zinc-950 text-stone-100 border-zinc-950 dark:bg-red-700 dark:border-red-700' : 'border-transparent text-zinc-600 dark:text-zinc-400 hover:border-stone-400'}`}>
                {cat.name}
              </button>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 w-full lg:w-auto">
            <div className="flex border border-stone-300 dark:border-zinc-800 w-full sm:w-auto">
              <button onClick={() => { setSort('newest'); setPage(1); }}
                className={`flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs uppercase tracking-wider font-bold transition ${sort === 'newest' ? 'bg-red-700 text-white' : 'text-zinc-500'}`}>
                <Sparkles className="w-3.5 h-3.5" /> Свежие
              </button>
              <button onClick={() => { setSort('popular'); setPage(1); }}
                className={`flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs uppercase tracking-wider font-bold transition ${sort === 'popular' ? 'bg-red-700 text-white' : 'text-zinc-500'}`}>
                <Flame className="w-3.5 h-3.5" /> Популярное
              </button>
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input type="text" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                placeholder="Поиск в архиве..."
                className="w-full pl-9 pr-4 py-2 bg-[#f4f1ea] dark:bg-zinc-900 border border-stone-300 dark:border-zinc-800 focus:outline-none focus:border-red-700 text-xs" />
            </div>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {[1, 2, 3].map((n) => <div key={n} className="h-80 bg-stone-300/40 dark:bg-zinc-900/70 animate-pulse border border-stone-300 dark:border-zinc-800" />)}
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-20 bg-[#f9f7f2] dark:bg-zinc-950 border border-stone-300 dark:border-zinc-800">
            <p className="font-jp-serif text-zinc-500 text-base">В архивах не найдено статей по вашему запросу</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {posts.map((post, index) => {
              const coverSrc = post.imageUrl ? API_URL + post.imageUrl : FALLBACK_COVERS[index % FALLBACK_COVERS.length];
              return (
                <Link key={post.id} to={`/posts/${post.id}`}
                  className="group flex flex-col bg-[#f9f7f2] dark:bg-zinc-950 border border-stone-300 dark:border-zinc-800 hover:border-red-700 transition-all duration-300 shadow-xs hover:shadow-xl">
                  <div className="relative h-48 overflow-hidden border-b border-stone-300 dark:border-zinc-800">
                    <img src={coverSrc} alt={post.title} className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    <span className="absolute top-3 left-3 px-2.5 py-1 text-[10px] uppercase tracking-widest font-bold bg-zinc-950/90 text-stone-100 border-l-2 border-red-600 backdrop-blur-xs">
                      {post.category?.name}
                    </span>
                    <span className="absolute bottom-3 right-3 px-2 py-0.5 text-[11px] font-medium bg-zinc-950/85 text-stone-200 flex items-center gap-1">
                      <Clock className="w-3 h-3 text-red-500" /> {getReadTime(post.content)} мин
                    </span>
                  </div>

                  <div className="p-6 flex-1 flex flex-col">
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <h2 className="font-jp-serif font-bold text-lg leading-snug group-hover:text-red-700 transition line-clamp-2">{post.title}</h2>
                      <ArrowUpRight className="w-4 h-4 text-zinc-400 group-hover:text-red-700 transition shrink-0 mt-1" />
                    </div>
                    <p className="text-sm text-zinc-600 dark:text-zinc-400 line-clamp-3 mb-5 flex-1 leading-relaxed">{post.content}</p>
                    <div className="pt-3.5 border-t border-stone-200 dark:border-zinc-800 flex items-center justify-between text-xs text-zinc-500">
                      <span className="flex items-center gap-2 font-semibold text-zinc-800 dark:text-zinc-300">
                        <span className="w-6 h-6 bg-zinc-950 dark:bg-stone-100 text-stone-100 dark:text-zinc-950 border border-red-700 flex items-center justify-center font-bold text-[11px]">
                          {post.author?.name?.[0]?.toUpperCase() || 'U'}
                        </span>
                        {post.author?.name}
                      </span>
                      <div className="flex items-center gap-3 font-medium">
                        <span className="flex items-center gap-1"><Heart className="w-3.5 h-3.5 text-red-700" /> {post._count?.likes || 0}</span>
                        <span className="flex items-center gap-1"><Eye className="w-3.5 h-3.5" /> {post.views || 0}</span>
                        <span className="flex items-center gap-1"><MessageSquare className="w-3.5 h-3.5" /> {post._count?.comments || 0}</span>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        {totalPages > 1 && (
          <div className="mt-12 flex justify-center items-center gap-3">
            <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="p-2 bg-[#f9f7f2] dark:bg-zinc-950 border border-stone-300 dark:border-zinc-800 disabled:opacity-40 hover:border-red-700"><ChevronLeft className="w-5 h-5" /></button>
            <span className="text-xs font-bold tracking-widest px-3">{page} / {totalPages}</span>
            <button disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)} className="p-2 bg-[#f9f7f2] dark:bg-zinc-950 border border-stone-300 dark:border-zinc-800 disabled:opacity-40 hover:border-red-700"><ChevronRight className="w-5 h-5" /></button>
          </div>
        )}
      </div>
    </div>
  );
}
