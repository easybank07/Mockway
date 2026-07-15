import React, { useState, useEffect } from "react";
import { useApp } from "../context/AppContext";
import { MockWayDB } from "../data";
import { PDFDocument, Ebook } from "../types";
import { 
  FileText, BookOpen, Search, Download, Bookmark, Sparkles, 
  ChevronLeft, ChevronRight, X, ArrowRight, Eye, ShieldCheck
} from "lucide-react";

export const EbooksPdfsView: React.FC = () => {
  const { 
    user, bookmarks, toggleBookmark, purchasedIds, buyPremiumItem, showToast, currentScreen
  } = useApp();

  const [activeMaterialTab, setActiveMaterialTab] = useState<"pdfs" | "ebooks">("pdfs");

  useEffect(() => {
    if (currentScreen === "pdfs") {
      setActiveMaterialTab("pdfs");
    } else if (currentScreen === "ebooks" || currentScreen === "ebook-read") {
      setActiveMaterialTab("ebooks");
    }
  }, [currentScreen]);
  const [filterCategory, setFilterCategory] = useState("All");
  const [searchWord, setSearchWord] = useState("");

  const pdfs = MockWayDB.getPDFs();
  const ebooks = MockWayDB.getEbooks();

  // Categories
  const categories = ["All", "Current Affairs", "Math Shortcuts", "History Mindmaps", "English Verbal", "Reasoning"];

  // Search Filters
  const filteredPdfs = pdfs.filter(p => {
    const matchesSearch = p.title.toLowerCase().includes(searchWord.toLowerCase()) || 
                          p.category.toLowerCase().includes(searchWord.toLowerCase());
    const matchesCat = filterCategory === "All" || p.category === filterCategory;
    return matchesSearch && matchesCat;
  });

  const filteredEbooks = ebooks.filter(eb => {
    const matchesSearch = eb.title.toLowerCase().includes(searchWord.toLowerCase()) || 
                          eb.category.toLowerCase().includes(searchWord.toLowerCase()) ||
                          eb.author.toLowerCase().includes(searchWord.toLowerCase());
    const matchesCat = filterCategory === "All" || eb.category === filterCategory;
    return matchesSearch && matchesCat;
  });

  // --- ACTIVE EBOOK READER STATES ---
  const [readingBook, setReadingBook] = useState<Ebook | null>(null);
  const [bookPage, setBookPage] = useState(0);

  const handleUnlockItem = (itemId: string, price: number, type: "PDF" | "Ebook") => {
    if (!user) {
      showToast(`Please sign in to unlock this premium ${type}!`, "warning");
      return;
    }
    const success = buyPremiumItem(itemId, price);
    if (success) {
      showToast(`Unlocked ${type} successfully. Enjoy reading!`, "success");
    }
  };

  const handleDownloadPdf = (pdf: PDFDocument) => {
    if (pdf.isPremium && !purchasedIds.includes(pdf.id) && (!user || user.role !== "admin")) {
      handleUnlockItem(pdf.id, 100, "PDF");
      return;
    }
    showToast(`Downloading: ${pdf.title}...`, "info");
    setTimeout(() => {
      showToast("Download Complete!", "success");
    }, 1200);
  };

  const handleOpenEbook = (eb: Ebook) => {
    if (eb.isPremium && !purchasedIds.includes(eb.id) && (!user || user.role !== "admin")) {
      handleUnlockItem(eb.id, 150, "Ebook");
      return;
    }
    setReadingBook(eb);
    setBookPage(0);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-8 animate-fade-in">
      
      {/* Title & Toggle Headers */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 pb-6 border-b border-slate-100 dark:border-slate-800">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            <BookOpen className="h-6 w-6 text-indigo-600" />
            <span>Digital Study Vault</span>
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 font-medium">
            Unlock premium topper mindmaps, study resources, and digital ebooks using earned coins
          </p>
        </div>

        {/* View Toggle */}
        <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl w-full md:w-auto">
          <button
            onClick={() => setActiveMaterialTab("pdfs")}
            className={`flex-1 md:flex-none px-6 py-2.5 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-2 ${
              activeMaterialTab === "pdfs"
                ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm"
                : "text-slate-500 dark:text-slate-400 hover:text-slate-800"
            }`}
          >
            <FileText className="h-4 w-4" />
            <span>Study PDFs</span>
          </button>
          <button
            onClick={() => setActiveMaterialTab("ebooks")}
            className={`flex-1 md:flex-none px-6 py-2.5 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-2 ${
              activeMaterialTab === "ebooks"
                ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm"
                : "text-slate-500 dark:text-slate-400 hover:text-slate-800"
            }`}
          >
            <BookOpen className="h-4 w-4" />
            <span>Smart Ebooks</span>
          </button>
        </div>
      </div>

      {/* Advanced Filter Box */}
      <div className="flex flex-col sm:flex-row items-center gap-4">
        {/* Search */}
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search material keyword..."
            value={searchWord}
            onChange={(e) => setSearchWord(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {/* Categories Bar */}
        <div className="flex overflow-x-auto gap-2 w-full sm:w-auto pb-1 sm:pb-0">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setFilterCategory(cat)}
              className={`px-3.5 py-2 text-[10px] font-bold rounded-full border transition-all shrink-0 uppercase tracking-wider ${
                filterCategory === cat
                  ? "bg-indigo-600 text-white border-indigo-600"
                  : "bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 text-slate-500 hover:bg-slate-50"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* RENDER BODY SWITCH */}

      {/* VIEW A: PDFs */}
      {activeMaterialTab === "pdfs" && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPdfs.map((pdf) => {
            const isPdfPremiumUnlocked = purchasedIds.includes(pdf.id) || (user && user.role === "admin");
            const isBookmarked = bookmarks.includes(pdf.id);

            return (
              <div 
                key={pdf.id}
                className="p-5 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl shadow-xs hover:shadow-lg transition-all flex flex-col justify-between h-52 relative"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">{pdf.category}</span>
                    <button 
                      onClick={() => toggleBookmark(pdf.id)}
                      className={`p-1.5 rounded-lg border hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors ${
                        isBookmarked ? "text-amber-500 border-amber-500/25 bg-amber-500/5" : "text-slate-400 border-slate-100 dark:border-slate-800"
                      }`}
                    >
                      <Bookmark className={`h-4.5 w-4.5 ${isBookmarked ? "fill-amber-500" : ""}`} />
                    </button>
                  </div>

                  <h3 className="text-xs font-extrabold text-slate-800 dark:text-slate-200 line-clamp-2">
                    {pdf.title}
                  </h3>
                  <p className="text-[10px] text-slate-400 font-bold">Size: {pdf.fileSize}</p>
                </div>

                <div className="pt-4 border-t border-slate-50 dark:border-slate-800 flex items-center justify-between">
                  {pdf.isPremium && !isPdfPremiumUnlocked ? (
                    <div className="flex items-center gap-1.5 text-amber-600 dark:text-amber-400 font-bold text-xs">
                      <Sparkles className="h-4 w-4 fill-amber-400" />
                      <span>100 Coins Required</span>
                    </div>
                  ) : (
                    <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold uppercase tracking-wider flex items-center gap-1">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      Unlocked
                    </span>
                  )}

                  <button
                    onClick={() => handleDownloadPdf(pdf)}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer active:scale-95 transition-transform"
                  >
                    <Download className="h-4 w-4" />
                    <span>{pdf.isPremium && !isPdfPremiumUnlocked ? "Unlock Notes" : "Download PDF"}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* VIEW B: EBOOKS */}
      {activeMaterialTab === "ebooks" && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredEbooks.map((eb) => {
            const isEbookUnlocked = purchasedIds.includes(eb.id) || (user && user.role === "admin");
            const isBookmarked = bookmarks.includes(eb.id);

            return (
              <div 
                key={eb.id}
                className="p-5 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl shadow-xs hover:shadow-lg transition-all flex gap-4 items-center h-48"
              >
                {/* Cover mockup */}
                <img 
                  src={eb.coverImage} 
                  alt={eb.title} 
                  referrerPolicy="no-referrer"
                  className="h-28 w-20 object-cover rounded-xl shadow-md flex-shrink-0" 
                />

                <div className="flex-1 flex flex-col justify-between h-full min-w-0">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{eb.category}</span>
                      <button 
                        onClick={() => toggleBookmark(eb.id)}
                        className="text-slate-400 hover:text-amber-500 transition-colors"
                      >
                        <Bookmark className={`h-4 w-4 ${isBookmarked ? "fill-amber-500 text-amber-500" : ""}`} />
                      </button>
                    </div>
                    <h3 className="text-xs font-extrabold text-slate-800 dark:text-slate-200 truncate">{eb.title}</h3>
                    <p className="text-[10px] text-slate-400 font-bold truncate">By: {eb.author}</p>
                  </div>

                  <div className="pt-2 border-t border-slate-50 dark:border-slate-800 flex items-center justify-between gap-2">
                    {eb.isPremium && !isEbookUnlocked ? (
                      <div className="flex items-center gap-1 text-amber-600 dark:text-amber-400 text-[10px] font-bold">
                        <Sparkles className="h-3.5 w-3.5 fill-amber-400" />
                        <span>150 Coins</span>
                      </div>
                    ) : (
                      <span className="text-[9px] text-emerald-600 font-bold">Free Access</span>
                    )}

                    <button
                      onClick={() => handleOpenEbook(eb)}
                      className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer active:scale-95 transition-transform shrink-0"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>{eb.isPremium && !isEbookUnlocked ? "Unlock" : "Read Ebook"}</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* FULL-SCREEN DIGITAL EBOOK READER MODAL */}
      {readingBook && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-slate-900 max-w-2xl w-full rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-2xl relative flex flex-col h-[75vh] justify-between">
            {/* Header */}
            <div className="flex items-center justify-between border-b pb-3 border-slate-100 dark:border-slate-800">
              <div className="truncate">
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white truncate">{readingBook.title}</h3>
                <p className="text-[10px] text-slate-400">Page {bookPage + 1} of {readingBook.content.length}</p>
              </div>
              <button 
                onClick={() => setReadingBook(null)}
                className="p-1.5 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-full text-slate-400 hover:text-slate-600 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-y-auto py-6 px-2 text-slate-700 dark:text-slate-300 text-sm leading-relaxed font-medium">
              <p className="whitespace-pre-line">{readingBook.content[bookPage]}</p>
            </div>

            {/* Pagination Controls */}
            <div className="border-t pt-4 border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <button
                disabled={bookPage === 0}
                onClick={() => setBookPage(bookPage - 1)}
                className="px-4 py-2 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 disabled:opacity-50 text-xs font-bold rounded-xl flex items-center gap-1 cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>Prev Page</span>
              </button>
              
              <button
                disabled={bookPage === readingBook.content.length - 1}
                onClick={() => setBookPage(bookPage + 1)}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white disabled:opacity-50 text-xs font-bold rounded-xl flex items-center gap-1 cursor-pointer"
              >
                <span>Next Page</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
