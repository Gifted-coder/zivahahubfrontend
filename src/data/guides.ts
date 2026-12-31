export interface GuideSection {
  id: string;
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface GuideFaq {
  q: string;
  a: string;
}

export interface CreatorGuide {
  slug: string;
  category: string;
  readTime: string;
  updatedAt: string;
  title: string;
  summary: string;
  accent: string;
  sections: GuideSection[];
  faqs: GuideFaq[];
}

export const CREATOR_GUIDES: CreatorGuide[] = [
  {
    slug: 'how-to-sell-digital-products-online',
    category: 'GETTING STARTED',
    readTime: '7 min read',
    updatedAt: '2026-12-31',
    title: 'Launching Your First Digital Product Studio on ZivanaHub',
    summary:
      'A practical roadmap from picking your first digital offer to setting up automated NUBAN bank payouts, encrypted Bunny CDN delivery, and your custom storefront link.',
    accent: '#001F3F',
    sections: [
      {
        id: 'pick-one-offer',
        heading: '1. Pick one focused problem your audience already asks about',
        paragraphs: [
          'Your strongest first product is rarely a 40-hour mega-course. Look at the exact questions people DM you every week — a Figma UI kit, a Notion operating system, a career CV playbook, or a 30-page PDF guide solves a real bottleneck fast.',
          'Define the buyer outcome in one crisp sentence before you build. Clear outcomes convert far better than vague descriptions.',
        ],
      },
      {
        id: 'prepare-files',
        heading: '2. Package your files for an effortless buyer experience',
        paragraphs: [
          'Buyers judge quality in the first 30 seconds after downloading. Export clean mobile-friendly PDFs, bundle templates inside a neatly named ZIP archive, and include a short quick-start note.',
        ],
        bullets: [
          'Ebooks & Playbooks: clean typography, clickable table of contents, and a crisp cover image.',
          'Design & Code Kits: zipped source files plus a README explaining setup in 3 steps.',
          'Courses & Workshops: bite-sized 8–15 minute lessons with companion worksheets.',
          'Templates: duplicate link + a 3-minute walkthrough video.',
        ],
      },
      {
        id: 'setup-storefront',
        heading: '3. Customize your ZivanaHub studio & wildcard link',
        paragraphs: [
          'Once you sign up on ZivanaHub, you immediately own your personal link (yourname.zivanahub.com). Choose from 4 distinct storefront themes — Editorial, Bold Banner, Minimal Bio, or Studio Noir — and upload your studio logo and hero banner.',
          'For flagship launches or paid ads, use the Standalone Sales Landing Page Builder to create a dedicated single-product funnel with countdown timers, testimonials, and FAQs.',
        ],
      },
      {
        id: 'connect-payouts',
        heading: '4. Connect verified bank payouts & multi-currency checkout',
        paragraphs: [
          'Head to Settings and enter your 10-digit NUBAN bank account. ZivanaHub verifies your account name live via Paystack and creates your dedicated subaccount for automated T+1 bank splits.',
          'Buyers can switch seamlessly between NGN, USD, GBP, GHS, and KES and pay via local cards, Bank Transfer, USSD, Stripe, or Flutterwave.',
        ],
      },
      {
        id: 'automate-delivery',
        heading: '5. Let automated delivery & cart recovery work while you sleep',
        paragraphs: [
          'Every file uploaded to ZivanaHub is stored securely and delivered through verified, order-tied download links plus an instant Resend email receipt and permanent access inside the ZivanaHub Buyer Library.',
          'Enable Abandoned Cart Recovery so unpaid checkouts automatically receive a friendly follow-up email without you lifting a finger.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Do I need a large following to make my first digital product sale?',
        a: 'No. Many ZivanaHub creators make their first 10–30 sales directly from WhatsApp Status, LinkedIn posts, X threads, and small niche communities.',
      },
      {
        q: 'How do buyers receive my files after paying?',
        a: 'Immediately after verified payment, buyers get an on-screen access link, an email receipt from ZivanaHub, and lifetime access inside zivanahub.com/library.',
      },
      {
        q: 'Can I keep 100% of my product price?',
        a: 'Yes! Toggle "Pass transaction fee to customer" in Settings so the buyer covers the processing fee at checkout.',
      },
    ],
  },
  {
    slug: 'sell-ebooks-in-nigeria-and-globally',
    category: 'EBOOKS & GUIDES',
    readTime: '6 min read',
    updatedAt: '2026-12-31',
    title: 'How to Package, Protect & Sell Ebooks Across NGN, USD, GHS & KES',
    summary:
      'Everything authors and educators need to publish PDF or EPUB ebooks, accept Naira and international cards, and stop unauthorized file sharing.',
    accent: '#0F766E',
    sections: [
      {
        id: 'format-cleanly',
        heading: '1. Format your ebook for phones first',
        paragraphs: [
          'Over 75% of buyers across Africa read ebooks directly on their smartphones. Use generous margins, readable 14–16pt body fonts, clear subheadings, and export a lightweight PDF under 25MB.',
        ],
      },
      {
        id: 'protect-downloads',
        heading: '2. Stop sharing raw Google Drive links',
        paragraphs: [
          'Public Google Drive links get forwarded in WhatsApp groups within hours. Uploading your PDF directly to ZivanaHub keeps your file off public search indexes and serves it only through verified order references.',
        ],
      },
      {
        id: 'sell-borderless',
        heading: '3. Price in Naira, collect globally',
        paragraphs: [
          'Set your base price in NGN on ZivanaHub and let international buyers toggle to USD, GBP, GHS, or KES right on your storefront. Payments route smoothly through Paystack, Stripe, and Flutterwave and settle into your local bank.',
        ],
      },
    ],
    faqs: [
      {
        q: 'What ebook file formats does ZivanaHub support?',
        a: 'You can upload PDF, EPUB, DOCX, or zipped bonus bundles up to 50MB directly from Add Product.',
      },
      {
        q: 'Can I add a free sample or bonus checklist?',
        a: 'Yes — bundle companion checklists inside a ZIP or offer a companion template as a 1-click 20%-off checkout Order Bump.',
      },
    ],
  },
  {
    slug: 'how-to-price-digital-products',
    category: 'PRICING & GROWTH',
    readTime: '5 min read',
    updatedAt: '2026-12-31',
    title: 'Pricing Digital Products, Bundles & 1-Click Order Bumps',
    summary:
      'A clear framework for pricing ebooks, templates, and cohorts — plus how creators lift average order value by 25–40% using bundles and checkout order bumps.',
    accent: '#D97736',
    sections: [
      {
        id: 'anchor-on-value',
        heading: '1. Price based on time saved or income unlocked',
        paragraphs: [
          'Avoid pricing by page count. A 12-page contract template that saves a freelancer ₦200,000 in bad client deals is worth far more than a 200-page generic textbook.',
        ],
        bullets: [
          'Entry offers (checklists, mini-guides): ₦5,000 – ₦15,000',
          'Core playbooks, UI kits & templates: ₦15,000 – ₦50,000',
          'Hosted courses, 1:1 audits & cohorts: ₦45,000 – ₦250,000+',
        ],
      },
      {
        id: 'use-order-bumps',
        heading: '2. Turn single sales into multi-item orders with Order Bumps',
        paragraphs: [
          'When a buyer already has their card out in your ZivanaHub checkout drawer, offering a complementary product at 20% off takes zero extra ad spend and immediately increases your profit per customer.',
        ],
      },
      {
        id: 'coupons-and-affiliates',
        heading: '3. Run time-bound launch discounts & affiliate promos',
        paragraphs: [
          'Create limited-use promo codes in Coupons & Affiliates and recruit past buyers as affiliates earning 15–30% commission on every referral.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Can I change my product price later?',
        a: 'Yes, you can update pricing anytime from your Products dashboard without breaking your storefront or sales page link.',
      },
    ],
  },
  {
    slug: 'run-paid-telegram-community',
    category: 'COMMUNITIES',
    readTime: '6 min read',
    updatedAt: '2026-12-31',
    title: 'Running a Recurring Paid Telegram Community on Autopilot',
    summary:
      'How to automate single-use private Telegram invites, monthly or yearly subscriptions, and automatic removal when memberships expire.',
    accent: '#001F3F',
    sections: [
      {
        id: 'connect-bot',
        heading: '1. Connect your private Telegram group once',
        paragraphs: [
          'Create a private Telegram group or channel, add your ZivanaHub bot as an admin with Invite & Manage permissions, and paste your Telegram Chat ID when creating a Communities product.',
        ],
      },
      {
        id: 'single-use-invites',
        heading: '2. Issue single-use invite links automatically',
        paragraphs: [
          'Every verified buyer receives a unique 1-person invite link that cannot be shared with friends. No more manually checking bank transfer screenshots in DMs.',
        ],
      },
      {
        id: 'recurring-billing',
        heading: '3. Enable monthly or yearly billing with auto-expiry',
        paragraphs: [
          'Select Monthly or Yearly Subscription when publishing your community. ZivanaHub tracks renewal dates automatically and removes expired non-renewing members cleanly.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Can an expired member rejoin if they renew later?',
        a: 'Yes — ZivanaHub removes expired members cleanly so they can immediately rejoin with a fresh invite link once they renew.',
      },
    ],
  },
  {
    slug: 'host-online-courses-and-events',
    category: 'COURSES & EVENTS',
    readTime: '6 min read',
    updatedAt: '2026-12-31',
    title: 'Hosting Drip Courses, 1:1 Bookings & QR Event Passes in One Place',
    summary:
      'Combine self-paced video courses with automatic completion certificates, interactive 1:1 coaching slots, and scannable QR tickets for live workshops.',
    accent: '#0F766E',
    sections: [
      {
        id: 'drip-courses',
        heading: '1. Keep students engaged with Course Drip Schedules',
        paragraphs: [
          'Instead of overwhelming students on Day 1, schedule lessons to unlock daily, every 3 days, or weekly inside the ZivanaHub Course Player. Once students finish all modules, their verified printable E-Certificate unlocks automatically.',
        ],
      },
      {
        id: 'paid-bookings',
        heading: '2. Let coaching clients pick live 1:1 slots at checkout',
        paragraphs: [
          'Publish a 1:1 Bookings product and buyers choose an open date and time right inside your checkout drawer. Taken slots are automatically locked to prevent double-booking.',
        ],
      },
      {
        id: 'qr-check-in',
        heading: '3. Run smooth live workshops with QR passes & door check-in',
        paragraphs: [
          'Every Event Ticket buyer receives a printable QR pass (/pass/[ref]). At the venue or before your webinar, verify and check in attendees from Sales → Event Check-In.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Do students need a separate account to watch courses?',
        a: 'No — buyers access their course player directly from their confirmation link, email receipt, or zivanahub.com/library.',
      },
    ],
  },
];
