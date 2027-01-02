'use client';

import React, { useEffect, useRef, useState } from 'react';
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
  HelpCircle,
  Mail,
  MessageCircle,
  Send,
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
  if (pathname === '/growth') return ['Marketing', 'Coupons & Discounts'];
  if (pathname === '/affiliates') return ['Affiliates'];
  if (pathname === '/community') return ['Community'];
  if (pathname === '/courses') return ['Courses'];
  if (pathname === '/fan-support') return ['Fan Support'];
  if (pathname === '/referrals') return ['Refer & Earn'];
  if (pathname === '/learning') return ['Learn'];
  if (pathname === '/help') return ['Help Centre'];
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

  const [productsOpen, setProductsOpen] = useState(
    () => pathname === '/products' || pathname.startsWith('/products/'),
  );
  const [salesOpen, setSalesOpen] = useState(
    () => pathname === '/sales' || pathname.startsWith('/sales/'),
  );
  const [storefrontOpen, setStorefrontOpen] = useState(
    () =>
      pathname === '/storefront' ||
      pathname.startsWith('/storefront/') ||
      pathname === '/sales-pages' ||
      pathname.startsWith('/sales-pages/'),
  );

  useEffect(() => {
    setProductsOpen(pathname === '/products' || pathname.startsWith('/products/'));
    setSalesOpen(pathname === '/sales' || pathname.startsWith('/sales/'));
    setStorefrontOpen(
      pathname === '/storefront' ||
        pathname.startsWith('/storefront/') ||
        pathname === '/sales-pages' ||
        pathname.startsWith('/sales-pages/'),
    );
  }, [pathname]);
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [helpPos, setHelpPos] = useState<{ top: number; left: number }>({ top: 420, left: 280 });
  const helpBtnRef = useRef<HTMLButtonElement | null>(null);

  const [ticketModalOpen, setTicketModalOpen] = useState(false);
  const [ticketTab, setTicketTab] = useState<'new' | 'history'>('new');
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketCategory, setTicketCategory] = useState('Payouts & KYC');
  const [ticketBody, setTicketBody] = useState('');
  const [submittingTicket, setSubmittingTicket] = useState(false);
  const [myTickets, setMyTickets] = useState<
    Array<{
      id: string;
      reference: string;
      subject: string;
      category: string;
      status: string;
      createdAt: string;
      messages: Array<{ id: string; sender: string; senderName: string; body: string; createdAt: string }>;
    }>
  >([]);
  const [activeTicketId, setActiveTicketId] = useState<string | null>(null);
  const [ticketReplyDraft, setTicketReplyDraft] = useState('');
  const [sendingReply, setSendingReply] = useState(false);

  const loadMyTickets = async () => {
    try {
      const res = await apiFetch<{ items: typeof myTickets }>('/workspace/support-tickets');
      setMyTickets(res.items || []);
    } catch {
      setMyTickets([]);
    }
  };

  const openSupportTickets = (initialTab: 'new' | 'history' = 'new') => {
    setTicketTab(initialTab);
    setTicketModalOpen(true);
    loadMyTickets();
  };

  const toggleHelpPopover = () => {
    if (!helpOpen && helpBtnRef.current) {
      const rect = helpBtnRef.current.getBoundingClientRect();
      const top = Math.min(window.innerHeight - 170, Math.max(16, rect.top - 40));
      const left = Math.min(window.innerWidth - 280, rect.right + 12);
      setHelpPos({ top, left });
    }
    setHelpOpen((o) => !o);
  };

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketBody.trim()) return;
    setSubmittingTicket(true);
    try {
      const res = await apiFetch<{ ticket: { id: string; reference: string } }>(
        '/workspace/support-tickets',
        {
          method: 'POST',
          body: JSON.stringify({
            subject: ticketSubject.trim() || `${ticketCategory} Support Request`,
            category: ticketCategory,
            message: ticketBody.trim(),
          }),
        },
      );
      notify(`Support ticket ${res.ticket.reference} sent to ZivanaHub Admin!`);
      setTicketSubject('');
      setTicketBody('');
      await loadMyTickets();
      setActiveTicketId(res.ticket.id);
      setTicketTab('history');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not open support ticket.');
    } finally {
      setSubmittingTicket(false);
    }
  };

  const handleReplyTicket = async (ticketId: string) => {
    if (!ticketReplyDraft.trim()) return;
    setSendingReply(true);
    try {
      await apiFetch(`/workspace/support-tickets/${ticketId}/reply`, {
        method: 'POST',
        body: JSON.stringify({ message: ticketReplyDraft.trim() }),
      });
      setTicketReplyDraft('');
      await loadMyTickets();
    } catch {
      notify('Could not send reply');
    } finally {
      setSendingReply(false);
    }
  };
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
    '/help',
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
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {(() => {
          const renderLeaf = (
            href: string,
            label: string,
            Icon: React.ComponentType<{ className?: string }>,
            badge?: string,
          ) => {
            const active = isExact(href);
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setMobileOpen(false)}
                className={`relative flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-[14.5px] transition ${
                  active
                    ? 'bg-[#E5EBF2] text-[#0B1628] font-bold'
                    : 'text-[#374151] font-medium hover:bg-black/[0.04] hover:text-[#111827]'
                }`}
              >
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full bg-[#0B1628]"
                  />
                )}
                <span className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`h-7 w-7 rounded-lg flex items-center justify-center shrink-0 transition ${
                      active ? 'bg-[#0B1628] text-white' : 'text-[#4B5563]'
                    }`}
                  >
                    <Icon className="h-[18px] w-[18px]" />
                  </span>
                  {!collapsed && <span className="truncate">{label}</span>}
                </span>
                {!collapsed && badge && (
                  <span className="text-[10.5px] font-semibold px-2 py-0.5 rounded-full bg-[#FDEBD8] text-[#9A3412] shrink-0">
                    {badge}
                  </span>
                )}
              </Link>
            );
          };

          const renderGroup = (
            prefix: string,
            label: string,
            Icon: React.ComponentType<{ className?: string }>,
            open: boolean,
            toggle: () => void,
            items: Array<{ label: string; href: string }>,
            extraActive?: boolean,
          ) => {
            const active = isSection(prefix) || Boolean(extraActive);
            return (
              <div key={prefix}>
                <button
                  type="button"
                  onClick={toggle}
                  className={`relative w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-[14.5px] transition cursor-pointer ${
                    active
                      ? 'bg-[#E8E6DF] text-[#0B1628] font-bold'
                      : 'text-[#374151] font-medium hover:bg-black/[0.04] hover:text-[#111827]'
                  }`}
                >
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full bg-[#0B1628]"
                    />
                  )}
                  <span className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`h-7 w-7 rounded-lg flex items-center justify-center shrink-0 transition ${
                        active ? 'bg-[#0B1628] text-white' : 'text-[#4B5563]'
                      }`}
                    >
                      <Icon className="h-[18px] w-[18px]" />
                    </span>
                    {!collapsed && <span className="truncate">{label}</span>}
                  </span>
                  {!collapsed &&
                    (open ? (
                      <ChevronDown className="h-4 w-4 text-[#4B5563] shrink-0" />
                    ) : (
                      <ChevronRight className="h-4 w-4 text-[#4B5563] shrink-0" />
                    ))}
                </button>

                {!collapsed && open && (
                  <div className="mt-1 ml-[22px] space-y-0.5">
                    {items.map((item, idx) => {
                      const subActive = isExact(item.href);
                      const isLast = idx === items.length - 1;
                      return (
                        <div key={item.href} className="relative pl-5">
                          {/* Vertical trunk line */}
                          <span
                            aria-hidden="true"
                            className={`absolute left-0 top-0 w-[1.5px] bg-[#D4D0C5] ${
                              isLast ? 'h-1/2' : 'bottom-0'
                            }`}
                          />
                          {/* Curved elbow connector */}
                          <span
                            aria-hidden="true"
                            className="absolute left-0 top-0 h-1/2 w-4 border-l-[1.5px] border-b-[1.5px] border-[#D4D0C5] rounded-bl-lg"
                          />
                          <Link
                            href={item.href}
                            onClick={() => setMobileOpen(false)}
                            className={`flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg text-[13.5px] transition ${
                              subActive
                                ? 'bg-[#E5EBF2] text-[#0B1628] font-semibold'
                                : 'text-[#4B5563] font-normal hover:text-[#111827] hover:bg-black/[0.03]'
                            }`}
                          >
                            <span className="truncate">{item.label}</span>
                            {subActive && (
                              <span
                                aria-hidden="true"
                                className="h-1.5 w-1.5 rounded-full bg-[#0B1628] shrink-0"
                              />
                            )}
                          </Link>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          };

          const sectionLabel = (text: string) =>
            !collapsed ? (
              <p className="px-2.5 mb-2 text-[11px] font-semibold tracking-[0.1em] text-[#4B5563] uppercase">
                {text}
              </p>
            ) : null;

          return (
            <>
              {/* BUSINESS */}
              <div>
                {sectionLabel('Business')}
                <div className="space-y-0.5">
                  {renderLeaf('/dashboard', 'Home', Home)}
                  {renderLeaf('/analytics', 'Analytics', BarChart3)}
                  {renderLeaf('/payments', 'Payments & Payouts', CreditCard)}
                  {renderGroup(
                    '/sales',
                    'Sales',
                    ShoppingBag,
                    salesOpen,
                    () => setSalesOpen((o) => !o),
                    SALES_SUBNAV,
                  )}
                  {renderLeaf('/customers', 'Customers', Users)}
                </div>
              </div>

              {/* MARKETING */}
              <div>
                {sectionLabel('Marketing')}
                <div className="space-y-0.5">
                  {renderLeaf('/contacts', 'Contacts', BookUser)}
                  {renderLeaf('/forms', 'Forms', ClipboardList)}
                  {renderLeaf('/broadcast', 'Broadcast', Megaphone)}
                  {renderLeaf('/growth', 'Coupons & Discounts', Tag)}
                </div>
              </div>

              {/* MONETIZATION */}
              <div>
                {sectionLabel('Monetization')}
                <div className="space-y-0.5">
                  {renderGroup(
                    '/products',
                    'Products',
                    Package,
                    productsOpen,
                    () => setProductsOpen((o) => !o),
                    PRODUCT_SUBNAV,
                  )}
                  {renderGroup(
                    '/storefront',
                    'Storefront',
                    Store,
                    storefrontOpen,
                    () => setStorefrontOpen((o) => !o),
                    STOREFRONT_SUBNAV,
                    isSection('/sales-pages'),
                  )}
                  {renderLeaf('/community', 'Community', MessagesSquare)}
                  {renderLeaf('/courses', 'Courses', GraduationCap)}
                  {renderLeaf('/affiliates', 'Affiliates', Handshake)}
                  {renderLeaf('/fan-support', 'Fan Support', Heart)}
                  {renderLeaf('/referrals', 'Refer & Earn', Gift)}
                  {renderLeaf('/milestones', 'Milestones & Plaques', Trophy)}
                </div>
              </div>

              {/* WORKSPACE */}
              <div>
                {sectionLabel('Workspace')}
                <div className="space-y-0.5">
                  {renderLeaf('/connected-tools', 'Connected Tools', Plug)}
                  {renderLeaf('/billing', 'Plan & Billing', Crown)}
                  {renderLeaf('/learning', 'Learn', BookOpen)}

                  {/* Help Trigger (Side Popover rendered via fixed portal-like layer) */}
                  <button
                    ref={helpBtnRef}
                    type="button"
                    onClick={toggleHelpPopover}
                    className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-[14px] font-medium transition cursor-pointer ${
                      helpOpen
                        ? 'bg-white text-[#0B1628] font-semibold shadow-xs border border-[#E5E2D8]'
                        : 'text-[#374151] hover:bg-black/[0.04] hover:text-[#111827]'
                    }`}
                  >
                    <HelpCircle className="h-4 w-4 shrink-0 text-[#4B5563]" />
                    {!collapsed && <span>Help</span>}
                  </button>

                  {renderLeaf('/settings', 'Settings', Settings)}
                  {renderLeaf('/roadmap', 'Roadmap', Compass, 'Soon')}
                </div>
              </div>
            </>
          );
        })()}
      </nav>

      {/* Bottom Launchpad & Logout */}
      <div className="p-3 border-t border-[#E5E2D8] space-y-2">
        <a
          href="https://play.google.com/store/apps/details?id=com.kingmindtech.zivanahub"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between px-3 py-2 rounded-xl bg-[#0B1628] hover:bg-[#001F3F] text-white transition"
        >
          <span className="flex items-center gap-2 text-[13px] font-semibold">
            <svg className="h-3.5 w-3.5 text-[#5EEAD4] shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M3.609 1.814L13.792 12 3.61 22.186a1.99 1.99 0 0 1-.61-1.436V3.25c0-.56.23-1.067.609-1.436zM15.208 13.416l2.633 2.633-11.21 6.382 8.577-9.015zm3.743-2.13c.73.415.73 1.463 0 1.878l-1.91 1.087-2.838-2.838 2.838-2.838 1.91 1.087v1.624zm-12.32-9.717l11.21 6.382-2.633 2.633-8.577-9.015z" />
            </svg>
            {!collapsed && <span>Get Android App</span>}
          </span>
          {!collapsed && <ExternalLink className="h-3.5 w-3.5 text-[#5EEAD4]" />}
        </a>

        <Link
          href="/launchpad"
          onClick={() => setMobileOpen(false)}
          className={`flex items-center justify-between px-3 py-2.5 rounded-xl bg-white border border-[#E5E2D8] hover:border-[#0B1628]/35 transition ${
            isExact('/launchpad') ? 'bg-[#E5EBF2] border-[#0B1628]/30' : ''
          }`}
        >
          <span className="flex items-center gap-2.5 text-[13.5px] font-semibold text-[#111827]">
            <Sparkles className="h-4 w-4 text-[#0B1628]" />
            {!collapsed && <span>Setup Launchpad</span>}
          </span>
          {!collapsed && <ChevronRight className="h-4 w-4 text-[#4B5563]" />}
        </Link>

        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13.5px] font-medium text-[#4B5563] hover:text-[#111827] hover:bg-black/[0.04] transition cursor-pointer"
        >
          <LogOut className="h-4 w-4 shrink-0" />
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
    pathname.startsWith('/community/') ||
    pathname === '/courses' ||
    pathname.startsWith('/courses/') ||
    pathname === '/affiliates' ||
    pathname.startsWith('/affiliates/') ||
    pathname === '/connected-tools' ||
    pathname.startsWith('/connected-tools/') ||
    pathname === '/learning' ||
    pathname.startsWith('/learning/') ||
    pathname === '/referrals' ||
    pathname.startsWith('/referrals/');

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

      {/* Side-Floating Help Popover */}
      {helpOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setHelpOpen(false)}
          />
          <div
            style={{ top: helpPos.top, left: helpPos.left }}
            className="fixed z-50 w-64 rounded-2xl bg-white border border-[#E7E4DA] shadow-2xl p-2 space-y-0.5"
          >
            <button
              type="button"
              onClick={() => {
                setHelpOpen(false);
                setMobileOpen(false);
                openSupportTickets('new');
              }}
              className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13px] font-medium text-[#16191D] hover:bg-[#FAF9F6] cursor-pointer text-left"
            >
              <MessageCircle className="h-4 w-4 text-[#4B5563] shrink-0" />
              <span>Chat with support</span>
            </button>
            <a
              href="mailto:support@zivanahub.com?subject=ZivanaHub%20Support%20Request"
              onClick={() => {
                setHelpOpen(false);
                notify('Opening email to support@zivanahub.com');
              }}
              className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13px] font-medium text-[#16191D] hover:bg-[#FAF9F6] text-left"
            >
              <Mail className="h-4 w-4 text-[#4B5563] shrink-0" />
              <span>Email support@zivanahub.com</span>
            </a>
            <Link
              href="/help"
              onClick={() => {
                setHelpOpen(false);
                setMobileOpen(false);
              }}
              className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13px] font-medium text-[#16191D] hover:bg-[#FAF9F6] text-left"
            >
              <BookOpen className="h-4 w-4 text-[#4B5563] shrink-0" />
              <span>Help centre</span>
            </Link>
          </div>
        </>
      )}

      {/* Support Ticket Modal (Connected to Admin Control Center) */}
      {ticketModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white border border-[#E7E4DA] shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
            <div className="bg-[#001F3F] text-white px-5 py-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-bold">ZivanaHub Support</p>
                <p className="text-[11px] text-white/75">
                  Open a support ticket — our admin team replies directly here &amp; by email.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTicketModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-white/15 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="px-5 pt-3 border-b border-[#F0EDE5] flex items-center gap-5">
              <button
                type="button"
                onClick={() => setTicketTab('new')}
                className={`pb-2.5 text-xs font-bold border-b-2 cursor-pointer ${
                  ticketTab === 'new'
                    ? 'border-[#001F3F] text-[#001F3F]'
                    : 'border-transparent text-[#64686F]'
                }`}
              >
                New support ticket
              </button>
              <button
                type="button"
                onClick={() => {
                  setTicketTab('history');
                  loadMyTickets();
                }}
                className={`pb-2.5 text-xs font-bold border-b-2 cursor-pointer flex items-center gap-1.5 ${
                  ticketTab === 'history'
                    ? 'border-[#001F3F] text-[#001F3F]'
                    : 'border-transparent text-[#64686F]'
                }`}
              >
                My tickets
                {myTickets.length > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full bg-[#EDF2F8] text-[#001F3F] text-[10px]">
                    {myTickets.length}
                  </span>
                )}
              </button>
            </div>

            <div className="p-5 overflow-y-auto flex-1">
              {ticketTab === 'new' ? (
                <form onSubmit={handleCreateTicket} className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-[#16191D] mb-1">
                      Category
                    </label>
                    <select
                      value={ticketCategory}
                      onChange={(e) => setTicketCategory(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] text-xs"
                    >
                      <option value="Payouts & KYC">Payouts &amp; KYC</option>
                      <option value="Products & Courses">Products &amp; Courses</option>
                      <option value="Storefront & Domain">Storefront &amp; Custom Domain</option>
                      <option value="Billing & Plan">Billing &amp; Plan</option>
                      <option value="Technical Issue">Technical Issue / Bug</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#16191D] mb-1">
                      Subject
                    </label>
                    <input
                      value={ticketSubject}
                      onChange={(e) => setTicketSubject(e.target.value)}
                      placeholder="Brief summary of your issue..."
                      required
                      className="w-full h-10 px-3.5 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#16191D] mb-1">
                      How can we help?
                    </label>
                    <textarea
                      rows={5}
                      value={ticketBody}
                      onChange={(e) => setTicketBody(e.target.value)}
                      placeholder="Share details, order/payout reference, or screenshots info..."
                      required
                      className="w-full p-3.5 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] text-xs resize-none"
                    />
                  </div>
                  <div className="flex justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setTicketModalOpen(false)}
                      className="px-4 py-2 rounded-xl border border-[#E7E4DA] text-xs font-semibold text-[#4B4F56] cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submittingTicket}
                      className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#001F3F] hover:bg-[#00152B] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                    >
                      <Send className="h-3.5 w-3.5" />
                      {submittingTicket ? 'Sending...' : 'Submit ticket'}
                    </button>
                  </div>
                </form>
              ) : myTickets.length === 0 ? (
                <div className="py-10 text-center space-y-2">
                  <p className="text-sm font-semibold text-[#16191D]">No support tickets yet</p>
                  <p className="text-xs text-[#64686F]">
                    Open a ticket and our admin team will reply right here.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {myTickets.map((t) => {
                    const expanded = activeTicketId === t.id || myTickets.length === 1;
                    return (
                      <div
                        key={t.id}
                        className="rounded-xl border border-[#E7E4DA] bg-[#FAF9F6] overflow-hidden"
                      >
                        <button
                          type="button"
                          onClick={() => setActiveTicketId(expanded ? null : t.id)}
                          className="w-full px-4 py-3 flex items-center justify-between gap-2 text-left cursor-pointer"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-[#16191D] truncate">
                              {t.subject}
                            </p>
                            <p className="text-[11px] font-mono text-[#64686F]">
                              {t.reference} · {t.category}
                            </p>
                          </div>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold capitalize shrink-0 ${
                              t.status === 'resolved'
                                ? 'bg-[#E7F5EE] text-[#147A52]'
                                : t.status === 'replied'
                                ? 'bg-[#EDF2F8] text-[#001F3F]'
                                : 'bg-[#FEF4E6] text-[#B86A11]'
                            }`}
                          >
                            {t.status}
                          </span>
                        </button>

                        {expanded && (
                          <div className="px-4 pb-4 pt-2 border-t border-[#E7E4DA] space-y-2.5 bg-white">
                            {t.messages.map((m) => (
                              <div
                                key={m.id}
                                className={`rounded-xl px-3.5 py-2.5 text-xs leading-relaxed ${
                                  m.sender === 'admin'
                                    ? 'bg-[#EDF2F8] border border-[#D4DFEC] text-[#0B1628]'
                                    : 'bg-[#FAF9F6] border border-[#ECE9E0] text-[#334155]'
                                }`}
                              >
                                <p className="text-[10px] font-bold uppercase text-[#64686F] mb-1">
                                  {m.sender === 'admin' ? 'ZivanaHub Admin' : 'You'}
                                </p>
                                <p className="whitespace-pre-wrap">{m.body}</p>
                              </div>
                            ))}

                            {t.status !== 'resolved' && (
                              <div className="flex items-center gap-2 pt-1">
                                <input
                                  value={ticketReplyDraft}
                                  onChange={(e) => setTicketReplyDraft(e.target.value)}
                                  placeholder="Add a follow-up reply..."
                                  className="flex-1 h-9 px-3 rounded-lg bg-[#FAF9F6] border border-[#E7E4DA] text-xs"
                                />
                                <button
                                  type="button"
                                  disabled={sendingReply || !ticketReplyDraft.trim()}
                                  onClick={() => handleReplyTicket(t.id)}
                                  className="h-9 px-3.5 rounded-lg bg-[#001F3F] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                                >
                                  Reply
                                </button>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
