'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { ArrowUpRight, Star } from 'lucide-react';
import { apiFetch, formatMoney, resolveAssetUrl } from '@/lib/api';

interface EmbedData {
  creator: { studioName: string; handle: string };
  product: {
    title: string;
    slug: string;
    format: string;
    priceNgn: number;
    description: string;
    coverUrl: string | null;
    pwyw: boolean;
    ratingAvg: number | null;
    reviewCount: number;
  };
}

export default function EmbedProductCardPage() {
  const params = useParams<{ slug: string; productSlug: string }>();
  const slug = params?.slug || '';
  const productSlug = params?.productSlug || '';
  const [data, setData] = useState<EmbedData | null>(null);

  useEffect(() => {
    if (!slug || !productSlug) return;
    apiFetch<EmbedData>(
      `/storefront/${encodeURIComponent(slug)}/product/${encodeURIComponent(productSlug)}?currency=NGN`,
    )
      .then(setData)
      .catch(() => setData(null));
  }, [slug, productSlug]);

  if (!data) {
    return (
      <div className="min-h-screen bg-transparent flex items-center justify-center p-3 text-xs text-[#64748B]">
        Loading ZivanaHub widget...
      </div>
    );
  }

  const { product, creator } = data;
  const cover = resolveAssetUrl(product.coverUrl);
  const buyUrl = `https://zivanahub.com/${creator.handle}/${product.slug}`;

  return (
    <div className="min-h-screen bg-transparent p-2 flex items-center justify-center">
      <div className="w-full max-w-md rounded-2xl bg-white border border-[#E5E2D9] overflow-hidden shadow-sm font-sans">
        <div className="h-36 bg-[#0B1628] relative flex items-center justify-center overflow-hidden">
          {cover ? (
            <img src={cover} alt={product.title} className="h-full w-full object-cover" />
          ) : (
            <span className="text-3xl font-extrabold text-white/90">
              {product.title.slice(0, 2).toUpperCase()}
            </span>
          )}
          <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-md bg-white/95 text-[#0B1628] text-[11px] font-bold">
            {product.format}
          </span>
        </div>

        <div className="p-5 space-y-3">
          <div>
            <p className="text-[11px] font-semibold text-[#64748B]">{creator.studioName}</p>
            <h1 className="text-base font-extrabold text-[#0B1628] leading-snug mt-0.5">
              {product.title}
            </h1>
            {product.ratingAvg !== null && (
              <p className="inline-flex items-center gap-1 text-xs font-semibold text-[#334155] mt-1">
                <Star className="h-3.5 w-3.5 text-[#F59E0B] fill-[#F59E0B]" />
                {product.ratingAvg} ({product.reviewCount})
              </p>
            )}
          </div>

          <p className="text-xs text-[#475569] line-clamp-2 leading-relaxed">
            {product.description}
          </p>

          <div className="pt-3 border-t border-[#F0EDE5] flex items-center justify-between gap-3">
            <div>
              <p className="text-[10px] uppercase tracking-wider font-bold text-[#64748B]">
                {product.pwyw ? 'Starting at' : 'Price'}
              </p>
              <p className="text-lg font-extrabold font-mono text-[#0B1628]">
                {product.priceNgn <= 0 ? 'Free' : formatMoney(product.priceNgn, 'NGN')}
              </p>
            </div>
            <a
              href={buyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0B1628] hover:bg-[#162642] text-white text-xs font-bold transition"
            >
              Buy on ZivanaHub <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
