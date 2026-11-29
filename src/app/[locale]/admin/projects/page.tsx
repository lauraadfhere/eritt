'use client';

import { useCallback, useEffect, useState } from 'react';
import { Loader2, Upload, Edit2, Trash2 } from 'lucide-react';
import { AdminPanelHeader } from '@/components/admin/AdminRefreshButton';
import { RichEditor } from '@/components/admin/RichEditor';
import { useAuth } from '@/components/auth/AuthProvider';
import { createProject, getProjects, updateProject, deleteProject, type Project } from '@/lib/blog/projects';
import { uploadImage } from '@/lib/blog/upload';
import { Link } from '@/i18n/navigation';

export default function AdminProjectsPage() {
  const { user } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [company, setCompany] = useState('');
  const [description, setDescription] = useState('');
  const [website, setWebsite] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [status, setStatus] = useState('published');

  const load = useCallback(async () => {
    setLoading(true);
    setProjects(await getProjects());
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const onUpload = async (file: File | null) => {
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      setImageUrl(await uploadImage(file, user?.sessionToken));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setCompany('');
    setDescription('');
    setWebsite('');
    setImageUrl('');
    setStatus('published');
    setError('');
  };

  const onEdit = (project: Project) => {
    setEditingId(project.id);
    setTitle(project.title);
    setCompany(project.company);
    setDescription(project.description);
    setWebsite(project.website);
    setImageUrl(project.imageUrl);
    setStatus(project.status);
  };

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setSaving(true);
    try {
      if (editingId) {
        await updateProject(
          editingId,
          { title, company, description, website, imageUrl, status },
          user?.sessionToken
        );
      } else {
        await createProject(
          { title, company, description, website, imageUrl, status },
          user?.sessionToken
        );
      }
      resetForm();
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save the project.');
    } finally {
      setSaving(false);
    }
  };

  const onDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this project?')) return;
    setError('');
    try {
      await deleteProject(id, user?.sessionToken);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete the project.');
    }
  };

  return (
    <main className="admin-main">
      <div className="border-b border-black pb-5">
        <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-gray-500">
          Catalog
        </p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-black">Projects</h1>
        <p className="mt-1 text-sm text-gray-600">
          Publish projects with a rich description. They appear on{' '}
          <Link href="/projects" className="underline underline-offset-2">
            Projects
          </Link>{' '}
          and{' '}
          <Link href="/companies" className="underline underline-offset-2">
            Companies
          </Link>
          .
        </p>
      </div>

      <form onSubmit={onSubmit} className="admin-panel mt-6 space-y-4 p-5">
        {editingId && (
          <div className="flex items-center justify-between rounded-md border border-blue-200 bg-blue-50 p-3">
            <span className="text-sm font-medium text-blue-900">
              Editing: <strong>{title || 'Untitled'}</strong>
            </span>
            <button
              type="button"
              onClick={resetForm}
              className="text-sm text-blue-700 hover:text-blue-900 underline"
            >
              Cancel
            </button>
          </div>
        )}
        
        <div className="grid gap-3 md:grid-cols-2">
          <label className="block text-sm">
            <span className="mb-1 block font-medium">Title</span>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-md border border-gray-300 px-3 py-2"
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block font-medium">Company</span>
            <input
              required
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              className="w-full rounded-md border border-gray-300 px-3 py-2"
            />
          </label>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <label className="block text-sm">
            <span className="mb-1 block font-medium">Website</span>
            <input
              type="url"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              className="w-full rounded-md border border-gray-300 px-3 py-2"
              placeholder="https://"
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block font-medium">Status</span>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full rounded-md border border-gray-300 px-3 py-2"
            >
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>
          </label>
        </div>

        <div className="block text-sm">
          <span className="mb-1 block font-medium">Cover image</span>
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm font-medium hover:bg-gray-50">
              {uploading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Upload className="h-4 w-4" />
              )}
              {uploading ? 'Uploading…' : 'Upload image'}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                disabled={uploading}
                onChange={(e) => onUpload(e.target.files?.[0] ?? null)}
              />
            </label>
            {imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={imageUrl}
                alt=""
                className="h-14 w-20 rounded object-cover border border-gray-200"
              />
            ) : null}
          </div>
        </div>

        <div className="block text-sm">
          <span className="mb-2 block font-medium">Description</span>
          <RichEditor
            value={description}
            onChange={setDescription}
            placeholder="Describe the project…"
            minHeight="280px"
          />
        </div>

        {error ? <p className="text-sm text-red-600">{error}</p> : null}
        <div className="flex gap-2">
          <button type="submit" disabled={saving || uploading} className="admin-btn">
            {saving ? 'Saving…' : editingId ? 'Update project' : 'Create project'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="admin-btn admin-btn-ghost"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="admin-panel mt-6 overflow-hidden">
        <AdminPanelHeader onRefresh={load} refreshing={loading}>
          {projects.length} project{projects.length === 1 ? '' : 's'}
        </AdminPanelHeader>

        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="h-7 w-7 animate-spin text-black" />
          </div>
        ) : projects.length === 0 ? (
          <p className="px-5 py-16 text-center text-sm text-gray-500">No projects yet.</p>
        ) : (
          <ul className="divide-y divide-gray-200">
            {projects.map((project) => (
              <li key={project.id} className="flex items-center justify-between gap-4 px-5 py-3.5 text-sm hover:bg-gray-50">
                <div className="flex gap-4 min-w-0 flex-1">
                  {project.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={project.imageUrl}
                      alt=""
                      className="h-14 w-20 shrink-0 rounded object-cover border border-gray-200"
                    />
                  ) : (
                    <div className="flex h-14 w-20 shrink-0 items-center justify-center rounded border border-dashed border-gray-300 bg-gray-50 text-[10px] uppercase tracking-wide text-gray-400">
                      No image
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-black">{project.title}</p>
                    <p className="text-xs text-gray-500">
                      {project.company}
                      {project.status ? ` · ${project.status}` : ''}
                      {project.createdAt
                        ? ` · ${new Date(project.createdAt).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                          })}`
                        : ''}
                    </p>
                    {project.description ? (
                      <div
                        className="mt-1 line-clamp-2 text-xs text-gray-600 [&_*]:inline [&_*]:m-0"
                        dangerouslySetInnerHTML={{ __html: project.description }}
                      />
                    ) : null}
                  </div>
                </div>
                <div className="flex gap-2 flex-shrink-0">
                  <button
                    type="button"
                    onClick={() => onEdit(project)}
                    className="inline-flex items-center gap-1.5 rounded-md border border-gray-300 bg-white px-2.5 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
                  >
                    <Edit2 className="h-3 w-3" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(project.id)}
                    className="inline-flex items-center gap-1.5 rounded-md border border-red-300 bg-red-50 px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-100"
                  >
                    <Trash2 className="h-3 w-3" />
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}
