import React, { useState, useEffect, useRef } from "react";
import { useApp } from "../context/AppContext";
import { AuthDialog } from "./AuthDialog";
import { 
  Sun, Moon, Search, LogIn, LogOut, Menu, X, 
  BookOpen, Trophy, FileText, LayoutDashboard, User, 
  Flame, Calendar, Sparkles, ChevronDown, Award
} from "lucide-react";
import { MockWayDB } from "../data";

export const Header: React.FC = () => {
  const { 
    theme, toggleTheme, user, logout, currentScreen, navigateTo,
    searchQuery, setSearchQuery, showToast, cmsSettings, tests
  } = useApp();

  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isMegaOpen, setIsMegaOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [searchSuggestions, setSearchSuggestions] = useState<{ id: string; title: string; type: string }[]>([]);

  const profileRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  // Close menus on click outside
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setIsProfileOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Compute search suggestions
  useEffect(() => {
    if (searchQuery.trim().length < 2) {
      setSearchSuggestions([]);
      return;
    }

    const query = searchQuery.toLowerCase();
    const suggestions: { id: string; title: string; type: string; item: any }[] = [];

    // Tests
    tests
      .filter(t => t.title.toLowerCase().includes(query) || t.subject.toLowerCase().includes(query))
      .slice(0, 3)
      .forEach(t => suggestions.push({ id: t.id, title: t.title, type: "test", item: t }));

    // PDFs
    MockWayDB.getPDFs()
      .filter(p => p.title.toLowerCase().includes(query))
      .slice(0, 2)
      .forEach(p => suggestions.push({ id: p.id, title: p.title, type: "pdf", item: p }));

    // Ebooks
    MockWayDB.getEbooks()
      .filter(e => e.title.toLowerCase().includes(query))
      .slice(0, 2)
      .forEach(e => suggestions.push({ id: e.id, title: e.title, type: "ebook", item: e }));

    // Blogs
    MockWayDB.getBlogs()
      .filter(b => b.title.toLowerCase().includes(query))
      .slice(0, 2)
      .forEach(b => suggestions.push({ id: b.id, title: b.title, type: "blog", item: b }));

    setSearchSuggestions(suggestions);
  }, [searchQuery]);

  const handleSuggestionClick = (s: any) => {
    setSearchQuery("");
    setSearchFocused(false);
    
    if (s.type === "test") {
      navigateTo("tests");
    } else if (s.type === "pdf") {
      navigateTo("pdfs");
    } else if (s.type === "ebook") {
      navigateTo("ebooks");
      // Trigger reading ebook if applicable
      const { readEbook } = useApp();
      try { readEbook(s.item); } catch {}
    } else if (s.type === "blog") {
      const { readBlog } = useApp();
      try { readBlog(s.item); } catch {}
    }
  };

  const menuItems = (cmsSettings?.navigationMenus || []).map(m => ({
    id: m.link,
    label: m.label,
    type: m.type,
    link: m.link,
    dropdownItems: m.dropdownItems
  })).filter(m => {
    if (m.id === "blog" && !cmsSettings?.featureToggles?.enableBlogs) return false;
    if (m.id === "current-affairs" && !cmsSettings?.featureToggles?.enableCurrentAffairs) return false;
    if (m.id === "pdfs" && !cmsSettings?.featureToggles?.enablePdfVault) return false;
    return true;
  });

  const handleNav = (screenId: string) => {
    navigateTo(screenId);
    setIsMobileMenuOpen(false);
  };

  const handleNavItemClick = (item: any) => {
    if (item.type === "external") {
      window.open(item.link, "_blank", "noopener,noreferrer");
    } else {
      navigateTo(item.id);
    }
    setIsMobileMenuOpen(false);
  };

  const activeNotices = cmsSettings?.notices?.filter(n => n.active) || [];

  return (
    <>
      {/* 35-Module Dynamic Notice Bar (Scrolling Marquee) */}
      {cmsSettings?.featureToggles?.enableNotices && activeNotices.length > 0 && (
        <div id="notice-scroller" className="w-full bg-slate-900 text-white border-b border-slate-800 text-[11px] font-bold py-2 overflow-hidden relative z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
            <span className="bg-amber-500 text-slate-950 font-extrabold px-2 py-0.5 rounded text-[9px] uppercase tracking-wider shrink-0 mr-3 animate-pulse">
              Latest
            </span>
            <div className="flex-1 overflow-hidden relative h-4">
              <div className="absolute whitespace-nowrap animate-marquee flex gap-12 text-slate-200">
                {activeNotices.map((notice) => (
                  <span key={notice.id} className="inline-block hover:text-amber-400 transition-colors">
                    {notice.content}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mega Header */}
      <header className="sticky top-0 z-40 w-full border-b border-slate-100 dark:border-slate-800 bg-white/85 dark:bg-slate-900/85 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          
          {/* Brand Logo */}
          <div 
            onClick={() => handleNav("home")} 
            className="flex items-center gap-2 cursor-pointer group"
          >
            <div className="flex items-center justify-center h-10 w-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 text-white shadow-md shadow-indigo-600/20 group-hover:scale-105 transition-transform">
              <Trophy className="h-5 w-5" />
            </div>
            <div className="flex flex-col">
              <span className="text-lg font-bold tracking-tight text-slate-900 dark:text-white leading-none">
                {cmsSettings?.websiteSettings?.name || "MockWay"}
              </span>
              <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 tracking-widest uppercase mt-0.5">
                Bilingual Portal
              </span>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1">
            {menuItems.map((item) => {
              const active = currentScreen === item.id || 
                             (item.id === "blog" && currentScreen === "blog-read") ||
                             (item.id === "ebooks" && currentScreen === "ebook-read");
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavItemClick(item)}
                  className={`px-3 py-2 text-sm font-semibold rounded-xl transition-all flex items-center gap-1.5 ${
                    active
                      ? "bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400"
                      : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800/40"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}

            {/* Mega Menu Toggle */}
            <div className="relative">
              <button
                onClick={() => setIsMegaOpen(!isMegaOpen)}
                className="px-3 py-2 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/40 flex items-center gap-1"
              >
                Exams <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${isMegaOpen ? "rotate-180" : ""}`} />
              </button>

              {/* Mega Dropdown */}
              {isMegaOpen && (
                <div 
                  onMouseLeave={() => setIsMegaOpen(false)}
                  className="absolute left-0 mt-2 w-72 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-xl p-4 grid grid-cols-1 gap-2 animate-fade-in"
                >
                  <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest px-2 pb-1 border-b border-slate-50 dark:border-slate-800">
                    Popular Exam Channels
                  </p>
                  <button onClick={() => { handleNav("tests"); setIsMegaOpen(false); }} className="flex flex-col text-left p-2 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl transition-all">
                    <span className="text-sm font-bold text-slate-800 dark:text-slate-200">SSC Exams</span>
                    <span className="text-xs text-slate-400">CGL, CHSL, MTS, GD Constable</span>
                  </button>
                  <button onClick={() => { handleNav("tests"); setIsMegaOpen(false); }} className="flex flex-col text-left p-2 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl transition-all">
                    <span className="text-sm font-bold text-slate-800 dark:text-slate-200">Banking & Insurance</span>
                    <span className="text-xs text-slate-400">SBI PO, IBPS Clerk, RRB Office Assistant</span>
                  </button>
                  <button onClick={() => { handleNav("tests"); setIsMegaOpen(false); }} className="flex flex-col text-left p-2 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl transition-all">
                    <span className="text-sm font-bold text-slate-800 dark:text-slate-200">UPSC Exams</span>
                    <span className="text-xs text-slate-400">Civil Services, CSAT Practice Mock</span>
                  </button>
                </div>
              )}
            </div>
          </nav>

          {/* Search Box */}
          <div ref={searchRef} className="relative flex-1 max-w-xs md:max-w-sm hidden sm:block">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search tests, ebooks, pdfs..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setSearchFocused(true)}
                className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white dark:focus:bg-slate-900 text-xs font-medium"
              />
            </div>

            {/* Suggestions Overlay */}
            {searchFocused && searchSuggestions.length > 0 && (
              <div className="absolute left-0 right-0 mt-2 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-2xl p-2 z-50 max-h-80 overflow-y-auto">
                <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 px-3 py-1 uppercase tracking-wider">
                  Suggestions Found ({searchSuggestions.length})
                </p>
                {searchSuggestions.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => handleSuggestionClick(s)}
                    className="w-full text-left p-2 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl flex items-center gap-2.5 transition-all"
                  >
                    <span className="px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wide bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400">
                      {s.type}
                    </span>
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 truncate flex-1">
                      {s.title}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Action Widgets */}
          <div className="flex items-center gap-2">
            
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2.5 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800/40 rounded-xl transition-colors cursor-pointer"
              aria-label="Toggle theme mode"
            >
              {theme === "dark" ? <Sun className="h-5 w-5 text-amber-400" /> : <Moon className="h-5 w-5" />}
            </button>

            {/* Profile Dropdown or Login */}
            {user ? (
              <div ref={profileRef} className="relative">
                <button
                  onClick={() => setIsProfileOpen(!isProfileOpen)}
                  className="flex items-center gap-1.5 p-1 px-2.5 bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-100 dark:border-slate-800 rounded-2xl transition-colors"
                >
                  {/* Coin Widget */}
                  {user.role === "student" && (
                    <div className="flex items-center gap-1 bg-amber-500/10 text-amber-600 dark:text-amber-400 px-2 py-0.5 rounded-lg text-xs font-bold mr-1">
                      <Sparkles className="h-3 w-3 fill-amber-400 text-amber-400" />
                      <span>{user.coins}</span>
                    </div>
                  )}

                  {/* Active Streak Widget */}
                  {user.role === "student" && user.streak > 0 && (
                    <div className="flex items-center gap-0.5 text-orange-500 px-1 py-0.5 rounded-lg text-xs font-bold mr-1" title={`${user.streak} Days active streak`}>
                      <Flame className="h-3.5 w-3.5 fill-orange-500 text-orange-500" />
                      <span>{user.streak}</span>
                    </div>
                  )}

                  <div className="h-7 w-7 rounded-full bg-indigo-100 dark:bg-indigo-950 flex items-center justify-center text-indigo-700 dark:text-indigo-400 font-bold text-xs shadow-inner">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <ChevronDown className={`h-3 w-3 text-slate-400 transition-transform ${isProfileOpen ? "rotate-180" : ""}`} />
                </button>

                {/* Dropdown Box */}
                {isProfileOpen && (
                  <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl shadow-2xl p-4 z-50 animate-scale-up">
                    <div className="pb-3 border-b border-slate-100 dark:border-slate-800 text-center">
                      <div className="h-12 w-12 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-base mx-auto mb-2 shadow-lg">
                        {user.name.charAt(0).toUpperCase()}
                      </div>
                      <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{user.name}</p>
                      <p className="text-xs text-slate-400 dark:text-slate-500 truncate mt-0.5">{user.email}</p>
                      <span className="inline-block px-2.5 py-0.5 bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 text-[10px] font-bold rounded-full uppercase mt-2">
                        {user.role} Portal
                      </span>
                    </div>

                    <div className="py-2 space-y-1.5">
                      {user.role === "admin" ? (
                        <button
                          onClick={() => { handleNav("admin"); setIsProfileOpen(false); }}
                          className="w-full text-left p-2.5 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2"
                        >
                          <LayoutDashboard className="h-4 w-4 text-slate-400" />
                          Admin Console
                        </button>
                      ) : (
                        <button
                          onClick={() => { handleNav("student"); setIsProfileOpen(false); }}
                          className="w-full text-left p-2.5 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2"
                        >
                          <User className="h-4 w-4 text-slate-400" />
                          My Student Room
                        </button>
                      )}
                    </div>

                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                      <button
                        onClick={() => { logout(); setIsProfileOpen(false); }}
                        className="w-full text-left p-2.5 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-xl text-xs font-bold flex items-center gap-2 transition-colors"
                      >
                        <LogOut className="h-4 w-4" />
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={() => setIsAuthOpen(true)}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-600/20 active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <LogIn className="h-4 w-4" />
                <span>Portal Login</span>
              </button>
            )}

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/40 rounded-xl transition-colors cursor-pointer"
              aria-label="Toggle mobile menu"
            >
              {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Dropdown */}
        {isMobileMenuOpen && (
          <div className="lg:hidden bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 py-3 px-4 flex flex-col gap-1.5 max-h-[80vh] overflow-y-auto animate-fade-in">
            {/* Search (in mobile menu) */}
            <div className="relative mb-2">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white placeholder-slate-400 text-xs font-medium"
              />
            </div>

            {menuItems.map((item) => {
              const active = currentScreen === item.id || 
                             (item.id === "blog" && currentScreen === "blog-read") ||
                             (item.id === "ebooks" && currentScreen === "ebook-read");
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavItemClick(item)}
                  className={`w-full text-left p-3 text-sm font-semibold rounded-xl flex items-center gap-2.5 transition-colors ${
                    active
                      ? "bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400"
                      : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  <div className="h-2 w-2 rounded-full bg-slate-400" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </header>

      {/* Sticky Mobile Bottom Navigation - Highly Premium UI Accent */}
      <div id="sticky-bottom-nav" className="sm:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-slate-900/95 border-t border-slate-100 dark:border-slate-800/80 backdrop-blur-md px-3 py-1 flex items-center justify-around shadow-[0_-5px_15px_rgba(0,0,0,0.05)] pb-safe">
        <button
          onClick={() => navigateTo("home")}
          className={`flex flex-col items-center justify-center p-1.5 rounded-xl transition-all ${
            currentScreen === "home" ? "text-indigo-600 dark:text-indigo-400" : "text-slate-400 hover:text-slate-600"
          }`}
        >
          <BookOpen className="h-5 w-5" />
          <span className="text-[10px] font-bold mt-0.5">Home</span>
        </button>
        <button
          onClick={() => navigateTo("tests")}
          className={`flex flex-col items-center justify-center p-1.5 rounded-xl transition-all ${
            currentScreen === "tests" ? "text-indigo-600 dark:text-indigo-400" : "text-slate-400 hover:text-slate-600"
          }`}
        >
          <Trophy className="h-5 w-5" />
          <span className="text-[10px] font-bold mt-0.5">Mocks</span>
        </button>
        <button
          onClick={() => navigateTo("pdfs")}
          className={`flex flex-col items-center justify-center p-1.5 rounded-xl transition-all ${
            currentScreen === "pdfs" ? "text-indigo-600 dark:text-indigo-400" : "text-slate-400 hover:text-slate-600"
          }`}
        >
          <FileText className="h-5 w-5" />
          <span className="text-[10px] font-bold mt-0.5">PDFs</span>
        </button>
        <button
          onClick={() => navigateTo("ebooks")}
          className={`flex flex-col items-center justify-center p-1.5 rounded-xl transition-all ${
            currentScreen === "ebooks" ? "text-indigo-600 dark:text-indigo-400" : "text-slate-400 hover:text-slate-600"
          }`}
        >
          <BookOpen className="h-5 w-5" />
          <span className="text-[10px] font-bold mt-0.5">Ebooks</span>
        </button>
        <button
          onClick={() => {
            if (user) {
              navigateTo(user.role === "admin" ? "admin" : "student");
            } else {
              setIsAuthOpen(true);
            }
          }}
          className={`flex flex-col items-center justify-center p-1.5 rounded-xl transition-all ${
            currentScreen === "student" || currentScreen === "admin" ? "text-indigo-600 dark:text-indigo-400" : "text-slate-400 hover:text-slate-600"
          }`}
        >
          <User className="h-5 w-5" />
          <span className="text-[10px] font-bold mt-0.5">{user ? "My Room" : "Login"}</span>
        </button>
      </div>

      {/* Auth Modal */}
      <AuthDialog isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />
    </>
  );
};
