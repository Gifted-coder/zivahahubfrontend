'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUpRight,
  BadgeCheck,
  Calendar,
  Check,
  Download,
  Heart,
  Lock,
  Mail,
  MapPin,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { API_BASE, apiFetch, CURRENCIES, CurrencyCode, estimateGatewayFee, formatMoney, resolveAssetUrl } from '@/lib/api';
import {
  BentoStorefrontView,
  MinimalBioStorefrontView,
  NoirStorefrontView,
} from '@/components/StorefrontThemeViews';

interface StorefrontProduct {
  id: string;
  title: string;
  slug: string;
  format: string;
  category: string;
  group: string;
  priceNgn: number;
  price: number;
  salesCount: number;
  featured: boolean;
  deliveryType: string;
  description: string;
  coverUrl?: string | null;
}

interface StorefrontData {
  currency: CurrencyCode;
  paystackLive: boolean;
  activePaymentGateway?: 'paystack' | 'bachs';
  passGatewayFeeToBuyer?: boolean;
  pixels?: {
    metaPixelId?: string | null;
    gaId?: string | null;
  };
  creator: {
    fullName: string;
    role: string;
    studioName: string;
    storeSlug: string;
    storeBio?: string;
    storeTagline?: string | null;
    storeLogoUrl?: string | null;
    storeHeroImageUrl?: string | null;
    storeEmail?: string | null;
    storeLocation?: string | null;
    storeInstagram?: string | null;
    storeTwitter?: string | null;
    storeAccent?: string;
    storeTheme?: string;
    storePublic?: boolean;
    showSalesCount?: boolean;
    customDomain?: string | null;
    handle: string;
    instantFulfilment: boolean;
    passFeeToCustomer?: boolean;
    totalSales: number;
    productsCount: number;
  };
  products: StorefrontProduct[];
}

interface CartItem {
  product: StorefrontProduct;
  qty: number;
}

interface CheckoutReceipt {
  mode: 'instant_verified' | 'paystack_redirect';
  reference: string;
  authorizationUrl?: string;
  productTitle?: string;
  deliveryType?: string;
  grossNgn?: number;
  accessUrl?: string;
  receiptDate?: string;
}

interface ConfirmedOrder {
  reference: string;
  email: string;
  items: { title: string; qty: number; lineTotal: number; accessUrl?: string }[];
  totalPaid: number;
  paystackLive: boolean;
}

function getIncludedBullets(product: StorefrontProduct): string[] {
  const fmt = (product.format || '').toLowerCase();
  if (fmt.includes('course') || fmt.includes('video')) {
    return [
      'Self-paced HD video modules & walkthroughs',
      'Downloadable templates & companion worksheets',
      'Progress tracking & completion certificate',
      'Lifetime updates & mobile-friendly streaming',
    ];
  }
  if (fmt.includes('ticket') || fmt.includes('event')) {
    return [
      'Unique scannable QR pass emailed immediately',
      'Calendar invite & automated event reminders',
      'Priority check-in at the venue or live stream',
      'Post-event replay & resource pack access',
    ];
  }
  if (fmt.includes('booking') || fmt.includes('call') || fmt.includes('coach')) {
    return [
      'Dedicated 1:1 video session with calendar sync',
      'Pre-session intake & personalised review notes',
      'Actionable roadmap & recording summary',
      'Flexible reschedule protection included',
    ];
  }
  if (fmt.includes('community') || fmt.includes('group')) {
    return [
      'Instant single-use Telegram / WhatsApp invite',
      'Direct Q&A, feedback & peer networking',
      'Exclusive drops, templates & live sessions',
      'Automated renewal reminders with zero hassle',
    ];
  }
  return [
    `Instant ${product.deliveryType || 'encrypted download'} after checkout`,
    'Ready-to-use source files & practical guides',
    'Commercial-friendly personal & client use',
    'Free future version updates via email',
  ];
}

function ProductCoverVisual({
  product,
  apiOrigin,
  size = 'card',
}: {
  product: StorefrontProduct;
  apiOrigin: string;
  size?: 'card' | 'featured' | 'detail';
}) {
  const heightCls =
    size === 'detail'
      ? 'h-[340px] sm:h-[420px]'
      : size === 'featured'
        ? 'h-60 sm:h-64'
        : 'h-48';

  if (product.coverUrl) {
    const resolvedCover =
      resolveAssetUrl(product.coverUrl) || `${apiOrigin}${product.coverUrl}`;
    return (
      <div
        className={`${heightCls} w-full rounded-[20px] bg-cover bg-center relative overflow-hidden`}
        style={{
          backgroundImage: `url("${resolvedCover}")`,
        }}
      />
    );
  }

  const fmt = (product.format || '').toLowerCase();
  const scaleCls = size === 'detail' ? 'scale-125 sm:scale-150' : '';

  return (
    <div
      className={`${heightCls} w-full rounded-[20px] bg-gradient-to-br from-[#D8E2DC] via-[#CDD9D2] to-[#BFCFC6] flex items-center justify-center relative overflow-hidden`}
    >
      <div className={scaleCls}>
        {fmt.includes('course') || fmt.includes('video') ? (
          <div className="flex flex-col items-center">
            <div className="w-36 sm:w-40 h-24 rounded-t-xl bg-[#141D38] p-2 shadow-xl border border-slate-600">
              <div className="w-full h-full rounded bg-[#FAF8F3] p-2 flex flex-col justify-between">
                <div className="h-2 w-16 rounded bg-[#0D9488]" />
                <div className="grid grid-cols-3 gap-1.5">
                  <div className="h-8 rounded bg-[#001F3F]/15" />
                  <div className="h-8 rounded bg-[#F5B82E]/50" />
                  <div className="h-8 rounded bg-[#0D9488]/25" />
                </div>
              </div>
            </div>
            <div className="w-44 sm:w-48 h-2.5 rounded-b-lg bg-[#94A3B8] shadow-md" />
          </div>
        ) : fmt.includes('ticket') || fmt.includes('event') ? (
          <div className="w-44 h-20 rounded-lg bg-[#0E4D45] -rotate-12 shadow-[0_18px_32px_rgba(0,0,0,0.22)] flex items-center justify-between px-4 border border-white/10">
            <div className="space-y-1.5">
              <span className="block h-2 w-16 rounded bg-white/80" />
              <span className="block h-1.5 w-10 rounded bg-white/40" />
            </div>
            <span className="h-full w-2 bg-[#F5B82E]" />
          </div>
        ) : fmt.includes('bundle') || fmt.includes('template') || fmt.includes('kit') ? (
          <div className="relative w-40 h-24 flex items-center justify-center">
            <span className="absolute w-14 h-20 rounded-lg bg-[#0E4D45] -rotate-24 -translate-x-6 shadow-md" />
            <span className="absolute w-14 h-20 rounded-lg bg-[#D97736] -rotate-10 -translate-x-2 shadow-md" />
            <span className="absolute w-14 h-20 rounded-lg bg-[#14B8A6] rotate-6 translate-x-2 shadow-md" />
            <span className="absolute w-14 h-20 rounded-lg bg-[#FAF8F3] rotate-18 translate-x-6 shadow-lg border border-[#E6DEC8]" />
          </div>
        ) : fmt.includes('booking') || fmt.includes('call') || fmt.includes('coach') ? (
          <div className="w-36 h-24 rounded-xl bg-[#141D38] p-2 shadow-xl border border-slate-600">
            <div className="w-full h-full rounded-lg bg-[#FAF8F3] p-2 grid grid-cols-3 gap-1.5">
              <span className="rounded bg-[#0D9488]/30" />
              <span className="rounded bg-[#0D9488]/70" />
              <span className="rounded bg-[#E2D9C6]" />
              <span className="rounded bg-[#E2D9C6]" />
              <span className="rounded bg-[#0E4D45]" />
              <span className="rounded bg-[#0D9488]/40" />
            </div>
          </div>
        ) : (
          <div className="w-24 h-32 rounded-r-lg rounded-l-xs bg-[#0E4D45] shadow-[10px_14px_24px_rgba(0,0,0,0.24)] border-l-4 border-[#08332D] flex items-center justify-center">
            <span className="h-6 w-6 rounded-full bg-[#F5C542]/90" />
          </div>
        )}
      </div>
    </div>
  );
}

export default function PublicStorefrontPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug || 'kemi';

  const [currency, setCurrency] = useState<CurrencyCode>('NGN');
  const [data, setData] = useState<StorefrontData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedFormat, setSelectedFormat] = useState<string>('All');

  // Product Detail View State
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [detailQty, setDetailQty] = useState(1);

  // Slide-Over Cart & Checkout Drawer State
  const [cart, setCart] = useState<CartItem[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; percentOff: number } | null>(
    null,
  );
  const [couponError, setCouponError] = useState<string | null>(null);
  const [drawerStep, setDrawerStep] = useState<'cart' | 'checkout' | 'confirmed'>('cart');
  const [buyerName, setBuyerName] = useState('');
  const [buyerEmail, setBuyerEmail] = useState('');
  const [buyerPhone, setBuyerPhone] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [country, setCountry] = useState('Nigeria');
  const [paymentMethod, setPaymentMethod] = useState<'Card' | 'Bank Transfer' | 'USSD' | 'PayPal'>(
    'Card'
  );
  const [processing, setProcessing] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<ConfirmedOrder | null>(null);

  // Fan Support State
  const [tipOpen, setTipOpen] = useState(false);
  const [tipAmount, setTipAmount] = useState(2500);
  const [tipName, setTipName] = useState('');
  const [tipEmail, setTipEmail] = useState('');
  const [tipAnonymous, setTipAnonymous] = useState(false);
  const [tipMessage, setTipMessage] = useState('');
  const [tipLoading, setTipLoading] = useState(false);
  const [tipSentRef, setTipSentRef] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('support') === '1') {
      setTipOpen(true);
    }
  }, []);

  // 1:1 Booking Slot Picker & 1-Click Order Bump State
  const [bookedSlots, setBookedSlots] = useState<string[]>([]);
  const [selectedBookingSlot, setSelectedBookingSlot] = useState<string>('');
  const [bumpSelected, setBumpSelected] = useState(false);

  const loadStore = useCallback(async () => {
    try {
      setError(null);
      const res = await apiFetch<StorefrontData>(`/storefront/${slug}?currency=${currency}`);
      setData(res);
    } catch {
      setError(`We couldn't find a ZivanaHub storefront for "${slug}".`);
    }
  }, [slug, currency]);

  useEffect(() => {
    loadStore();
  }, [loadStore]);

  // Inject creator's Meta Pixel & Google Analytics 4 (GA4) when configured in Connected Tools
  useEffect(() => {
    if (!data?.pixels) return;
    const { metaPixelId, gaId } = data.pixels;
    if (metaPixelId && !document.getElementById('zvh-meta-pixel')) {
      const s = document.createElement('script');
      s.id = 'zvh-meta-pixel';
      s.innerHTML = `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${metaPixelId}');fbq('track','PageView');`;
      document.head.appendChild(s);
    }
    if (gaId && !document.getElementById('zvh-ga4')) {
      const s1 = document.createElement('script');
      s1.id = 'zvh-ga4';
      s1.async = true;
      s1.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
      const s2 = document.createElement('script');
      s2.innerHTML = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${gaId}');`;
      document.head.appendChild(s1);
      document.head.appendChild(s2);
    }
  }, [data?.pixels]);

  // Record a lightweight privacy-friendly storefront page view
  useEffect(() => {
    if (!slug) return;
    apiFetch(`/storefront/${encodeURIComponent(slug)}/view`, {
      method: 'POST',
      body: JSON.stringify({ path: `/${slug}` }),
    }).catch(() => {});
  }, [slug]);

  // Fetch already-booked 1:1 slots when checkout drawer opens with a Booking item
  const hasBookingInCart = cart.some(
    (c) =>
      c.product.format === 'Bookings' ||
      c.product.deliveryType === '1:1 Booking Slot' ||
      c.product.format.toLowerCase().includes('booking'),
  );
  const hasPhysicalInCart = cart.some(
    (c) =>
      c.product.format?.toLowerCase().includes('physical') ||
      c.product.deliveryType?.toLowerCase().includes('physical') ||
      c.product.deliveryType?.toLowerCase().includes('shipping'),
  );

  useEffect(() => {
    if (!drawerOpen || !hasBookingInCart) return;
    apiFetch<{ bookedSlots: string[] }>(`/storefront/${slug}/booking-slots`)
      .then((res) => setBookedSlots(res.bookedSlots || []))
      .catch(() => {});
  }, [drawerOpen, hasBookingInCart, slug]);

  const openProductDetail = (product: StorefrontProduct) => {
    setSelectedProductId(product.id);
    setDetailQty(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const backToShop = () => {
    setSelectedProductId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const addToCart = (product: StorefrontProduct, qty = 1) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id ? { ...i, qty: i.qty + qty } : i
        );
      }
      return [...prev, { product, qty }];
    });
    setDrawerStep('cart');
    setDrawerOpen(true);
  };

  const updateCartQty = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.product.id === productId ? { ...item, qty: item.qty + delta } : item
        )
        .filter((item) => item.qty > 0)
    );
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const totalCartItems = cart.reduce((sum, item) => sum + item.qty, 0);
  const cartSubtotal = cart.reduce((sum, item) => {
    const liveProd = data?.products.find((p) => p.id === item.product.id) || item.product;
    return sum + liveProd.price * item.qty;
  }, 0);

  const cartIds = new Set(cart.map((c) => c.product.id));
  const suggestedBump = data?.products.find((p) => !cartIds.has(p.id)) || null;
  const bumpDiscountedPrice = suggestedBump ? Number((suggestedBump.price * 0.8).toFixed(2)) : 0;
  const couponDiscountAmt = appliedCoupon
    ? Number(((cartSubtotal * appliedCoupon.percentOff) / 100).toFixed(2))
    : 0;
  const preFeeTotal = Math.max(
    0,
    cartSubtotal - couponDiscountAmt + (bumpSelected && suggestedBump ? bumpDiscountedPrice : 0),
  );
  const buyerFeeAmt = data?.creator?.passFeeToCustomer
    ? Number((preFeeTotal * 0.05).toFixed(2))
    : 0;
  const preGatewayTotal = Number((preFeeTotal + buyerFeeAmt).toFixed(2));
  const effectiveGw: 'paystack' | 'bachs' =
    data?.activePaymentGateway === 'bachs' || currency !== 'NGN' ? 'bachs' : 'paystack';
  const { gatewayFee: processingFeeAmt, totalDue: checkoutTotal } =
    data?.passGatewayFeeToBuyer !== false && preGatewayTotal > 0
      ? estimateGatewayFee(preGatewayTotal, currency, effectiveGw)
      : { gatewayFee: 0, totalDue: preGatewayTotal };

  const upcomingSlots = React.useMemo(() => {
    const slots: string[] = [];
    const times = ['10:00 AM', '12:00 PM', '2:00 PM', '4:00 PM'];
    const base = new Date();
    for (let d = 1; d <= 5; d++) {
      const dt = new Date(base.getTime() + d * 86400000);
      const dayLabel = dt.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
      for (const t of times) {
        slots.push(`${dayLabel} · ${t}`);
      }
    }
    return slots;
  }, []);

  const handleTipSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTipLoading(true);
    try {
      const res = await apiFetch<{
        mode: 'paystack_redirect' | 'instant_verified';
        reference: string;
        authorizationUrl?: string;
      }>(`/storefront/${slug}/tip`, {
        method: 'POST',
        body: JSON.stringify({
          amountNgn: tipAmount,
          supporterName: tipAnonymous ? 'Anonymous Fan' : tipName || 'Anonymous Fan',
          supporterEmail: tipEmail,
          anonymous: tipAnonymous,
          message: tipMessage,
        }),
      });
      if (res.mode === 'paystack_redirect' && res.authorizationUrl) {
        window.location.href = res.authorizationUrl;
        return;
      }
      setTipSentRef(res.reference);
      loadStore();
    } catch (err: any) {
      alert(err?.message || 'Could not process Fan Support payment.');
    } finally {
      setTipLoading(false);
    }
  };

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;
    if (hasBookingInCart && !selectedBookingSlot) {
      alert('Please select a date & time slot for your 1:1 booking.');
      return;
    }
    setProcessing(true);
    try {
      const confirmedItems: ConfirmedOrder['items'] = [];
      let lastRef = `ZH-${Math.floor(1000 + Math.random() * 9000)}`;

      const refCode =
        typeof window !== 'undefined'
          ? new URLSearchParams(window.location.search).get('ref') || undefined
          : undefined;

      for (let idx = 0; idx < cart.length; idx++) {
        const item = cart[idx];
        const liveProd = data?.products.find((p) => p.id === item.product.id) || item.product;
        const res = await apiFetch<CheckoutReceipt>(`/storefront/${slug}/checkout`, {
          method: 'POST',
          body: JSON.stringify({
            productId: liveProd.id,
            customerName: buyerName,
            customerEmail: buyerEmail,
            country,
            currency,
            paymentMethod,
            couponCode: appliedCoupon?.code,
            affiliateCode: refCode,
            bookingSlot: selectedBookingSlot || undefined,
            shippingAddress: hasPhysicalInCart ? shippingAddress.trim() : undefined,
            buyerPhone: hasPhysicalInCart ? buyerPhone.trim() : undefined,
            orderBumpProductId:
              idx === 0 && bumpSelected && suggestedBump ? suggestedBump.id : undefined,
          }),
        });

        if (res.mode === 'paystack_redirect' && res.authorizationUrl) {
          window.location.href = res.authorizationUrl;
          return;
        }

        if (res.reference) lastRef = res.reference;
        confirmedItems.push({
          title:
            idx === 0 && bumpSelected && suggestedBump
              ? `${liveProd.title} + ${suggestedBump.title}`
              : liveProd.title,
          qty: item.qty,
          lineTotal: liveProd.price * item.qty,
          accessUrl: res.accessUrl,
        });
      }

      setConfirmedOrder({
        reference: lastRef,
        email: buyerEmail,
        items: confirmedItems,
        totalPaid: checkoutTotal,
        paystackLive: Boolean(data?.paystackLive),
      });
      setCart([]);
      setBumpSelected(false);
      setSelectedBookingSlot('');
      setDrawerStep('confirmed');
      loadStore();
    } catch (err: any) {
      alert(err?.message || 'Checkout failed. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  const closeDrawer = () => {
    setDrawerOpen(false);
    if (drawerStep === 'confirmed') {
      setDrawerStep('cart');
      setConfirmedOrder(null);
    }
  };

  if (error) {
    return (
      <div className="ed min-h-screen flex flex-col items-center justify-center p-6 text-center">
        <div className="rounded-3xl bg-white border border-[#E6DEC8] shadow-sm p-8 max-w-md space-y-4">
          <div className="h-12 w-12 rounded-2xl bg-[#001F3F] text-white font-bold text-lg flex items-center justify-center mx-auto">
            Z
          </div>
          <h1 className="ed-serif text-2xl font-extrabold text-[#141D38]">Storefront Not Found</h1>
          <p className="text-sm text-[#525D73]">{error}</p>
          <div className="flex justify-center gap-3 pt-2">
            <Link href="/kemi" className="ed-btn-ink">
              Visit Demo Store (/kemi)
            </Link>
            <Link href="/" className="ed-btn-paper text-xs py-2.5 px-4">
              Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="ed min-h-screen flex items-center justify-center text-sm font-medium text-[#525D73]">
        Loading ZivanaHub storefront...
      </div>
    );
  }

  const ACCENT_HEX: Record<string, string> = {
    navy: '#001F3F',
    emerald: '#0F6B50',
    amber: '#D97736',
    ink: '#16191D',
  };
  const accentColor = ACCENT_HEX[data.creator.storeAccent || 'emerald'] || '#0F6B50';
  const apiOrigin = API_BASE.replace(/\/api$/, '');

  if (data.creator.storePublic === false) {
    return (
      <div className="ed min-h-screen flex flex-col items-center justify-center p-6 text-center">
        <div className="rounded-3xl bg-white border border-[#E6DEC8] shadow-sm p-8 max-w-md space-y-4">
          <div
            className="h-12 w-12 rounded-2xl text-white font-bold text-lg flex items-center justify-center mx-auto"
            style={{ backgroundColor: accentColor }}
          >
            Z
          </div>
          <h1 className="ed-serif text-2xl font-extrabold text-[#141D38]">
            {data.creator.studioName} is private
          </h1>
          <p className="text-sm text-[#525D73]">
            The creator has temporarily hidden this storefront from public view.
          </p>
          <Link
            href="/marketplace"
            className="inline-block px-5 py-2.5 rounded-full text-white text-xs font-bold"
            style={{ backgroundColor: accentColor }}
          >
            Browse ZivanaHub Marketplace
          </Link>
        </div>
      </div>
    );
  }

  const formats = ['All', ...Array.from(new Set(data.products.map((p) => p.format)))];
  const visibleProducts = data.products.filter((p) =>
    selectedFormat === 'All' ? true : p.format === selectedFormat
  );
  const featuredProduct =
    data.products.find((p) => p.featured) || data.products[0] || null;
  const detailProduct = selectedProductId
    ? data.products.find((p) => p.id === selectedProductId) || null
    : null;
  const relatedProducts = detailProduct
    ? data.products.filter((p) => p.id !== detailProduct.id).slice(0, 3)
    : [];

  const initials = (data.creator.studioName || data.creator.fullName || 'ZH')
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('');
  const contactEmail = `hello@${data.creator.handle.replace(/[^a-z0-9]/gi, '').toLowerCase() || 'studio'}.zivanahub.com`;

  const storeTheme = data.creator.storeTheme || 'editorial';
  const useCustomThemeLayout = !detailProduct && storeTheme !== 'editorial';

  const sharedThemeProps = {
    creator: data.creator,
    products: data.products,
    visibleProducts,
    featuredProduct,
    formats,
    selectedFormat,
    setSelectedFormat,
    currency,
    setCurrency,
    accentColor,
    initials,
    totalCartItems,
    onOpenCart: () => {
      setDrawerStep('cart');
      setDrawerOpen(true);
    },
    onOpenDetail: openProductDetail,
    onAddToCart: (p: StorefrontProduct) => addToCart(p, 1),
    onBuyNow: (p: StorefrontProduct) => {
      addToCart(p, 1);
      setDrawerStep('checkout');
      setDrawerOpen(true);
    },
  };

  return (
    <div
      data-store-theme={storeTheme}
      className={`ed min-h-screen ${
        storeTheme === 'noir'
          ? 'bg-[#070B14] text-[#F8FAFC]'
          : storeTheme === 'minimal'
          ? 'bg-white text-[#141D38]'
          : 'bg-[#FAF8F3] text-[#141D38]'
      }`}
    >
      {useCustomThemeLayout ? (
        storeTheme === 'bento' ? (
          <BentoStorefrontView {...sharedThemeProps} />
        ) : storeTheme === 'minimal' ? (
          <MinimalBioStorefrontView {...sharedThemeProps} />
        ) : (
          <NoirStorefrontView {...sharedThemeProps} />
        )
      ) : (
        <>
      {/* ── Clean Editorial Storefront Navbar ───────────────────────────── */}
      <header className="sticky top-0 z-40 bg-[#FAF8F3]/90 backdrop-blur-md border-b border-[#EAE4D7]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 h-[72px] flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={backToShop}
            className="flex items-center gap-2.5 shrink-0 bg-transparent border-0 cursor-pointer p-0 text-left"
          >
            {data.creator.storeLogoUrl ? (
              <img
                src={resolveAssetUrl(data.creator.storeLogoUrl) || ''}
                alt={data.creator.studioName}
                className="h-9 w-9 rounded-full object-cover border border-[#E6DEC8] shadow-xs"
              />
            ) : (
              <span
                className="h-9 w-9 rounded-full text-white font-extrabold text-xs flex items-center justify-center shadow-xs"
                style={{ backgroundColor: accentColor }}
              >
                {initials}
              </span>
            )}
            <span className="text-[15px] font-extrabold tracking-tight text-[#141D38]">
              {data.creator.studioName}
            </span>
            <BadgeCheck className="h-4 w-4 shrink-0" style={{ color: accentColor }} />
          </button>

          <nav className="hidden md:flex items-center gap-7 text-sm font-semibold text-[#525D73]">
            <a
              href="#shop"
              onClick={(e) => {
                if (detailProduct) {
                  e.preventDefault();
                  backToShop();
                }
              }}
              className="hover:text-[#141D38] transition"
            >
              Shop
            </a>
            <a href="#about" className="hover:text-[#141D38] transition">
              About
            </a>
            <a href="#contact" className="hover:text-[#141D38] transition">
              Contact
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#E6DEC8] text-xs font-bold text-[#141D38]">
              <span>{CURRENCIES[currency].flag}</span>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                aria-label="Select storefront currency"
                className="bg-transparent focus:outline-none cursor-pointer"
              >
                {(Object.keys(CURRENCIES) as CurrencyCode[]).map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => {
                setDrawerStep('cart');
                setDrawerOpen(true);
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[#E6DEC8] hover:border-[#141D38]/30 text-xs font-extrabold text-[#141D38] shadow-2xs transition cursor-pointer"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              <span>Cart</span>
              {totalCartItems > 0 && (
                <span
                  className="h-5 min-w-5 px-1.5 rounded-full text-white text-[10px] font-extrabold flex items-center justify-center"
                  style={{ backgroundColor: accentColor }}
                >
                  {totalCartItems}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* ═══════════════════════════════════════════════════════════════════
          MODE A: PRODUCT DETAIL VIEW (Matches Screenshot 1)
         ═══════════════════════════════════════════════════════════════════ */}
      {detailProduct ? (
        <>
          <section className="max-w-6xl mx-auto px-5 sm:px-8 pt-8 pb-16">
            {/* Breadcrumb */}
            <div className="flex items-center gap-2 text-xs font-semibold text-[#6E768A] mb-7">
              <button
                type="button"
                onClick={backToShop}
                className="hover:text-[#141D38] cursor-pointer bg-transparent border-0 p-0 inline-flex items-center gap-1"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Shop
              </button>
              <span>/</span>
              <span>{detailProduct.format}</span>
              <span>/</span>
              <span className="text-[#141D38] font-bold">{detailProduct.title}</span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
              {/* Left Large Product Cover */}
              <div className="lg:col-span-6">
                <div className="relative rounded-[24px] overflow-hidden border border-[#E6DEC8] bg-white shadow-sm">
                  <ProductCoverVisual
                    product={detailProduct}
                    apiOrigin={apiOrigin}
                    size="detail"
                  />
                  <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-white/95 text-[#141D38] text-xs font-bold shadow-xs">
                    {detailProduct.format}
                  </span>
                  {detailProduct.featured && (
                    <span className="absolute top-4 right-4 px-3 py-1 rounded-full bg-[#F5B82E] text-[#141D38] text-xs font-extrabold shadow-xs">
                      Most popular
                    </span>
                  )}
                </div>
              </div>

              {/* Right Product Purchase & Details Panel */}
              <div className="lg:col-span-6 space-y-6">
                <div>
                  <span
                    className="block text-[11px] font-extrabold uppercase tracking-[0.14em] mb-2"
                    style={{ color: accentColor }}
                  >
                    {detailProduct.format}
                  </span>
                  <h1 className="ed-serif text-3xl sm:text-4xl font-extrabold text-[#141D38] tracking-tight leading-[1.08]">
                    {detailProduct.title}
                  </h1>
                  <p className="mt-2.5 text-sm sm:text-[15px] text-[#525D73]">
                    {detailProduct.category} &middot; {detailProduct.deliveryType}
                  </p>
                </div>

                {/* Price + Sales Count */}
                <div className="flex items-baseline gap-3">
                  <span className="text-3xl font-extrabold font-mono text-[#141D38]">
                    {detailProduct.price <= 0 ? 'Free' : formatMoney(detailProduct.price, currency)}
                  </span>
                  {data.creator.showSalesCount !== false && (
                    <span className="text-xs font-semibold text-[#6E768A]">
                      {detailProduct.salesCount} sold
                    </span>
                  )}
                </div>

                {/* Quantity Stepper (Paid only) + Action Pill */}
                <div className="space-y-2.5">
                  <div className="flex items-center gap-3">
                    {detailProduct.price > 0 && (
                      <div className="inline-flex items-center rounded-full bg-white border border-[#E2D9C6] h-12 px-2">
                        <button
                          type="button"
                          aria-label="Decrease quantity"
                          onClick={() => setDetailQty((q) => Math.max(1, q - 1))}
                          className="h-8 w-8 rounded-full hover:bg-[#FAF8F3] flex items-center justify-center text-[#141D38] cursor-pointer bg-transparent border-0"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-8 text-center text-sm font-extrabold font-mono text-[#141D38]">
                          {detailQty}
                        </span>
                        <button
                          type="button"
                          aria-label="Increase quantity"
                          onClick={() => setDetailQty((q) => Math.min(20, q + 1))}
                          className="h-8 w-8 rounded-full hover:bg-[#FAF8F3] flex items-center justify-center text-[#141D38] cursor-pointer bg-transparent border-0"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        if (detailProduct.price <= 0) {
                          setCart([{ product: detailProduct, qty: 1 }]);
                          setConfirmedOrder(null);
                          setDrawerStep('checkout');
                          setDrawerOpen(true);
                        } else {
                          addToCart(detailProduct, detailQty);
                        }
                      }}
                      className="flex-1 h-12 px-6 rounded-full text-white text-sm font-extrabold inline-flex items-center justify-center gap-2 shadow-md hover:opacity-95 transition cursor-pointer border-0"
                      style={{ backgroundColor: accentColor }}
                    >
                      {detailProduct.price <= 0 ? (
                        <Download className="h-4 w-4" />
                      ) : (
                        <ShoppingBag className="h-4 w-4" />
                      )}
                      {detailProduct.price <= 0
                        ? 'Get it free — Download / Read Online'
                        : `Add to cart · ${formatMoney(detailProduct.price * detailQty, currency)}`}
                    </button>
                  </div>

                  <p className="inline-flex items-center gap-1.5 text-[11.5px] text-[#6E768A]">
                    <Lock className="h-3 w-3" />
                    {detailProduct.price <= 0
                      ? 'Free instant access · Download PDF or read online immediately'
                      : 'Secure checkout by ZivanaHub · Instant delivery after checkout'}
                  </p>
                </div>

                {/* Full Description */}
                <p className="text-sm text-[#4B5568] leading-relaxed pt-2 border-t border-[#EAE2D2]">
                  {detailProduct.description}
                </p>

                {/* What's Included + Details Card */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
                  <div>
                    <p className="text-[10.5px] font-extrabold uppercase tracking-[0.14em] text-[#6E768A] mb-3">
                      WHAT&apos;S INCLUDED
                    </p>
                    <ul className="space-y-2.5 text-xs text-[#3F4A63]">
                      {getIncludedBullets(detailProduct).map((b) => (
                        <li key={b} className="flex items-start gap-2">
                          <span className="h-4 w-4 rounded-full bg-[#E6F8F5] text-[#0D9488] flex items-center justify-center shrink-0 mt-0.5">
                            <Check className="h-2.5 w-2.5" />
                          </span>
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <p className="text-[10.5px] font-extrabold uppercase tracking-[0.14em] text-[#6E768A] mb-3">
                      DETAILS
                    </p>
                    <div className="rounded-2xl bg-white border border-[#E6DEC8] divide-y divide-[#F0EDE5] text-xs">
                      <div className="px-4 py-2.5 flex justify-between gap-2">
                        <span className="text-[#6E768A]">Format</span>
                        <b className="text-[#141D38]">{detailProduct.format}</b>
                      </div>
                      <div className="px-4 py-2.5 flex justify-between gap-2">
                        <span className="text-[#6E768A]">Category</span>
                        <b className="text-[#141D38]">{detailProduct.category}</b>
                      </div>
                      <div className="px-4 py-2.5 flex justify-between gap-2">
                        <span className="text-[#6E768A]">Delivery</span>
                        <b className="text-[#141D38]">{detailProduct.deliveryType}</b>
                      </div>
                      <div className="px-4 py-2.5 flex justify-between gap-2">
                        <span className="text-[#6E768A]">Access</span>
                        <b className="text-[#141D38]">Lifetime</b>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* More from the Studio */}
          {relatedProducts.length > 0 && (
            <section className="border-t border-[#E8E1D2] bg-[#FAF8F3] py-14">
              <div className="max-w-6xl mx-auto px-5 sm:px-8">
                <div className="flex items-end justify-between gap-4 mb-7">
                  <div>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E6F8F5] text-[#0F766E] text-[10.5px] font-extrabold tracking-[0.14em] uppercase mb-2.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#0D9488]" />
                      THE REST OF THE SHOP
                    </span>
                    <h2 className="ed-serif text-2xl sm:text-3xl font-extrabold text-[#141D38]">
                      More from {data.creator.studioName}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={backToShop}
                    className="inline-flex items-center gap-1 text-xs font-extrabold cursor-pointer bg-transparent border-0 hover:underline"
                    style={{ color: accentColor }}
                  >
                    All products <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {relatedProducts.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => openProductDetail(item)}
                      className="rounded-[24px] bg-white border border-[#E6DEC8] p-3.5 shadow-2xs hover:shadow-md hover:border-[#0D9488]/45 transition flex flex-col justify-between cursor-pointer"
                    >
                      <div>
                        <div className="relative">
                          <ProductCoverVisual product={item} apiOrigin={apiOrigin} />
                          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/95 text-[#141D38] text-[10.5px] font-bold shadow-2xs">
                            {item.format}
                          </span>
                        </div>
                        <div className="px-2 pt-4 pb-2">
                          <div className="flex items-start justify-between gap-3">
                            <h3 className="text-[15.5px] font-extrabold text-[#141D38] leading-snug">
                              {item.title}
                            </h3>
                            <span className="text-[15.5px] font-extrabold font-mono text-[#141D38] shrink-0">
                              {formatMoney(item.price, currency)}
                            </span>
                          </div>
                          <p className="mt-1.5 text-xs text-[#64748B] line-clamp-2">
                            {item.description}
                          </p>
                        </div>
                      </div>
                      <div className="mt-4 px-2 pt-3 pb-1 border-t border-[#F0EDE5] flex items-center justify-between text-xs">
                        <span className="text-[#6E768A] font-semibold">
                          {data.creator.showSalesCount !== false
                            ? `${item.salesCount} sold`
                            : item.deliveryType}
                        </span>
                        <span
                          className="inline-flex items-center gap-1 font-extrabold"
                          style={{ color: accentColor }}
                        >
                          View details <ArrowUpRight className="h-3.5 w-3.5" />
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}
        </>
      ) : (
        /* ═════════════════════════════════════════════════════════════════
           MODE B: MAIN STOREFRONT CATALOG
           ═════════════════════════════════════════════════════════════════ */
        <>
          {/* Editorial Split Storefront Hero */}
          <section className="max-w-6xl mx-auto px-5 sm:px-8 pt-12 pb-16 sm:pt-16 sm:pb-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-6">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#E6DEC8] text-xs font-semibold text-[#525D73] mb-6 shadow-2xs">
                  <span className="h-2 w-2 rounded-full bg-[#F5B82E]" />
                  <span>
                    {data.creator.role || 'Creator Studio'} &middot; Verified on ZivanaHub
                  </span>
                </div>

                <h1
                  className="ed-serif font-extrabold text-[#141D38] tracking-[-0.03em] leading-[1.04] mb-5"
                  style={{ fontSize: 'clamp(38px, 4.6vw, 56px)' }}
                >
                  {data.creator.studioName}{' '}
                  <span className="italic" style={{ color: accentColor }}>
                    digital shop.
                  </span>
                </h1>

                <p className="text-[15.5px] sm:text-base text-[#525D73] leading-relaxed max-w-lg mb-8">
                  {data.creator.storeBio ||
                    `Curated digital products, courses, and resources by ${data.creator.fullName} — built from real-world experience and delivered the instant you check out.`}
                </p>

                <div className="flex flex-wrap items-center gap-3 mb-10">
                  <a
                    href="#shop"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-white text-sm font-extrabold shadow-md hover:opacity-95 transition"
                    style={{ backgroundColor: accentColor }}
                  >
                    Browse the shop <ArrowDown className="h-4 w-4" />
                  </a>
                  <a
                    href="#about"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white border border-[#E2D9C6] hover:border-[#141D38]/30 text-[#141D38] text-sm font-bold transition"
                  >
                    About the studio
                  </a>
                </div>

                <div className="pt-6 border-t border-[#E8E1D2] grid grid-cols-3 gap-6 max-w-md">
                  {data.creator.showSalesCount !== false && (
                    <div>
                      <span className="block text-[11px] font-semibold text-[#6E768A]">
                        Verified buyers
                      </span>
                      <b className="block mt-1 text-xl font-extrabold font-mono text-[#141D38]">
                        {data.creator.totalSales}
                      </b>
                    </div>
                  )}
                  <div>
                    <span className="block text-[11px] font-semibold text-[#6E768A]">Products</span>
                    <b className="block mt-1 text-xl font-extrabold font-mono text-[#141D38]">
                      {data.creator.productsCount}
                    </b>
                  </div>
                  <div>
                    <span className="block text-[11px] font-semibold text-[#6E768A]">Delivery</span>
                    <b className="block mt-1 text-xl font-extrabold text-[#141D38]">Instant</b>
                  </div>
                </div>
              </div>

              {/* Right Dark Featured Spotlight Card */}
              <div className="lg:col-span-6">
                {featuredProduct ? (
                  <div className="rounded-[28px] bg-[#0B1628] text-white p-3.5 sm:p-4 shadow-[0_28px_64px_rgba(11,22,40,0.22)] border border-[#1E293B] max-w-lg lg:ml-auto">
                    <div
                      className="relative cursor-pointer"
                      onClick={() => openProductDetail(featuredProduct)}
                    >
                      <ProductCoverVisual
                        product={featuredProduct}
                        apiOrigin={apiOrigin}
                        size="featured"
                      />
                      <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F5B82E] text-[#141D38] text-[11px] font-extrabold shadow-sm">
                        <Sparkles className="h-3 w-3" />
                        Most popular
                      </span>
                    </div>

                    <div className="px-3 pt-5 pb-2.5">
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0">
                          <span className="block text-[10.5px] font-extrabold uppercase tracking-[0.14em] text-[#5EEAD4]">
                            {featuredProduct.format}
                          </span>
                          <h2 className="ed-serif text-xl sm:text-2xl font-extrabold text-white mt-1 leading-snug">
                            {featuredProduct.title}
                          </h2>
                          <p className="text-xs text-slate-300 mt-1 line-clamp-2">
                            {featuredProduct.description}
                          </p>
                        </div>
                        <span className="text-2xl font-extrabold font-mono text-white shrink-0">
                          {featuredProduct.price <= 0 ? 'Free' : formatMoney(featuredProduct.price, currency)}
                        </span>
                      </div>

                      <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between gap-3">
                        <span className="text-xs text-slate-300 font-medium">
                          {featuredProduct.category} &middot; {featuredProduct.deliveryType}
                        </span>
                        <button
                          type="button"
                          onClick={() => openProductDetail(featuredProduct)}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#F5B82E] hover:bg-[#E5A71E] text-[#141D38] text-xs font-extrabold transition cursor-pointer shrink-0 border-0"
                        >
                          View details <ArrowUpRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-[28px] bg-[#0B1628] text-white p-10 text-center">
                    <p className="ed-serif text-xl font-bold">New releases coming soon.</p>
                    <p className="text-xs text-slate-300 mt-2">
                      Check back shortly for digital downloads, courses, and sessions.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* The Shop — Filterable 3-Column Product Grid */}
          <section id="shop" className="border-t border-[#E8E1D2] bg-[#FAF8F3] py-16">
            <div className="max-w-6xl mx-auto px-5 sm:px-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
                <div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E6F8F5] text-[#0F766E] text-[10.5px] font-extrabold tracking-[0.14em] uppercase mb-3">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#0D9488]" />
                    THE SHOP
                  </span>
                  <h2 className="ed-serif text-3xl sm:text-4xl font-extrabold text-[#141D38] tracking-tight">
                    Pick a release. Start today.
                  </h2>
                </div>
                <p className="text-xs font-semibold text-[#6E768A]">
                  Showing <strong className="text-[#141D38]">{visibleProducts.length}</strong> of{' '}
                  <strong className="text-[#141D38]">{data.products.length}</strong> products
                </p>
              </div>

              <div className="flex flex-wrap gap-2 mb-8">
                {formats.map((f) => {
                  const active = selectedFormat === f;
                  return (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setSelectedFormat(f)}
                      className={`px-4 py-2 rounded-full text-xs font-bold transition cursor-pointer border ${
                        active
                          ? 'text-white border-transparent shadow-xs'
                          : 'bg-white text-[#475569] border-[#E6DEC8] hover:border-[#141D38]/30'
                      }`}
                      style={active ? { backgroundColor: accentColor } : undefined}
                    >
                      {f}
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {visibleProducts.map((product) => (
                  <div
                    key={product.id}
                    className="rounded-[24px] bg-white border border-[#E6DEC8] p-3.5 shadow-2xs hover:shadow-md hover:border-[#0D9488]/45 transition flex flex-col justify-between group"
                  >
                    <div
                      onClick={() => openProductDetail(product)}
                      className="cursor-pointer"
                    >
                      <div className="relative">
                        <ProductCoverVisual product={product} apiOrigin={apiOrigin} />
                        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/95 text-[#141D38] text-[10.5px] font-bold shadow-2xs">
                          {product.format}
                        </span>
                        {product.featured && (
                          <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-[#F5B82E] text-[#141D38] text-[10.5px] font-extrabold shadow-2xs">
                            Most popular
                          </span>
                        )}
                      </div>

                      <div className="px-2 pt-4 pb-2">
                        <div className="flex items-start justify-between gap-3">
                          <h3 className="text-[16px] font-extrabold text-[#141D38] leading-snug group-hover:text-[#0D9488] transition">
                            {product.title}
                          </h3>
                          <span className="text-[16px] font-extrabold font-mono text-[#141D38] shrink-0">
                            {product.price <= 0 ? 'Free' : formatMoney(product.price, currency)}
                          </span>
                        </div>
                        <p className="mt-1.5 text-xs text-[#64748B] leading-relaxed line-clamp-2">
                          {product.description}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 px-2 pt-3 pb-1 border-t border-[#F0EDE5] flex items-center justify-between gap-2">
                      <span className="text-[11.5px] font-semibold text-[#6E768A]">
                        {data.creator.showSalesCount !== false
                          ? `${product.salesCount} sold`
                          : product.deliveryType}
                      </span>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => addToCart(product, 1)}
                          title="Add to cart"
                          className="h-8 w-8 rounded-full bg-[#FAF8F3] border border-[#E6DEC8] hover:border-[#141D38]/30 flex items-center justify-center text-[#141D38] transition cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openProductDetail(product)}
                          className="inline-flex items-center gap-1 text-xs font-extrabold hover:underline cursor-pointer bg-transparent border-0"
                          style={{ color: accentColor }}
                        >
                          View details <ArrowUpRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </>
      )}

      {/* ── Dark Rounded "About the Studio" Card ────────────────────────── */}
      <section id="about" className="py-14">
        <div id="contact" className="max-w-5xl mx-auto px-5 sm:px-8">
          <div className="rounded-[28px] bg-[#0B1628] text-white p-8 sm:p-12 shadow-[0_24px_60px_rgba(11,22,40,0.2)] grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-[10px] font-extrabold tracking-[0.14em] uppercase text-[#F5C542] mb-4">
                <span className="h-1.5 w-1.5 rounded-full bg-[#F5C542]" />
                ABOUT THE STUDIO
              </span>
              <h2 className="ed-serif text-3xl sm:text-4xl font-extrabold text-white leading-[1.08] tracking-tight">
                Made from real work, <span className="italic text-[#5EEAD4]">not theory.</span>
              </h2>
              <p className="mt-4 inline-flex items-center gap-1.5 text-xs text-slate-300">
                <MapPin className="h-3.5 w-3.5 text-[#5EEAD4]" />
                by {data.creator.fullName} &middot; Serving buyers worldwide
              </p>
            </div>

            <div className="lg:col-span-7 space-y-4 text-sm text-slate-300 leading-relaxed">
              <p>
                {data.creator.storeBio ||
                  `${data.creator.studioName} is the digital studio of ${data.creator.fullName}. Every product here is crafted to save you weeks of guesswork and deliver immediate, practical value.`}
              </p>
              <p>
                Buy once, download or access straight away. Payments are encrypted and processed
                across NGN, USD, GBP, GHS, KES, ZAR &amp; EUR with instant automated delivery to your email.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-4">
                <a
                  href={`mailto:${contactEmail}`}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#F5B82E] hover:bg-[#E5A71E] text-[#141D38] text-xs font-extrabold transition"
                >
                  <Mail className="h-3.5 w-3.5" />
                  {contactEmail}
                </a>
                <span className="text-xs text-slate-400">Replies within one working day.</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Clean Minimal Storefront Footer ─────────────────────────────── */}
      <footer className="border-t border-[#E8E1D2] bg-[#FAF8F3] pt-12 pb-10">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10">
            <div className="md:col-span-5">
              <div className="flex items-center gap-2.5 mb-3">
                <span
                  className="h-8 w-8 rounded-full text-white font-extrabold text-xs flex items-center justify-center"
                  style={{ backgroundColor: accentColor }}
                >
                  {initials}
                </span>
                <b className="text-sm font-extrabold text-[#141D38]">{data.creator.studioName}</b>
              </div>
              <p className="text-xs text-[#64748B] leading-relaxed max-w-xs">
                {data.creator.storeBio ||
                  `Digital products, courses & sessions by ${data.creator.fullName} — delivered instantly, wherever you are.`}
              </p>
            </div>

            <div className="md:col-span-3 space-y-2.5 text-xs">
              <p className="text-[10.5px] font-extrabold uppercase tracking-[0.14em] text-[#6E768A] mb-3">
                SHOP
              </p>
              <a
                href="#shop"
                onClick={(e) => {
                  if (detailProduct) {
                    e.preventDefault();
                    backToShop();
                  }
                }}
                className="block text-[#475569] hover:text-[#141D38] font-medium"
              >
                All products
              </a>
              <a href="#about" className="block text-[#475569] hover:text-[#141D38] font-medium">
                About the studio
              </a>
              <a href="#contact" className="block text-[#475569] hover:text-[#141D38] font-medium">
                Contact
              </a>
            </div>

            <div className="md:col-span-4 space-y-2.5 text-xs">
              <p className="text-[10.5px] font-extrabold uppercase tracking-[0.14em] text-[#6E768A] mb-3">
                POWERED BY ZIVANAHUB
              </p>
              <Link href="/" className="block text-[#475569] hover:text-[#141D38] font-medium">
                Sell on ZivanaHub
              </Link>
              <Link
                href="/dashboard"
                className="block text-[#475569] hover:text-[#141D38] font-medium"
              >
                Creator dashboard
              </Link>
              <Link
                href="/storefront"
                className="block text-[#475569] hover:text-[#141D38] font-medium"
              >
                Storefront settings
              </Link>
            </div>
          </div>

          <div className="pt-6 border-t border-[#E8E1D2] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-[#6E768A]">
            <span>
              &copy; {new Date().getFullYear()} {data.creator.studioName}. All rights reserved.
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Lock className="h-3.5 w-3.5" />
              Secure payments &amp; delivery by{' '}
              <Link href="/" className="font-extrabold text-[#141D38] hover:underline">
                ZivanaHub
              </Link>
            </span>
          </div>
        </div>
      </footer>
        </>
      )}

      {/* ═══════════════════════════════════════════════════════════════════
          SLIDE-OVER CART, CHECKOUT & "YOU'RE IN." CONFIRMATION DRAWER
         ═══════════════════════════════════════════════════════════════════ */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex justify-end"
          onClick={closeDrawer}
        >
          <div
            className="w-full max-w-md bg-white h-full shadow-2xl border-l border-[#E6DEC8] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drawer Header */}
            <div className="px-6 py-5 border-b border-[#EFEAE0] flex items-center justify-between">
              <div>
                <h3 className="text-base font-extrabold text-[#141D38]">
                  {drawerStep === 'confirmed'
                    ? 'Order confirmed'
                    : drawerStep === 'checkout'
                      ? 'Checkout'
                      : `Your cart (${totalCartItems})`}
                </h3>
                <p className="text-xs text-[#64748B] mt-0.5">
                  {drawerStep === 'confirmed'
                    ? 'Your receipt and access details are on the way.'
                    : drawerStep === 'checkout'
                      ? 'Instant digital delivery straight to your email.'
                      : 'Review your items before checking out.'}
                </p>
              </div>
              <button
                type="button"
                onClick={closeDrawer}
                aria-label="Close drawer"
                className="h-9 w-9 rounded-full bg-[#FAF8F3] border border-[#E6DEC8] hover:border-[#141D38]/30 flex items-center justify-center cursor-pointer"
              >
                <X className="h-4 w-4 text-[#141D38]" />
              </button>
            </div>

            {/* Step 1: Cart Items */}
            {drawerStep === 'cart' && (
              <>
                <div className="flex-1 overflow-y-auto p-6 space-y-3">
                  {cart.length === 0 ? (
                    <div className="text-center py-16">
                      <ShoppingBag className="h-9 w-9 text-[#94A3B8] mx-auto mb-3" />
                      <p className="text-sm font-bold text-[#141D38]">Your cart is empty</p>
                      <p className="text-xs text-[#64748B] mt-1">
                        Browse products and tap Add to cart to get started.
                      </p>
                    </div>
                  ) : (
                    cart.map((item) => {
                      const liveProd =
                        data.products.find((p) => p.id === item.product.id) || item.product;
                      return (
                        <div
                          key={item.product.id}
                          className="rounded-2xl bg-[#FAF8F3] border border-[#EAE2D2] p-4 flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-extrabold text-[#141D38] truncate">
                              {liveProd.title}
                            </p>
                            <p className="text-xs text-[#64748B] mt-0.5">
                              {liveProd.format} &middot;{' '}
                              <strong className="font-mono text-[#141D38]">
                                {formatMoney(liveProd.price * item.qty, currency)}
                              </strong>
                            </p>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <div className="inline-flex items-center rounded-full bg-white border border-[#E2D9C6] h-8 px-1">
                              <button
                                type="button"
                                onClick={() => updateCartQty(item.product.id, -1)}
                                className="h-6 w-6 rounded-full hover:bg-[#FAF8F3] flex items-center justify-center cursor-pointer bg-transparent border-0"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="w-6 text-center text-xs font-extrabold font-mono">
                                {item.qty}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateCartQty(item.product.id, 1)}
                                className="h-6 w-6 rounded-full hover:bg-[#FAF8F3] flex items-center justify-center cursor-pointer bg-transparent border-0"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeFromCart(item.product.id)}
                              className="p-1.5 text-[#94A3B8] hover:text-[#DC2626] cursor-pointer bg-transparent border-0"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {cart.length > 0 && (
                  <div className="p-6 border-t border-[#EFEAE0] bg-[#FAF8F3] space-y-4">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-[#525D73] font-semibold">Subtotal</span>
                      <b className="text-xl font-extrabold font-mono text-[#141D38]">
                        {formatMoney(cartSubtotal, currency)}
                      </b>
                    </div>
                    <button
                      type="button"
                      onClick={() => setDrawerStep('checkout')}
                      className="w-full h-12 rounded-full text-white text-sm font-extrabold shadow-md hover:opacity-95 transition cursor-pointer border-0"
                      style={{ backgroundColor: accentColor }}
                    >
                      Continue to checkout &rarr;
                    </button>
                  </div>
                )}
              </>
            )}

            {/* Step 2: Checkout Form inside Drawer */}
            {drawerStep === 'checkout' && (
              <form
                onSubmit={handleCheckoutSubmit}
                className="flex-1 overflow-y-auto p-6 flex flex-col justify-between gap-6"
              >
                <div className="space-y-4">
                  <button
                    type="button"
                    onClick={() => setDrawerStep('cart')}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#64748B] hover:text-[#141D38] cursor-pointer bg-transparent border-0 p-0"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" /> Back to cart
                  </button>

                  {/* Order Summary Box */}
                  <div className="rounded-2xl bg-[#FAF8F3] border border-[#EAE2D2] divide-y divide-[#EFEAE0]">
                    {cart.map((item) => {
                      const liveProd =
                        data.products.find((p) => p.id === item.product.id) || item.product;
                      return (
                        <div
                          key={item.product.id}
                          className="px-4 py-3 flex items-center justify-between text-xs"
                        >
                          <div>
                            <b className="block text-[#141D38]">{liveProd.title}</b>
                            <span className="text-[#64748B]">Qty {item.qty}</span>
                          </div>
                          <b className="font-mono text-[#141D38]">
                            {formatMoney(liveProd.price * item.qty, currency)}
                          </b>
                        </div>
                      );
                    })}
                  </div>

                  {/* 1:1 Booking Calendar Slot Picker */}
                  {hasBookingInCart && (
                    <div className="rounded-2xl bg-[#FAF8F3] border border-[#EAE2D2] p-4 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-extrabold text-[#141D38] inline-flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5 text-[#001F3F]" />
                          Pick your 1:1 session slot *
                        </label>
                        {selectedBookingSlot && (
                          <span className="text-[10.5px] font-bold text-[#0F766E]">Selected</span>
                        )}
                      </div>
                      <div className="grid grid-cols-2 gap-1.5 max-h-40 overflow-y-auto pr-1">
                        {upcomingSlots.map((slot) => {
                          const taken = bookedSlots.includes(slot);
                          const active = selectedBookingSlot === slot;
                          return (
                            <button
                              key={slot}
                              type="button"
                              disabled={taken}
                              onClick={() => setSelectedBookingSlot(slot)}
                              className={`px-2.5 py-2 rounded-xl text-[11px] font-semibold text-left border transition cursor-pointer ${
                                taken
                                  ? 'bg-[#EFEAE0] text-[#94A3B8] border-transparent line-through cursor-not-allowed'
                                  : active
                                    ? 'bg-[#001F3F] text-white border-[#001F3F]'
                                    : 'bg-white text-[#141D38] border-[#DFDCD1] hover:border-[#001F3F]'
                              }`}
                            >
                              {slot}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* 1-Click Order Bump (20% OFF Upsell) */}
                  {suggestedBump && (
                    <div
                      onClick={() => setBumpSelected((b) => !b)}
                      className={`rounded-2xl p-4 border-2 border-dashed cursor-pointer transition ${
                        bumpSelected
                          ? 'bg-[#E6F8F5] border-[#0D9488]'
                          : 'bg-[#FFFDF7] border-[#D97736]/60 hover:border-[#D97736]'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <input
                          type="checkbox"
                          checked={bumpSelected}
                          onChange={() => {}}
                          className="mt-1 h-4 w-4 accent-[#001F3F] cursor-pointer"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="px-2 py-0.5 rounded-full bg-[#D97736] text-white text-[10px] font-extrabold uppercase tracking-wider">
                              One-Time Offer · 20% OFF
                            </span>
                          </div>
                          <p className="text-xs font-extrabold text-[#141D38] mt-1">
                            Add &ldquo;{suggestedBump.title}&rdquo;
                          </p>
                          <p className="text-[11px] text-[#525D73] mt-0.5">
                            <span className="line-through text-[#94A3B8] mr-1.5">
                              {formatMoney(suggestedBump.price, currency)}
                            </span>
                            <strong className="font-mono text-[#001F3F]">
                              +{formatMoney(bumpDiscountedPrice, currency)}
                            </strong>{' '}
                            &middot; Instant bundle delivery
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Promo / Coupon Code */}
                  <div>
                    <label className="block text-xs font-bold text-[#141D38] mb-1">
                      Promo code <span className="text-[#8C9098] font-normal">(Optional)</span>
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={couponInput}
                        onChange={(e) => {
                          setCouponInput(e.target.value.toUpperCase());
                          setCouponError(null);
                        }}
                        placeholder="e.g. LAUNCH20"
                        className="flex-1 h-10 px-3 rounded-xl bg-[#FAF8F3] border border-[#DFDCD1] font-mono text-xs uppercase focus:outline-none focus:border-[#001F3F]"
                      />
                      <button
                        type="button"
                        onClick={async () => {
                          if (!couponInput.trim()) return;
                          try {
                            const res = await apiFetch<{
                              valid: boolean;
                              code: string;
                              percentOff: number;
                            }>(`/storefront/${slug}/coupon/${encodeURIComponent(couponInput.trim())}`);
                            setAppliedCoupon({ code: res.code, percentOff: res.percentOff });
                            setCouponError(null);
                          } catch {
                            setAppliedCoupon(null);
                            setCouponError('Invalid or expired promo code');
                          }
                        }}
                        className="px-4 h-10 rounded-xl bg-[#001F3F] text-white text-xs font-bold cursor-pointer"
                      >
                        Apply
                      </button>
                    </div>
                    {appliedCoupon && (
                      <p className="text-[11px] font-semibold text-[#0F766E] mt-1">
                        ✓ Applied {appliedCoupon.code} ({appliedCoupon.percentOff}% OFF)
                      </p>
                    )}
                    {couponError && (
                      <p className="text-[11px] font-semibold text-[#B91C1C] mt-1">{couponError}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#141D38] mb-1">Full name</label>
                    <input
                      type="text"
                      required
                      value={buyerName}
                      onChange={(e) => setBuyerName(e.target.value)}
                      placeholder="e.g. Amara Okafor"
                      className="w-full h-11 px-3.5 rounded-xl bg-[#FAF8F3] border border-[#DFDCD1] text-sm focus:outline-none focus:border-[#001F3F]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#141D38] mb-1">
                      Email address ({hasPhysicalInCart ? 'for receipt & waybill updates' : 'for instant delivery'})
                    </label>
                    <input
                      type="email"
                      required
                      value={buyerEmail}
                      onChange={(e) => setBuyerEmail(e.target.value)}
                      placeholder="amara@okafor.studio"
                      className="w-full h-11 px-3.5 rounded-xl bg-[#FAF8F3] border border-[#DFDCD1] text-sm focus:outline-none focus:border-[#001F3F]"
                    />
                  </div>

                  {hasPhysicalInCart && (
                    <div className="space-y-3 rounded-xl bg-[#F0F4F9] border border-[#D4DFEC] p-3.5">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#001F3F]">
                        Physical Delivery Details
                      </p>
                      <div>
                        <label className="block text-xs font-bold text-[#141D38] mb-1">
                          Phone number (for courier dispatch)
                        </label>
                        <input
                          type="tel"
                          required
                          value={buyerPhone}
                          onChange={(e) => setBuyerPhone(e.target.value)}
                          placeholder="e.g. +234 803 123 4567"
                          className="w-full h-10 px-3 rounded-xl bg-white border border-[#D4DFEC] text-sm focus:outline-none focus:border-[#001F3F]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-[#141D38] mb-1">
                          Delivery address (Street, City, State)
                        </label>
                        <textarea
                          rows={2}
                          required
                          value={shippingAddress}
                          onChange={(e) => setShippingAddress(e.target.value)}
                          placeholder="e.g. 14 Admiralty Way, Lekki Phase 1, Lagos"
                          className="w-full p-3 rounded-xl bg-white border border-[#D4DFEC] text-sm focus:outline-none focus:border-[#001F3F]"
                        />
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-[#141D38] mb-1">Country</label>
                      <select
                        value={country}
                        onChange={(e) => setCountry(e.target.value)}
                        className="w-full h-11 px-3 rounded-xl bg-[#FAF8F3] border border-[#DFDCD1] text-xs font-semibold focus:outline-none focus:border-[#001F3F]"
                      >
                        <option value="Nigeria">Nigeria</option>
                        <option value="Ghana">Ghana</option>
                        <option value="Kenya">Kenya</option>
                        <option value="United Kingdom">United Kingdom</option>
                        <option value="United States">United States</option>
                      </select>
                    </div>
                    {checkoutTotal > 0 && (
                      <div>
                        <label className="block text-xs font-bold text-[#141D38] mb-1">
                          Payment method
                        </label>
                        <select
                          value={paymentMethod}
                          onChange={(e) => setPaymentMethod(e.target.value as any)}
                          className="w-full h-11 px-3 rounded-xl bg-[#FAF8F3] border border-[#DFDCD1] text-xs font-semibold focus:outline-none focus:border-[#001F3F]"
                        >
                          <option value="Card">Debit / Credit Card</option>
                          <option value="Bank Transfer">Bank Transfer</option>
                          <option value="USSD">USSD</option>
                          <option value="PayPal">PayPal</option>
                        </select>
                      </div>
                    )}
                  </div>
                </div>

                <div className="pt-4 border-t border-[#EFEAE0] space-y-2.5">
                  {checkoutTotal > 0 && (
                    <>
                      <div className="flex items-center justify-between text-xs text-[#64748B]">
                        <span>Subtotal</span>
                        <span className="font-mono font-semibold text-[#141D38]">
                          {formatMoney(preFeeTotal, currency)}
                        </span>
                      </div>
                      {buyerFeeAmt > 0 && (
                        <div className="flex items-center justify-between text-xs text-[#64748B]">
                          <span>Platform fee (5%)</span>
                          <span className="font-mono font-semibold text-[#141D38]">
                            +{formatMoney(buyerFeeAmt, currency)}
                          </span>
                        </div>
                      )}
                      {processingFeeAmt > 0 && (
                        <div className="flex items-center justify-between text-xs text-[#64748B]">
                          <span>Processing fee</span>
                          <span className="font-mono font-semibold text-[#141D38]">
                            +{formatMoney(processingFeeAmt, currency)}
                          </span>
                        </div>
                      )}
                    </>
                  )}
                  <div className="flex items-center justify-between text-sm pt-1.5 border-t border-[#EFEAE0]">
                    <span className="text-[#525D73] font-semibold">Total due</span>
                    <b className="text-xl font-extrabold font-mono text-[#141D38]">
                      {checkoutTotal <= 0 ? 'Free' : formatMoney(checkoutTotal, currency)}
                    </b>
                  </div>
                  <button
                    type="submit"
                    disabled={processing}
                    className="w-full h-12 rounded-full text-white text-sm font-extrabold inline-flex items-center justify-center gap-2 shadow-md hover:opacity-95 transition cursor-pointer disabled:opacity-60 border-0"
                    style={{ backgroundColor: accentColor }}
                  >
                    {checkoutTotal <= 0 ? (
                      <Download className="h-4 w-4 text-[#F5C542]" />
                    ) : (
                      <Lock className="h-4 w-4 text-[#F5C542]" />
                    )}
                    {processing
                      ? 'Unlocking access...'
                      : checkoutTotal <= 0
                        ? 'Unlock Free Download & Reader'
                        : `Pay ${formatMoney(checkoutTotal, currency)}`}
                  </button>
                  <p className="text-[11px] text-center text-[#8C9098]">
                    {checkoutTotal <= 0
                      ? 'No card required · Instant download & online reader'
                      : data.paystackLive
                        ? `Secured by ${data.activePaymentGateway === 'bachs' ? 'Bachs' : 'Paystack'} live checkout · Instant fulfilment`
                        : 'Demo checkout — instant verified fulfilment'}
                  </p>
                </div>
              </form>
            )}

            {/* Step 3: "You're in." Confirmation View (Matches Screenshot 2) */}
            {drawerStep === 'confirmed' && confirmedOrder && (
              <div className="flex-1 overflow-y-auto p-6 sm:p-7 space-y-6">
                <div className="h-12 w-12 rounded-full bg-[#E6F8F5] text-[#0D9488] flex items-center justify-center">
                  <Check className="h-6 w-6" />
                </div>

                <div>
                  <h4 className="ed-serif text-3xl font-extrabold text-[#141D38] tracking-tight">
                    You&apos;re in.
                  </h4>
                  <p className="mt-2 text-sm text-[#525D73] leading-relaxed">
                    Order <strong className="font-mono text-[#141D38]">{confirmedOrder.reference}</strong>{' '}
                    is confirmed. Your receipt and access details are on the way to{' '}
                    <strong className="text-[#141D38]">{confirmedOrder.email}</strong>.
                  </p>
                </div>

                <div className="rounded-2xl bg-[#FAF8F3] border border-[#EAE2D2] divide-y divide-[#EFEAE0]">
                  {confirmedOrder.items.map((item, idx) => (
                    <div
                      key={`${item.title}-${idx}`}
                      className="px-4 py-3.5 space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-sm font-bold text-[#141D38] truncate">{item.title}</p>
                        <b className="text-sm font-extrabold font-mono text-[#141D38] shrink-0">
                          {item.lineTotal <= 0 ? 'Free' : formatMoney(item.lineTotal, currency)}
                        </b>
                      </div>
                      {item.accessUrl && (
                        <div className="flex flex-wrap items-center gap-2">
                          <a
                            href={item.accessUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-white text-xs font-bold shadow-xs hover:opacity-95 transition"
                            style={{ backgroundColor: accentColor }}
                          >
                            <Download className="h-3.5 w-3.5" /> Download PDF
                          </a>
                          <a
                            href={`${item.accessUrl}${item.accessUrl.includes('?') ? '&' : '?'}inline=1`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-[#DFDCD1] hover:border-[#001F3F] text-xs font-bold text-[#141D38] transition"
                          >
                            Read Online →
                          </a>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between text-sm pt-1">
                  <span className="text-[#525D73] font-semibold">Total paid</span>
                  <b className="text-xl font-extrabold font-mono text-[#141D38]">
                    {formatMoney(confirmedOrder.totalPaid, currency)}
                  </b>
                </div>

                <div className="space-y-2.5 pt-2">
                  <button
                    type="button"
                    onClick={closeDrawer}
                    className="w-full h-12 rounded-full text-white text-sm font-extrabold shadow-md hover:opacity-95 transition cursor-pointer border-0"
                    style={{ backgroundColor: accentColor }}
                  >
                    Continue shopping
                  </button>
                  <p className="text-[11px] text-center text-[#8C9098]">
                    {confirmedOrder.paystackLive
                      ? 'Receipt & download links emailed via ZivanaHub.'
                      : 'Demo checkout — no real payment was taken.'}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
      {/* Floating "Fan Support" Button */}
      <button
        type="button"
        onClick={() => {
          setTipSentRef(null);
          setTipOpen(true);
        }}
        className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#001F3F] hover:bg-[#00152B] text-white text-xs font-extrabold shadow-xl border border-white/15 transition hover:-translate-y-0.5 cursor-pointer"
      >
        <Heart className="h-4 w-4 text-[#F5C542] fill-[#F5C542]" />
        Fan Support
      </button>

      {/* Fan Support Modal */}
      {tipOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setTipOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-3xl bg-white border border-[#E6DEC8] shadow-2xl p-6 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FDF1E8] text-[#D97736] text-[11px] font-bold">
                  <Heart className="h-3 w-3 fill-[#D97736]" /> Fan Support
                </span>
                <h3 className="text-lg font-extrabold text-[#141D38] mt-2">
                  Support {data.creator.studioName}
                </h3>
                <p className="text-xs text-[#64748B] mt-0.5">
                  Send a direct tip to appreciate {data.creator.fullName}&apos;s work.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTipOpen(false)}
                className="h-8 w-8 rounded-full bg-[#FAF8F3] border border-[#E6DEC8] flex items-center justify-center cursor-pointer"
              >
                <X className="h-4 w-4 text-[#141D38]" />
              </button>
            </div>

            {tipSentRef ? (
              <div className="rounded-2xl bg-[#E6F8F5] border border-[#B5E8DF] p-5 text-center space-y-2">
                <Check className="h-8 w-8 text-[#0F766E] mx-auto" />
                <p className="text-sm font-extrabold text-[#0F766E]">Thank you for showing love!</p>
                <p className="text-xs text-[#4B5563]">
                  Reference <strong className="font-mono">{tipSentRef}</strong> recorded for{' '}
                  {data.creator.studioName}.
                </p>
                <button
                  type="button"
                  onClick={() => setTipOpen(false)}
                  className="mt-2 px-5 py-2 rounded-full bg-[#001F3F] text-white text-xs font-bold cursor-pointer"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleTipSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-[#141D38] mb-2">
                    Choose an amount (NGN)
                  </label>
                  <div className="grid grid-cols-4 gap-2 mb-2.5">
                    {[1000, 2500, 5000, 10000].map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => setTipAmount(amt)}
                        className={`h-9 rounded-xl text-xs font-extrabold font-mono border cursor-pointer transition ${
                          tipAmount === amt
                            ? 'bg-[#001F3F] text-white border-[#001F3F]'
                            : 'bg-[#FAF8F3] text-[#141D38] border-[#DFDCD1] hover:border-[#001F3F]'
                        }`}
                      >
                        ₦{amt.toLocaleString()}
                      </button>
                    ))}
                  </div>
                  <input
                    type="number"
                    min={200}
                    required
                    value={tipAmount}
                    onChange={(e) => setTipAmount(Number(e.target.value))}
                    className="w-full h-10 px-3.5 rounded-xl bg-[#FAF8F3] border border-[#DFDCD1] font-mono text-sm font-bold focus:outline-none focus:border-[#001F3F]"
                  />
                </div>

                <label className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#FAF8F3] border border-[#DFDCD1] cursor-pointer">
                  <span className="text-xs font-bold text-[#141D38]">Send anonymously</span>
                  <input
                    type="checkbox"
                    checked={tipAnonymous}
                    onChange={(e) => setTipAnonymous(e.target.checked)}
                    className="h-4 w-4 accent-[#001F3F] cursor-pointer"
                  />
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {!tipAnonymous && (
                    <div>
                      <label className="block text-xs font-bold text-[#141D38] mb-1">Your name</label>
                      <input
                        type="text"
                        required
                        value={tipName}
                        onChange={(e) => setTipName(e.target.value)}
                        placeholder="e.g. Chidi Obi"
                        className="w-full h-10 px-3 rounded-xl bg-[#FAF8F3] border border-[#DFDCD1] text-xs focus:outline-none focus:border-[#001F3F]"
                      />
                    </div>
                  )}
                  <div className={tipAnonymous ? 'sm:col-span-2' : ''}>
                    <label className="block text-xs font-bold text-[#141D38] mb-1">
                      Email {tipAnonymous && <span className="font-normal text-[#8C9098]">(Optional, for receipt only)</span>}
                    </label>
                    <input
                      type="email"
                      required={!tipAnonymous}
                      value={tipEmail}
                      onChange={(e) => setTipEmail(e.target.value)}
                      placeholder="chidi@email.com"
                      className="w-full h-10 px-3 rounded-xl bg-[#FAF8F3] border border-[#DFDCD1] text-xs focus:outline-none focus:border-[#001F3F]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#141D38] mb-1">
                    Note for {data.creator.fullName}{' '}
                    <span className="font-normal text-[#8C9098]">(Optional)</span>
                  </label>
                  <input
                    type="text"
                    value={tipMessage}
                    onChange={(e) => setTipMessage(e.target.value)}
                    placeholder="Love your templates, keep shipping!"
                    className="w-full h-10 px-3 rounded-xl bg-[#FAF8F3] border border-[#DFDCD1] text-xs focus:outline-none focus:border-[#001F3F]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={tipLoading}
                  className="w-full h-11 rounded-full bg-[#001F3F] hover:bg-[#00152B] text-white text-xs font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  <Heart className="h-3.5 w-3.5 text-[#F5C542] fill-[#F5C542]" />
                  {tipLoading
                    ? 'Opening Paystack...'
                    : `Send ₦${Number(tipAmount || 0).toLocaleString()} Fan Support`}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
