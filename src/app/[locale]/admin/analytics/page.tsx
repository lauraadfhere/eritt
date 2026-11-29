'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  Loader2,
  MessageSquare,
  ThumbsDown,
  ThumbsUp,
  FileText,
  Users,
  FolderOpen,
} from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { AdminRefreshButton } from '@/components/admin/AdminRefreshButton';
import {
  getAnalyticsSnapshot,
  type AnalyticsSnapshot,
  type CommentPostStat,
  type DayBucket,
} from '@/lib/blog/analytics';

export default function AdminAnalyticsPage() {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [data, setData] = useState<AnalyticsSnapshot | null>(null);

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setData(await getAnalyticsSnapshot());
    setLoading(false);
    setRefreshing(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <main className="admin-main">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-black pb-5">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-gray-500">
            Insights
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-black">Analytics</h1>
          <p className="mt-1 text-sm text-gray-600">
            Live totals from posts, comments, subscribers, and helpful votes.
          </p>
        </div>
        <AdminRefreshButton
          onRefresh={() => load(true)}
          refreshing={refreshing}
          label="Refresh stats"
        />
      </div>

      {loading || !data ? (
        <div className="flex justify-center py-24">
          <Loader2 className="h-8 w-8 animate-spin text-black" />
        </div>
      ) : (
        <>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            <StatCard
              label="Posts"
              value={String(data.posts)}
              hint={`${data.publishedPosts} published`}
              icon={<FileText className="h-4 w-4" />}
            />
            <StatCard
              label="Comments"
              value={String(data.comments)}
              hint={`${data.activeComments} visible`}
              icon={<MessageSquare className="h-4 w-4" />}
            />
            <StatCard
              label="Subscribers"
              value={String(data.subscribers)}
              icon={<Users className="h-4 w-4" />}
            />
            <StatCard
              label="Projects"
              value={String(data.projects)}
              icon={<FolderOpen className="h-4 w-4" />}
            />
            <StatCard
              label="Helpful votes"
              value={String(data.feedback.total)}
              hint={`${data.feedback.yes} yes · ${data.feedback.no} no`}
              icon={<ThumbsUp className="h-4 w-4" />}
            />
            <StatCard label="Helpful rate" value={`${data.helpfulRate}%`} />
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            <section className="admin-panel p-5">
              <h2 className="text-xs font-bold uppercase tracking-[0.06em] text-black">
                Activity · last 14 days
              </h2>
              <p className="mt-1 text-sm text-gray-600">Comments and helpful votes by day.</p>
              <ActivityChart days={data.activityByDay} />
            </section>

            <section className="admin-panel p-5">
              <h2 className="text-xs font-bold uppercase tracking-[0.06em] text-black">
                Helpful split
              </h2>
              <p className="mt-1 text-sm text-gray-600">Yes vs No across all articles.</p>
              <HelpfulSplit yes={data.feedback.yes} no={data.feedback.no} />
            </section>
          </div>

          <section className="admin-panel mt-8 overflow-hidden">
            <div className="admin-panel-header">
              Most commented pages ({data.mostCommented.length})
            </div>
            {data.mostCommented.length === 0 ? (
              <p className="px-5 py-16 text-center text-sm text-gray-500">
                No comments yet. They appear here as readers reply on posts.
              </p>
            ) : (
              <div className="space-y-3 px-5 py-5">
                <CommentBars rows={data.mostCommented} />
              </div>
            )}
          </section>

          <section className="admin-panel mt-8 overflow-hidden">
            <div className="admin-panel-header">
              Comments per post ({data.commentsByPost.filter((r) => r.total > 0).length})
            </div>
            {data.commentsByPost.every((row) => row.total === 0) ? (
              <p className="px-5 py-16 text-center text-sm text-gray-500">
                No comments recorded on any post yet.
              </p>
            ) : (
              <ul className="divide-y divide-gray-200">
                {data.commentsByPost
                  .filter((row) => row.total > 0)
                  .map((row) => (
                    <li
                      key={row.postId}
                      className="flex flex-wrap items-center gap-4 px-5 py-4 transition-colors hover:bg-[#f7f7f7]"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold text-black">{row.title}</p>
                        <p className="mt-0.5 text-xs text-gray-500">
                          {row.active} visible
                          {row.hidden > 0 ? ` · ${row.hidden} hidden` : ''}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1.5 border border-gray-300 bg-white px-2.5 py-1 text-sm font-medium text-black">
                        <MessageSquare className="h-3.5 w-3.5" />
                        {row.total}
                      </span>
                      {row.slug ? (
                        <Link href={`/blog/${row.slug}`} className="admin-btn admin-btn-ghost">
                          View
                        </Link>
                      ) : null}
                    </li>
                  ))}
              </ul>
            )}
          </section>

          <section className="admin-panel mt-8 overflow-hidden">
            <div className="admin-panel-header">
              Helpful votes by article ({data.feedbackByPost.length})
            </div>
            {data.feedbackByPost.length === 0 ? (
              <p className="px-5 py-16 text-center text-sm text-gray-500">
                No votes yet. They appear as readers use the sidebar control.
              </p>
            ) : (
              <ul className="divide-y divide-gray-200">
                {data.feedbackByPost.map((row) => {
                  const rate =
                    row.total > 0 ? Math.round((row.yes / row.total) * 100) : 0;
                  return (
                    <li
                      key={row.postId}
                      className="flex flex-wrap items-center gap-4 px-5 py-4 transition-colors hover:bg-[#f7f7f7]"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold text-black">
                          {row.postTitle || row.postSlug || row.postId}
                        </p>
                        <p className="mt-0.5 text-xs text-gray-500">
                          {row.lastVotedAt &&
                            `Last vote ${new Date(row.lastVotedAt).toLocaleString('en-US')}`}
                        </p>
                      </div>
                      <div className="flex items-center gap-3 text-sm">
                        <span className="inline-flex items-center gap-1 border border-gray-300 bg-white px-2.5 py-1 font-medium text-black">
                          <ThumbsUp className="h-3.5 w-3.5" />
                          {row.yes}
                        </span>
                        <span className="inline-flex items-center gap-1 border border-red-200 bg-red-50 px-2.5 py-1 font-medium text-red-700">
                          <ThumbsDown className="h-3.5 w-3.5" />
                          {row.no}
                        </span>
                        <span className="w-12 text-right text-xs text-gray-500">{rate}%</span>
                      </div>
                      {row.postSlug ? (
                        <Link
                          href={`/blog/${row.postSlug}`}
                          className="admin-btn admin-btn-ghost"
                        >
                          View
                        </Link>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {data.recentVotes.length > 0 && (
            <section className="admin-panel mt-8 overflow-hidden">
              <div className="admin-panel-header">Recent votes</div>
              <ul className="divide-y divide-gray-200">
                {data.recentVotes.map((row) => (
                  <li
                    key={row.id}
                    className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 text-sm transition-colors hover:bg-[#f7f7f7]"
                  >
                    <div className="min-w-0">
                      <span
                        className={`mr-2 inline-flex px-2 py-0.5 text-xs font-semibold ${
                          row.vote === 'yes'
                            ? 'border border-gray-300 bg-white text-black'
                            : 'border border-red-200 bg-red-50 text-red-700'
                        }`}
                      >
                        {row.vote === 'yes' ? 'Yes' : 'No'}
                      </span>
                      <span className="text-black">
                        {row.postTitle || row.postSlug || row.postId}
                      </span>
                    </div>
                    <span className="text-xs text-gray-500">
                      {new Date(row.createdAt).toLocaleString('en-US')}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </main>
  );
}

function StatCard({
  label,
  value,
  hint,
  icon,
}: {
  label: string;
  value: string;
  hint?: string;
  icon?: React.ReactNode;
}) {
  return (
    <div className="border border-gray-300 bg-white px-5 py-4">
      <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.06em] text-gray-500">
        {icon}
        {label}
      </p>
      <p className="mt-2 text-3xl font-bold text-black">{value}</p>
      {hint ? <p className="mt-1 text-xs text-gray-500">{hint}</p> : null}
    </div>
  );
}

function ActivityChart({ days }: { days: DayBucket[] }) {
  const max = Math.max(1, ...days.map((d) => Math.max(d.comments, d.votes)));

  return (
    <div className="mt-5">
      <div className="flex h-40 items-end gap-1.5">
        {days.map((day) => (
          <div key={day.date} className="flex min-w-0 flex-1 flex-col items-center gap-1">
            <div className="flex h-32 w-full items-end justify-center gap-0.5">
              <div
                className="w-[42%] rounded-t bg-black transition-[height]"
                style={{ height: `${(day.comments / max) * 100}%`, minHeight: day.comments ? 4 : 0 }}
                title={`${day.comments} comments`}
              />
              <div
                className="w-[42%] rounded-t bg-gray-400 transition-[height]"
                style={{ height: `${(day.votes / max) * 100}%`, minHeight: day.votes ? 4 : 0 }}
                title={`${day.votes} votes`}
              />
            </div>
            <span className="truncate text-[10px] text-gray-500">{day.label}</span>
          </div>
        ))}
      </div>
      <div className="mt-3 flex gap-4 text-xs text-gray-600">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 bg-black" /> Comments
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 bg-gray-400" /> Votes
        </span>
      </div>
    </div>
  );
}

function HelpfulSplit({ yes, no }: { yes: number; no: number }) {
  const total = yes + no;
  const yesPct = total > 0 ? (yes / total) * 100 : 0;
  const noPct = total > 0 ? (no / total) * 100 : 0;

  return (
    <div className="mt-6 space-y-4">
      <div className="flex h-4 overflow-hidden rounded-full border border-gray-300 bg-gray-100">
        <div className="bg-black transition-[width]" style={{ width: `${yesPct}%` }} />
        <div className="bg-red-400 transition-[width]" style={{ width: `${noPct}%` }} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="border border-gray-300 bg-white px-4 py-3">
          <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.06em] text-gray-500">
            <ThumbsUp className="h-3.5 w-3.5" /> Yes
          </p>
          <p className="mt-1 text-2xl font-bold text-black">{yes}</p>
          <p className="text-xs text-gray-500">{Math.round(yesPct)}%</p>
        </div>
        <div className="border border-red-200 bg-red-50 px-4 py-3">
          <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.06em] text-red-700">
            <ThumbsDown className="h-3.5 w-3.5" /> No
          </p>
          <p className="mt-1 text-2xl font-bold text-red-800">{no}</p>
          <p className="text-xs text-red-700/80">{Math.round(noPct)}%</p>
        </div>
      </div>
    </div>
  );
}

function CommentBars({ rows }: { rows: CommentPostStat[] }) {
  const max = Math.max(1, ...rows.map((row) => row.total));

  return (
    <ul className="space-y-3">
      {rows.map((row) => (
        <li key={row.postId}>
          <div className="mb-1 flex items-center justify-between gap-3 text-sm">
            <p className="min-w-0 truncate font-medium text-black">{row.title}</p>
            <span className="shrink-0 tabular-nums text-gray-600">{row.total}</span>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-gray-200">
            <div
              className="h-full rounded-full bg-black transition-[width]"
              style={{ width: `${(row.total / max) * 100}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
