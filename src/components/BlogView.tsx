import React, { useState, useEffect } from "react";
import { useApp } from "../context/AppContext";
import { MockWayDB } from "../data";
import { BlogPost, CurrentAffair } from "../types";
import { 
  FileText, Calendar, Clock, User, MessageSquare, Share2, Send, 
  ChevronRight, BookOpen, AlertCircle, HelpCircle, CheckCircle2, Bookmark
} from "lucide-react";

export const BlogView: React.FC = () => {
  const { activeBlog, readBlog, navigateTo, showToast, currentScreen } = useApp();

  const blogs = MockWayDB.getBlogs();
  const affairs = MockWayDB.getCurrentAffairs();

  // --- BLOGS HOME STATE ---
  const [activeBlogTab, setActiveBlogTab] = useState<"articles" | "gk">("articles");

  useEffect(() => {
    if (currentScreen === "current-affairs") {
      setActiveBlogTab("gk");
    } else if (currentScreen === "blog" || currentScreen === "blog-read") {
      setActiveBlogTab("articles");
    }
  }, [currentScreen]);

  // --- INDIVIDUAL BLOG COMMENT STATE ---
  const [newComment, setNewComment] = useState("");
  const [blogComments, setBlogComments] = useState<{ [blogId: string]: { name: string; content: string; date: string }[] }>({});

  // --- GK TIMELINE QUIZ STATE ---
  const [selectedQuizAnswers, setSelectedQuizAnswers] = useState<{ [feedId: string]: number }>({});
  const [quizChecked, setQuizChecked] = useState<{ [feedId: string]: boolean }>({});

  const handleShareBlog = (title: string) => {
    showToast("Link copied to clipboard! Share it with your study groups on WhatsApp & Telegram.", "success");
  };

  const handlePostComment = (blogId: string, e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    const commentObj = {
      name: "Aspirant Student",
      content: newComment,
      date: new Date().toLocaleDateString()
    };

    setBlogComments((prev) => ({
      ...prev,
      [blogId]: [commentObj, ...(prev[blogId] || [])]
    }));

    setNewComment("");
    showToast("Comment posted successfully!", "success");
  };

  const handleQuizChoice = (feedId: string, oIdx: number) => {
    setSelectedQuizAnswers(prev => ({ ...prev, [feedId]: oIdx }));
  };

  const handleCheckQuizAnswer = (feedId: string) => {
    setQuizChecked(prev => ({ ...prev, [feedId]: true }));
    showToast("Daily Quiz verified!", "success");
  };

  // --- SINGLE INDIVIDUAL ARTICLE READING VIEW ---
  if (activeBlog) {
    const customComments = blogComments[activeBlog.id] || [];
    const mergedComments = [...customComments, ...activeBlog.comments];

    return (
      <div className="max-w-4xl mx-auto px-4 pt-6 pb-16 space-y-8 animate-fade-in select-text">
        {/* Breadcrumb Schema mapping */}
        <nav className="flex items-center gap-1.5 text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
          <button onClick={() => navigateTo("home")} className="hover:text-indigo-600 transition-colors">Home</button>
          <ChevronRight className="h-3.5 w-3.5" />
          <button onClick={() => navigateTo("blog")} className="hover:text-indigo-600 transition-colors">Articles</button>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="truncate text-slate-500">{activeBlog.title}</span>
        </nav>

        {/* Hero Meta */}
        <div className="space-y-4">
          <span className="px-2.5 py-0.5 bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 text-[10px] font-bold rounded-full uppercase tracking-wider">
            {activeBlog.category}
          </span>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 dark:text-white leading-tight">
            {activeBlog.title}
          </h1>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-500 dark:text-slate-400 border-b border-slate-100 dark:border-slate-800 pb-4">
            <span className="flex items-center gap-1.5 font-semibold"><User className="h-4 w-4" /> {activeBlog.author}</span>
            <span className="flex items-center gap-1.5 font-semibold"><Clock className="h-4 w-4" /> {activeBlog.readingTimeMinutes} Mins Read</span>
            <span className="flex items-center gap-1.5 font-semibold"><Calendar className="h-4 w-4" /> {activeBlog.publishedAt}</span>
          </div>
        </div>

        {/* Featured Image */}
        <img 
          src={activeBlog.featuredImage} 
          alt={activeBlog.title} 
          referrerPolicy="no-referrer"
          className="w-full h-64 md:h-80 object-cover rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800" 
        />

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          
          {/* Main content body */}
          <div className="lg:col-span-3 space-y-6">
            <article 
              className="prose dark:prose-invert prose-slate prose-sm max-w-none text-slate-700 dark:text-slate-300 space-y-4 leading-relaxed font-medium"
              dangerouslySetInnerHTML={{ __html: activeBlog.content }}
            />

            {/* Author Box */}
            <div className="p-5 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-100 dark:border-slate-800/80 flex items-center gap-4 mt-8">
              <div className="h-10 w-10 bg-indigo-100 dark:bg-indigo-950 rounded-full flex items-center justify-center font-bold text-indigo-600">
                {activeBlog.author.charAt(0)}
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900 dark:text-white">By {activeBlog.author}</h4>
                <p className="text-[10px] text-slate-500 mt-0.5">{activeBlog.authorRole}</p>
              </div>
            </div>

            {/* Discussion & Comments */}
            <section className="space-y-6 pt-6 border-t border-slate-100 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 uppercase tracking-widest">
                Discussion Forum ({mergedComments.length})
              </h3>

              {/* Form */}
              <form onSubmit={(e) => handlePostComment(activeBlog.id, e)} className="space-y-3">
                <textarea
                  required
                  placeholder="Ask a question or share your perspective..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  className="w-full p-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 focus:outline-none text-xs font-semibold"
                />
                <button 
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all active:scale-95"
                >
                  Post Comment
                </button>
              </form>

              {/* List */}
              <div className="space-y-3">
                {mergedComments.map((com, idx) => (
                  <div key={idx} className="p-4 bg-slate-50 dark:bg-slate-800/20 rounded-2xl border border-slate-100/50 dark:border-slate-800/50">
                    <div className="flex items-center justify-between text-[10px] text-slate-400 font-bold mb-1.5">
                      <span className="text-slate-700 dark:text-slate-300">{com.name}</span>
                      <span>{com.date}</span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold">{com.content}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Sidebar Widgets */}
          <div className="space-y-6">
            
            {/* Share Widget */}
            <div className="p-4 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-xs space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Share Study Guide</h4>
              <button 
                onClick={() => handleShareBlog(activeBlog.title)}
                className="w-full py-2 bg-slate-50 hover:bg-slate-100 text-slate-700 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
              >
                <Share2 className="h-4 w-4" />
                <span>WhatsApp / Telegram</span>
              </button>
            </div>

            {/* Related Posts */}
            <div className="p-4 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-xs space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Related Prep Guides</h4>
              <div className="space-y-3">
                {blogs.filter(b => b.id !== activeBlog.id).map(rb => (
                  <button 
                    key={rb.id} 
                    onClick={() => readBlog(rb)}
                    className="w-full text-left hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                  >
                    <span className="text-xs font-bold leading-normal block line-clamp-2">{rb.title}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- BLOGS HOME LISTING & CURRENT AFFAIRS TIMELINE ---
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-8 animate-fade-in">
      
      {/* Tab Switch Headers */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 pb-6 border-b border-slate-100 dark:border-slate-800">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            <BookOpen className="h-6 w-6 text-indigo-600" />
            <span>Daily Hub & Strategy Guides</span>
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 font-medium">
            Daily current affairs timeline accompanied by topper revision strategies
          </p>
        </div>

        {/* Switch toggles */}
        <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl w-full md:w-auto">
          <button
            onClick={() => setActiveBlogTab("articles")}
            className={`flex-1 md:flex-none px-6 py-2.5 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-2 ${
              activeBlogTab === "articles"
                ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm"
                : "text-slate-500 dark:text-slate-400 hover:text-slate-800"
            }`}
          >
            <BookOpen className="h-4 w-4" />
            <span>Strategy Articles</span>
          </button>
          <button
            onClick={() => setActiveBlogTab("gk")}
            className={`flex-1 md:flex-none px-6 py-2.5 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-2 ${
              activeBlogTab === "gk"
                ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm"
                : "text-slate-500 dark:text-slate-400 hover:text-slate-800"
            }`}
          >
            <Calendar className="h-4 w-4" />
            <span>GK News timeline</span>
          </button>
        </div>
      </div>

      {/* RENDER LISTINGS SWITCH */}

      {/* VIEW A: STRATEGY ARTICLES GRID */}
      {activeBlogTab === "articles" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {blogs.map((blog) => (
            <div 
              key={blog.id}
              className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl overflow-hidden shadow-xs hover:shadow-xl transition-all flex flex-col md:flex-row h-auto md:h-52"
            >
              <img 
                src={blog.featuredImage} 
                alt={blog.title} 
                referrerPolicy="no-referrer"
                className="w-full md:w-44 h-40 md:h-full object-cover flex-shrink-0" 
              />
              <div className="p-5 flex flex-col justify-between flex-1 min-w-0">
                <div className="space-y-2">
                  <span className="text-[9px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest">{blog.category}</span>
                  <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 line-clamp-1 leading-tight">{blog.title}</h3>
                  <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">{blog.summary}</p>
                </div>

                <div className="pt-3 border-t border-slate-50 dark:border-slate-800 flex items-center justify-between">
                  <span className="text-[10px] text-slate-400 font-bold flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" /> {blog.readingTimeMinutes} Mins Read
                  </span>
                  <button
                    onClick={() => readBlog(blog)}
                    className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>Read Article</span> <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* VIEW B: DAILY GK NEWS & EXPANDABLE QUIZ TIMELINE */}
      {activeBlogTab === "gk" && (
        <div className="space-y-8 max-w-3xl mx-auto">
          {affairs.map((feed) => {
            const hasQuiz = feed.quizQuestions && feed.quizQuestions.length > 0;
            const chosenAnswer = selectedQuizAnswers[feed.id];
            const checked = quizChecked[feed.id];

            return (
              <div 
                key={feed.id}
                className="p-6 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl shadow-xs space-y-4 relative overflow-hidden"
              >
                {/* Visual anchor line */}
                <div className="absolute top-0 bottom-0 left-0 w-1.5 bg-indigo-600" />

                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-[10px] text-slate-400 font-bold">
                    <span>{feed.date}</span>
                    <span>•</span>
                    <span className="text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">{feed.category} Feed</span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                    {feed.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                    {feed.content}
                  </p>
                </div>

                {/* Micro Quiz */}
                {hasQuiz && feed.quizQuestions && (
                  <div className="p-4 bg-slate-50 dark:bg-slate-800/30 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-3">
                    <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                      <HelpCircle className="h-4 w-4 text-indigo-500" />
                      <span>Memory check daily quiz</span>
                    </h4>

                    <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      {feed.quizQuestions[0].question}
                    </p>

                    <div className="space-y-2 pt-1">
                      {feed.quizQuestions[0].options.map((opt, oIdx) => {
                        const isSelected = chosenAnswer === oIdx;
                        const isCorrect = oIdx === feed.quizQuestions![0].answerIndex;

                        let btnClass = "bg-white dark:bg-slate-900 hover:bg-slate-100/50 text-slate-700 dark:text-slate-300 border-slate-100";
                        if (isSelected && !checked) {
                          btnClass = "bg-indigo-600 text-white border-indigo-600";
                        } else if (checked) {
                          if (isCorrect) {
                            btnClass = "bg-emerald-500/10 text-emerald-600 border-emerald-500";
                          } else if (isSelected) {
                            btnClass = "bg-rose-500/10 text-rose-600 border-rose-500";
                          }
                        }

                        return (
                          <button
                            key={oIdx}
                            disabled={checked}
                            onClick={() => handleQuizChoice(feed.id, oIdx)}
                            className={`w-full p-2.5 rounded-xl border text-xs font-semibold text-left transition-all ${btnClass}`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>

                    {!checked && chosenAnswer !== undefined && (
                      <button
                        onClick={() => handleCheckQuizAnswer(feed.id)}
                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs active:scale-95 transition-all mt-2 cursor-pointer"
                      >
                        Verify Answer
                      </button>
                    )}

                    {checked && (
                      <div className="text-[11px] text-slate-500 leading-relaxed pt-2 border-t border-slate-200/40">
                        <strong>Explanation:</strong> {feed.quizQuestions[0].explanation}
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
  );
};
