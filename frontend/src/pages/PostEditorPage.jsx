import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ImagePlus } from 'lucide-react';
import api from '../api/axios';

export default function PostEditorPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [categoryId, setCategoryId] = useState('');
 const [image, setImage]= useState(null);

  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.get('/posts/categories').then((res) => {
      setCategories(res.data);
      if (res.data.length > 0 && !isEdit) setCategoryId(String(res.data[0].id));
    });
    if (isEdit) {
      api.get(`/posts/${id}`).then((res) => {
        setTitle(res.data.title);
        setContent(res.data.content);
        setCategoryId(String(res.data.categoryId));
      });
    }
  }, [id, isEdit]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('content', content);
      formData.append('categoryId', categoryId);
      if (image) formData.append('image', image);

      if (isEdit) {
        await api.put(`/posts/${id}`, formData);
        navigate(`/posts/${id}`);
      } else {
        const { data } = await api.post('/posts', formData);
        navigate(`/posts/${data.id}`);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Проверьте заполнение полей');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm">
        <h1 className="text-2xl font-extrabold mb-6">{isEdit ? 'Редактирование статьи' : 'Новая публикация'}</h1>
        {error && <div className="mb-4 p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 text-sm">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium mb-1.5">Заголовок статьи</label>
            <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Категория</label>
            <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm">
              {categories.map((cat) => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Обложка (необязательно)</label>
            <label className="flex items-center gap-3 px-4 py-3 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 cursor-pointer hover:border-indigo-500">
              <ImagePlus className="w-5 h-5 text-indigo-500" />
              <span className="text-sm text-slate-500">{image ? image.name : 'Выберите картинку'}</span>
              <input type="file" accept="image/*" onChange={(e) => setImage(e.target.files[0])} className="hidden" />
            </label>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Текст статьи</label>
            <textarea rows={7} required value={content} onChange={(e) => setContent(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm" />
          </div>
          <button type="submit" disabled={submitting}
            className="w-full py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm transition shadow-sm disabled:opacity-50">
            {submitting ? 'Сохранение...' : isEdit ? 'Сохранить изменения' : 'Опубликовать'}
          </button>
        </form>
      </div>
    </div>
  );
}