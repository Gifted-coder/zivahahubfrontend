'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Check, Heart, MessageCircle, Users } from 'lucide-react';
import { API_BASE, resolveAssetUrl } from '@/lib/api';

interface PublicCommunity {
  id: string;
  slug: string;
  name: string;
  description: string;
  coverUrl: string | null;
  accessType: string;
  currency: string;
  oneTimePriceNgn: number;
  monthlyPriceNgn: number;
  yearlyPriceNgn: number;
  membersCount: number;
  postsCount: number;
  studioName: string;
  storeHandle: string;
  posts: Array<{
    id: string;
    authorName: string;
    channel: string;
    body: string;
    likesCount: number;
    comments: Array<{ id: string; authorName: string; body: string }>;
  }>;
}

export default function PublicCommunityPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug;
  const [data, setData] = useState<PublicCommunity | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [joining, setJoining] = useState(false);
  const [joined, setJoined] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!slug) return;
    fetch(`${API_BASE}/communities/public/${encodeURIComponent(slug)}`)
      .then((r) => {
        if (!r.ok) throw new Error('Not found');
        return r.json();
      })
      .then((d) => setData(d))
      .catch(() => setNotFound(true));
  }, [slug]);

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!data) return;
    setJoining(true);
    setError('');
    try {
      const res = await fetch(`${API_BASE}/communities/public/${encodeURIComponent(data.slug)}/join`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.message || 'Could not join');
      setJoined(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not join right now.');
    } finally {
      setJoining(false);
    }
  };

  if (notFound) {
    return (
      <div className="min-h-screen bg-[#FAF8F3] flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-2xl bg-white border border-[#E7E4DA] p-8 text-center space-y-3">
          <h1 className="text-lg font-bold text-[#16191D]">Community not found</h1>
          <Link href="/" className="inline-block px-4 py-2 rounded-xl bg-[#001F3F] text-white text-xs font-semibold">
            Back to ZivanaHub
          </Link>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-[#FAF8F3] flex items-center justify-center text-sm text-[#64686F]">
        Loading community...
      </div>
    );
  }

  const cover = resolveAssetUrl(data.coverUrl);

  return (
    <div className="min-h-screen bg-[#FAF8F3] py-10 px-4">
      <div className="max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Info & Recent Posts */}
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-3xl bg-white border border-[#E7E4DA] overflow-hidden">
            <div className="h-52 bg-[#E7F5EE] flex items-center justify-center overflow-hidden">
              {cover ? (
                <img src={cover} alt={data.name} className="h-full w-full object-cover" />
              ) : (
                <Users className="h-12 w-12 text-[#0D9488]" />
              )}
            </div>
            <div className="p-6 space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-widest text-[#0D9488]">
                {data.studioName}
              </p>
              <h1 className="text-2xl font-extrabold text-[#16191D]">{data.name}</h1>
              <p className="text-sm text-[#4B4F56] leading-relaxed">{data.description}</p>
              <p className="text-xs font-semibold text-[#64686F] pt-1">
                {data.membersCount} members · {data.postsCount} posts
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="text-sm font-bold text-[#16191D]">Recent discussions</h2>
            {data.posts.map((post) => (
              <div key={post.id} className="rounded-2xl bg-white border border-[#E7E4DA] p-5 space-y-2.5">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-[#16191D]">{post.authorName}</span>
                  <span className="text-[11px] text-[#64686F]">· {post.channel}</span>
                </div>
                <p className="text-sm text-[#1E293B] whitespace-pre-wrap">{post.body}</p>
                <div className="flex items-center gap-4 text-xs text-[#64686F]">
                  <span className="inline-flex items-center gap-1">
                    <Heart className="h-3.5 w-3.5" /> {post.likesCount}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MessageCircle className="h-3.5 w-3.5" /> {post.comments.length}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Join Card */}
        <div className="lg:col-span-5 lg:sticky lg:top-8">
          <div className="rounded-3xl bg-white border border-[#E7E4DA] p-6 space-y-4 shadow-xs">
            <h2 className="text-lg font-extrabold text-[#16191D]">Join {data.name}</h2>
            <p className="text-xs font-bold text-[#001F3F]">
              {data.accessType === 'free'
                ? 'Free membership'
                : data.accessType === 'one_time'
                ? `${data.currency} ${data.oneTimePriceNgn.toLocaleString()} one-time`
                : `${data.currency} ${data.monthlyPriceNgn.toLocaleString()} / month`}
            </p>

            {joined ? (
              <div className="rounded-2xl bg-[#E7F5EE] border border-[#CBEAD9] p-5 text-center space-y-2">
                <div className="mx-auto h-10 w-10 rounded-full bg-[#147A52] text-white flex items-center justify-center">
                  <Check className="h-5 w-5" />
                </div>
                <p className="text-sm font-bold text-[#147A52]">Welcome to {data.name}!</p>
                <p className="text-xs text-[#374151]">
                  You&apos;re now a member. Watch your inbox for community updates and live events.
                </p>
              </div>
            ) : (
              <form onSubmit={handleJoin} className="space-y-3">
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                  required
                  className="w-full h-10 px-3.5 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] text-xs"
                />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your email address"
                  required
                  className="w-full h-10 px-3.5 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] text-xs"
                />
                {error && <p className="text-xs font-semibold text-[#B91C1C]">{error}</p>}
                <button
                  type="submit"
                  disabled={joining}
                  className="w-full h-11 rounded-xl bg-[#001F3F] hover:bg-[#00152B] text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                >
                  {joining ? 'Joining...' : 'Join community'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
