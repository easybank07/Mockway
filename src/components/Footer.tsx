import React, { useState, useEffect } from "react";
import { useApp } from "../context/AppContext";
import { Trophy, Mail, ArrowUp, Send, MessageCircle, ExternalLink, ShieldCheck } from "lucide-react";

export const Footer: React.FC = () => {
  const { navigateTo, showToast, cmsSettings } = useApp();
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [emailInput, setEmailInput] = useState("");

  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 400);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleBackToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput) return;
    showToast("Subscribed successfully to MockWay newsletter!", "success");
    setEmailInput("");
  };

  const handleFloatingClick = (type: "telegram" | "whatsapp") => {
    showToast(`Redirecting to MockWay's official ${type === "telegram" ? "Telegram Channel" : "WhatsApp Helpline"}...`, "info");
  };

  return (
    <>
      <footer id="main-footer" className="bg-slate-900 text-slate-400 border-t border-slate-800 pb-20 sm:pb-8 pt-16 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          
          {/* Logo Column */}
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigateTo("home")}>
              <div className="flex items-center justify-center h-10 w-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 text-white shadow-md shadow-indigo-600/20">
                <Trophy className="h-5 w-5" />
              </div>
              <span className="text-lg font-bold tracking-tight text-white">
                {cmsSettings?.websiteSettings?.name || "MockWay"}
              </span>
            </div>
            <p className="text-xs leading-relaxed text-slate-400 font-medium">
              {cmsSettings?.websiteSettings?.name || "MockWay"} is India's premium bilingual exam portal engineered with ultra-speed testing engines, comprehensive ebooks, current affairs summaries, and dedicated PDF vaults.
            </p>
            <div className="flex gap-3 mt-2">
              <button 
                onClick={() => handleFloatingClick("telegram")}
                className="h-8 w-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Join telegram channel"
              >
                <Send className="h-4 w-4" />
              </button>
              <button 
                onClick={() => handleFloatingClick("whatsapp")}
                className="h-8 w-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Contact helpline"
              >
                <MessageCircle className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Quick Exam Channels */}
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Exam Pathways</h3>
            <ul className="space-y-2 text-xs">
              <li>
                <button onClick={() => navigateTo("tests")} className="hover:text-indigo-400 transition-colors flex items-center gap-1.5 font-semibold">
                  SSC CGL & CHSL Mocks <ExternalLink className="h-3 w-3" />
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo("tests")} className="hover:text-indigo-400 transition-colors flex items-center gap-1.5 font-semibold">
                  SBI & IBPS Bank PO <ExternalLink className="h-3 w-3" />
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo("tests")} className="hover:text-indigo-400 transition-colors flex items-center gap-1.5 font-semibold">
                  UPSC CSE Prelims CSAT <ExternalLink className="h-3 w-3" />
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo("tests")} className="hover:text-indigo-400 transition-colors flex items-center gap-1.5 font-semibold">
                  Railways RRB NTPC Portal <ExternalLink className="h-3 w-3" />
                </button>
              </li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Study Vault</h3>
            <ul className="space-y-2 text-xs font-semibold">
              <li>
                <button onClick={() => navigateTo("pdfs")} className="hover:text-indigo-400 transition-colors">
                  Current Affairs PDFs
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo("ebooks")} className="hover:text-indigo-400 transition-colors">
                  Topper's Smart Ebooks
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo("current-affairs")} className="hover:text-indigo-400 transition-colors">
                  Daily General Knowledge
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo("blog")} className="hover:text-indigo-400 transition-colors">
                  Strategy Articles & Blogs
                </button>
              </li>
            </ul>
          </div>

          {/* Newsletter Column */}
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Topper's Circle</h3>
            <p className="text-xs text-slate-400 mb-4 leading-relaxed font-medium">
              Join 50,000+ aspirants. Receive daily free quizzes, PDF alerts, and high-yield study materials weekly.
            </p>
            <form onSubmit={handleSubscribe} className="space-y-2">
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                <input
                  type="email"
                  required
                  placeholder="name@email.com"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  className="w-full pl-10 pr-3 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-xs font-medium text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-xs shadow-md shadow-indigo-600/10 active:scale-98 transition-all"
              >
                Subscribe Now
              </button>
            </form>
          </div>
        </div>

        {/* Footer Bottom */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 border-t border-slate-800/60 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500">
          <p>{cmsSettings?.websiteSettings?.footer || "© 2026 MockWay Exam Prep Inc. All rights reserved."}</p>
          <div className="flex items-center gap-4 font-bold">
            <span className="hover:text-slate-400 cursor-pointer">Terms of Service</span>
            <span className="hover:text-slate-400 cursor-pointer">Privacy Policy</span>
            <div className="flex items-center gap-1 text-emerald-500 font-bold">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>SSL Secured & Verified</span>
            </div>
          </div>
        </div>
      </footer>

      {/* Floating Action Channels (Telegram & WhatsApp Helpline) */}
      <div className="fixed bottom-20 sm:bottom-6 right-6 z-30 flex flex-col gap-3">
        
        {/* Telegram Button */}
        <button
          onClick={() => handleFloatingClick("telegram")}
          className="flex items-center justify-center h-12 w-12 rounded-full bg-[#229ED9] text-white shadow-xl hover:scale-110 active:scale-95 transition-transform cursor-pointer group relative"
          aria-label="Telegram support"
        >
          <Send className="h-5 w-5 fill-white" />
          <span className="absolute right-14 bg-slate-900 text-white text-[10px] font-bold py-1 px-2.5 rounded-lg whitespace-nowrap shadow-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none">
            Join Telegram
          </span>
        </button>

        {/* WhatsApp Button */}
        <button
          onClick={() => handleFloatingClick("whatsapp")}
          className="flex items-center justify-center h-12 w-12 rounded-full bg-[#25D366] text-white shadow-xl hover:scale-110 active:scale-95 transition-transform cursor-pointer group relative"
          aria-label="WhatsApp helpline"
        >
          <MessageCircle className="h-5 w-5 fill-white" />
          <span className="absolute right-14 bg-slate-900 text-white text-[10px] font-bold py-1 px-2.5 rounded-lg whitespace-nowrap shadow-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none">
            WhatsApp Help
          </span>
        </button>

        {/* Back To Top Button */}
        {showBackToTop && (
          <button
            onClick={handleBackToTop}
            className="flex items-center justify-center h-10 w-10 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white shadow-xl hover:scale-110 active:scale-95 transition-transform cursor-pointer animate-scale-up"
            aria-label="Back to top"
          >
            <ArrowUp className="h-5 w-5" />
          </button>
        )}
      </div>
    </>
  );
};
