'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  ExternalLink,
  Heart,
  Image as ImageIcon,
  MessageCircle,
  Plus,
  Send,
  Trash2,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import { API_BASE, apiFetch, formatMoney, getAuthToken, resolveAssetUrl } from '@/lib/api';
import { useApp } from '@/components/AppContext';

interface CommunityItem {
  id: string;
  slug: string;
  name: string;
  description: string;
  coverUrl: string | null;
  accessType: 'free' | 'one_time' | 'subscription' | 'freemium';
  currency: string;
  oneTimePriceNgn: number;
  monthlyPriceNgn: number;
  yearlyPriceNgn: number;
  membersCount: number;
  postsCount: number;
  publicUrl: string;
}

interface CommunityPostItem {
  id: string;
  authorName: string;
  channel: string;
  body: string;
  likesCount: number;
  pinned: boolean;
  createdAt: string;
  comments: Array<{ id: string; authorName: string; body: string; createdAt: string }>;
}

interface CommunitySpaceData extends CommunityItem {
  members: Array<{ id: string; name: string; email: string; role: string; points: number; joinedAt: string }>;
  posts: CommunityPostItem[];
}

const ACCESS_OPTIONS: Array<{
  id: CommunityItem['accessType'];
  title: string;
  desc: string;
}> = [
  { id: 'free', title: 'Free', desc: 'Nothing to pay' },
  { id: 'one_time', title: 'Pay once', desc: 'One payment, access for good' },
  { id: 'subscription', title: 'Subscription', desc: 'Monthly, yearly or both' },
  { id: 'freemium', title: 'Freemium', desc: 'One free plan and paid perks' },
];

export default function CommunityPage() {
  const { notify } = useApp();
  const [communities, setCommunities] = useState<CommunityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeSpace, setActiveSpace] = useState<CommunitySpaceData | null>(null);
  const [spaceTab, setSpaceTab] = useState<'feed' | 'members' | 'leaderboard'>('feed');

  // Create Modal
  const [createOpen, setCreateOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [accessType, setAccessType] = useState<CommunityItem['accessType']>('subscription');
  const [currencyCode, setCurrencyCode] = useState('NGN');
  const [oneTimePrice, setOneTimePrice] = useState('15000');
  const [monthlyPrice, setMonthlyPrice] = useState('5000');
  const [yearlyPrice, setYearlyPrice] = useState('50000');
  const [coverUrl, setCoverUrl] = useState<string | null>(null);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [creating, setCreating] = useState(false);

  // Feed composer
  const [postChannel, setPostChannel] = useState('General');
  const [postBody, setPostBody] = useState('');
  const [posting, setPosting] = useState(false);
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    try {
      const res = await apiFetch<{ items: CommunityItem[] }>('/communities');
      setCommunities(res.items || []);
    } catch {
      setCommunities([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openSpace = async (id: string) => {
    try {
      const res = await apiFetch<{ community: CommunitySpaceData }>(`/communities/${id}/space`);
      setActiveSpace(res.community);
      setSpaceTab('feed');
    } catch {
      notify('Could not open community');
    }
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingCover(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const token = getAuthToken();
      const res = await fetch(`${API_BASE}/products/upload?kind=cover`, {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        body: fd,
      });
      const json = await res.json();
      if (!res.ok) throw new Error('Upload failed');
      setCoverUrl(json.coverUrl || null);
      notify('Cover photo uploaded');
    } catch {
      notify('Could not upload cover photo');
    } finally {
      setUploadingCover(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setCreating(true);
    try {
      const res = await apiFetch<{ community: CommunityItem }>('/communities', {
        method: 'POST',
        body: JSON.stringify({
          name: name.trim(),
          description: description.trim(),
          coverUrl,
          accessType,
          currency: currencyCode,
          oneTimePriceNgn: accessType === 'one_time' ? Number(oneTimePrice) || 0 : 0,
          monthlyPriceNgn:
            accessType === 'subscription' || accessType === 'freemium'
              ? Number(monthlyPrice) || 0
              : 0,
          yearlyPriceNgn:
            accessType === 'subscription' || accessType === 'freemium'
              ? Number(yearlyPrice) || 0
              : 0,
        }),
      });
      notify(`Created "${name}"!`);
      setName('');
      setDescription('');
      setCoverUrl(null);
      setCreateOpen(false);
      await load();
      if (res.community?.id) openSpace(res.community.id);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not create community');
    } finally {
      setCreating(false);
    }
  };

  const handlePublishPost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSpace || !postBody.trim()) return;
    setPosting(true);
    try {
      await apiFetch(`/communities/${activeSpace.id}/posts`, {
        method: 'POST',
        body: JSON.stringify({ channel: postChannel, body: postBody.trim() }),
      });
      setPostBody('');
      openSpace(activeSpace.id);
    } catch {
      notify('Could not publish post');
    } finally {
      setPosting(false);
    }
  };

  const handleLike = async (postId: string) => {
    if (!activeSpace) return;
    await apiFetch(`/communities/posts/${postId}/like`, { method: 'POST' });
    openSpace(activeSpace.id);
  };

  const handleComment = async (postId: string) => {
    if (!activeSpace) return;
    const text = (commentDrafts[postId] || '').trim();
    if (!text) return;
    await apiFetch(`/communities/posts/${postId}/comments`, {
      method: 'POST',
      body: JSON.stringify({ authorName: 'Creator', body: text }),
    });
    setCommentDrafts((prev) => ({ ...prev, [postId]: '' }));
    openSpace(activeSpace.id);
  };

  const handleDeleteCommunity = async (id: string) => {
    await apiFetch(`/communities/${id}`, { method: 'DELETE' });
    notify('Community deleted');
    setActiveSpace(null);
    load();
  };

  const previewPriceLabel = () => {
    if (accessType === 'free') return 'Free to join';
    if (accessType === 'one_time') {
      const n = Number(oneTimePrice) || 0;
      return n > 0 ? `${currencyCode} ${n.toLocaleString()} one-time` : 'No price yet';
    }
    const m = Number(monthlyPrice) || 0;
    return m > 0 ? `${currencyCode} ${m.toLocaleString()} / month` : 'No price yet';
  };

  /* ==================== ACTIVE COMMUNITY SPACE VIEW ==================== */
  if (activeSpace) {
    return (
      <div className="space-y-6 w-full max-w-5xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setActiveSpace(null)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#64686F] hover:text-[#16191D] cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All communities
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(activeSpace.publicUrl);
                notify('Community invite link copied!');
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#E7E4DA] hover:bg-[#FAF9F6] text-xs font-semibold text-[#16191D] cursor-pointer"
            >
              <Copy className="h-3.5 w-3.5" />
              Copy join link
            </button>
            <a
              href={activeSpace.publicUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#001F3F] text-white text-xs font-semibold"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Public page
            </a>
            <button
              type="button"
              onClick={() => handleDeleteCommunity(activeSpace.id)}
              className="p-2 rounded-xl text-[#B91C1C] hover:bg-[#FCE8E6] cursor-pointer"
              title="Delete community"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Community Banner */}
        <div className="rounded-2xl bg-white border border-[#E7E4DA] p-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-[#16191D]">{activeSpace.name}</h1>
            <p className="text-xs text-[#64686F] mt-1">{activeSpace.description || 'Creator community space'}</p>
          </div>
          <div className="flex items-center gap-4 text-xs font-semibold text-[#4B4F56]">
            <span className="inline-flex items-center gap-1.5">
              <Users className="h-4 w-4 text-[#0D9488]" />
              {activeSpace.members.length} members
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MessageCircle className="h-4 w-4 text-[#001F3F]" />
              {activeSpace.posts.length} posts
            </span>
          </div>
        </div>

        {/* Sub-tabs */}
        <div className="border-b border-[#E7E4DA] flex items-center gap-6">
          {(
            [
              { id: 'feed', label: 'Feed' },
              { id: 'members', label: `Members (${activeSpace.members.length})` },
              { id: 'leaderboard', label: 'Leaderboard' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSpaceTab(t.id)}
              className={`relative pb-3 text-sm font-semibold cursor-pointer ${
                spaceTab === t.id ? 'text-[#0B1628]' : 'text-[#64686F]'
              }`}
            >
              {t.label}
              {spaceTab === t.id && (
                <span className="absolute left-0 right-0 bottom-0 h-[2.5px] rounded-full bg-[#001F3F]" />
              )}
            </button>
          ))}
        </div>

        {spaceTab === 'feed' && (
          <div className="space-y-5">
            {/* Post Composer */}
            <form
              onSubmit={handlePublishPost}
              className="rounded-2xl bg-white border border-[#E7E4DA] p-4 space-y-3"
            >
              <div className="flex items-center gap-2 flex-wrap">
                {['General', 'Announcements', 'Wins', 'Questions'].map((ch) => (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => setPostChannel(ch)}
                    className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer transition ${
                      postChannel === ch
                        ? 'bg-[#001F3F] text-white'
                        : 'bg-[#FAF9F6] text-[#64686F] border border-[#E7E4DA]'
                    }`}
                  >
                    {ch}
                  </button>
                ))}
              </div>
              <textarea
                rows={3}
                value={postBody}
                onChange={(e) => setPostBody(e.target.value)}
                placeholder="Share an update, lesson, or discussion prompt with your members..."
                className="w-full p-3 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] text-sm focus:outline-none focus:border-[#001F3F]"
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={posting || !postBody.trim()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#001F3F] hover:bg-[#00152B] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                >
                  <Send className="h-3.5 w-3.5" />
                  {posting ? 'Posting...' : 'Post to feed'}
                </button>
              </div>
            </form>

            {/* Posts */}
            <div className="space-y-4">
              {activeSpace.posts.map((post) => (
                <div
                  key={post.id}
                  className="rounded-2xl bg-white border border-[#E7E4DA] p-5 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="h-8 w-8 rounded-full bg-[#001F3F] text-white text-xs font-bold flex items-center justify-center">
                        {post.authorName.slice(0, 1).toUpperCase()}
                      </div>
                      <div>
                        <p className="text-xs font-bold text-[#16191D]">{post.authorName}</p>
                        <p className="text-[11px] text-[#64686F]">
                          Posted in <span className="font-semibold">{post.channel}</span>
                        </p>
                      </div>
                    </div>
                    {post.pinned && (
                      <span className="px-2 py-0.5 rounded-full bg-[#E7F5EE] text-[#147A52] text-[10px] font-bold">
                        Pinned
                      </span>
                    )}
                  </div>

                  <p className="text-sm text-[#1E293B] whitespace-pre-wrap leading-relaxed">
                    {post.body}
                  </p>

                  <div className="flex items-center gap-4 pt-1 text-xs text-[#64686F]">
                    <button
                      type="button"
                      onClick={() => handleLike(post.id)}
                      className="inline-flex items-center gap-1 hover:text-[#DC2626] cursor-pointer font-semibold"
                    >
                      <Heart className="h-3.5 w-3.5" />
                      {post.likesCount}
                    </button>
                    <span className="inline-flex items-center gap-1">
                      <MessageCircle className="h-3.5 w-3.5" />
                      {post.comments.length} comment{post.comments.length === 1 ? '' : 's'}
                    </span>
                  </div>

                  {/* Comments */}
                  {post.comments.length > 0 && (
                    <div className="space-y-2 pt-2 border-t border-[#F0EDE5]">
                      {post.comments.map((cm) => (
                        <div key={cm.id} className="rounded-xl bg-[#FAF9F6] px-3.5 py-2 text-xs">
                          <span className="font-bold text-[#16191D]">{cm.authorName}: </span>
                          <span className="text-[#374151]">{cm.body}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center gap-2 pt-1">
                    <input
                      value={commentDrafts[post.id] || ''}
                      onChange={(e) =>
                        setCommentDrafts((prev) => ({ ...prev, [post.id]: e.target.value }))
                      }
                      placeholder="Write a comment..."
                      className="flex-1 h-9 px-3 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => handleComment(post.id)}
                      className="px-3.5 h-9 rounded-xl bg-[#EDF2F8] text-[#001F3F] text-xs font-semibold cursor-pointer"
                    >
                      Reply
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {spaceTab === 'members' && (
          <div className="rounded-2xl bg-white border border-[#E7E4DA] divide-y divide-[#F0EDE5]">
            {activeSpace.members.map((m) => (
              <div key={m.id} className="px-5 py-3.5 flex items-center justify-between gap-3 text-xs">
                <div>
                  <p className="font-bold text-[#16191D]">{m.name}</p>
                  <p className="text-[#64686F]">{m.email}</p>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-[#EDF2F8] text-[#001F3F] font-bold capitalize text-[10px]">
                  {m.role}
                </span>
              </div>
            ))}
          </div>
        )}

        {spaceTab === 'leaderboard' && (
          <div className="rounded-2xl bg-white border border-[#E7E4DA] divide-y divide-[#F0EDE5]">
            {activeSpace.members.map((m, idx) => (
              <div key={m.id} className="px-5 py-3.5 flex items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-3">
                  <span className="h-7 w-7 rounded-full bg-[#FAF9F6] border border-[#E7E4DA] font-mono font-bold flex items-center justify-center text-[#001F3F]">
                    #{idx + 1}
                  </span>
                  <div>
                    <p className="font-bold text-[#16191D]">{m.name}</p>
                    <p className="text-[11px] text-[#64686F] capitalize">{m.role}</p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 font-mono font-bold text-[#0D9488]">
                  <Trophy className="h-3.5 w-3.5" />
                  {m.points} pts
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  /* ==================== COMMUNITIES HOME / EMPTY STATE ==================== */
  return (
    <div className="space-y-6 w-full max-w-6xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="ed-serif text-[28px] sm:text-[32px] font-extrabold tracking-tight text-[#0B1628] leading-[1.12]">
          Your <span className="ed-dash-accent">Community.</span>
        </h1>
        {communities.length > 0 && (
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0B1628] hover:bg-[#001F3F] text-white text-[13px] font-semibold cursor-pointer transition"
          >
            <Plus className="h-4 w-4" />
            Create community
          </button>
        )}
      </div>

      {loading ? (
        <div className="py-16 text-center text-[14px] text-[#4B5563]">Loading communities...</div>
      ) : communities.length === 0 ? (
        /* Hero Empty State matching Community Reference */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center pt-4 pb-8">
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-3">
              <h2 className="text-[26px] sm:text-[28px] font-bold tracking-tight text-[#111827] leading-[1.18]">
                Give your people a place to meet
              </h2>
              <p className="text-[15px] text-[#374151] leading-relaxed">
                Talk, teach and go live together. It can be free or paid.
              </p>
            </div>
            <ul className="space-y-3 text-[14px] font-medium text-[#1F2937]">
              {[
                'Posts, group chat and live events',
                'Free, paid and subscription memberships',
                'Courses for members',
                'Moderators and a leaderboard',
              ].map((item) => (
                <li key={item} className="flex items-center gap-3">
                  <Check className="h-4 w-4 text-[#0F766E] shrink-0" strokeWidth={2.5} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="px-5 py-2.5 rounded-xl bg-[#0B1628] hover:bg-[#001F3F] text-white text-[14px] font-semibold cursor-pointer transition"
            >
              Create community
            </button>
          </div>

          {/* Right Community Showcase Card */}
          <div className="lg:col-span-7">
            <div className="relative rounded-[28px] bg-[#EFECE6] p-6 sm:p-10 min-h-[420px] sm:min-h-[455px] overflow-hidden">
              {/* Floating Top-Right Live Now Pill with Avatar Stack */}
              <div className="inline-flex sm:absolute sm:top-8 sm:right-6 z-30 items-center gap-2.5 pl-3.5 pr-1.5 py-1.5 rounded-full bg-[#111827] text-white text-[12px] font-semibold shadow-[0_12px_28px_rgba(17,24,39,0.22)] mb-4 sm:mb-0">
                <span className="h-2 w-2 rounded-full bg-[#EF4444] shrink-0" />
                <span>Live now</span>
                <span className="flex items-center -space-x-2 ml-0.5">
                  <img
                    src="/images/community-avatar-tobi.webp"
                    alt=""
                    className="h-6 w-6 rounded-full object-cover ring-2 ring-[#111827]"
                  />
                  <img
                    src="/images/community-avatar-maya.webp"
                    alt=""
                    className="h-6 w-6 rounded-full object-cover ring-2 ring-[#111827]"
                  />
                  <img
                    src="/images/community-avatar-chidi.webp"
                    alt=""
                    className="h-6 w-6 rounded-full object-cover ring-2 ring-[#111827]"
                  />
                </span>
              </div>

              {/* Main Community Post Card */}
              <div className="w-full max-w-[345px] rounded-2xl bg-white shadow-[0_16px_38px_rgba(17,24,39,0.10)] border border-black/5 p-4 sm:p-5 space-y-3 relative z-10">
                <div className="flex items-center gap-3">
                  <img
                    src="/images/community-avatar-tobi.webp"
                    alt="Tobi Adeyemi"
                    className="h-9 w-9 rounded-full object-cover shrink-0 border border-black/5"
                  />
                  <div>
                    <p className="text-[13.5px] font-bold text-[#111827] leading-tight">
                      Tobi Adeyemi
                    </p>
                    <p className="text-[12px] text-[#4B5563]">Posted in First paintings</p>
                  </div>
                </div>
                <p className="text-[13.5px] text-[#1F2937] leading-relaxed">
                  My first one! The yellow corner took me an hour.
                </p>
                <div className="rounded-xl overflow-hidden bg-[#F5F2EC]">
                  <img
                    src="/images/community-painting-preview.webp"
                    alt="Minimalist abstract painting with cobalt chevron, yellow circle, and terracotta arc"
                    className="w-full aspect-[4/3] object-cover"
                  />
                </div>
                <div className="flex items-center gap-4 pt-0.5 text-[12px] font-medium text-[#4B5563]">
                  <span className="inline-flex items-center gap-1.5 text-[#DC2626] font-semibold">
                    <Heart className="h-3.5 w-3.5 fill-current" /> 12
                  </span>
                  <span>4 comments</span>
                </div>
              </div>

              {/* Overlapping Bottom-Right Comment Card */}
              <div className="relative sm:absolute sm:bottom-7 sm:right-6 mt-4 sm:mt-0 z-20 w-full max-w-[270px] rounded-2xl bg-white shadow-[0_18px_42px_rgba(17,24,39,0.14)] border border-black/5 px-4 py-3.5 flex items-start gap-3">
                <img
                  src="/images/community-avatar-maya.webp"
                  alt="Grace Mensah"
                  className="h-9 w-9 rounded-full object-cover shrink-0 border border-black/5"
                />
                <div className="min-w-0">
                  <p className="text-[13px] font-bold text-[#111827]">Grace Mensah</p>
                  <p className="text-[12.5px] text-[#374151] leading-snug mt-0.5">
                    That blue line though. Keep going!
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {communities.map((c) => {
            const cover = resolveAssetUrl(c.coverUrl);
            return (
              <div
                key={c.id}
                onClick={() => openSpace(c.id)}
                className="rounded-2xl bg-white border border-[#D1D5DB] hover:border-[#0B1628] overflow-hidden cursor-pointer transition flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-[16/9] bg-[#ECFDF5] flex items-center justify-center overflow-hidden">
                    {cover ? (
                      <img src={cover} alt={c.name} className="h-full w-full object-cover" />
                    ) : (
                      <Users className="h-8 w-8 text-[#0F766E]" />
                    )}
                  </div>
                  <div className="p-4 space-y-1">
                    <h3 className="text-[15px] font-bold text-[#111827]">{c.name}</h3>
                    <p className="text-[13px] text-[#374151] line-clamp-2">
                      {c.description || 'Creator community space'}
                    </p>
                  </div>
                </div>
                <div className="px-4 pb-4 flex items-center justify-between text-[12px] font-semibold text-[#374151]">
                  <span>
                    {c.membersCount} members · {c.postsCount} posts
                  </span>
                  <span className="capitalize text-[#0B1628]">
                    {c.accessType.replace('_', ' ')}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ==================== MODAL: CREATE COMMUNITY (Screenshot 2) ==================== */}
      {createOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleCreate}
            className="w-full max-w-3xl rounded-2xl bg-white border border-[#E7E4DA] shadow-xl p-6 space-y-5 my-8"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#16191D]">Create community</h3>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="p-1.5 rounded-lg text-[#64686F] hover:bg-[#F2F0EA] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
              {/* Left Form */}
              <div className="md:col-span-7 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#16191D] mb-1">Name</label>
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="For example, Creator Circle"
                    required
                    className="w-full h-10 px-3.5 rounded-xl bg-white border border-[#001F3F] text-xs focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#16191D] mb-1">
                    Short description
                  </label>
                  <textarea
                    rows={3}
                    maxLength={150}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Who is this community for?"
                    className="w-full p-3 rounded-xl bg-white border border-[#E7E4DA] text-xs focus:outline-none focus:border-[#001F3F]"
                  />
                  <p className="text-[11px] text-[#8C9098] text-right">{description.length}/150</p>
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-[#16191D]">
                    How people join
                  </label>
                  <div className="rounded-xl border border-[#E7E4DA] divide-y divide-[#F0EDE5]">
                    {ACCESS_OPTIONS.map((opt) => (
                      <label
                        key={opt.id}
                        className="flex items-start gap-3 px-3.5 py-2.5 cursor-pointer hover:bg-[#FAF9F6]"
                      >
                        <input
                          type="radio"
                          name="accessType"
                          checked={accessType === opt.id}
                          onChange={() => setAccessType(opt.id)}
                          className="mt-1 accent-[#001F3F]"
                        />
                        <div>
                          <p className="text-xs font-bold text-[#16191D]">{opt.title}</p>
                          <p className="text-[11px] text-[#64686F]">{opt.desc}</p>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>

                {accessType === 'one_time' && (
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-[#16191D] mb-1">
                        One-time price
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={oneTimePrice}
                        onChange={(e) => setOneTimePrice(e.target.value)}
                        className="w-full h-10 px-3 rounded-xl border border-[#E7E4DA] font-mono text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#16191D] mb-1">
                        Currency
                      </label>
                      <select
                        value={currencyCode}
                        onChange={(e) => setCurrencyCode(e.target.value)}
                        className="w-full h-10 px-3 rounded-xl border border-[#E7E4DA] text-xs bg-white"
                      >
                        <option value="NGN">NGN (₦)</option>
                        <option value="USD">USD ($)</option>
                        <option value="GHS">GHS (₵)</option>
                        <option value="KES">KES (KSh)</option>
                      </select>
                    </div>
                  </div>
                )}

                {(accessType === 'subscription' || accessType === 'freemium') && (
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-[#16191D] mb-1">
                        Monthly price
                      </label>
                      <div className="flex items-center rounded-xl border border-[#E7E4DA] overflow-hidden">
                        <input
                          type="number"
                          min={0}
                          value={monthlyPrice}
                          onChange={(e) => setMonthlyPrice(e.target.value)}
                          className="w-full h-10 px-3 font-mono text-xs focus:outline-none"
                        />
                        <select
                          value={currencyCode}
                          onChange={(e) => setCurrencyCode(e.target.value)}
                          className="h-10 px-2 bg-[#FAF9F6] border-l border-[#E7E4DA] text-xs font-semibold"
                        >
                          <option value="NGN">NGN</option>
                          <option value="USD">USD</option>
                          <option value="GHS">GHS</option>
                          <option value="KES">KES</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#16191D] mb-1">
                        Yearly price
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={yearlyPrice}
                        onChange={(e) => setYearlyPrice(e.target.value)}
                        placeholder="Optional"
                        className="w-full h-10 px-3 rounded-xl border border-[#E7E4DA] font-mono text-xs"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Right Live Preview Card */}
              <div className="md:col-span-5 space-y-3">
                <div className="rounded-2xl border border-[#E7E4DA] overflow-hidden bg-white shadow-xs">
                  <div className="h-36 bg-[#E7F5EE] flex items-center justify-center overflow-hidden">
                    {coverUrl ? (
                      <img
                        src={resolveAssetUrl(coverUrl) || ''}
                        alt="Cover"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <Users className="h-8 w-8 text-[#0D9488]" />
                    )}
                  </div>
                  <div className="p-4 space-y-2.5">
                    <div>
                      <p className="text-sm font-bold text-[#16191D]">
                        {name.trim() || 'Your community'}
                      </p>
                      <p className="text-xs text-[#64686F] mt-0.5 line-clamp-2">
                        {description.trim() || "What it's for"}
                      </p>
                    </div>
                    <p className="text-xs font-bold text-[#16191D]">{previewPriceLabel()}</p>
                    <div className="w-full h-9 rounded-xl bg-[#001F3F] text-white text-xs font-semibold flex items-center justify-center">
                      Join community
                    </div>
                  </div>
                </div>

                <label className="w-full h-10 rounded-xl border border-[#E7E4DA] hover:bg-[#FAF9F6] text-xs font-semibold text-[#16191D] flex items-center justify-center gap-2 cursor-pointer">
                  <ImageIcon className="h-4 w-4 text-[#64686F]" />
                  {uploadingCover ? 'Uploading...' : 'Add cover photo'}
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleCoverUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#F0EDE5]">
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="px-4 py-2 rounded-xl border border-[#E7E4DA] text-xs font-semibold text-[#4B4F56] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={creating || !name.trim()}
                className="px-5 py-2 rounded-xl bg-[#001F3F] hover:bg-[#00152B] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                {creating ? 'Creating...' : 'Create community'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
