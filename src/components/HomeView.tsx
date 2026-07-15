import React, { useState } from "react";
import { useApp } from "../context/AppContext";
import { MockWayDB } from "../data";
import { MockTest, BlogPost, Ebook } from "../types";
import { 
  Trophy, BookOpen, Clock, FileText, ChevronRight, CheckCircle2,
  Users, Sparkles, Send, Award, HelpCircle, ArrowRight, Star, GraduationCap, ShieldAlert
} from "lucide-react";

export const HomeView: React.FC = () => {
  const { startTest, readBlog, readEbook, navigateTo, user, showToast, cmsSettings, tests } = useApp();
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

  const pdfs = MockWayDB.getPDFs();
  const ebooks = MockWayDB.getEbooks();
  const blogs = MockWayDB.getBlogs();
  const currentAffairs = MockWayDB.getCurrentAffairs();

  const categories = ["All", "SSC Exams", "Banking & Insurance", "UPSC Exams"];

  const filteredTests = activeCategory === "All" 
    ? tests 
    : tests.filter(t => t.category === activeCategory);

  const liveTests = tests.filter(t => t.isLive);

  // Default Fallback FAQs if not configured in CMS
  const defaultFaqs = [
    {
      q: "What is the coin reward system in MockWay?",
      a: "For every mock test you attempt, you earn 50 Coins. If you score with an accuracy of 80% or more, you get an extra 100 Coins! These coins can be used to unlock premium study materials, mindmaps, and specialized ebooks from our library."
    },
    {
      q: "Are mock tests bilingual in Hindi & English?",
      a: "Yes! Every single mock test on MockWay is fully bilingual. You can switch between English and Hindi translations instantly at any point during your test with a single click."
    },
    {
      q: "Does MockWay support anti-cheat and copy protection?",
      a: "Absolutely. Our secure testing engine disables right-clicks, prevents copying of questions, handles fullscreen tracking, and automatically registers screen switches or browser tab changes. If a student attempts to switch tabs more than 3 times, their test is auto-submitted instantly to maintain strict integrity."
    }
  ];

  // Dynamic rendering of homebuilder sections
  const homepageSections = cmsSettings?.homepageSections || [];
  const activeSections = [...homepageSections]
    .filter(s => !s.hidden)
    .sort((a, b) => (a.order || 0) - (b.order || 0));

  const handleButtonClick = (btn: any) => {
    if (btn.link === "telegram") {
      showToast("Redirecting to Official Telegram channel...", "info");
    } else {
      navigateTo(btn.link);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-16 animate-fade-in">
      {activeSections.map((section) => {
        switch (section.type) {
          case "hero":
            return (
              <section 
                key={section.id} 
                id="hero-banner" 
                className="relative overflow-hidden rounded-3xl bg-slate-950 text-white p-8 md:p-12 lg:p-16 flex flex-col lg:flex-row items-center gap-10 shadow-2xl border border-slate-800"
              >
                {/* Background Gradients */}
                <div className="absolute top-0 right-0 -mr-24 -mt-24 w-96 h-96 bg-indigo-600/25 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute bottom-0 left-0 -ml-24 -mb-24 w-96 h-96 bg-violet-600/20 rounded-full blur-3xl pointer-events-none" />

                {/* Hero Copy */}
                <div className="flex-1 space-y-6 z-10 text-center lg:text-left">
                  <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 border border-white/15 rounded-full text-indigo-300 text-xs font-bold uppercase tracking-wider backdrop-blur-md">
                    <Sparkles className="h-3.5 w-3.5 fill-indigo-400 text-indigo-400" />
                    <span>2026 Toppers Choice Portal</span>
                  </div>
                  
                  <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight leading-none bg-clip-text bg-gradient-to-r from-white via-indigo-100 to-indigo-300">
                    {section.title}
                  </h1>

                  <p className="text-sm md:text-base text-slate-300 max-w-xl mx-auto lg:mx-0 leading-relaxed font-medium">
                    {section.subtitle}
                  </p>

                  {/* Call to Actions */}
                  <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
                    {section.buttons && section.buttons.length > 0 ? (
                      section.buttons.map((btn: any) => (
                        <button 
                          key={btn.id}
                          onClick={() => handleButtonClick(btn)}
                          className={`w-full sm:w-auto px-8 py-4 ${btn.color || 'bg-indigo-600'} hover:opacity-90 text-white font-bold rounded-2xl shadow-lg active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer text-sm`}
                        >
                          <span>{btn.text}</span>
                          <ArrowRight className="h-4 w-4" />
                        </button>
                      ))
                    ) : (
                      <>
                        <button 
                          onClick={() => navigateTo("tests")}
                          className="w-full sm:w-auto px-8 py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl shadow-lg shadow-indigo-600/30 active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer text-sm"
                        >
                          <span>Explore Mock Tests</span>
                          <ArrowRight className="h-4 w-4" />
                        </button>
                        <button 
                          onClick={() => navigateTo("pdfs")}
                          className="w-full sm:w-auto px-8 py-4 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold rounded-2xl border border-slate-700 active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer text-sm"
                        >
                          <span>Download PDFs</span>
                          <FileText className="h-4 w-4" />
                        </button>
                      </>
                    )}
                  </div>

                  {/* Social Proof Stats */}
                  <div className="grid grid-cols-3 gap-4 pt-6 border-t border-white/5 max-w-md mx-auto lg:mx-0">
                    <div>
                      <p className="text-2xl font-bold text-white leading-none">100K+</p>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wide mt-1">Tests Attempted</p>
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-indigo-400 leading-none">99.8%</p>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wide mt-1">Satisfaction Rate</p>
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-emerald-400 leading-none">50K+</p>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wide mt-1">Ebooks Unlocked</p>
                    </div>
                  </div>
                </div>

                {/* Hero Visual Mockup */}
                <div className="flex-1 w-full max-w-md lg:max-w-none relative z-10 flex items-center justify-center">
                  <div className="w-full bg-slate-900/60 border border-slate-800 p-6 rounded-3xl shadow-3xl backdrop-blur-md space-y-4 max-w-sm sm:max-w-md">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                      <div className="flex items-center gap-2">
                        <div className="h-3 w-3 rounded-full bg-rose-500" />
                        <div className="h-3 w-3 rounded-full bg-amber-500" />
                        <div className="h-3 w-3 rounded-full bg-emerald-500" />
                      </div>
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">MockWay Live Engine v2.6</span>
                    </div>

                    {/* Test Engine card design preview */}
                    <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800/80 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="px-2 py-0.5 rounded text-[9px] font-bold uppercase bg-rose-500/15 text-rose-400 border border-rose-500/20">
                          LIVE TEST CHANNELS
                        </span>
                        <span className="text-[10px] font-mono text-slate-400 flex items-center gap-1 font-bold">
                          <Clock className="h-3 w-3 text-indigo-400" /> 19:42 left
                        </span>
                      </div>
                      <p className="text-xs font-bold text-white leading-normal">
                        Q4. व्यंजक 23^24 * 34^25 * 56^26 का इकाई अंक क्या है?
                      </p>
                      <div className="space-y-2 pt-1">
                        {["A) 2", "B) 4 [Selected]", "C) 6", "D) 8"].map((option, idx) => (
                          <div 
                            key={idx} 
                            className={`p-2 rounded-xl text-[10px] font-bold border transition-colors ${
                              idx === 1 
                                ? "bg-indigo-500/20 border-indigo-500 text-indigo-300" 
                                : "bg-slate-900 border-slate-800 text-slate-400"
                            }`}
                          >
                            {option}
                          </div>
                        ))}
                      </div>
                    </div>
                    
                    {/* Quick Promo Widget */}
                    <div className="flex items-center gap-3 p-3 bg-indigo-500/10 border border-indigo-500/20 rounded-2xl">
                      <div className="h-8 w-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold text-xs flex-shrink-0">
                        Hi
                      </div>
                      <div className="flex-1">
                        <p className="text-[11px] font-bold text-slate-200">Bilingual Support Enabled</p>
                        <p className="text-[9px] text-slate-400">Read questions in English or Hindi instantly</p>
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            );

          case "categories":
            return (
              <section key={section.id} id="categories-grid" className="space-y-6">
                <div className="text-center md:text-left">
                  <h2 className="text-2xl font-bold tracking-tight text-slate-950 dark:text-white">
                    {section.title}
                  </h2>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 font-medium">
                    {section.subtitle}
                  </p>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {(section.cards && section.cards.length > 0 ? section.cards : [
                    { id: "cat1", title: "SSC Exams", desc: "CGL, CHSL, MTS", subtitle: "14 Mocks", link: "tests" },
                    { id: "cat2", title: "Banking & Insurance", desc: "SBI, IBPS PO", subtitle: "8 Mocks", link: "tests" },
                    { id: "cat3", title: "UPSC Exams", desc: "Civil Services CSAT", subtitle: "12 Mocks", link: "tests" },
                    { id: "cat4", title: "Railways", desc: "NTPC, Group D", subtitle: "6 Mocks", link: "tests" }
                  ]).map((cat: any, idx: number) => {
                    const colors = [
                      "from-blue-500 to-indigo-600",
                      "from-amber-500 to-orange-600",
                      "from-emerald-500 to-teal-600",
                      "from-rose-500 to-red-600"
                    ];
                    return (
                      <div 
                        key={cat.id || idx}
                        onClick={() => { setActiveCategory(cat.title === "Railways" ? "All" : cat.title); navigateTo(cat.link || "tests"); }}
                        className="group p-5 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-2xl shadow-sm hover:shadow-xl hover:border-indigo-500/25 transition-all duration-300 cursor-pointer text-center md:text-left flex flex-col items-center md:items-start"
                      >
                        <div className={`h-10 w-10 rounded-xl bg-gradient-to-br ${colors[idx % colors.length]} text-white flex items-center justify-center shadow-lg mb-4`}>
                          <GraduationCap className="h-5 w-5" />
                        </div>
                        <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                          {cat.title}
                        </h3>
                        <p className="text-[10px] text-slate-400 mt-1 font-bold">{cat.desc}</p>
                        <span className="text-[10px] font-bold px-2 py-0.5 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-800 text-slate-500 dark:text-slate-400 rounded-full mt-3 group-hover:bg-indigo-50 dark:group-hover:bg-indigo-950/40 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                          {cat.subtitle}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </section>
            );

          case "live-tests":
            return liveTests.length > 0 ? (
              <section key={section.id} id="live-tests" className="space-y-6">
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="relative flex h-3 w-3">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-3 w-3 bg-rose-500"></span>
                    </span>
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                      {section.title || "Live Mock Challenges"}
                    </h2>
                  </div>
                  <button onClick={() => navigateTo("tests")} className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1">
                    <span>View All Challenges</span> <ChevronRight className="h-4 w-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {liveTests.map((t) => (
                    <div 
                      key={t.id} 
                      className="p-6 bg-gradient-to-br from-white to-slate-50/50 dark:from-slate-900 dark:to-slate-900/60 border border-slate-100 dark:border-slate-800/80 rounded-3xl shadow-sm relative overflow-hidden flex flex-col justify-between h-56"
                    >
                      <div className="absolute top-0 right-0 w-24 h-24 bg-rose-500/5 rounded-full blur-xl" />
                      
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 px-2.5 py-1 rounded-full border border-rose-100 dark:border-rose-900/30 uppercase tracking-widest">
                            Active Challenge
                          </span>
                          <span className="text-[11px] font-mono font-bold text-slate-500 flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5 text-indigo-500" /> {t.durationMinutes} Mins
                          </span>
                        </div>
                        
                        <h3 className="text-base font-bold text-slate-900 dark:text-white leading-tight">
                          {t.title}
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                          {t.description}
                        </p>
                      </div>

                      <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
                        <div className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                          Marks: <span className="font-bold text-slate-800 dark:text-slate-200">{t.totalMarks}</span>
                        </div>
                        <button
                          onClick={() => startTest(t)}
                          className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl shadow-lg shadow-rose-600/10 active:scale-95 transition-all text-xs cursor-pointer"
                        >
                          Attempt Live Challenge
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ) : null;

          case "popular-tests":
            return (
              <section key={section.id} id="popular-tests" className="space-y-6">
                <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                  <div>
                    <h2 className="text-2xl font-bold tracking-tight text-slate-950 dark:text-white">
                      {section.title}
                    </h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 font-medium">
                      {section.subtitle}
                    </p>
                  </div>

                  <div className="flex bg-slate-100 dark:bg-slate-800/80 p-1 rounded-2xl w-full md:w-auto overflow-x-auto">
                    {categories.map((cat) => (
                      <button
                        key={cat}
                        onClick={() => setActiveCategory(cat)}
                        className={`px-4 py-2 text-xs font-bold rounded-xl transition-all whitespace-nowrap ${
                          activeCategory === cat
                            ? "bg-white dark:bg-slate-700 text-slate-950 dark:text-white shadow-sm"
                            : "text-slate-500 dark:text-slate-400 hover:text-slate-800"
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredTests.map((test) => (
                    <div 
                      key={test.id} 
                      id={`test-card-${test.id}`}
                      className="p-5 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-3xl shadow-sm hover:shadow-xl hover:border-indigo-500/25 transition-all flex flex-col justify-between h-64"
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${
                            test.isFree 
                              ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/20" 
                              : "bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/20"
                          }`}>
                            {test.isFree ? "Free Attempt" : "Premium"}
                          </span>
                          
                          <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                            test.difficulty === "Easy" ? "bg-emerald-50 text-emerald-600" :
                            test.difficulty === "Medium" ? "bg-amber-50 text-amber-600" :
                            "bg-rose-50 text-rose-600"
                          }`}>
                            {test.difficulty}
                          </span>
                        </div>

                        <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 line-clamp-1">
                          {test.title}
                        </h3>
                        <p className="text-xs text-slate-400 dark:text-slate-500 line-clamp-3 leading-relaxed">
                          {test.description}
                        </p>
                      </div>

                      <div className="pt-4 border-t border-slate-50 dark:border-slate-800 flex items-center justify-between">
                        <div className="space-y-0.5">
                          <p className="text-[10px] text-slate-400 font-bold">Questions: {test.questionsCount}</p>
                          <p className="text-[10px] text-slate-400 font-bold">Duration: {test.durationMinutes} Mins</p>
                        </div>
                        <button
                          onClick={() => startTest(test)}
                          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs active:scale-95 transition-all cursor-pointer"
                        >
                          Start Test
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            );

          case "pdf-ebook":
            return (
              <section key={section.id} id="study-material-shelf" className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Latest PDFs */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
                    <h3 className="text-base font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                      <FileText className="h-5 w-5 text-indigo-500" />
                      <span>{section.title || "Latest Topper's PDF Vault"}</span>
                    </h3>
                    <button onClick={() => navigateTo("pdfs")} className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline">
                      View All PDFs
                    </button>
                  </div>

                  <div className="space-y-3">
                    {pdfs.slice(0, 3).map((pdf) => (
                      <div 
                        key={pdf.id}
                        className="p-4 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/85 rounded-2xl flex items-center justify-between gap-4 shadow-sm"
                      >
                        <div className="flex-1 min-w-0">
                          <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">{pdf.title}</h4>
                          <div className="flex items-center gap-3 text-[10px] text-slate-400 dark:text-slate-500 mt-1">
                            <span>{pdf.fileSize}</span>
                            <span>•</span>
                            <span>{pdf.category}</span>
                          </div>
                        </div>
                        <button 
                          onClick={() => navigateTo("pdfs")}
                          className="px-3.5 py-1.5 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg text-xs font-bold transition-all cursor-pointer"
                        >
                          Get PDF
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Latest Ebooks */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
                    <h3 className="text-base font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                      <BookOpen className="h-5 w-5 text-indigo-500" />
                      <span>Topper's Interactive Ebooks</span>
                    </h3>
                    <button onClick={() => navigateTo("ebooks")} className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline">
                      View All Ebooks
                    </button>
                  </div>

                  <div className="space-y-3">
                    {ebooks.slice(0, 2).map((eb) => (
                      <div 
                        key={eb.id}
                        className="p-4 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/85 rounded-2xl flex gap-4 items-center shadow-sm"
                      >
                        <img 
                          src={eb.coverImage} 
                          alt={eb.title} 
                          referrerPolicy="no-referrer"
                          className="h-14 w-11 object-cover rounded-md flex-shrink-0 shadow" 
                        />
                        <div className="flex-1 min-w-0">
                          <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">{eb.title}</h4>
                          <p className="text-[10px] text-slate-400 mt-0.5 truncate">Author: {eb.author}</p>
                          <button 
                            onClick={() => readEbook(eb)}
                            className="text-[11px] text-indigo-600 dark:text-indigo-400 font-bold hover:underline mt-2 inline-flex items-center gap-1"
                          >
                            <span>Read Now</span> <ArrowRight className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            );

          case "leaderboard":
            return (
              <section key={section.id} id="leaderboard-testimonials" className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Leaderboard Preview */}
                <div className="lg:col-span-1 bg-gradient-to-b from-indigo-950 to-indigo-900 border border-indigo-900 rounded-3xl p-6 text-white space-y-4 shadow-xl">
                  <div className="flex items-center justify-between pb-2 border-b border-white/10">
                    <h3 className="text-sm font-bold uppercase tracking-wider flex items-center gap-1.5 text-indigo-300">
                      <Award className="h-4 w-4 text-amber-400 fill-amber-400" />
                      <span>{section.title || "Weekly Hall of Fame"}</span>
                    </h3>
                    <span className="text-[10px] bg-indigo-500/25 px-2 py-0.5 rounded font-mono font-bold">LIVE STATS</span>
                  </div>

                  <div className="space-y-3">
                    {[
                      { rank: 1, name: "Pooja Sharma", score: "96.5%", coins: 480 },
                      { rank: 2, name: "Aditya Sen", score: "92.2%", coins: 390 },
                      { rank: 3, name: "Rahul Deshmukh", score: "89.0%", coins: 310 }
                    ].map((usr) => (
                      <div key={usr.rank} className="flex items-center justify-between p-2.5 bg-white/5 rounded-xl border border-white/5">
                        <div className="flex items-center gap-3">
                          <span className={`h-6 w-6 rounded-lg flex items-center justify-center text-xs font-bold ${
                            usr.rank === 1 ? "bg-amber-400 text-indigo-950" :
                            usr.rank === 2 ? "bg-slate-300 text-indigo-950" :
                            "bg-amber-600 text-white"
                          }`}>
                            {usr.rank}
                          </span>
                          <span className="text-xs font-bold text-indigo-100">{usr.name}</span>
                        </div>
                        <div className="text-right">
                          <p className="text-xs font-bold text-indigo-300">{usr.score}</p>
                          <p className="text-[9px] text-indigo-400 mt-0.5">{usr.coins} coins</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <button 
                    onClick={() => navigateTo("student")}
                    className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all mt-2"
                  >
                    Check My Ranking
                  </button>
                </div>

                {/* Client Testimonials */}
                <div className="lg:col-span-2 space-y-4">
                  <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200">
                    What Toppers Say About {cmsSettings?.websiteSettings?.name || "MockWay"}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {[
                      {
                        text: "The bilingual switching in MockWay is seamless. The accuracy indicators and topic analysis pinpointed exactly which math formulas I kept getting wrong.",
                        name: "Aniket Mehra",
                        exam: "SSC CGL 2025 Rank 144"
                      },
                      {
                        text: "I unlocked the quantitative shortcut PDF using my test-prep coins. The questions matched the exact pattern of the SBI PO exam perfectly.",
                        name: "Shreya Ghoshal",
                        exam: "SBI PO Candidate"
                      }
                    ].map((t, i) => (
                      <div key={i} className="p-5 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-2xl shadow-sm space-y-3">
                        <div className="flex text-amber-400 gap-0.5">
                          {[...Array(5)].map((_, i) => <Star key={i} className="h-3 w-3 fill-amber-400" />)}
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">"{t.text}"</p>
                        <div>
                          <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">{t.name}</h4>
                          <p className="text-[10px] text-indigo-600 dark:text-indigo-400 font-bold mt-0.5">{t.exam}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            );

          case "schema-faqs":
            return (
              <section key={section.id} id="schema-faqs" className="space-y-6 max-w-4xl mx-auto">
                <div className="text-center">
                  <h2 className="text-xl font-bold text-slate-950 dark:text-white flex items-center justify-center gap-1.5">
                    <HelpCircle className="h-5 w-5 text-indigo-500" />
                    <span>{section.title || "Frequently Asked Questions"}</span>
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-bold">
                    {section.subtitle || "Clear guidelines on mock examinations, bilingual capabilities, and coin payouts"}
                  </p>
                </div>

                <div className="space-y-2">
                  {defaultFaqs.map((faq, idx) => (
                    <div 
                      key={idx}
                      className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-2xl shadow-sm overflow-hidden"
                    >
                      <button
                        onClick={() => setExpandedFaq(expandedFaq === idx ? null : idx)}
                        className="w-full text-left p-4 flex items-center justify-between text-xs font-bold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                      >
                        <span>{faq.q}</span>
                        <ChevronRight className={`h-4 w-4 text-slate-400 transition-transform ${expandedFaq === idx ? "rotate-90 text-indigo-500" : ""}`} />
                      </button>
                      {expandedFaq === idx && (
                        <div className="px-4 pb-4 text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium border-t border-slate-50 dark:border-slate-800 pt-3">
                          {faq.a}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            );

          case "telegram":
            return (
              <section 
                key={section.id} 
                id="telegram-banner" 
                className="bg-indigo-650 rounded-3xl p-6 text-white text-center sm:text-left flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xl relative overflow-hidden"
              >
                <div className="absolute right-0 top-0 -mr-16 -mt-16 w-48 h-48 bg-white/5 rounded-full blur-2xl" />

                <div className="space-y-2">
                  <h3 className="text-lg font-bold flex items-center justify-center sm:justify-start gap-2">
                    <Send className="h-5 w-5 fill-white rotate-12" />
                    <span>{section.title}</span>
                  </h3>
                  <p className="text-xs text-indigo-100 max-w-xl font-medium">
                    {section.subtitle}
                  </p>
                </div>

                {section.buttons && section.buttons.length > 0 ? (
                  section.buttons.map((btn: any) => (
                    <button 
                      key={btn.id}
                      onClick={() => handleButtonClick(btn)}
                      className="px-6 py-3 bg-white text-indigo-700 hover:bg-indigo-50 rounded-2xl text-xs font-bold flex items-center gap-1.5 shadow-md active:scale-95 transition-all flex-shrink-0 cursor-pointer"
                    >
                      <span>{btn.text}</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  ))
                ) : (
                  <button 
                    onClick={() => showToast("Redirecting to Telegram...", "info")}
                    className="px-6 py-3 bg-white text-indigo-700 hover:bg-indigo-50 rounded-2xl text-xs font-bold flex items-center gap-1.5 shadow-md active:scale-95 transition-all flex-shrink-0 cursor-pointer"
                  >
                    <span>Subscribe Channel</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                )}
              </section>
            );

          case "custom":
            return (
              <section 
                key={section.id} 
                className="p-8 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl shadow-sm space-y-6"
              >
                <div className="text-center md:text-left space-y-1">
                  <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                    {section.title}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold">
                    {section.subtitle}
                  </p>
                </div>

                {section.cards && section.cards.length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {section.cards.map((card: any) => (
                      <div 
                        key={card.id}
                        className="p-5 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-2xl space-y-2"
                      >
                        <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                          {card.title}
                        </h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                          {card.desc}
                        </p>
                        {card.link && (
                          <button
                            onClick={() => navigateTo(card.link)}
                            className="text-[11px] text-indigo-600 font-bold hover:underline"
                          >
                            Read More
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {section.buttons && section.buttons.length > 0 && (
                  <div className="flex gap-3 justify-center md:justify-start">
                    {section.buttons.map((btn: any) => (
                      <button
                        key={btn.id}
                        onClick={() => handleButtonClick(btn)}
                        className={`px-4 py-2 ${btn.color || 'bg-indigo-600'} text-white text-xs font-bold rounded-xl`}
                      >
                        {btn.text}
                      </button>
                    ))}
                  </div>
                )}
              </section>
            );

          default:
            return null;
        }
      })}
    </div>
  );
};
