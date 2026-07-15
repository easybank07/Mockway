import React, { useState } from "react";
import { AppProvider, useApp } from "./context/AppContext";
import { Header } from "./components/Header";
import { Footer } from "./components/Footer";
import { ToastContainer } from "./components/Toast";
import { HomeView } from "./components/HomeView";
import { TestEngineView } from "./components/TestEngineView";
import { AdminDashboard } from "./components/AdminDashboard";
import { StudentDashboard } from "./components/StudentDashboard";
import { EbooksPdfsView } from "./components/EbooksPdfsView";
import { BlogView } from "./components/BlogView";
import { DynamicPageView } from "./components/DynamicPageView";
import { MockWayDB } from "./data";
import { Trophy, Clock, Search, Star, Sparkles, AlertCircle } from "lucide-react";

// Inner Content component to access the context values
const AppContent: React.FC = () => {
  const { currentScreen, startTest, user, showToast, tests: allTests } = useApp();

  // Local state for Tests catalog search/filters
  const [testSearch, setTestSearch] = useState("");
  const [testCategory, setTestCategory] = useState("All");
  const [testDifficulty, setTestDifficulty] = useState("All");

  // Render correct sub-view
  const renderActiveScreen = () => {
    switch (currentScreen) {
      case "home":
        return <HomeView />;

      case "tests":
        // Filter mock tests dynamically for the dedicated catalog page
        const filteredCatalog = allTests.filter(t => {
          const matchesSearch = t.title.toLowerCase().includes(testSearch.toLowerCase()) || 
                                t.subject.toLowerCase().includes(testSearch.toLowerCase());
          const matchesCategory = testCategory === "All" || t.category === testCategory;
          const matchesDifficulty = testDifficulty === "All" || t.difficulty === testDifficulty;
          return matchesSearch && matchesCategory && matchesDifficulty;
        });

        return (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-12 space-y-8 animate-fade-in">
            {/* Header copy */}
            <div className="pb-6 border-b border-slate-100 dark:border-slate-800">
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
                <Trophy className="h-6 w-6 text-indigo-600" />
                <span>Full-Length Bilingual Mock Exams</span>
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 font-medium">
                Practice with exam-grade bilingual questions. Earn coins on high-accuracy submissions to unlock premium mindmaps.
              </p>
            </div>

            {/* Catalog Filters Bar */}
            <div className="flex flex-col sm:flex-row items-center gap-4">
              {/* Search input */}
              <div className="relative flex-1 w-full">
                <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Filter by exam title, subject, topic..."
                  value={testSearch}
                  onChange={(e) => setTestSearch(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {/* Category dropdown */}
              <select
                value={testCategory}
                onChange={(e) => setTestCategory(e.target.value)}
                className="w-full sm:w-44 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-xs font-bold"
              >
                <option value="All">All Categories</option>
                <option value="SSC Exams">SSC Exams</option>
                <option value="Banking & Insurance">Banking & Insurance</option>
                <option value="UPSC Exams">UPSC Exams</option>
              </select>

              {/* Difficulty filter */}
              <select
                value={testDifficulty}
                onChange={(e) => setTestDifficulty(e.target.value)}
                className="w-full sm:w-40 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-xs font-bold"
              >
                <option value="All">All Difficulties</option>
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>

            {/* Test Cards Grid */}
            {filteredCatalog.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredCatalog.map((test) => (
                  <div 
                    key={test.id} 
                    className="p-5 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-3xl shadow-xs hover:shadow-lg transition-all flex flex-col justify-between h-64"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${
                          test.isFree 
                            ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/20" 
                            : "bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/20"
                        }`}>
                          {test.isFree ? "Free Test" : "Premium"}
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
                      <p className="text-xs text-slate-400 dark:text-slate-500 line-clamp-3 leading-relaxed font-semibold">
                        {test.description}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-slate-50 dark:border-slate-800 flex items-center justify-between">
                      <div className="space-y-0.5 text-slate-400 font-bold">
                        <p className="text-[10px]">Questions: {test.questionsCount}</p>
                        <p className="text-[10px] flex items-center gap-1">
                          <Clock className="h-3 w-3 text-indigo-500" /> {test.durationMinutes} Mins
                        </p>
                      </div>
                      <button
                        onClick={() => startTest(test)}
                        className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs active:scale-95 transition-all cursor-pointer"
                      >
                        Start Mock Exam
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl space-y-2">
                <AlertCircle className="h-8 w-8 text-slate-400 mx-auto" />
                <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300">No mock tests found matching search criteria</h4>
                <p className="text-[10px] text-slate-400">Try modifying search phrases or category selections.</p>
              </div>
            )}
          </div>
        );

      case "pdfs":
      case "ebooks":
      case "ebook-read":
        return <EbooksPdfsView />;

      case "current-affairs":
      case "blog":
      case "blog-read":
        return <BlogView />;

      case "admin":
        return <AdminDashboard />;

      case "student":
        return <StudentDashboard />;

      case "test-engine":
        return <TestEngineView />;

      default:
        {
          const { cmsSettings } = useApp();
          const hasDynamicPage = cmsSettings.dynamicPages.some(p => p.slug === currentScreen);
          const hasDynamicForm = cmsSettings.dynamicForms.some(f => f.id === currentScreen || f.name.toLowerCase().replace(/\s+/g, "-") === currentScreen);
          if (hasDynamicPage || hasDynamicForm) {
            return <DynamicPageView slug={currentScreen} />;
          }
          return <HomeView />;
        }
    }
  };

  const isTestingMode = currentScreen === "test-engine";

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 antialiased font-sans transition-colors duration-300">
      
      {/* 1. Show Header ONLY when not inside an active examination screen for maximum focus layout */}
      {!isTestingMode && <Header />}

      {/* 2. Main content container */}
      <main className={`flex-grow ${isTestingMode ? "" : "pb-16 sm:pb-8"}`}>
        {renderActiveScreen()}
      </main>

      {/* 3. Render Footer ONLY when not testing */}
      {!isTestingMode && <Footer />}

      {/* 4. Global Toast alerts overlay */}
      <ToastContainer />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
