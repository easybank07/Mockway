export const DEFAULT_CMS_SETTINGS = {
  websiteSettings: {
    name: "MockWay",
    logo: "Trophy", // Lucide Icon alias
    favicon: "",
    themeColors: {
      primary: "#4f46e5", // Indigo-600
      secondary: "#7c3aed", // Violet-600
      bg: "#f8fafc", // Slate-50
      text: "#1e293b", // Slate-800
    },
    fonts: "Inter",
    footer: "© 2026 MockWay Exam Prep Inc. All rights reserved.",
    contact: {
      email: "support@mockway.com",
      phone: "+91 98765 43210",
      address: "123 Exam Street, Education Hub, New Delhi, India"
    },
    social: {
      telegram: "https://t.me/mockway",
      whatsapp: "https://wa.me/919876543210",
      youtube: "https://youtube.com/c/mockway",
      instagram: "https://instagram.com/mockway",
      facebook: "https://facebook.com/mockway",
      x: "https://x.com/mockway"
    }
  },
  homepageSections: [
    {
      id: "hero",
      type: "hero",
      title: "Learn, Practice & Crack Your Dream Exam",
      subtitle: "Join over 1 Million+ students preparing for SSC, Banking, and Civil Services. Learn with bilingual tests, instant high-fidelity answers, and deep analytical reports.",
      bg: "bg-slate-950",
      hidden: false,
      order: 1,
      buttons: [
        { id: "b1", text: "Explore Mock Tests", link: "tests", color: "bg-indigo-600", icon: "ArrowRight" },
        { id: "b2", text: "Download PDFs", link: "pdfs", color: "bg-slate-800", icon: "FileText" }
      ],
      cards: [] as any[]
    },
    {
      id: "categories",
      type: "categories",
      title: "Choose Your Exam Pathway",
      subtitle: "Target specific domains curated by India's top learning mentors",
      bg: "bg-transparent",
      hidden: false,
      order: 2,
      buttons: [] as any[],
      cards: [
        { id: "c1", title: "SSC Exams", subtitle: "CGL, CHSL, MTS", desc: "14 Mocks", icon: "GraduationCap", image: "", link: "tests" },
        { id: "c2", title: "Banking & Insurance", subtitle: "SBI, IBPS PO", desc: "8 Mocks", icon: "GraduationCap", image: "", link: "tests" },
        { id: "c3", title: "UPSC Exams", subtitle: "Civil Services CSAT", desc: "12 Mocks", icon: "GraduationCap", image: "", link: "tests" },
        { id: "c4", title: "Railways", subtitle: "NTPC, Group D", desc: "6 Mocks", icon: "GraduationCap", image: "", link: "tests" }
      ]
    },
    {
      id: "live-tests",
      type: "live-tests",
      title: "Live Mock Challenges",
      subtitle: "Compete live in real-time with thousands of other aspirants",
      bg: "bg-transparent",
      hidden: false,
      order: 3,
      buttons: [] as any[],
      cards: [] as any[]
    },
    {
      id: "popular-tests",
      type: "popular-tests",
      title: "Recommended Mock Exams",
      subtitle: "Free and Premium adaptive testing series built for speed and precision",
      bg: "bg-transparent",
      hidden: false,
      order: 4,
      buttons: [] as any[],
      cards: [] as any[]
    },
    {
      id: "pdf-ebook",
      type: "pdf-ebook",
      title: "Study Material Shelf",
      subtitle: "Topper's custom notebooks and interactive smart reference material",
      bg: "bg-transparent",
      hidden: false,
      order: 5,
      buttons: [] as any[],
      cards: [] as any[]
    },
    {
      id: "leaderboard",
      type: "leaderboard",
      title: "Weekly Hall of Fame & Testimonials",
      subtitle: "What toppers say about MockWay and how they score in active challenges",
      bg: "bg-transparent",
      hidden: false,
      order: 6,
      buttons: [] as any[],
      cards: [] as any[]
    },
    {
      id: "schema-faqs",
      type: "schema-faqs",
      title: "Frequently Asked Questions",
      subtitle: "Clear guidelines on mock examinations, bilingual capabilities, and coin payouts",
      bg: "bg-transparent",
      hidden: false,
      order: 7,
      buttons: [] as any[],
      cards: [] as any[]
    },
    {
      id: "telegram",
      type: "telegram",
      title: "Join Official Telegram Channel",
      subtitle: "Get instant PDF notes, daily current affairs summaries, general knowledge questions, and prompt notifications about upcoming state mock tests directly in your chat feed.",
      bg: "bg-indigo-650",
      hidden: false,
      order: 8,
      buttons: [
        { id: "b3", text: "Subscribe Channel", link: "telegram", color: "bg-white", icon: "ArrowRight" }
      ],
      cards: [] as any[]
    }
  ],
  navigationMenus: [
    { id: "m1", label: "Home", type: "internal", link: "home", order: 1 },
    { id: "m2", label: "Mock Tests", type: "internal", link: "tests", order: 2 },
    { id: "m3", label: "PDF Vault", type: "internal", link: "pdfs", order: 3 },
    { id: "m4", label: "Ebooks", type: "internal", link: "ebooks", order: 4 },
    { id: "m5", label: "Current Affairs", type: "internal", link: "current-affairs", order: 5 },
    { id: "m6", label: "Blogs & Strategies", type: "internal", link: "blog", order: 6 },
  ] as any[],
  banners: [
    { id: "b-1", title: "Special CGL Grand Mock Marathon", subtitle: "Attempt live test series tomorrow at 10:00 AM IST", imageUrl: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=400", link: "tests", startDate: "2026-07-01", endDate: "2026-08-31", active: true }
  ],
  popups: [
    { id: "p-1", title: "🎁 Mega Coins Bonanza!", content: "Register an account or complete any mock exam to score bonus preparation coins today!", buttonText: "Claim Coins Now", buttonLink: "tests", active: true }
  ],
  notices: [
    { id: "n-1", content: "🚨 SSC CGL Tier 1 Exam Dates Announced! Exam from Sept 14th. Keep preparing with MockWay High Speed Mocks.", type: "alert", active: true }
  ],
  examNotifications: [
    { id: "ex-1", examName: "SSC CGL 2026", releaseDate: "2026-06-15", lastDate: "2026-07-25", examDate: "2026-09-14", notificationUrl: "https://ssc.gov.in", totalVacancy: 17727, status: "Active" },
    { id: "ex-2", examName: "IBPS PO XII", releaseDate: "2026-07-10", lastDate: "2026-08-10", examDate: "2026-10-18", notificationUrl: "https://ibps.in", totalVacancy: 4455, status: "Upcoming" }
  ],
  advertisements: [
    { id: "ad-1", name: "Topper's Interview Masterclass Sponsors", imageUrl: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&q=80&w=600", link: "https://example.com", position: "sidebar", clicks: 42, impressions: 840, active: true }
  ],
  premiumPlans: [
    { id: "plan-1", name: "Premium Lifetime Access", price: 499, durationDays: 365, coinsGranted: 1500, description: "Unlock all premium mock exams, PDFs, ebooks, and interactive GK flashcards.", active: true }
  ],
  paymentSettings: {
    activeGateway: "Mock",
    isSandbox: true,
    mockTxIdPrefix: "TXN-MOCKWAY",
    logs: [
      { id: "tx-1", userId: "guest", userEmail: "visitor@example.com", planId: "plan-1", amount: "₹499", status: "Success", date: "2026-07-14" }
    ] as any[]
  },
  coupons: [
    { id: "c-1", code: "TOPPER50", discountAmount: 50, maxUses: 500, usesCount: 124, active: true, expiresAt: "2026-12-31" }
  ],
  pushNotifications: [
    { id: "push-1", title: "New GK Quiz Added!", message: "A new current affairs quiz for G20 clean energy ratified corridors is live.", sentTo: "all", sentAt: "2026-07-14T12:00:00.000Z" }
  ],
  seoSettings: {
    metaTitle: "MockWay - Premium Bilingual Mock Exam & CMS Platform",
    metaDescription: "Attempt full-length mock exams, download topper's shortcut PDF keys, and study interactive verbal ebooks.",
    metaKeywords: "SSC, Banking, UPSC, GK, Online test series",
    robotsAllowed: true,
    sitemapUrl: "https://mockway.com/sitemap.xml"
  },
  analytics: {
    pageViews: 14820,
    testAttempts: 342,
    totalRevenue: 24800,
    viewsByDate: {
      "2026-07-10": 1200,
      "2026-07-11": 1450,
      "2026-07-12": 1500,
      "2026-07-13": 1780,
      "2026-07-14": 1940
    } as { [date: string]: number }
  },
  dynamicForms: [
    {
      id: "f-1",
      name: "Topper Fellowship Registration",
      description: "Apply for MockWay's mentor-led scholarship program. Verified applicants get 5000 Coins free.",
      fields: [
        { id: "fld-1", label: "Full Name", type: "text" as const, required: true },
        { id: "fld-2", label: "Target Examination", type: "select" as const, required: true, options: ["SSC Exams", "Banking & Insurance", "UPSC Exams"] },
        { id: "fld-3", label: "Graduation Year", type: "number" as const, required: true }
      ],
      submissions: [
        { id: "sub-1", data: { "Full Name": "Amit Kumar", "Target Examination": "UPSC Exams", "Graduation Year": "2025" }, submittedAt: "2026-07-14" }
      ] as any[]
    }
  ],
  dynamicPages: [
    { id: "p-about", slug: "about-us", title: "About MockWay Core", content: "# About MockWay\nMockWay is India's leading platform for state examination practice. Founded by veteran faculty members, we emphasize bilingual precision and comprehensive mock analysis.", active: true }
  ],
  featureToggles: {
    enableBlogs: true,
    enableCurrentAffairs: true,
    enablePdfVault: true,
    enableLeaderboard: true,
    enableCoins: true,
    enableForms: true,
    enablePremium: true,
    enableNotices: true
  },
  customFields: [] as { id: string, targetType: "test" | "blog" | "page", key: string, label: string, type: "text" | "number" | "boolean" }[]
};
