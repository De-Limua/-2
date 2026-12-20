import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, Trash2, Plus, Users, FolderKanban, MessageSquare } from 'lucide-react';
import api from '../api/axios';
import useStore from '../store/useStore';

export default function AdminPage() {
  const { user } = useStore();
  const navigate = useNavigate();
  const [data, setData] = useState({ users: [], categories: [], comments: [] });
  const [newCat, setNewCat] = useState('');
  const [error, setError] = useState('');

  const loadOverview = () => {
    api.get('/admin/overview').then((res) => setData(res.data)).catch(() => navigate('/'));
  };

  useEffect(() => {
    if (user && user.role !== 'ADMIN') return navigate('/');
    if (user) loadOverview();
  }, [user, navigate]);

  const handleToggleRole = async (u) => {
    const nextRole = u.role === 'ADMIN' ? 'USER' : 'ADMIN';
    await api.patch(`/admin/users/${u.id}/role`, { role: nextRole });
    loadOverview();
  };

  const handleDeleteUser = async (id) => {
    if (!window.confirm('Удалить пользователя и все его материалы?')) return;
    await api.delete(`/admin/users/${id}`);
    loadOverview();
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/admin/categories', { name: newCat });
      setNewCat('');
      loadOverview();
    } catch (err) {
      setError(err.response?.data?.message || 'Ошибка создания категории');
    }
  };

  const handleDeleteCategory = async (id) => {
    setError('');
    try {
      await api.delete(`/admin/categories/${id}`);
      loadOverview();
    } catch (err) {
      setError(err.response?.data?.message || 'Нельзя удалить категорию');
    }
  };

  const handleDeleteComment = async (id) => {
    await api.delete(`/admin/comments/${id}`);
    loadOverview();
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-seigaiha-light dark:bg-seigaiha-dark text-zinc-900 dark:text-stone-100 py-10">
      <div className="max-w-5xl mx-auto px-4 space-y-8">
        <div className="p-6 bg-[#f9f7f2] dark:bg-zinc-950 border border-stone-300 dark:border-zinc-800 flex items-center justify-between">
          <div>
            <p className="text-[10px] uppercase tracking-[0.3em] text-red-700 font-bold mb-1">ADMINISTRATION • КОНТРОЛЬ ПЛАТФОРМЫ</p>
            <h1 className="font-jp-title text-2xl font-black uppercase tracking-wider flex items-center gap-2.5">
              <Shield className="w-6 h-6 text-red-700" /> Панель модерации
            </h1>
          </div>
        </div>

        {error && <div className="p-3.5 bg-red-950/20 border border-red-700 text-red-700 text-xs font-bold">{error}</div>}

        {/* Управление категориями */}
        <section className="p-6 bg-[#f9f7f2] dark:bg-zinc-950 border border-stone-300 dark:border-zinc-800">
          <h2 className="font-jp-title text-sm font-black uppercase tracking-widest mb-4 flex items-center gap-2">
            <FolderKanban className="w-4 h-4 text-red-700" /> Категории статей ({data.categories.length})
          </h2>

          <form onSubmit={handleAddCategory} className="flex gap-2 mb-5 max-w-md">
            <input type="text" required value={newCat} onChange={(e) => setNewCat(e.target.value)}
              placeholder="Новая категория..."
              className="flex-1 px-3.5 py-2 bg-[#f4f1ea] dark:bg-zinc-900 border border-stone-300 dark:border-zinc-800 text-xs focus:outline-none focus:border-red-700" />
            <button type="submit" className="px-4 py-2 bg-red-700 hover:bg-red-800 text-white text-xs uppercase tracking-widest font-bold flex items-center gap-1">
              <Plus className="w-3.5 h-3.5" /> Добавить
            </button>
          </form>

          <div className="flex flex-wrap gap-2">
            {data.categories.map((cat) => (
              <div key={cat.id} className="flex items-center gap-2.5 px-3.5 py-2 bg-[#f4f1ea] dark:bg-zinc-900 border border-stone-300 dark:border-zinc-800 text-xs font-bold">
                <span>{cat.name} ({cat._count?.posts || 0})</span>
                <button onClick={() => handleDeleteCategory(cat.id)} className="text-zinc-400 hover:text-red-600">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Управление пользователями */}
        <section className="p-6 bg-[#f9f7f2] dark:bg-zinc-950 border border-stone-300 dark:border-zinc-800 overflow-x-auto">
          <h2 className="font-jp-title text-sm font-black uppercase tracking-widest mb-4 flex items-center gap-2">
            <Users className="w-4 h-4 text-red-700" /> Пользователи ({data.users.length})
          </h2>

          <table className="w-full text-left text-xs">
            <thead className="border-b border-stone-300 dark:border-zinc-800 text-zinc-500 uppercase">
              <tr>
                <th className="py-2.5">Имя</th>
                <th className="py-2.5">Email</th>
                <th className="py-2.5">Статей</th>
                <th className="py-2.5">Роль</th>
                <th className="py-2.5 text-right">Действия</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200 dark:divide-zinc-900">
              {data.users.map((u) => (
                <tr key={u.id}>
                  <td className="py-3 font-bold">{u.name}</td>
                  <td className="py-3 text-zinc-500">{u.email}</td>
                  <td className="py-3">{u._count?.posts || 0}</td>
                  <td className="py-3">
                    <span className={`px-2 py-0.5 font-bold uppercase text-[10px] ${u.role === 'ADMIN' ? 'bg-red-700 text-white' : 'bg-zinc-200 dark:bg-zinc-800'}`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="py-3 text-right space-x-2">
                    {u.id !== user?.id && (
                      <>
                        <button onClick={() => handleToggleRole(u)} className="px-2.5 py-1 border border-stone-300 dark:border-zinc-700 hover:border-red-700 font-semibold">
                          Сменить роль
                        </button>
                        <button onClick={() => handleDeleteUser(u.id)} className="p-1 text-zinc-400 hover:text-red-600 align-middle">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        {/* Модерация последних комментариев */}
        <section className="p-6 bg-[#f9f7f2] dark:bg-zinc-950 border border-stone-300 dark:border-zinc-800">
          <h2 className="font-jp-title text-sm font-black uppercase tracking-widest mb-4 flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-red-700" /> Последние комментарии ({data.comments.length})
          </h2>

          <div className="space-y-2.5">
            {data.comments.map((c) => (
              <div key={c.id} className="p-3.5 bg-[#f4f1ea] dark:bg-zinc-900 border-l-2 border-red-700 flex items-center justify-between gap-4 text-xs">
                <div>
                  <span className="font-bold">{c.author?.name}</span> к статье <span className="text-red-700 font-semibold">«{c.post?.title}»</span>:
                  <p className="text-zinc-600 dark:text-zinc-300 mt-1">{c.text}</p>
                </div>
                <button onClick={() => handleDeleteComment(c.id)} className="p-1.5 text-zinc-400 hover:text-red-600 shrink-0">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}