import { getAllAdminPosts, type AdminPost } from './admin';
import { getAllComments, type ModerationComment } from './comments';
import { getAllFeedbackStats, type ArticleFeedback, type FeedbackTotals, type PostFeedbackStat } from './feedback';
import { getAllNewsletterSubscriptions } from './newsletter';
import { getProjects } from './projects';

export type CommentPostStat = {
  postId: string;
  title: string;
  slug: string;
  total: number;
  hidden: number;
  active: number;
};

export type DayBucket = {
  date: string;
  label: string;
  comments: number;
  votes: number;
};

export type AnalyticsSnapshot = {
  posts: number;
  publishedPosts: number;
  comments: number;
  activeComments: number;
  subscribers: number;
  projects: number;
  feedback: FeedbackTotals;
  helpfulRate: number;
  commentsByPost: CommentPostStat[];
  mostCommented: CommentPostStat[];
  feedbackByPost: PostFeedbackStat[];
  recentVotes: ArticleFeedback[];
  activityByDay: DayBucket[];
};

function dayKey(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().slice(0, 10);
}

function dayLabel(key: string): string {
  const d = new Date(`${key}T12:00:00Z`);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function buildActivity(
  comments: ModerationComment[],
  votes: ArticleFeedback[],
  days = 14
): DayBucket[] {
  const keys: string[] = [];
  const today = new Date();
  today.setHours(12, 0, 0, 0);

  for (let i = days - 1; i >= 0; i -= 1) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    keys.push(d.toISOString().slice(0, 10));
  }

  const map = new Map(keys.map((key) => [key, { comments: 0, votes: 0 }]));

  for (const comment of comments) {
    const key = dayKey(comment.createdAt);
    const bucket = map.get(key);
    if (bucket) bucket.comments += 1;
  }

  for (const vote of votes) {
    const key = dayKey(vote.createdAt);
    const bucket = map.get(key);
    if (bucket) bucket.votes += 1;
  }

  return keys.map((key) => {
    const row = map.get(key) ?? { comments: 0, votes: 0 };
    return {
      date: key,
      label: dayLabel(key),
      comments: row.comments,
      votes: row.votes,
    };
  });
}

function commentsByPost(
  posts: AdminPost[],
  comments: ModerationComment[]
): CommentPostStat[] {
  const byId = new Map<string, CommentPostStat>();

  for (const post of posts) {
    byId.set(post.id, {
      postId: post.id,
      title: post.title,
      slug: post.slug,
      total: 0,
      hidden: 0,
      active: 0,
    });
  }

  for (const comment of comments) {
    if (!comment.postId) continue;
    const entry = byId.get(comment.postId) ?? {
      postId: comment.postId,
      title: comment.postId,
      slug: '',
      total: 0,
      hidden: 0,
      active: 0,
    };
    entry.total += 1;
    if (comment.isActive) entry.active += 1;
    else entry.hidden += 1;
    byId.set(comment.postId, entry);
  }

  return Array.from(byId.values()).sort((a, b) => b.total - a.total);
}

export async function getAnalyticsSnapshot(): Promise<AnalyticsSnapshot> {
  const [posts, comments, feedback, subscribers, projects] = await Promise.all([
    getAllAdminPosts(),
    getAllComments(1000),
    getAllFeedbackStats(),
    getAllNewsletterSubscriptions(),
    getProjects(),
  ]);

  const byPost = commentsByPost(posts, comments);
  const publishedPosts = posts.filter((post) => post.status !== 'draft').length;
  const activeComments = comments.filter((comment) => comment.isActive).length;
  const helpfulRate =
    feedback.overall.total > 0
      ? Math.round((feedback.overall.yes / feedback.overall.total) * 100)
      : 0;

  return {
    posts: posts.length,
    publishedPosts,
    comments: comments.length,
    activeComments,
    subscribers: subscribers.length,
    projects: projects.length,
    feedback: feedback.overall,
    helpfulRate,
    commentsByPost: byPost,
    mostCommented: byPost.filter((row) => row.total > 0).slice(0, 10),
    feedbackByPost: feedback.byPost,
    recentVotes: feedback.recent,
    activityByDay: buildActivity(comments, feedback.votes, 14),
  };
}
