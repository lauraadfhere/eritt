'use client';

import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Link, localizeHref } from '@/i18n/routing';
import { getAllAdminPosts, type AdminPost } from '@/lib/blog/admin';

/** Simple academic-style post list — title + URL only. */
export function Home2PostsPage() {
  const [posts, setPosts] = useState<AdminPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAllAdminPosts().then((fetched) => {
      setPosts(fetched.filter((post) => post.status !== 'draft' && post.slug));
      setLoading(false);
    });
  }, []);

  return (
    <main className="admin-main">
      <h1 className="text-2xl font-bold text-gray-900">Home</h1>
      <p className="mt-1 text-sm text-gray-500">Post list</p>

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-7 w-7 animate-spin text-gray-400" />
        </div>
      ) : posts.length === 0 ? (
        <p className="mt-10 text-sm text-gray-500">No posts yet.</p>
      ) : (
        <ol className="mt-8 list-decimal space-y-4 pl-6 text-gray-900">
          {posts.map((post) => {
            const href = `/blog/${post.slug}`;
            const url = localizeHref(href);

            const date = post.publishedAt
              ? new Date(post.publishedAt).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })
              : '';
            const author = post.author?.trim() || 'Libertta';

            return (
              <li key={post.id} className="pl-1">
                <Link href={href} className="font-medium text-gray-900 hover:underline">
                  {post.title}
                </Link>
                <div className="mt-0.5 text-sm text-gray-600">
                  {date}
                  {date ? ' · ' : ''}
                  {author}
                </div>
                <div className="mt-0.5 break-all text-sm text-gray-500">
                  <Link href={href} className="hover:underline">
                    {url}
                  </Link>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </main>
  );
}
