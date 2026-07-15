import { MockTest, PDFDocument, Ebook, BlogPost, CurrentAffair, UserProfile, TestAttempt, LeaderboardUser } from "./types";

// Initial Mock Tests
export const INITIAL_TESTS: MockTest[] = [
  {
    id: "test-ssc-cgl-1",
    title: "SSC CGL Full-Length Mock Test 2026",
    description: "A comprehensive mock test matching the latest SSC CGL pattern. Complete syllabus coverage including Quantitative Aptitude, Reasoning, English, and General Awareness.",
    category: "SSC Exams",
    subject: "Full Mock Test",
    questionsCount: 4,
    durationMinutes: 60,
    totalMarks: 200,
    isFree: true,
    isLive: false,
    difficulty: "Medium",
    questions: [
      {
        id: "q-ssc-1",
        titleEn: "What is the unit digit of the expression 23^24 * 34^25 * 56^26?",
        titleHi: "व्यंजक 23^24 * 34^25 * 56^26 का इकाई अंक क्या है?",
        optionsEn: ["2", "4", "6", "8"],
        optionsHi: ["2", "4", "6", "8"],
        correctAnswer: 1, // 4
        explanationEn: "For 23^24: Unit digit of 3^24. Cycle of 3 is 4. Since 24 is divisible by 4, unit digit is 3^4 = 81 -> 1. For 34^25: Unit digit of 4^25. For odd powers of 4, unit digit is 4. For 56^26: Unit digit of 6^26. Any power of 6 ends in 6. Product = 1 * 4 * 6 = 24 -> Unit digit is 4.",
        explanationHi: "23^24 के लिए: 3^24 का इकाई अंक। 3 का चक्र 4 है। चूंकि 24, 4 से विभाज्य है, इकाई अंक 3^4 = 81 -> 1 है। 34^25 के लिए: 4^25 का इकाई अंक। 4 के विषम घात के लिए, इकाई अंक 4 है। 56^26 के लिए: 56^26 का इकाई अंक। 6 का कोई भी घात 6 में समाप्त होता है। गुणनफल = 1 * 4 * 6 = 24 -> इकाई अंक 4 है।",
        marks: 50,
        negativeMarks: 12.5,
        difficulty: "Medium",
        topic: "Number System",
        subject: "Quantitative Aptitude",
        category: "SSC Exams"
      },
      {
        id: "q-ssc-2",
        titleEn: "Pointing to a man, a woman said, 'His mother is the only daughter of my mother.' How is the woman related to the man?",
        titleHi: "एक पुरुष की ओर इशारा करते हुए एक महिला ने कहा, 'उनकी मां मेरी मां की इकलौती बेटी हैं।' वह महिला उस पुरुष से कैसे संबंधित है?",
        optionsEn: ["Mother", "Sister", "Daughter", "Grandmother"],
        optionsHi: ["माता (माँ)", "बहन", "बेटी", "दादी"],
        correctAnswer: 0, // Mother
        explanationEn: "'The only daughter of my mother' is the woman herself. So, the man's mother is the woman herself. Therefore, the woman is the man's mother.",
        explanationHi: "'मेरी माँ की इकलौती बेटी' स्वयं वही महिला है। अतः, पुरुष की माता स्वयं वही महिला है। इसलिए, महिला पुरुष की माता है।",
        marks: 50,
        negativeMarks: 12.5,
        difficulty: "Easy",
        topic: "Blood Relations",
        subject: "General Intelligence & Reasoning",
        category: "SSC Exams"
      },
      {
        id: "q-ssc-3",
        titleEn: "Identify the part of speech of the underlined word: 'The team played exceptionally well today.'",
        titleHi: "रेखांकित शब्द के भाषण के भाग की पहचान करें: 'The team played exceptionally well today.' (यहाँ Exceptionally का भाग क्या है?)",
        optionsEn: ["Adjective", "Adverb", "Noun", "Verb"],
        optionsHi: ["विशेषण (Adjective)", "क्रिया विशेषण (Adverb)", "संज्ञा (Noun)", "क्रिया (Verb)"],
        correctAnswer: 1, // Adverb
        explanationEn: "'Exceptionally' modifies the adverb 'well'. Adverbs modify verbs, adjectives, or other adverbs. Therefore, 'exceptionally' is an adverb.",
        explanationHi: "'Exceptionally' शब्द क्रिया विशेषण 'well' को संशोधित करता है। क्रिया विशेषण क्रिया, विशेषण या अन्य क्रिया विशेषणों को संशोधित करते हैं। इसलिए, 'exceptionally' एक क्रिया विशेषण (adverb) है।",
        marks: 50,
        negativeMarks: 12.5,
        difficulty: "Easy",
        topic: "Parts of Speech",
        subject: "English Comprehension",
        category: "SSC Exams"
      },
      {
        id: "q-ssc-4",
        titleEn: "Who was the founder of the Maurya Dynasty in ancient India?",
        titleHi: "प्राचीन भारत में मौर्य साम्राज्य का संस्थापक कौन था?",
        optionsEn: ["Ashoka", "Chandragupta Maurya", "Bindusara", "Harsha"],
        optionsHi: ["अशोक", "चन्द्रगुप्त मौर्य", "बिन्दुसार", "हर्षवर्धन"],
        correctAnswer: 1, // Chandragupta Maurya
        explanationEn: "Chandragupta Maurya founded the Maurya Empire in 322 BCE with the guidance of Chanakya (Kautilya) by overthrowing the Nanda Dynasty.",
        explanationHi: "चंद्रगुप्त मौर्य ने नंद राजवंश को उखाड़ फेंककर चाणक्य (कौटिल्य) के मार्गदर्शन में 322 ईसा पूर्व में मौर्य साम्राज्य की स्थापना की थी।",
        marks: 50,
        negativeMarks: 12.5,
        difficulty: "Easy",
        topic: "Ancient History",
        subject: "General Awareness",
        category: "SSC Exams"
      }
    ]
  },
  {
    id: "test-banking-po",
    title: "SBI PO Quantitative Aptitude Live Challenge",
    description: "Compete live with thousands of aspirants in this high-intensity SBI PO Prelims Quant Mock. Features real-time section timers, tough calculator-free problems, and deep numerical analytical reviews.",
    category: "Banking & Insurance",
    subject: "Quantitative Aptitude",
    questionsCount: 3,
    durationMinutes: 20,
    totalMarks: 35,
    isFree: false,
    isLive: true,
    difficulty: "Hard",
    questions: [
      {
        id: "q-bank-1",
        titleEn: "The ratio of speed of boat in still water to that of stream is 5:1. If the boat takes 3 hours to travel 72 km downstream and return upstream, what is the speed of stream in km/h?",
        titleHi: "शांत जल में नाव की गति और धारा की गति का अनुपात 5:1 है। यदि नाव को अनुकूल दिशा (downstream) में 72 किमी की यात्रा करने और वापस प्रतिकूल दिशा में लौटने में 3 घंटे लगते हैं, तो धारा की गति किमी/घंटा में क्या है?",
        optionsEn: ["5", "10", "15", "20"],
        optionsHi: ["5", "10", "15", "20"],
        correctAnswer: 1, // 10
        explanationEn: "Let speed of boat be 5x and stream be x. Downstream speed = 6x. Upstream speed = 4x. Time = 72/(6x) + 72/(4x) = 3. 12/x + 18/x = 3 => 30/x = 3 => x = 10. Thus, stream speed = 10 km/h.",
        explanationHi: "माना नाव की गति 5x और धारा की गति x है। धारा के अनुकूल गति = 6x, धारा के प्रतिकूल गति = 4x। समय = 72/(6x) + 72/(4x) = 3 घंटे। 12/x + 18/x = 3 => 30/x = 3 => x = 10 है। अतः धारा की गति = 10 किमी/घंटा है।",
        marks: 12,
        negativeMarks: 3,
        difficulty: "Hard",
        topic: "Boats & Streams",
        subject: "Quantitative Aptitude",
        category: "Banking & Insurance"
      },
      {
        id: "q-bank-2",
        titleEn: "Find the missing term in the sequence: 4, 9, 28, 113, ?",
        titleHi: "दी गई श्रृंखला में लुप्त पद का पता लगाएं: 4, 9, 28, 113, ?",
        optionsEn: ["340", "452", "566", "569"],
        optionsHi: ["340", "452", "566", "569"],
        correctAnswer: 2, // 566
        explanationEn: "The pattern is: 4 * 2 + 1 = 9; 9 * 3 + 1 = 28; 28 * 4 + 1 = 113; 113 * 5 + 1 = 566.",
        explanationHi: "पैटर्न इस प्रकार है: 4 * 2 + 1 = 9; 9 * 3 + 1 = 28; 28 * 4 + 1 = 113; 113 * 5 + 1 = 566।",
        marks: 11,
        negativeMarks: 2.75,
        difficulty: "Medium",
        topic: "Number Series",
        subject: "Quantitative Aptitude",
        category: "Banking & Insurance"
      },
      {
        id: "q-bank-3",
        titleEn: "A sum of money doubles itself in 8 years at simple interest. In how many years will it become four times of itself at the same rate?",
        titleHi: "साधारण ब्याज पर कोई धनराशि 8 वर्षों में दोगुनी हो जाती है। समान दर पर वह कितने वर्षों में अपनी चार गुनी हो जाएगी?",
        optionsEn: ["16 years", "20 years", "24 years", "32 years"],
        optionsHi: ["16 वर्ष", "20 वर्ष", "24 वर्ष", "32 वर्ष"],
        correctAnswer: 2, // 24 years
        explanationEn: "Simple Interest = Amount - Principal. If sum doubles, SI = P in 8 years. Rate = (P * 100) / (P * 8) = 12.5%. To become 4 times, SI must be 3P. Time = (3P * 100) / (P * 12.5) = 24 years.",
        explanationHi: "साधारण ब्याज = मिश्रधन - मूलधन। यदि राशि दोगुनी होती है, तो 8 वर्षों में ब्याज = P होगा। दर = (P * 100) / (P * 8) = 12.5%। चार गुना होने के लिए ब्याज 3P होना चाहिए। समय = (3P * 100) / (P * 12.5) = 24 वर्ष।",
        marks: 12,
        negativeMarks: 3,
        difficulty: "Medium",
        topic: "Simple Interest",
        subject: "Quantitative Aptitude",
        category: "Banking & Insurance"
      }
    ]
  },
  {
    id: "test-upsc-pre",
    title: "UPSC Civil Services Prelims (GS Paper-1) Free Mock",
    description: "Evaluate your comprehensive general studies preparation with standard high-concept UPSC mock questions. Includes Economics, Polity, Geography, History, and Science & Tech.",
    category: "UPSC Exams",
    subject: "General Studies Paper-1",
    questionsCount: 2,
    durationMinutes: 30,
    totalMarks: 40,
    isFree: true,
    isLive: false,
    difficulty: "Hard",
    questions: [
      {
        id: "q-upsc-1",
        titleEn: "With reference to the Constitution of India, consider the following statements: 1. The Council of Ministers is collectively responsible to the Parliament. 2. A Minister who is not a member of either House for six consecutive months ceases to be a minister. Which statement is/are correct?",
        titleHi: "भारत के संविधान के संदर्भ में, निम्नलिखित कथनों पर विचार करें: 1. मंत्रिपरिषद सामूहिक रूप से संसद के प्रति उत्तरदायी होती है। 2. कोई मंत्री जो लगातार छह महीने तक किसी भी सदन का सदस्य नहीं रहता है, उसका मंत्री पद समाप्त हो जाता है। कौन सा/से कथन सही है/हैं?",
        optionsEn: ["1 only", "2 only", "Both 1 and 2", "Neither 1 nor 2"],
        optionsHi: ["केवल 1", "केवल 2", "1 और 2 दोनों", "न तो 1 और न ही 2"],
        correctAnswer: 1, // 2 only
        explanationEn: "Statement 1 is incorrect: Under Article 75(3), the Council of Ministers is collectively responsible to the Lok Sabha (House of the People), not the entire Parliament. Statement 2 is correct: Article 75(5) states a minister who for any period of six consecutive months is not a member of either House of Parliament shall cease to be a minister.",
        explanationHi: "कथन 1 गलत है: अनुच्छेद 75(3) के तहत, मंत्रिपरिषद सामूहिक रूप से लोकसभा के प्रति उत्तरदायी होती है, न कि पूरी संसद के प्रति। कथन 2 सही है: अनुच्छेद 75(5) में कहा गया है कि कोई मंत्री जो लगातार छह महीने तक संसद के किसी भी सदन का सदस्य नहीं रहता है, उसका मंत्री पद समाप्त हो जाता है।",
        marks: 20,
        negativeMarks: 6.6,
        difficulty: "Hard",
        topic: "Indian Polity",
        subject: "Indian Polity",
        category: "UPSC Exams"
      },
      {
        id: "q-upsc-2",
        titleEn: "Which of the following bodies compiles the Consumer Price Index (CPI) for Industrial Workers in India?",
        titleHi: "निम्नलिखित में से कौन सा निकाय भारत में औद्योगिक श्रमिकों के लिए उपभोक्ता मूल्य सूचकांक (CPI-IW) संकलित करता है?",
        optionsEn: ["National Statistical Office (NSO)", "Labor Bureau", "Reserve Bank of India (RBI)", "Department of Consumer Affairs"],
        optionsHi: ["राष्ट्रीय सांख्यिकी कार्यालय (NSO)", "श्रम ब्यूरो (Labour Bureau)", "भारतीय रिजर्व बैंक (RBI)", "उपभोक्ता मामलों का विभाग"],
        correctAnswer: 1, // Labor Bureau
        explanationEn: "The Labour Bureau, an attached office of the Ministry of Labour and Employment, compiles and releases the Consumer Price Index for Industrial Workers (CPI-IW) monthly.",
        explanationHi: "श्रम ब्यूरो, जो श्रम और रोजगार मंत्रालय का एक संलग्न कार्यालय है, मासिक आधार पर औद्योगिक श्रमिकों के लिए उपभोक्ता मूल्य सूचकांक (CPI-IW) का संकलन और प्रकाशन करता है।",
        marks: 20,
        negativeMarks: 6.6,
        difficulty: "Medium",
        topic: "Economic Indices",
        subject: "Economics",
        category: "UPSC Exams"
      }
    ]
  }
];

// Initial PDFs
export const INITIAL_PDFS: PDFDocument[] = [
  {
    id: "pdf-current-affairs-july-2026",
    title: "Comprehensive Monthly Current Affairs (July 2026)",
    description: "Detailed analysis of national, international, defense, economy, and environment news for all competitive examinations. Formatted for fast revision with high-yield bullet notes.",
    category: "Current Affairs",
    downloadUrl: "#",
    isPremium: false,
    fileSize: "4.2 MB",
    uploadedAt: "2026-07-10",
    downloadsCount: 1240
  },
  {
    id: "pdf-quant-tricks-2026",
    title: "100+ Quantitative Aptitude Short Tricks & Formulas",
    description: "Master quick math methods for percentages, speed-time-distance, profit & loss, and quadratic equations. Curated by top exam toppers.",
    category: "Math Shortcuts",
    downloadUrl: "#",
    isPremium: true,
    fileSize: "2.8 MB",
    uploadedAt: "2026-07-05",
    downloadsCount: 840
  },
  {
    id: "pdf-history-notes-upsc",
    title: "Ancient & Medieval Indian History - UPSC Mindmaps",
    description: "Visual summaries, dynastic charts, and administrative keywords. Essential for quick revision of UPSC GS-1 and State PSC exams.",
    category: "History Mindmaps",
    downloadUrl: "#",
    isPremium: false,
    fileSize: "8.5 MB",
    uploadedAt: "2026-06-28",
    downloadsCount: 3100
  }
];

// Initial Ebooks
export const INITIAL_EBOOKS: Ebook[] = [
  {
    id: "ebook-vocab-power",
    title: "Word Power Made Easy & Modern Vocabulary Builder",
    author: "MockWay Editorial Board",
    description: "Accelerate your verbal section preparation with 1500+ root-based words, detailed synonyms, antonyms, and context sentences with diagnostic quizzes.",
    category: "English Verbal",
    coverImage: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=400",
    isPremium: false,
    uploadedAt: "2026-07-02",
    content: [
      "Welcome to Vocabulary Booster! Today we cover the root 'BEN / BENE' meaning good or well. Words like beneficial, benediction, and benevolent. Benevolent means well-meaning and kindly.",
      "Next root is 'MAL / MALE' meaning bad or evil. Malicious, malevolent, and malady. A malevolent person wishes evil or harm on others.",
      "The root 'CHRON' means time. Chronological, chronic, and synchronize. Synchronize means to cause to occur or operate at the same time.",
      "The root 'AMBI / AMPHI' means both or around. Ambivalent, ambiguous, and amphibian. Ambivalent means having mixed feelings or contradictory ideas about something."
    ]
  },
  {
    id: "ebook-logical-reasoning",
    title: "MockWay Master Class: Logical Reasoning Guide",
    author: "Prashant Sharma (Senior Faculty)",
    description: "Unlock high-level analytical skills. Covers syllogisms, linear and circular seating arrangements, input-output tables, and coded inequalities with formula breakdowns.",
    category: "Reasoning",
    coverImage: "https://images.unsplash.com/photo-1506880018603-83d5b814b5a6?auto=format&fit=crop&q=80&w=400",
    isPremium: true,
    uploadedAt: "2026-06-15",
    content: [
      "Chapter 1: Syllogisms. General terms: All, Some, No, Some Not. Always draw standard Euler/Venn Diagrams. 'Only a few' means both some and some not are true.",
      "Chapter 2: Seating Arrangements. For circular seating facing inward, left is clockwise, right is counter-clockwise. For outward, it reverses.",
      "Chapter 3: Coded Inequalities. Use the priority gate method. Greater than (>) and Greater than or equal (>=) have different priorities."
    ]
  }
];

// Initial Blogs
export const INITIAL_BLOGS: BlogPost[] = [
  {
    id: "blog-1",
    title: "How to Crack SSC CGL 2026 in 180 Days: Topper's Roadmap",
    summary: "Discover the step-by-step master plan, balanced subject timings, and core resources that helped score 175+ in Tier-1. Includes a free weekly revision tracker.",
    content: `
      <h2>The SSC CGL 180-Day Preparation Blueprint</h2>
      <p>Cracking the SSC CGL requires consistency, regular practice, and a smart strategy. In this guide, we break down your 180-day timeline into actionable monthly checkpoints.</p>
      
      <h3>Phase 1: Concept Mastery (Day 1 - 60)</h3>
      <p>Devote your first two months entirely to clearing foundational concepts. Focus heavy on quantitative formulas and reasoning rules.</p>
      
      <h3>Phase 2: Sectional Accuracy (Day 61 - 120)</h3>
      <p>Solve 50-100 topic-wise questions daily. Maintain a personal error log for tricky concepts like Number Systems and Geometry.</p>
      
      <h3>Phase 3: High-Speed Mock Drills (Day 121 - 180)</h3>
      <p>Attempt 2 full-length mocks every week. Spend at least 2 hours analyzing each mock to master speed, accuracy, and options-elimination tricks.</p>
    `,
    category: "Exam Strategies",
    featuredImage: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&q=80&w=600",
    readingTimeMinutes: 6,
    author: "Rohan Verma",
    authorRole: "SSC CGL 2024 Rank 42",
    publishedAt: "2026-07-12",
    faqs: [
      { question: "Can a beginner crack SSC CGL in 6 months?", answer: "Yes! A structured study plan of 6-8 hours daily with strict mock-test analytics is more than enough to clear Tier-1 and Tier-2." },
      { question: "Is coaching necessary?", answer: "No. Self-study with quality online mocks like MockWay and targeted books is highly effective." }
    ],
    comments: [
      { name: "Suresh Gupta", content: "Extremely helpful strategy! The Phase 2 concept is exactly what I was struggling with.", date: "2026-07-13" }
    ]
  },
  {
    id: "blog-2",
    title: "Mastering Speed Mathematics: Vedic Math Secrets",
    summary: "Cut down your calculation times by 50% using high-speed multiplication, squarings, and digit sum verification techniques.",
    content: `
      <h2>Why Speed Math Matters in Banking Exams</h2>
      <p>With only 20 minutes for 35 questions in IBPS/SBI PO prelims, speed math is your ultimate weapon. Standard methods will lock you out of time.</p>
      
      <h3>1. Base Method of Multiplication</h3>
      <p>Multiply numbers near 100 easily. For 98 * 97: both are less than 100 (-2 and -3). Cross subtract 98 - 3 = 95. Multiply differences (-2) * (-3) = 06. Output: 9506!</p>
      
      <h3>2. Digit Sum (Casting out Nines)</h3>
      <p>Instantly verify complex calculations without resolving them fully by mapping digit sums. This helps eliminate option choices in seconds.</p>
    `,
    category: "Vedic Math",
    featuredImage: "https://images.unsplash.com/photo-1606326608606-aa0b62935f2b?auto=format&fit=crop&q=80&w=600",
    readingTimeMinutes: 4,
    author: "Anjali Mehta",
    authorRole: "Senior Quantitative Trainer",
    publishedAt: "2026-07-08",
    faqs: [
      { question: "Does casting out 9s work in decimal calculations?", answer: "Yes, it works identically for decimal additions, multiplications, and squares." }
    ],
    comments: []
  }
];

// Initial Current Affairs
export const INITIAL_CURRENT_AFFAIRS: CurrentAffair[] = [
  {
    id: "ca-1",
    title: "India Formally Joins International Clean Power Council",
    content: "India has officially ratified its partnership with the International Clean Power Council as a primary executive chair. The clean energy corridor aims to distribute over 150GW solar and wind energy grids seamlessly by 2030, marking a massive milestone in regional green security.",
    date: "2026-07-14",
    category: "Economy",
    quizQuestions: [
      {
        question: "What is the green energy target under the newly ratified corridor by 2030?",
        options: ["100GW", "150GW", "200GW", "250GW"],
        answerIndex: 1, // 150GW
        explanation: "The agreement formally outlines joint solar and wind energy grid distribution reaching 150GW of capacity by 2030."
      }
    ]
  },
  {
    id: "ca-2",
    title: "NASA Discovers Liquid Biosignatures on Jupiter's Moon Europa",
    content: "The Europa Clipper spacecraft returned high-resolution spectroscopy readings confirming localized active liquid biosignatures under the icy crust of Europa. The detection of sulfurous salts combined with thermal thermal vent models suggests ideal prebiotic chemical setups.",
    date: "2026-07-13",
    category: "Science",
    quizQuestions: [
      {
        question: "Which spacecraft confirmed the liquid biosignatures on Europa?",
        options: ["Cassini", "Europa Clipper", "Juno", "Voyager 2"],
        answerIndex: 1, // Europa Clipper
        explanation: "NASA's Europa Clipper missions launched and performed precise orbital spectrometry confirming these prebiotic models."
      }
    ]
  }
];

// Initial Leaderboard Rankers
export const INITIAL_LEADERBOARD: LeaderboardUser[] = [
  { uid: "st-1", name: "Pooja Sharma", score: 96.5, coins: 480, rank: 1 },
  { uid: "st-2", name: "Aditya Sen", score: 92.2, coins: 390, rank: 2 },
  { uid: "st-3", name: "Rahul Deshmukh", score: 89.0, coins: 310, rank: 3 },
  { uid: "st-4", name: "Kirti Singh", score: 87.8, coins: 280, rank: 4 },
  { uid: "st-5", name: "Vivek Roy", score: 85.1, coins: 240, rank: 5 }
];

// Database Management Wrapper
export class MockWayDB {
  private static getStored<T>(key: string, defaults: T): T {
    try {
      const stored = localStorage.getItem(`mockway_${key}`);
      return stored ? JSON.parse(stored) : defaults;
    } catch {
      return defaults;
    }
  }

  private static setStored<T>(key: string, value: T): void {
    try {
      localStorage.setItem(`mockway_${key}`, JSON.stringify(value));
    } catch (e) {
      console.error("Storage error:", e);
    }
  }

  // Auth Users
  static getProfile(uid: string): UserProfile | null {
    const profiles = this.getStored<UserProfile[]>("profiles", []);
    return profiles.find((p) => p.uid === uid) || null;
  }

  static saveProfile(profile: UserProfile): void {
    const profiles = this.getStored<UserProfile[]>("profiles", []);
    const idx = profiles.findIndex((p) => p.uid === profile.uid);
    if (idx >= 0) {
      profiles[idx] = profile;
    } else {
      profiles.push(profile);
    }
    this.setStored("profiles", profiles);
  }

  // Mock Tests
  static getTests(): MockTest[] {
    return this.getStored<MockTest[]>("tests", INITIAL_TESTS);
  }

  static saveTest(test: MockTest): void {
    const tests = this.getTests();
    const idx = tests.findIndex((t) => t.id === test.id);
    if (idx >= 0) {
      tests[idx] = test;
    } else {
      tests.unshift(test); // add new at front
    }
    this.setStored("tests", tests);
  }

  static deleteTest(testId: string): void {
    const tests = this.getTests();
    this.setStored("tests", tests.filter((t) => t.id !== testId));
  }

  // Attempts
  static getAttempts(studentId?: string): TestAttempt[] {
    const attempts = this.getStored<TestAttempt[]>("attempts", []);
    if (studentId) {
      return attempts.filter((a) => a.studentId === studentId);
    }
    return attempts;
  }

  static saveAttempt(attempt: TestAttempt): void {
    const attempts = this.getStored<TestAttempt[]>("attempts", []);
    attempts.unshift(attempt);
    this.setStored("attempts", attempts);

    // Update Student Coins / Streak
    if (attempt.studentId) {
      const profile = this.getProfile(attempt.studentId);
      if (profile) {
        // Gain 50 coins for attempting, 100 extra if accuracy > 80%
        let coinsEarned = 50;
        if (attempt.accuracy >= 80) coinsEarned += 100;
        profile.coins += coinsEarned;
        
        // Ensure streak is updated
        const todayStr = new Date().toISOString().split("T")[0];
        if (profile.lastActiveDate !== todayStr) {
          profile.streak += 1;
          profile.lastActiveDate = todayStr;
        }

        // Add badges
        if (profile.streak >= 3 && !profile.badges.includes("Consistency Master")) {
          profile.badges.push("Consistency Master");
        }
        if (attempt.accuracy >= 90 && !profile.badges.includes("Sharp Shooter")) {
          profile.badges.push("Sharp Shooter");
        }
        if (profile.coins >= 500 && !profile.badges.includes("Coin Collector")) {
          profile.badges.push("Coin Collector");
        }

        this.saveProfile(profile);
      }
    }
  }

  // PDFs
  static getPDFs(): PDFDocument[] {
    return this.getStored<PDFDocument[]>("pdfs", INITIAL_PDFS);
  }

  static savePDF(pdf: PDFDocument): void {
    const pdfs = this.getPDFs();
    pdfs.unshift(pdf);
    this.setStored("pdfs", pdfs);
  }

  // Ebooks
  static getEbooks(): Ebook[] {
    return this.getStored<Ebook[]>("ebooks", INITIAL_EBOOKS);
  }

  static saveEbook(ebook: Ebook): void {
    const ebooks = this.getEbooks();
    ebooks.unshift(ebook);
    this.setStored("ebooks", ebooks);
  }

  // Blogs
  static getBlogs(): BlogPost[] {
    return this.getStored<BlogPost[]>("blogs", INITIAL_BLOGS);
  }

  static saveBlog(blog: BlogPost): void {
    const blogs = this.getBlogs();
    blogs.unshift(blog);
    this.setStored("blogs", blogs);
  }

  // Current Affairs
  static getCurrentAffairs(): CurrentAffair[] {
    return this.getStored<CurrentAffair[]>("current_affairs", INITIAL_CURRENT_AFFAIRS);
  }

  static saveCurrentAffair(ca: CurrentAffair): void {
    const affairs = this.getCurrentAffairs();
    affairs.unshift(ca);
    this.setStored("current_affairs", affairs);
  }

  // Purchases
  static getPurchasedIds(uid: string): string[] {
    return this.getStored<string[]>(`purchased_${uid}`, []);
  }

  static purchaseItem(uid: string, itemId: string): void {
    const ids = this.getPurchasedIds(uid);
    if (!ids.includes(itemId)) {
      ids.push(itemId);
      this.setStored(`purchased_${uid}`, ids);
    }
  }

  // Bookmarks
  static getBookmarks(uid: string): string[] {
    return this.getStored<string[]>(`bookmarks_${uid}`, []);
  }

  static toggleBookmark(uid: string, itemId: string): boolean {
    const list = this.getBookmarks(uid);
    const idx = list.indexOf(itemId);
    let bookmarked = false;
    if (idx >= 0) {
      list.splice(idx, 1);
    } else {
      list.push(itemId);
      bookmarked = true;
    }
    this.setStored(`bookmarks_${uid}`, list);
    return bookmarked;
  }
}
