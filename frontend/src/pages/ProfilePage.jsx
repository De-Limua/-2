import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Feather, Mail, Shield, Eye, Heart, Bookmark, FileText, Settings, CheckCircle2 } from 'lucide-react';
import api from '../api/axios';
import useStore from '../store/useStore';

export default function ProfilePage() {
  const { user, updateUser } = useStore();
  const [myPosts, setMyPosts] = useState([]);
  const [bookmarks, setBookmarks] = useState([]);
  const [tab, setTab] = useState('posts');

  const [name, setName] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [statusMsg, setStatusMsg] = useState({ type: '', text: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      api.get('/posts', { params: { authorId: user.id, limit: 50 } }).then((res) => setMyPosts(res.data.posts));
      api.get('/posts/bookmarks/my').then((res) => setBookmarks(res.data));
    }
  }, [user]);

  if (!user) return null;

  const totalViews = myPosts.reduce((sum, p) => sum + (p.views || 0), 0);
  const totalLikes = myPosts.reduce((sum, p) => sum + (p._count?.likes || 0), 0);
  const activeList = tab === 'posts' ? myPosts : bookmarks;

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setStatusMsg({ type: '', text: '' });
    setSaving(true);
    try {
      const { data } = await api.put('/auth/profile', {
        name,
        currentPassword: currentPassword || undefined,
        newPassword: newPassword || undefined,
      });
      updateUser(data);
      setCurrentPassword('');
      setNewPassword('');
      setStatusMsg({ type: 'ok', text: 'Настройки профиля успешно сохранены' });
    } catch (err) {
      setStatusMsg({ type: 'err', text: err.response?.data?.message || 'Ошибка при сохранении' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-seigaiha-light dark:bg-seigaiha-dark text-zinc-900 dark:text-stone-100 py-12">
      <div className="max-w-4xl mx-auto px-4">
        <div className="bg-[#f9f7f2] dark:bg-zinc-950 border border-stone-300 dark:border-zinc-800 p-6 sm:p-8 mb-8 shadow-md">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-stone-200 dark:border-zinc-800">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-zinc-950 dark:bg-stone-100 text-stone-100 dark:text-zinc-950 border-2 border-red-700 flex items-center justify-center text-2xl font-jp-title font-black">
                {user.name?.[0]?.toUpperCase() || 'U'}
              </div>
              <div>
                <h1 className="font-jp-title text-2xl font-black tracking-wider uppercase mb-1">{user.name}</h1>
                <div className="flex flex-wrap gap-4 text-xs text-zinc-500">
                  <span className="flex items-center gap-1.5"><Mail className="w-3.5 h-3.5" /> {user.email}</span>
                  <span className="flex items-center gap-1.5 text-red-700 dark:text-red-500 font-bold uppercase tracking-widest">
                    <Shield className="w-3.5 h-3.5" /> Роль: {user.role}
                  </span>
                </div>
              </div>
            </div>
            <Link to="/create" className="flex items-center gap-2 px-5 py-2.5 bg-red-700 hover:bg-red-800 text-stone-100 text-xs uppercase tracking-widest font-bold transition">
              <Feather className="w-3.5 h-3.5" /> Новая статья
            </Link>
          </div>

          <div className="grid grid-cols-3 gap-4 pt-6 text-center">
            <div className="p-4 bg-[#f4f1ea] dark:bg-zinc-900 border border-stone-300 dark:border-zinc-800">
              <div className="font-jp-title text-2xl font-black">{myPosts.length}</div>
              <div className="text-[11px] uppercase tracking-widest text-zinc-500 mt-1">Статей</div>
            </div>
            <div className="p-4 bg-[#f4f1ea] dark:bg-zinc-900 border border-stone-300 dark:border-zinc-800">
              <div className="font-jp-title text-2xl font-black flex items-center justify-center gap-1.5">
                <Eye className="w-4 h-4 text-zinc-500" /> {totalViews}
              </div>
              <div className="text-[11px] uppercase tracking-widest text-zinc-500 mt-1">Просмотров</div>
            </div>
            <div className="p-4 bg-[#f4f1ea] dark:bg-zinc-900 border border-stone-300 dark:border-zinc-800">
              <div className="font-jp-title text-2xl font-black text-red-700 flex items-center justify-center gap-1.5">
                <Heart className="w-4 h-4" /> {totalLikes}
              </div>
              <div className="text-[11px] uppercase tracking-widest text-zinc-500 mt-1">Лайков</div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-6">
          <button
            onClick={() => setTab('posts')}
            className={`flex items-center gap-2 px-5 py-2.5 text-xs uppercase tracking-widest font-bold border transition ${
              tab === 'posts'
                ? 'bg-zinc-950 text-stone-100 border-zinc-950 dark:bg-red-700 dark:border-red-700'
                : 'bg-[#f9f7f2] dark:bg-zinc-950 border-stone-300 dark:border-zinc-800 text-zinc-500 hover:border-red-700'
            }`}
          >
            <FileText className="w-3.5 h-3.5" /> Мои статьи ({myPosts.length})
          </button>
          <button
            onClick={() => setTab('bookmarks')}
            className={`flex items-center gap-2 px-5 py-2.5 text-xs uppercase tracking-widest font-bold border transition ${
              tab === 'bookmarks'
                ? 'bg-zinc-950 text-stone-100 border-zinc-950 dark:bg-red-700 dark:border-red-700'
                : 'bg-[#f9f7f2] dark:bg-zinc-950 border-stone-300 dark:border-zinc-800 text-zinc-500 hover:border-red-700'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" /> Избранное ({bookmarks.length})
          </button>
          <button
            onClick={() => setTab('settings')}
            className={`flex items-center gap-2 px-5 py-2.5 text-xs uppercase tracking-widest font-bold border transition ${
              tab === 'settings'
                ? 'bg-zinc-950 text-stone-100 border-zinc-950 dark:bg-red-700 dark:border-red-700'
                : 'bg-[#f9f7f2] dark:bg-zinc-950 border-stone-300 dark:border-zinc-800 text-zinc-500 hover:border-red-700'
            }`}
          >
            <Settings className="w-3.5 h-3.5" /> Настройки профиля
          </button>
        </div>

        {tab === 'settings' ? (
          <div className="bg-[#f9f7f2] dark:bg-zinc-950 border border-stone-300 dark:border-zinc-800 p-6 sm:p-8 shadow-sm">
            <h2 className="font-jp-title text-lg font-black uppercase tracking-wider mb-6">Настройки аккаунта</h2>
            {statusMsg.text && (
              <div className={`mb-5 p-3.5 text-xs font-semibold border flex items-center gap-2 ${
                statusMsg.type === 'ok' ? 'bg-emerald-950/15 border-emerald-700 text-emerald-700 dark:text-emerald-400' : 'bg-red-950/15 border-red-700 text-red-700'
              }`}>
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{statusMsg.text}</span>
              </div>
            )}

            <form onSubmit={handleSaveSettings} className="space-y-5 max-w-md">
              <div>
                <label className="block text-xs uppercase tracking-widest font-bold text-zinc-500 mb-2">Отображаемое имя</label>
                <input
                  type="text"
                  required
                  minLength={2}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-2.5 bg-[#f4f1ea] dark:bg-zinc-900 border border-stone-300 dark:border-zinc-800 focus:outline-none focus:border-red-700 text-sm"
                />
              </div>

              <div className="pt-4 border-t border-stone-200 dark:border-zinc-800">
                <p className="text-xs uppercase tracking-widest font-bold text-zinc-500 mb-3">Смена пароля (необязательно)</p>
                <div className="space-y-3">
                  <input
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Текущий пароль"
                    className="w-full px-4 py-2.5 bg-[#f4f1ea] dark:bg-zinc-900 border border-stone-300 dark:border-zinc-800 focus:outline-none focus:border-red-700 text-sm"
                  />
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Новый пароль (минимум 6 символов)"
                    className="w-full px-4 py-2.5 bg-[#f4f1ea] dark:bg-zinc-900 border border-stone-300 dark:border-zinc-800 focus:outline-none focus:border-red-700 text-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="px-6 py-3 bg-red-700 hover:bg-red-800 text-stone-100 text-xs uppercase tracking-widest font-bold transition disabled:opacity-50"
              >
                {saving ? 'Сохранение...' : 'Сохранить изменения'}
              </button>
            </form>
          </div>
        ) : activeList.length === 0 ? (
          <div className="p-10 text-center bg-[#f9f7f2] dark:bg-zinc-950 border border-stone-300 dark:border-zinc-800 text-zinc-500 text-sm font-jp-serif">
            {tab === 'posts' ? 'Вы ещё не опубликовали ни одной статьи.' : 'В избранном пока пусто. Сохраняйте лучшие статьи!'}
          </div>
        ) : (
          <div className="space-y-3">
            {activeList.map((post) => (
              <Link key={post.id} to={`/posts/${post.id}`}
                className="flex items-center justify-between p-4 bg-[#f9f7f2] dark:bg-zinc-950 border border-stone-300 dark:border-zinc-800 hover:border-red-700 transition">
                <div>
                  <span className="text-[10px] font-bold text-red-700 uppercase tracking-widest">{post.category?.name}</span>
                  <h3 className="font-jp-serif font-bold text-base mt-0.5">{post.title}</h3>
                </div>
                <div className="flex items-center gap-4 text-xs text-zinc-500 shrink-0 ml-4">
                  <span className="flex items-center gap-1"><Eye className="w-3.5 h-3.5" /> {post.views || 0}</span>
                  <span className="flex items-center gap-1"><Heart className="w-3.5 h-3.5 text-red-700" /> {post._count?.likes || 0}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}