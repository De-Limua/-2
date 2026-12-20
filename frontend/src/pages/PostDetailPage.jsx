import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Trash2, Edit, Send, Calendar, Clock, Share2, Check, Heart, Bookmark, Eye } from 'lucide-react';
import api, { API_URL } from '../api/axios';
import useStore from '../store/useStore';

export default function PostDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useStore();
  const [post, setPost] = useState(null);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [progress, setProgress] = useState(0);
  const [copied, setCopied] = useState(false);

  const loadPost = () => {
    api.get(`/posts/${id}`).then((res) => setPost(res.data)).catch(() => navigate('/'));
  };

  useEffect(() => { loadPost(); }, [id]);

  useEffect(() => {
    const onScroll = () => {
      const scrolled = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(100, (scrolled / max) * 100) : 0);
    };
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLike = async () => {
    if (!user) return navigate('/login');
    const { data } = await api.post(`/posts/${id}/like`);
    setPost((prev) => ({
      ...prev,
      isLiked: data.liked,
      _count: { ...prev._count, likes: data.likesCount },
    }));
  };

  const handleBookmark = async () => {
    if (!user) return navigate('/login');
    const { data } = await api.post(`/posts/${id}/bookmark`);
    setPost((prev) => ({ ...prev, isBookmarked: data.bookmarked }));
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDelete = async () => {
    if (!window.confirm('Удалить эту статью?')) return;
    await api.delete(`/posts/${id}`);
    navigate('/');
  };

  const handleComment = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post(`/posts/${id}/comments`, { text: comment });
      setComment('');
      loadPost();
    } catch (err) {
      setError(err.response?.data?.message || 'Ошибка отправки комментария');
    }
  };

  if (!post) return <div className="max-w-3xl mx-auto p-12 text-center animate-pulse">Загрузка статьи...</div>;
  const canManage = user && (user.id === post.authorId || user.role === 'ADMIN');
  const readTime = Math.max(1, Math.ceil(post.content.trim().split(/\s+/).length / 150));

  return (
    <div className="bg-zinc-50 dark:bg-sumi min-h-screen">
      <div className="fixed top-16 left-0 right-0 h-1 z-50 bg-transparent">
        <div className="h-full bg-gradient-to-r from-rose-600 via-red-500 to-amber-400 transition-all duration-150" style={{ width: progress + '%' }} />
      </div>

      <article className="max-w-3xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <Link to="/" className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-500 hover:text-rose-500 transition">
            <ArrowLeft className="w-4 h-4" /> Назад к статьям
          </Link>
          <button onClick={handleCopyLink} className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-medium hover:border-rose-500 transition">
            {copied ? <><Check className="w-3.5 h-3.5 text-emerald-500" /> Скопировано</> : <><Share2 className="w-3.5 h-3.5" /> Поделиться</>}
          </button>
        </div>

        <div className="bg-white dark:bg-zinc-900/90 rounded-3xl border border-zinc-200 dark:border-zinc-800 overflow-hidden shadow-xl">
          {post.imageUrl && <img src={API_URL + post.imageUrl} alt={post.title} className="w-full max-h-[420px] object-cover" />}

          <div className="p-6 sm:p-10">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <span className="px-3.5 py-1 rounded-lg text-xs font-bold bg-rose-500/10 text-rose-500 border border-rose-500/30">
                {post.category?.name}
              </span>
              {canManage && (
                <div className="flex items-center gap-2">
                  <Link to={`/edit/${post.id}`} className="flex items-center gap-1 px-3 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800">
                    <Edit className="w-3.5 h-3.5" /> Изменить
                  </Link>
                  <button onClick={handleDelete} className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-rose-500/10 text-rose-500 text-xs font-medium hover:bg-rose-500/20">
                    <Trash2 className="w-3.5 h-3.5" /> Удалить
                  </button>
                </div>
              )}
            </div>

            <h1 className="text-2xl sm:text-4xl font-black mb-5 leading-tight">{post.title}</h1>

            <div className="flex flex-wrap items-center gap-4 text-sm text-zinc-500 pb-6 mb-7 border-b border-zinc-100 dark:border-zinc-800">
              <span className="flex items-center gap-2 font-semibold text-zinc-800 dark:text-zinc-200">
                <span className="w-7 h-7 rounded-lg bg-rose-600 text-white flex items-center justify-center text-xs font-bold">
                  {post.author?.name?.[0]?.toUpperCase() || 'U'}
                </span>
                {post.author?.name}
              </span>
              <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4" /> {new Date(post.createdAt).toLocaleDateString('ru-RU')}</span>
              <span className="flex items-center gap-1.5"><Clock className="w-4 h-4 text-rose-500" /> ~{readTime} мин</span>
              <span className="flex items-center gap-1.5"><Eye className="w-4 h-4 text-amber-500" /> {post.views}</span>
            </div>

            <div className="whitespace-pre-line text-base sm:text-lg text-zinc-700 dark:text-zinc-300 leading-relaxed mb-8">{post.content}</div>

            {/* Панель реакций: Лайк + Избранное */}
            <div className="pt-6 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
              <button
                onClick={handleLike}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm border transition ${
                  post.isLiked
                    ? 'bg-rose-600 text-white border-rose-600 shadow-lg shadow-rose-600/30'
                    : 'bg-zinc-50 dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800 hover:border-rose-500'
                }`}
              >
                <Heart className={`w-4 h-4 ${post.isLiked ? 'fill-current' : 'text-rose-500'}`} />
                <span>Нравится ({post._count?.likes || 0})</span>
              </button>

              <button
                onClick={handleBookmark}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-sm border transition ${
                  post.isBookmarked
                    ? 'bg-amber-500/15 text-amber-400 border-amber-500/50'
                    : 'bg-zinc-50 dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800 hover:border-amber-500'
                }`}
              >
                <Bookmark className={`w-4 h-4 ${post.isBookmarked ? 'fill-current' : ''}`} />
                <span>{post.isBookmarked ? 'В избранном' : 'В закладки'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Обсуждение */}
        <section className="mt-8 bg-white dark:bg-zinc-900/90 rounded-3xl border border-zinc-200 dark:border-zinc-800 p-6 sm:p-8 shadow-sm">
          <h3 className="text-xl font-bold mb-6">Обсуждение ({post.comments?.length || 0})</h3>

          {user ? (
            <form onSubmit={handleComment} className="mb-8">
              {error && <p className="text-rose-500 text-sm mb-2">{error}</p>}
              <div className="flex gap-3">
                <input type="text" value={comment} onChange={(e) => setComment(e.target.value)}
                  placeholder="Напишите комментарий..."
                  className="flex-1 px-4 py-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:outline-none focus:ring-2 focus:ring-rose-500 text-sm" />
                <button type="submit" className="px-5 py-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold text-sm flex items-center gap-2 transition">
                  <Send className="w-4 h-4" /> <span className="hidden sm:inline">Отправить</span>
                </button>
              </div>
            </form>
          ) : (
            <p className="text-sm text-zinc-500 mb-6">
              <Link to="/login" className="text-rose-500 font-semibold underline">Войдите</Link>, чтобы оставить комментарий.
            </p>
          )}

          <div className="space-y-4">
            {post.comments?.length === 0 ? (
              <p className="text-sm text-zinc-400 text-center py-4">Комментариев пока нет. Будьте первым!</p>
            ) : (
              post.comments?.map((c) => (
                <div key={c.id} className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-950/80 border border-zinc-100 dark:border-zinc-800/80">
                  <div className="flex items-center justify-between text-xs text-zinc-500 mb-2">
                    <span className="font-semibold text-zinc-800 dark:text-zinc-200">{c.author?.name}</span>
                    <span>{new Date(c.createdAt).toLocaleString('ru-RU')}</span>
                  </div>
                  <p className="text-sm text-zinc-700 dark:text-zinc-300">{c.text}</p>
                </div>
              ))
            )}
          </div>
        </section>
      </article>
    </div>
  );
}