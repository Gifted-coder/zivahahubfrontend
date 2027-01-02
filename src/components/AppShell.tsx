'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Home,
  BarChart3,
  Package,
  CreditCard,
  ShoppingBag,
  Users,
  BookUser,
  Megaphone,
  ClipboardList,
  Handshake,
  MessagesSquare,
  GraduationCap,
  BookOpen,
  Plug,
  Crown,
  Settings,
  Store,
  Tag,
  Trophy,
  Gift,
  Heart,
  Compass,
  Sparkles,
  LogOut,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  Search,
  Bell,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
} from 'lucide-react';
import { useApp } from './AppContext';
import { apiFetch, CURRENCIES, CurrencyCode, getAuthToken, resolveAssetUrl, setAuthToken } from '@/lib/api';

interface ActiveCreator {
  fullName: string;
  role: string;
  studioName: string;
  storeSlug: string;
  storeLogoUrl?: string | null;
}

const PRODUCT_SUBNAV = [
  { label: 'All Products', href: '/products' },
  { label: 'Add Product', href: '/products/new' },
  { label: 'Featured Products', href: '/products/featured' },
  { label: 'Product Categories', href: '/products/categories' },
  { label: 'Product Groups', href: '/products/groups' },
];

const SALES_SUBNAV = [
  { label: 'All Sales', href: '/sales' },
  { label: 'Orders', href: '/sales/orders' },
  { label: 'Event Check-In', href: '/sales/checkin' },
  { label: 'Abandoned Checkouts', href: '/sales/abandoned' },
  { label: 'Disputes', href: '/sales/disputes' },
];

const STOREFRONT_SUBNAV = [
  { label: 'Store Details', href: '/storefront' },
  { label: 'Store Designs', href: '/storefront#designs' },
  { label: 'Sales Pages', href: '/sales-pages' },
];

function getBreadcrumbs(pathname: string): string[] {
  if (pathname === '/dashboard') return ['Home', 'Overview'];
  if (pathname === '/analytics') return ['Analytics'];
  if (pathname === '/payments') return ['Payments & Payouts'];
  if (pathname === '/products') return ['Products', 'All Products'];
  if (pathname === '/products/new') return ['Products', 'Add Product'];
  if (pathname === '/products/featured') return ['Products', 'Featured Products'];
  if (pathname === '/products/categories') return ['Products', 'Product Categories'];
  if (pathname === '/products/groups') return ['Products', 'Product Groups'];
  if (pathname === '/sales') return ['Sales', 'All Sales'];
  if (pathname === '/sales/orders') return ['Sales', 'Orders'];
  if (pathname === '/sales/checkin') return ['Sales', 'Event Check-In'];
  if (pathname === '/sales/abandoned') return ['Sales', 'Abandoned Checkouts'];
  if (pathname === '/sales/disputes') return ['Sales', 'Disputes'];
  if (pathname === '/customers') return ['Customers'];
  if (pathname === '/contacts') return ['Contacts'];
  if (pathname === '/broadcast') return ['Broadcast'];
  if (pathname === '/forms') return ['Forms'];
  if (pathname === '/storefront') return ['Storefront'];
  if (pathname === '/sales-pages') return ['Storefront', 'Sales Pages'];
  if (pathname === '/growth') return ['Coupons & Affiliates'];
  if (pathname === '/affiliates') return ['Affiliates'];
  if (pathname === '/community') return ['Community'];
  if (pathname === '/courses') return ['Courses'];
  if (pathname === '/fan-support') return ['Fan Support'];
  if (pathname === '/referrals') return ['Refer & Earn'];
  if (pathname === '/learning') return ['Learn'];
  if (pathname === '/milestones') return ['Milestones & Plaques'];
  if (pathname === '/connected-tools') return ['Workspace', 'Connected Tools'];
  if (pathname === '/billing') return ['Workspace', 'Plan & Billing'];
  if (pathname === '/settings') return ['Workspace', 'Settings'];
  if (pathname === '/roadmap') return ['Workspace', 'Roadmap'];
  if (pathname === '/launchpad') return ['Setup Launchpad'];
  return ['Dashboard'];
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { currency, setCurrency, searchQuery, setSearchQuery, notify } = useApp();

  const [productsOpen, setProductsOpen] = useState(true);
  const [salesOpen, setSalesOpen] = useState(true);
  const [storefrontOpen, setStorefrontOpen] = useState(true);
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [creator, setCreator] = useState<ActiveCreator>({
    fullName: '',
    role: 'Creator',
    studioName: 'Your Studio',
    storeSlug: '',
  });
  const [planName, setPlanName] = useState<string>('Starter');

  const PRIVATE_PREFIXES = [
    '/dashboard',
    '/analytics',
    '/products',
    '/payments',
    '/sales',
    '/customers',
    '/contacts',
    '/broadcast',
    '/forms',
    '/storefront',
    '/sales-pages',
    '/growth',
    '/affiliates',
    '/community',
    '/courses',
    '/fan-support',
    '/referrals',
    '/learning',
    '/milestones',
    '/connected-tools',
    '/billing',
    '/settings',
    '/roadmap',
    '/launchpad',
  ];
  const isPrivateRoute = PRIVATE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
  const isPublicRoute = !isPrivateRoute;

  const [mounted, setMounted] = useState(false);
  const hasToken = mounted && Boolean(getAuthToken());

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted || isPublicRoute) return;
    const token = getAuthToken();
    if (!token) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
      return;
    }
    const fetchProfile = () => {
      apiFetch<ActiveCreator>('/auth/me')
        .then((res) => {
          if (res?.fullName) setCreator(res);
        })
        .catch(() => {});
    };
    fetchProfile();
    apiFetch<{ name: string }>('/plans/me')
      .then((res) => {
        if (res?.name) setPlanName(res.name);
      })
      .catch(() => {});
    window.addEventListener('zivanahub:profile-updated', fetchProfile);
    return () => window.removeEventListener('zivanahub:profile-updated', fetchProfile);
  }, [mounted, pathname, isPublicRoute, router]);

  const crumbs = getBreadcrumbs(pathname);

  if (isPublicRoute) {
    return <>{children}</>;
  }

  if (!hasToken) {
    return (
      <div className="min-h-screen bg-[#F7F6F2] flex items-center justify-center text-xs font-medium text-[#64686F]">
        Redirecting to sign in...
      </div>
    );
  }

  const storeHandle = creator.storeSlug.split('/').pop() || 'kemi';
  const creatorLogoUrl = resolveAssetUrl(creator.storeLogoUrl);
  const creatorInitials = creator.fullName
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('');

  const handleLogout = () => {
    setAuthToken(null);
    notify('Signed out of ZivanaHub');
    router.push('/login');
  };

  const isExact = (href: string) => pathname === href;
  const isSection = (prefix: string) => pathname === prefix || pathname.startsWith(`${prefix}/`);

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#F2F0EA] border-r border-[#E7E4DA] select-none">
      {/* Brand Row */}
      <div className="flex items-center justify-between px-4 h-16 border-b border-[#E7E4DA]/70">
        <Link href="/" className="flex items-center gap-2.5 min-w-0">
          <img
            src="/images/zivanahub-icon.png"
            alt="ZivanaHub"
            className="h-8 w-8 rounded-xl object-cover shadow-sm shrink-0"
          />
          {!collapsed && (
            <div className="leading-tight truncate">
              <span className="font-bold tracking-tight text-[17px] text-[#111827]">
                Zivana<span className="text-[#0B1628]">Hub</span>
              </span>
            </div>
          )}
        </Link>
        <button
          onClick={() => setCollapsed((c) => !c)}
          className="hidden lg:flex h-7 w-7 items-center justify-center rounded-lg text-[#64686F] hover:bg-black/5 transition"
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
        </button>
        <button
          onClick={() => setMobileOpen(false)}
          className="lg:hidden flex h-7 w-7 items-center justify-center rounded-lg text-[#64686F] hover:bg-black/5"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Creator Profile Block */}
      {!collapsed && (
        <div className="px-4 py-3.5 border-b border-[#E7E4DA]/80">
          <div className="flex items-center gap-2.5">
            {creatorLogoUrl ? (
              <img
                src={creatorLogoUrl}
                alt={creator.studioName || creator.fullName}
                className="h-9 w-9 rounded-full object-cover border border-[#CBD5E1] bg-white shrink-0"
              />
            ) : (
              <div className="h-9 w-9 rounded-full bg-gradient-to-br from-[#001F3F] to-[#D97736] text-white text-xs font-bold flex items-center justify-center shrink-0">
                {creatorInitials || 'ZH'}
              </div>
            )}
            <div className="min-w-0">
              <p className="text-[13.5px] font-bold tracking-wide text-[#111827] uppercase truncate">
                {creator.fullName}
              </p>
              <p className="text-[12.5px] font-medium text-[#374151] truncate">{creator.role}</p>
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between gap-2">
            <Link
              href={`/${storeHandle}`}
              className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#0B1628] hover:underline"
            >
              Visit Store
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/billing"
              className="px-2.5 py-0.5 rounded-full bg-[#DCE6F2] text-[#0B1628] text-[11px] font-extrabold uppercase tracking-wider hover:bg-[#CBD9EC]"
            >
              {planName} Plan
            </Link>
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        <div>
          {!collapsed && (
            <p className="px-2.5 mb-2.5 text-[11.5px] font-bold tracking-[0.1em] text-[#374151] uppercase">
              Sell &amp; Earn
            </p>
          )}
          <div className="space-y-1">
            {/* Home */}
            <Link
              href="/dashboard"
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-2.5 py-2.5 rounded-xl text-[15px] transition ${
                isExact('/dashboard')
                  ? 'bg-white text-[#0B1628] font-bold shadow-xs border border-[#D1D5DB]'
                  : 'text-[#1F2937] font-semibold hover:bg-black/[0.05] hover:text-[#111827]'
              }`}
            >
              <span
                className={`h-7 w-7 rounded-lg flex items-center justify-center shrink-0 ${
                  isExact('/dashboard') ? 'bg-[#0B1628] text-white' : 'text-[#374151]'
                }`}
              >
                <Home className="h-4.5 w-4.5" />
              </span>
              {!collapsed && <span>Home</span>}
            </Link>

            {/* Analytics */}
            <Link
              href="/analytics"
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-2.5 py-2.5 rounded-xl text-[15px] transition ${
                isExact('/analytics')
                  ? 'bg-white text-[#0B1628] font-bold shadow-xs border border-[#D1D5DB]'
                  : 'text-[#1F2937] font-semibold hover:bg-black/[0.05] hover:text-[#111827]'
              }`}
            >
              <span
                className={`h-7 w-7 rounded-lg flex items-center justify-center shrink-0 ${
                  isExact('/analytics') ? 'bg-[#0B1628] text-white' : 'text-[#374151]'
                }`}
              >
                <BarChart3 className="h-4.5 w-4.5" />
              </span>
              {!collapsed && <span>Analytics</span>}
            </Link>

            {/* Products Group */}
            <div>
              <button
                onClick={() => setProductsOpen((o) => !o)}
                className={`w-full flex items-center justify-between px-2.5 py-2.5 rounded-xl text-[15px] transition ${
                  isSection('/products')
                    ? 'text-[#0B1628] font-bold bg-white/80'
                    : 'text-[#1F2937] font-semibold hover:bg-black/[0.05] hover:text-[#111827]'
                }`}
              >
                <span className="flex items-center gap-3">
                  <span
                    className={`h-7 w-7 rounded-lg flex items-center justify-center shrink-0 ${
                      isSection('/products') ? 'bg-[#0B1628] text-white' : 'text-[#374151]'
                    }`}
                  >
                    <Package className="h-4.5 w-4.5" />
                  </span>
                  {!collapsed && <span>Products</span>}
                </span>
                {!collapsed &&
                  (productsOpen ? (
                    <ChevronDown className="h-4 w-4 text-[#4B5563]" />
                  ) : (
                    <ChevronRight className="h-4 w-4 text-[#4B5563]" />
                  ))}
              </button>
              {!collapsed && productsOpen && (
                <div className="mt-1 ml-6 pl-3 border-l-2 border-[#D6D3C7] space-y-0.5">
                  {PRODUCT_SUBNAV.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={`block px-2.5 py-2 rounded-lg text-[14px] transition ${
                        isExact(item.href)
                          ? 'bg-white text-[#0B1628] font-bold shadow-2xs border border-[#E5E7EB]'
                          : 'text-[#374151] font-medium hover:text-[#111827] hover:bg-black/[0.04]'
                      }`}
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Payments & Payouts */}
            <Link
              href="/payments"
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-2.5 py-2.5 rounded-xl text-[15px] transition ${
                isExact('/payments')
                  ? 'bg-white text-[#0B1628] font-bold shadow-xs border border-[#D1D5DB]'
                  : 'text-[#1F2937] font-semibold hover:bg-black/[0.05] hover:text-[#111827]'
              }`}
            >
              <span
                className={`h-7 w-7 rounded-lg flex items-center justify-center shrink-0 ${
                  isExact('/payments') ? 'bg-[#0B1628] text-white' : 'text-[#374151]'
                }`}
              >
                <CreditCard className="h-4.5 w-4.5" />
              </span>
              {!collapsed && <span>Payments &amp; Payouts</span>}
            </Link>

            {/* Sales Group */}
            <div>
              <button
                onClick={() => setSalesOpen((o) => !o)}
                className={`w-full flex items-center justify-between px-2.5 py-2.5 rounded-xl text-[15px] transition ${
                  isSection('/sales')
                    ? 'text-[#0B1628] font-bold bg-white/80'
                    : 'text-[#1F2937] font-semibold hover:bg-black/[0.05] hover:text-[#111827]'
                }`}
              >
                <span className="flex items-center gap-3">
                  <span
                    className={`h-7 w-7 rounded-lg flex items-center justify-center shrink-0 ${
                      isSection('/sales') ? 'bg-[#0B1628] text-white' : 'text-[#374151]'
                    }`}
                  >
                    <ShoppingBag className="h-4.5 w-4.5" />
                  </span>
                  {!collapsed && <span>Sales</span>}
                </span>
                {!collapsed &&
                  (salesOpen ? (
                    <ChevronDown className="h-4 w-4 text-[#4B5563]" />
                  ) : (
                    <ChevronRight className="h-4 w-4 text-[#4B5563]" />
                  ))}
              </button>
              {!collapsed && salesOpen && (
                <div className="mt-1 ml-6 pl-3 border-l-2 border-[#D6D3C7] space-y-0.5">
                  {SALES_SUBNAV.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={`block px-2.5 py-2 rounded-lg text-[14px] transition ${
                        isExact(item.href)
                          ? 'bg-white text-[#0B1628] font-bold shadow-2xs border border-[#E5E7EB]'
                          : 'text-[#374151] font-medium hover:text-[#111827] hover:bg-black/[0.04]'
                      }`}
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Customers */}
            <Link
              href="/customers"
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-2.5 py-2.5 rounded-xl text-[15px] transition ${
                isExact('/customers')
                  ? 'bg-white text-[#0B1628] font-bold shadow-xs border border-[#D1D5DB]'
                  : 'text-[#1F2937] font-semibold hover:bg-black/[0.05] hover:text-[#111827]'
              }`}
            >
              <span
                className={`h-7 w-7 rounded-lg flex items-center justify-center shrink-0 ${
                  isExact('/customers') ? 'bg-[#0B1628] text-white' : 'text-[#374151]'
                }`}
              >
                <Users className="h-4.5 w-4.5" />
              </span>
              {!collapsed && <span>Customers</span>}
            </Link>

            {/* Contacts */}
            <Link
              href="/contacts"
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-2.5 py-2.5 rounded-xl text-[15px] transition ${
                isExact('/contacts')
                  ? 'bg-white text-[#0B1628] font-bold shadow-xs border border-[#D1D5DB]'
                  : 'text-[#1F2937] font-semibold hover:bg-black/[0.05] hover:text-[#111827]'
              }`}
            >
              <span
                className={`h-7 w-7 rounded-lg flex items-center justify-center shrink-0 ${
                  isExact('/contacts') ? 'bg-[#0B1628] text-white' : 'text-[#374151]'
                }`}
              >
                <BookUser className="h-4.5 w-4.5" />
              </span>
              {!collapsed && <span>Contacts</span>}
            </Link>

            {/* Broadcast */}
            <Link
              href="/broadcast"
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-2.5 py-2.5 rounded-xl text-[15px] transition ${
                isExact('/broadcast')
                  ? 'bg-white text-[#0B1628] font-bold shadow-xs border border-[#D1D5DB]'
                  : 'text-[#1F2937] font-semibold hover:bg-black/[0.05] hover:text-[#111827]'
              }`}
            >
              <span
                className={`h-7 w-7 rounded-lg flex items-center justify-center shrink-0 ${
                  isExact('/broadcast') ? 'bg-[#0B1628] text-white' : 'text-[#374151]'
                }`}
              >
                <Megaphone className="h-4.5 w-4.5" />
              </span>
              {!collapsed && <span>Broadcast</span>}
            </Link>

            {/* Forms */}
            <Link
              href="/forms"
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-2.5 py-2.5 rounded-xl text-[15px] transition ${
                isExact('/forms')
                  ? 'bg-white text-[#0B1628] font-bold shadow-xs border border-[#D1D5DB]'
                  : 'text-[#1F2937] font-semibold hover:bg-black/[0.05] hover:text-[#111827]'
              }`}
            >
              <span
                className={`h-7 w-7 rounded-lg flex items-center justify-center shrink-0 ${
                  isExact('/forms') ? 'bg-[#0B1628] text-white' : 'text-[#374151]'
                }`}
              >
                <ClipboardList className="h-4.5 w-4.5" />
              </span>
              {!collapsed && <span>Forms</span>}
            </Link>

            {/* Affiliates Hub */}
            <Link
              href="/affiliates"
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-2.5 py-2.5 rounded-xl text-[15px] transition ${
                isExact('/affiliates')
                  ? 'bg-white text-[#0B1628] font-bold shadow-xs border border-[#D1D5DB]'
                  : 'text-[#1F2937] font-semibold hover:bg-black/[0.05] hover:text-[#111827]'
              }`}
            >
              <span
                className={`h-7 w-7 rounded-lg flex items-center justify-center shrink-0 ${
                  isExact('/affiliates') ? 'bg-[#0B1628] text-white' : 'text-[#374151]'
                }`}
              >
                <Handshake className="h-4.5 w-4.5" />
              </span>
              {!collapsed && <span>Affiliates</span>}
            </Link>

            {/* Community */}
            <Link
              href="/community"
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-2.5 py-2.5 rounded-xl text-[15px] transition ${
                isExact('/community')
                  ? 'bg-white text-[#0B1628] font-bold shadow-xs border border-[#D1D5DB]'
                  : 'text-[#1F2937] font-semibold hover:bg-black/[0.05] hover:text-[#111827]'
              }`}
            >
              <span
                className={`h-7 w-7 rounded-lg flex items-center justify-center shrink-0 ${
                  isExact('/community') ? 'bg-[#0B1628] text-white' : 'text-[#374151]'
                }`}
              >
                <MessagesSquare className="h-4.5 w-4.5" />
              </span>
              {!collapsed && <span>Community</span>}
            </Link>

            {/* Courses */}
            <Link
              href="/courses"
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-2.5 py-2.5 rounded-xl text-[15px] transition ${
                isExact('/courses')
                  ? 'bg-white text-[#0B1628] font-bold shadow-xs border border-[#D1D5DB]'
                  : 'text-[#1F2937] font-semibold hover:bg-black/[0.05] hover:text-[#111827]'
              }`}
            >
              <span
                className={`h-7 w-7 rounded-lg flex items-center justify-center shrink-0 ${
                  isExact('/courses') ? 'bg-[#0B1628] text-white' : 'text-[#374151]'
                }`}
              >
                <GraduationCap className="h-4.5 w-4.5" />
              </span>
              {!collapsed && <span>Courses</span>}
            </Link>

            {/* Coupons & Affiliates */}
            <Link
              href="/growth"
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-2.5 py-2.5 rounded-xl text-[15px] transition ${
                isExact('/growth')
                  ? 'bg-white text-[#0B1628] font-bold shadow-xs border border-[#D1D5DB]'
                  : 'text-[#1F2937] font-semibold hover:bg-black/[0.05] hover:text-[#111827]'
              }`}
            >
              <span
                className={`h-7 w-7 rounded-lg flex items-center justify-center shrink-0 ${
                  isExact('/growth') ? 'bg-[#0B1628] text-white' : 'text-[#374151]'
                }`}
              >
                <Tag className="h-4.5 w-4.5" />
              </span>
              {!collapsed && <span>Coupons &amp; Affiliates</span>}
            </Link>

            {/* Fan Support */}
            <Link
              href="/fan-support"
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-2.5 py-2.5 rounded-xl text-[15px] transition ${
                isExact('/fan-support')
                  ? 'bg-white text-[#0B1628] font-bold shadow-xs border border-[#D1D5DB]'
                  : 'text-[#1F2937] font-semibold hover:bg-black/[0.05] hover:text-[#111827]'
              }`}
            >
              <span
                className={`h-7 w-7 rounded-lg flex items-center justify-center shrink-0 ${
                  isExact('/fan-support') ? 'bg-[#0B1628] text-white' : 'text-[#374151]'
                }`}
              >
                <Heart className="h-4.5 w-4.5" />
              </span>
              {!collapsed && <span>Fan Support</span>}
            </Link>

            {/* Refer & Earn */}
            <Link
              href="/referrals"
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-2.5 py-2.5 rounded-xl text-[15px] transition ${
                isExact('/referrals')
                  ? 'bg-white text-[#0B1628] font-bold shadow-xs border border-[#D1D5DB]'
                  : 'text-[#1F2937] font-semibold hover:bg-black/[0.05] hover:text-[#111827]'
              }`}
            >
              <span
                className={`h-7 w-7 rounded-lg flex items-center justify-center shrink-0 ${
                  isExact('/referrals') ? 'bg-[#0B1628] text-white' : 'text-[#374151]'
                }`}
              >
                <Gift className="h-4.5 w-4.5" />
              </span>
              {!collapsed && <span>Refer &amp; Earn</span>}
            </Link>

            {/* Learn */}
            <Link
              href="/learning"
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-2.5 py-2.5 rounded-xl text-[15px] transition ${
                isExact('/learning')
                  ? 'bg-white text-[#0B1628] font-bold shadow-xs border border-[#D1D5DB]'
                  : 'text-[#1F2937] font-semibold hover:bg-black/[0.05] hover:text-[#111827]'
              }`}
            >
              <span
                className={`h-7 w-7 rounded-lg flex items-center justify-center shrink-0 ${
                  isExact('/learning') ? 'bg-[#0B1628] text-white' : 'text-[#374151]'
                }`}
              >
                <BookOpen className="h-4.5 w-4.5" />
              </span>
              {!collapsed && <span>Learn</span>}
            </Link>

            {/* Milestones & Plaques */}
            <Link
              href="/milestones"
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-2.5 py-2.5 rounded-xl text-[15px] transition ${
                isExact('/milestones')
                  ? 'bg-white text-[#0B1628] font-bold shadow-xs border border-[#D1D5DB]'
                  : 'text-[#1F2937] font-semibold hover:bg-black/[0.05] hover:text-[#111827]'
              }`}
            >
              <span
                className={`h-7 w-7 rounded-lg flex items-center justify-center shrink-0 ${
                  isExact('/milestones') ? 'bg-[#0B1628] text-white' : 'text-[#374151]'
                }`}
              >
                <Trophy className="h-4.5 w-4.5" />
              </span>
              {!collapsed && <span>Milestones &amp; Plaques</span>}
            </Link>

            {/* Storefront Group */}
            <div>
              <button
                onClick={() => setStorefrontOpen((o) => !o)}
                className={`w-full flex items-center justify-between px-2.5 py-2.5 rounded-xl text-[15px] transition ${
                  isSection('/storefront')
                    ? 'text-[#0B1628] font-bold bg-white/80'
                    : 'text-[#1F2937] font-semibold hover:bg-black/[0.05] hover:text-[#111827]'
                }`}
              >
                <span className="flex items-center gap-3">
                  <span
                    className={`h-7 w-7 rounded-lg flex items-center justify-center shrink-0 ${
                      isSection('/storefront') ? 'bg-[#0B1628] text-white' : 'text-[#374151]'
                    }`}
                  >
                    <Store className="h-4.5 w-4.5" />
                  </span>
                  {!collapsed && <span>Storefront</span>}
                </span>
                {!collapsed &&
                  (storefrontOpen ? (
                    <ChevronDown className="h-4 w-4 text-[#4B5563]" />
                  ) : (
                    <ChevronRight className="h-4 w-4 text-[#4B5563]" />
                  ))}
              </button>
              {!collapsed && storefrontOpen && (
                <div className="mt-1 ml-6 pl-3 border-l-2 border-[#D6D3C7] space-y-0.5">
                  {STOREFRONT_SUBNAV.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={`block px-2.5 py-2 rounded-lg text-[14px] transition ${
                        isExact(item.href)
                          ? 'bg-white text-[#0B1628] font-bold shadow-2xs border border-[#E5E7EB]'
                          : 'text-[#374151] font-medium hover:text-[#111827] hover:bg-black/[0.04]'
                      }`}
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* WORKSPACE */}
        <div>
          {!collapsed && (
            <p className="px-2.5 mb-2.5 text-[11.5px] font-bold tracking-[0.1em] text-[#374151] uppercase">
              Workspace
            </p>
          )}
          <div className="space-y-1">
            <Link
              href="/connected-tools"
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-2.5 py-2.5 rounded-xl text-[15px] transition ${
                isExact('/connected-tools')
                  ? 'bg-white text-[#0B1628] font-bold shadow-xs border border-[#D1D5DB]'
                  : 'text-[#1F2937] font-semibold hover:bg-black/[0.05] hover:text-[#111827]'
              }`}
            >
              <span
                className={`h-7 w-7 rounded-lg flex items-center justify-center shrink-0 ${
                  isExact('/connected-tools') ? 'bg-[#0B1628] text-white' : 'text-[#374151]'
                }`}
              >
                <Plug className="h-4.5 w-4.5" />
              </span>
              {!collapsed && <span>Connected Tools</span>}
            </Link>

            <Link
              href="/billing"
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-2.5 py-2.5 rounded-xl text-[15px] transition ${
                isExact('/billing')
                  ? 'bg-white text-[#0B1628] font-bold shadow-xs border border-[#D1D5DB]'
                  : 'text-[#1F2937] font-semibold hover:bg-black/[0.05] hover:text-[#111827]'
              }`}
            >
              <span
                className={`h-7 w-7 rounded-lg flex items-center justify-center shrink-0 ${
                  isExact('/billing') ? 'bg-[#0B1628] text-white' : 'text-[#374151]'
                }`}
              >
                <Crown className="h-4.5 w-4.5" />
              </span>
              {!collapsed && <span>Plan &amp; Billing</span>}
            </Link>

            <Link
              href="/settings"
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-2.5 py-2.5 rounded-xl text-[15px] transition ${
                isExact('/settings')
                  ? 'bg-white text-[#0B1628] font-bold shadow-xs border border-[#D1D5DB]'
                  : 'text-[#1F2937] font-semibold hover:bg-black/[0.05] hover:text-[#111827]'
              }`}
            >
              <span
                className={`h-7 w-7 rounded-lg flex items-center justify-center shrink-0 ${
                  isExact('/settings') ? 'bg-[#0B1628] text-white' : 'text-[#374151]'
                }`}
              >
                <Settings className="h-4.5 w-4.5" />
              </span>
              {!collapsed && <span>Settings</span>}
            </Link>

            <Link
              href="/roadmap"
              onClick={() => setMobileOpen(false)}
              className={`flex items-center justify-between px-2.5 py-2.5 rounded-xl text-[15px] transition ${
                isExact('/roadmap')
                  ? 'bg-white text-[#0B1628] font-bold shadow-xs border border-[#D1D5DB]'
                  : 'text-[#1F2937] font-semibold hover:bg-black/[0.05] hover:text-[#111827]'
              }`}
            >
              <span className="flex items-center gap-3">
                <span
                  className={`h-7 w-7 rounded-lg flex items-center justify-center shrink-0 ${
                    isExact('/roadmap') ? 'bg-[#0B1628] text-white' : 'text-[#374151]'
                  }`}
                >
                  <Compass className="h-4.5 w-4.5" />
                </span>
                {!collapsed && <span>Roadmap</span>}
              </span>
              {!collapsed && (
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#FDEBD8] text-[#9A3412]">
                  Soon
                </span>
              )}
            </Link>
          </div>
        </div>
      </nav>

      {/* Bottom Launchpad & Logout */}
      <div className="p-3 border-t border-[#E7E4DA]/80 space-y-2">
        <a
          href="https://play.google.com/store/apps/details?id=com.kingmindtech.zivanahub"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between px-3 py-2.5 rounded-xl bg-[#0B1628] hover:bg-[#001F3F] text-white transition shadow-2xs"
        >
          <span className="flex items-center gap-2 text-[13.5px] font-bold">
            <svg className="h-4 w-4 text-[#5EEAD4] shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M3.609 1.814L13.792 12 3.61 22.186a1.99 1.99 0 0 1-.61-1.436V3.25c0-.56.23-1.067.609-1.436zM15.208 13.416l2.633 2.633-11.21 6.382 8.577-9.015zm3.743-2.13c.73.415.73 1.463 0 1.878l-1.91 1.087-2.838-2.838 2.838-2.838 1.91 1.087v1.624zm-12.32-9.717l11.21 6.382-2.633 2.633-8.577-9.015z" />
            </svg>
            {!collapsed && <span>Get Android App</span>}
          </span>
          {!collapsed && <ExternalLink className="h-3.5 w-3.5 text-[#5EEAD4]" />}
        </a>

        <Link
          href="/launchpad"
          onClick={() => setMobileOpen(false)}
          className={`flex items-center justify-between px-3 py-2.5 rounded-xl bg-white border border-[#D1D5DB] shadow-2xs hover:border-[#0B1628]/50 transition ${
            isExact('/launchpad') ? 'ring-2 ring-[#0B1628]/20 border-[#0B1628]' : ''
          }`}
        >
          <span className="flex items-center gap-2.5 text-[14px] font-bold text-[#111827]">
            <Sparkles className="h-4.5 w-4.5 text-[#0B1628]" />
            {!collapsed && <span>Setup Launchpad</span>}
          </span>
          {!collapsed && <ChevronRight className="h-4 w-4 text-[#4B5563]" />}
        </Link>

        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[14px] font-semibold text-[#374151] hover:text-[#111827] hover:bg-black/[0.05] transition cursor-pointer"
        >
          <LogOut className="h-4.5 w-4.5 shrink-0" />
          {!collapsed && <span>Log out</span>}
        </button>
      </div>
    </div>
  );

  const isWhiteCanvas =
    pathname === '/forms' ||
    pathname.startsWith('/forms/') ||
    pathname === '/broadcast' ||
    pathname.startsWith('/broadcast/') ||
    pathname === '/community' ||
    pathname.startsWith('/community/');

  return (
    <div
      className={`min-h-screen flex text-[#111827] ${
        isWhiteCanvas ? 'bg-white' : 'bg-[#F7F6F2] text-[#16191D]'
      }`}
    >
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 sticky top-0 h-screen transition-all duration-200 ${
          collapsed ? 'w-[76px]' : 'w-[272px]'
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-[276px] h-full shadow-2xl">{sidebarContent}</div>
          <div
            className="flex-1 bg-black/30 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header
          className={`sticky top-0 z-30 h-16 backdrop-blur-md border-b px-4 lg:px-8 flex items-center justify-between gap-4 ${
            isWhiteCanvas
              ? 'bg-white/95 border-[#E5E7EB]'
              : 'bg-[#F7F6F2]/90 border-[#E7E4DA]/70'
          }`}
        >
          {/* Left: Mobile trigger + Breadcrumbs */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden h-9 w-9 rounded-xl bg-white border border-[#E7E4DA] flex items-center justify-center text-[#16191D]"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="hidden sm:flex items-center gap-1.5 text-[13px] text-[#64686F] truncate">
              <span className="truncate">{creator.studioName}</span>
              {crumbs.map((c, idx) => (
                <React.Fragment key={c}>
                  <span className="text-[#B5B2A8]">›</span>
                  <span
                    className={
                      idx === crumbs.length - 1 ? 'font-semibold text-[#16191D]' : 'truncate'
                    }
                  >
                    {c}
                  </span>
                </React.Fragment>
              ))}
            </div>
          </div>

          {/* Center: Global Search */}
          <div className="hidden md:flex items-center flex-1 max-w-md">
            <div className="relative w-full">
              <Search className="h-4 w-4 text-[#8C9098] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products, pages, sales..."
                className="w-full h-9 pl-9 pr-14 rounded-full bg-white border border-[#E7E4DA] text-[13px] text-[#16191D] placeholder:text-[#8C9098] focus:outline-none focus:border-[#001F3F]"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-medium text-[#8C9098] bg-[#F2F0EA] px-1.5 py-0.5 rounded-md border border-[#E7E4DA]">
                ⌘K
              </span>
            </div>
          </div>

          {/* Right: Store pill, Bell, Currency & Creator Pill */}
          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              href={`/${storeHandle}`}
              className="hidden xl:inline-flex items-center gap-2 h-9 px-3.5 rounded-full bg-white border border-[#E7E4DA] text-xs font-medium text-[#16191D] hover:border-[#001F3F]/40 transition"
            >
              <span className="h-2 w-2 rounded-full bg-[#2A9D8F]" />
              <span>{storeHandle ? `${storeHandle}.zivanahub.com` : 'zivanahub.com'}</span>
              <ExternalLink className="h-3 w-3 text-[#8C9098]" />
            </Link>

            <button
              onClick={() => notify('No unread notifications — all payouts are synced')}
              className="relative h-9 w-9 rounded-full bg-white border border-[#E7E4DA] flex items-center justify-center text-[#4B4F56] hover:border-[#001F3F]/40 transition"
            >
              <Bell className="h-4 w-4" />
              <span className="absolute top-2 right-2.5 h-1.5 w-1.5 rounded-full bg-[#D97736]" />
            </button>

            <div className="flex items-center gap-1.5 h-9 pl-2.5 pr-1.5 rounded-full bg-white border border-[#E7E4DA]">
              <span className="text-xs font-medium text-[#64686F] hidden sm:inline">Creator</span>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                className="text-xs font-semibold text-[#001F3F] bg-[#E8EEF5] px-2 py-1 rounded-full focus:outline-none cursor-pointer"
              >
                {(Object.keys(CURRENCIES) as CurrencyCode[]).map((code) => (
                  <option key={code} value={code}>
                    {code}
                  </option>
                ))}
              </select>
              {creatorLogoUrl ? (
                <img
                  src={creatorLogoUrl}
                  alt={creator.studioName || creator.fullName}
                  className="h-6 w-6 rounded-full object-cover border border-[#E7E4DA] bg-white"
                />
              ) : (
                <div className="h-6 w-6 rounded-full bg-gradient-to-br from-[#001F3F] to-[#D97736] text-white text-[10px] font-bold flex items-center justify-center">
                  {creatorInitials || 'ZH'}
                </div>
              )}
            </div>

            <button
              onClick={handleLogout}
              title="Log out"
              className="h-9 px-3 rounded-full bg-white border border-[#E7E4DA] inline-flex items-center gap-1.5 text-xs font-semibold text-[#64686F] hover:text-[#E76F51] hover:border-[#E76F51]/40 transition cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Log out</span>
            </button>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 px-4 lg:px-8 py-6 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
