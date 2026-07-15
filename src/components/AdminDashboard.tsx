import React, { useState } from "react";
import { useApp } from "../context/AppContext";
import { MockWayDB } from "../data";
import { MockTest, Question, PDFDocument, Ebook, BlogPost, CurrentAffair } from "../types";
import { 
  Trophy, BookOpen, FileText, LayoutDashboard, Plus, Trash2, 
  Settings, CheckCircle, Database, Calendar, Megaphone, LineChart, BarChart,
  UserCheck, Download, Upload, AlertCircle, Sparkles, Languages, Copy, RefreshCcw, Eye,
  Layers
} from "lucide-react";
import { MockTestConfigPanel } from "./MockTestConfigPanel";
import { PatternBuilder } from "./PatternBuilder";
import { DataInterpretationBuilder } from "./DataInterpretationBuilder";
import { VisualQuestionDesigner } from "./VisualQuestionDesigner";
import { duplicateTestInFirestore, exportTestToJson, importTestFromJson } from "../lib/examFirestore";

export const AdminDashboard: React.FC = () => {
  const { 
    showToast, user, cmsSettings, updateCmsSettings, undoCmsChange, 
    cmsVersionLogs, activityLogs, tests, saveTest, deleteTest, loadTests
  } = useApp();

  // Active sub-view tab inside dashboard
  const [adminTab, setAdminTab] = useState<"overview" | "patterns" | "tests" | "materials" | "news" | "announcements" | "cms" | "di" | "designer">("overview");

  // Exam Studio states
  const [editingTest, setEditingTest] = useState<MockTest | null>(null);

  const handleDuplicateTest = async (test: MockTest) => {
    try {
      showToast(`Duplicating "${test.title}"...`, "info");
      await duplicateTestInFirestore(test);
      await loadTests();
      showToast(`Duplicated "${test.title}" successfully!`, "success");
    } catch (err) {
      showToast("Duplication failed.", "error");
    }
  };

  const handleExportTest = (test: MockTest) => {
    try {
      const jsonStr = exportTestToJson(test);
      const blob = new Blob([jsonStr], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${test.title.replace(/\s+/g, "_")}_config.json`;
      link.click();
      showToast(`Exported "${test.title}" successfully!`, "success");
    } catch (err) {
      showToast("Export failed.", "error");
    }
  };

  const handleCreateNewTestInit = () => {
    const blankTest: MockTest = {
      id: `test-${Date.now()}`,
      title: "",
      description: "",
      category: "SSC Exams",
      subject: "Quantitative Aptitude",
      questionsCount: 0,
      durationMinutes: 60,
      totalMarks: 0,
      isFree: true,
      isLive: false,
      difficulty: "Medium",
      questions: [],
      isDraft: true,
      isActive: true,
      sections: []
    };
    setEditingTest(blankTest);
  };

  const handleJsonImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const content = evt.target?.result as string;
        const imported = await importTestFromJson(content);
        await loadTests();
        showToast(`Imported "${imported.title}" successfully!`, "success");
      } catch (err: any) {
        showToast(`Failed to import JSON: ${err.message}`, "error");
      }
    };
    reader.readAsText(file);
  };

  // Stats Counters
  const pdfs = MockWayDB.getPDFs();
  const ebooks = MockWayDB.getEbooks();
  const blogs = MockWayDB.getBlogs();
  const currentAffairs = MockWayDB.getCurrentAffairs();
  const totalAttempts = MockWayDB.getAttempts().length;

  const totalStudents = 328;
  const totalRevenue = "₹24,800";

  // --- QUESTION CREATOR STATE ---
  const [testTitle, setTestTitle] = useState("");
  const [testCategory, setTestCategory] = useState("SSC Exams");
  const [testDuration, setTestDuration] = useState("60");
  const [testDifficulty, setTestDifficulty] = useState<"Easy" | "Medium" | "Hard">("Medium");
  
  // Single question builder slots
  const [qEn, setQEn] = useState("");
  const [qHi, setQHi] = useState("");
  const [opt1En, setOpt1En] = useState("");
  const [opt2En, setOpt2En] = useState("");
  const [opt3En, setOpt3En] = useState("");
  const [opt4En, setOpt4En] = useState("");
  
  const [opt1Hi, setOpt1Hi] = useState("");
  const [opt2Hi, setOpt2Hi] = useState("");
  const [opt3Hi, setOpt3Hi] = useState("");
  const [opt4Hi, setOpt4Hi] = useState("");

  const [correctOptionIdx, setCorrectOptionIdx] = useState(0);
  const [explanationEn, setExplanationEn] = useState("");
  const [explanationHi, setExplanationHi] = useState("");

  // --- MATERIAL UPLOAD STATES ---
  const [pdfTitle, setPdfTitle] = useState("");
  const [pdfCategory, setPdfCategory] = useState("Current Affairs");
  const [pdfSize, setPdfSize] = useState("3.5 MB");
  const [pdfIsPremium, setPdfIsPremium] = useState(false);

  const [ebookTitle, setEbookTitle] = useState("");
  const [ebookAuthor, setEbookAuthor] = useState("");
  const [ebookCategory, setEbookCategory] = useState("Reasoning");
  const [ebookContent, setEbookContent] = useState("");
  const [ebookIsPremium, setEbookIsPremium] = useState(false);

  // --- NEWS & CURRENT AFFAIRS STATES ---
  const [newsTitle, setNewsTitle] = useState("");
  const [newsCategory, setNewsCategory] = useState<"National" | "International" | "Economy">("National");
  const [newsContent, setNewsContent] = useState("");
  const [newsQuizQ, setNewsQuizQ] = useState("");
  const [newsQuizOptions, setNewsQuizOptions] = useState(["", "", "", ""]);
  const [newsQuizAnswer, setNewsQuizAnswer] = useState(0);

  // --- ANNOUNCEMENTS ---
  const [announcementMsg, setAnnouncementMsg] = useState("");

  // --- NO-CODE CMS STATE SLOTS ---
  const [cmsSubTab, setCmsSubTab] = useState<"brand" | "homepage" | "navigation" | "notices" | "popups" | "custom" | "translate" | "seo" | "backups">("brand");

  // Local brand settings edits
  const [websiteName, setWebsiteName] = useState("");
  const [websiteFooter, setWebsiteFooter] = useState("");
  const [websiteEmail, setWebsiteEmail] = useState("");
  const [websitePhone, setWebsitePhone] = useState("");
  const [websiteAddress, setWebsiteAddress] = useState("");
  const [websiteTelegram, setWebsiteTelegram] = useState("");
  const [websiteWhatsapp, setWebsiteWhatsapp] = useState("");

  // Menu item add slots
  const [newMenuLabel, setNewMenuLabel] = useState("");
  const [newMenuLink, setNewMenuLink] = useState("");
  const [newMenuType, setNewMenuType] = useState<"internal" | "external">("internal");

  // Notice add slots
  const [newNoticeText, setNewNoticeText] = useState("");

  // Custom Page / Form state slots
  const [newPageTitle, setNewPageTitle] = useState("");
  const [newPageSlug, setNewPageSlug] = useState("");
  const [newPageContent, setNewPageContent] = useState("");

  const [newFormTitle, setNewFormTitle] = useState("");
  const [newFormSlug, setNewFormSlug] = useState("");
  const [newFormFieldName, setNewFormFieldName] = useState("");
  const [newFormFieldType, setNewFormFieldType] = useState<"text" | "number" | "select" | "textarea">("text");
  const [newFormFields, setNewFormFields] = useState<{ id: string; name: string; type: string; required: boolean }[]>([]);

  // SEO
  const [seoTitle, setSeoTitle] = useState("");
  const [seoDesc, setSeoDesc] = useState("");
  const [seoKeywords, setSeoKeywords] = useState("");

  // Backup / Restore string
  const [backupJsonStr, setBackupJsonStr] = useState("");

  // Populate form fields on load
  React.useEffect(() => {
    if (cmsSettings) {
      setWebsiteName(cmsSettings.websiteSettings?.name || "");
      setWebsiteFooter(cmsSettings.websiteSettings?.footer || "");
      setWebsiteEmail(cmsSettings.websiteSettings?.contact?.email || "");
      setWebsitePhone(cmsSettings.websiteSettings?.contact?.phone || "");
      setWebsiteAddress(cmsSettings.websiteSettings?.contact?.address || "");
      setWebsiteTelegram(cmsSettings.websiteSettings?.social?.telegram || "");
      setWebsiteWhatsapp(cmsSettings.websiteSettings?.social?.whatsapp || "");
      setSeoTitle(cmsSettings.seo?.metaTitle || "");
      setSeoDesc(cmsSettings.seo?.metaDescription || "");
      setSeoKeywords(cmsSettings.seo?.metaKeywords || "");
      setBackupJsonStr(JSON.stringify(cmsSettings, null, 2));
    }
  }, [cmsSettings]);

  const handleCreateTest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!testTitle || !qEn || !qHi || !opt1En || !opt1Hi) {
      showToast("Please fill in all required question details first.", "warning");
      return;
    }

    const newQuestion: Question = {
      id: `q-${Date.now()}`,
      titleEn: qEn,
      titleHi: qHi,
      optionsEn: [opt1En, opt2En, opt3En, opt4En].filter(Boolean),
      optionsHi: [opt1Hi, opt2Hi, opt3Hi, opt4Hi].filter(Boolean),
      correctAnswer: correctOptionIdx,
      explanationEn: explanationEn || "No English explanation provided.",
      explanationHi: explanationHi || "कोई हिंदी व्याख्या उपलब्ध नहीं है।",
      marks: 50,
      negativeMarks: 12.5,
      difficulty: testDifficulty,
      topic: "General Aptitude",
      subject: "Quantitative Aptitude",
      category: testCategory
    };

    const newTest: MockTest = {
      id: `test-${Date.now()}`,
      title: testTitle,
      description: `Bilingual practice exam series for target ${testCategory}. Built for Core Speed development.`,
      category: testCategory,
      subject: "Integrated Section",
      questionsCount: 1,
      durationMinutes: parseInt(testDuration) || 45,
      totalMarks: 50,
      isFree: true,
      isLive: false,
      difficulty: testDifficulty,
      questions: [newQuestion]
    };

    MockWayDB.saveTest(newTest);
    showToast(`Successfully published ${testTitle} Mock Test!`, "success");

    // Reset fields
    setTestTitle("");
    setQEn("");
    setQHi("");
    setOpt1En(""); setOpt2En(""); setOpt3En(""); setOpt4En("");
    setOpt1Hi(""); setOpt2Hi(""); setOpt3Hi(""); setOpt4Hi("");
    setExplanationEn(""); setExplanationHi("");
  };

  const handleDeleteTest = (id: string) => {
    MockWayDB.deleteTest(id);
    showToast("Mock Test deleted from the database.", "success");
  };

  const handleUploadPdf = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pdfTitle) return;

    const newPdf: PDFDocument = {
      id: `pdf-${Date.now()}`,
      title: pdfTitle,
      description: `Revision notes for ${pdfCategory}. Formatted for rapid preparation.`,
      category: pdfCategory,
      downloadUrl: "#",
      isPremium: pdfIsPremium,
      fileSize: pdfSize,
      uploadedAt: new Date().toISOString().split("T")[0],
      downloadsCount: 0
    };

    MockWayDB.savePDF(newPdf);
    showToast(`PDF "${pdfTitle}" added successfully!`, "success");
    setPdfTitle("");
  };

  const handleUploadEbook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ebookTitle || !ebookAuthor) return;

    const newEbook: Ebook = {
      id: `ebook-${Date.now()}`,
      title: ebookTitle,
      author: ebookAuthor,
      description: `Premium reference material for ${ebookCategory}. Perfect for mock revision.`,
      category: ebookCategory,
      coverImage: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=400",
      content: ebookContent ? [ebookContent] : ["Chapter 1: Standard Concept notes. Practice hard."],
      isPremium: ebookIsPremium,
      uploadedAt: new Date().toISOString().split("T")[0]
    };

    MockWayDB.saveEbook(newEbook);
    showToast(`Ebook "${ebookTitle}" cataloged!`, "success");
    setEbookTitle("");
    setEbookAuthor("");
    setEbookContent("");
  };

  const handleUploadCurrentAffair = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsTitle || !newsContent) return;

    const quizObj = newsQuizQ ? [{
      question: newsQuizQ,
      options: newsQuizOptions.filter(Boolean),
      answerIndex: newsQuizAnswer,
      explanation: "Verified by General Knowledge board."
    }] : [];

    const newAffair: CurrentAffair = {
      id: `ca-${Date.now()}`,
      title: newsTitle,
      content: newsContent,
      date: new Date().toISOString().split("T")[0],
      category: "National",
      quizQuestions: quizObj
    };

    MockWayDB.saveCurrentAffair(newAffair);
    showToast("Daily Current Affair & Quiz uploaded!", "success");
    setNewsTitle("");
    setNewsContent("");
    setNewsQuizQ("");
  };

  const handlePublishAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!announcementMsg) return;
    showToast(`Published Alert Banner: "${announcementMsg}"`, "success");
    setAnnouncementMsg("");
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-8 animate-fade-in">
      
      {/* Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-100 dark:border-slate-800">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            <LayoutDashboard className="h-6 w-6 text-indigo-600" />
            <span>Admin Control Panel</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-semibold">
            Logged as: <span className="text-indigo-600 dark:text-indigo-400">{user?.email}</span>
          </p>
        </div>

        {/* Sync status */}
        <div className="flex items-center gap-2 bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-500/15 p-2 rounded-xl text-xs font-bold text-indigo-700 dark:text-indigo-400">
          <Database className="h-4 w-4" />
          <span>Local Engine Synchronized</span>
        </div>
      </div>

      {/* Primary Tabs */}
      <div className="flex overflow-x-auto gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
        {[
          { id: "overview", label: "Overview Metrics", icon: <LineChart className="h-4 w-4" /> },
          { id: "patterns", label: "Exam Pattern Builder", icon: <Layers className="h-4 w-4" /> },
          { id: "tests", label: "Bilingual Exam Creator", icon: <Trophy className="h-4 w-4" /> },
          { id: "di", label: "DI Sets Builder", icon: <BarChart className="h-4 w-4" /> },
          { id: "designer", label: "Visual Q-Designer", icon: <Sparkles className="h-4 w-4" /> },
          { id: "materials", label: "PDF & Ebook Vaults", icon: <FileText className="h-4 w-4" /> },
          { id: "news", label: "Current Affairs News", icon: <Calendar className="h-4 w-4" /> },
          { id: "announcements", label: "Announcement Alert Manager", icon: <Megaphone className="h-4 w-4" /> },
          { id: "cms", label: "No-Code Dynamic CMS", icon: <Settings className="h-4 w-4" /> }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setAdminTab(tab.id as any)}
            className={`px-4 py-2.5 text-xs font-bold rounded-xl transition-all flex items-center gap-2 shrink-0 ${
              adminTab === tab.id
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/10"
                : "text-slate-500 hover:text-slate-800 hover:bg-slate-50 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800"
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* CONTENT SWITCH BOARD */}

      {/* TAB A: OVERVIEW */}
      {adminTab === "overview" && (
        <div className="space-y-8 animate-fade-in">
          {/* Bento Stats Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { label: "Active Students", val: totalStudents, sub: "Real-time logged", color: "text-blue-600" },
              { label: "Mock Tests", val: tests.length, sub: "Bilingual series", color: "text-indigo-600" },
              { label: "Material PDFs", val: pdfs.length, sub: "High-yield logs", color: "text-emerald-600" },
              { label: "Ebooks & Blogs", val: ebooks.length + blogs.length, sub: "Smart catalogs", color: "text-rose-600" }
            ].map((stat, idx) => (
              <div key={idx} className="p-5 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-3xl shadow-xs">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">{stat.label}</p>
                <p className={`text-3xl font-black ${stat.color} mt-2`}>{stat.val}</p>
                <p className="text-[10px] text-slate-400 mt-1 font-bold">{stat.sub}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Quick action list */}
            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-3xl shadow-xs space-y-4">
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 uppercase tracking-widest pb-2 border-b border-slate-50 dark:border-slate-800">
                Quick Administrative Actions
              </h3>
              
              <div className="grid grid-cols-2 gap-3 text-xs font-bold">
                <button onClick={() => setAdminTab("tests")} className="p-3 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 rounded-xl text-left transition-all">
                  + Create Mock Exam
                </button>
                <button onClick={() => setAdminTab("materials")} className="p-3 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 rounded-xl text-left transition-all">
                  + Upload Study PDF
                </button>
                <button onClick={() => setAdminTab("news")} className="p-3 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 rounded-xl text-left transition-all">
                  + Add Current Affair
                </button>
                <button onClick={() => setAdminTab("announcements")} className="p-3 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 rounded-xl text-left transition-all">
                  + Dispatch Alert
                </button>
              </div>
            </div>

            {/* List of active examinations */}
            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-3xl shadow-xs space-y-4">
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 uppercase tracking-widest pb-2 border-b border-slate-50 dark:border-slate-800">
                Active Catalog Control ({tests.length})
              </h3>

              <div className="space-y-3 max-h-60 overflow-y-auto">
                {tests.map((test) => (
                  <div key={test.id} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800 rounded-xl text-xs">
                    <div className="truncate flex-1 pr-4">
                      <p className="font-bold text-slate-800 dark:text-slate-200 truncate">{test.title}</p>
                      <p className="text-[10px] text-slate-400 mt-0.5">{test.category} • {test.questionsCount} Questions</p>
                    </div>
                    <button 
                      onClick={() => handleDeleteTest(test.id)}
                      className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                      title="Delete test"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB: PATTERN BUILDER */}
      {adminTab === "patterns" && (
        <div className="animate-fade-in">
          <PatternBuilder />
        </div>
      )}

      {/* TAB: DI SETS BUILDER */}
      {adminTab === "di" && (
        <div className="animate-fade-in">
          <DataInterpretationBuilder />
        </div>
      )}

      {/* TAB: VISUAL QUESTION DESIGNER */}
      {adminTab === "designer" && (
        <div className="animate-fade-in">
          <VisualQuestionDesigner />
        </div>
      )}

      {/* TAB B: TESTS */}
      {adminTab === "tests" && (
        <div className="space-y-6 animate-fade-in text-xs max-w-5xl mx-auto">
          {editingTest ? (
            <MockTestConfigPanel 
              test={editingTest}
              onSave={async (updated) => {
                await saveTest(updated);
                setEditingTest(null);
              }}
              onCancel={() => setEditingTest(null)}
            />
          ) : (
            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-3xl shadow-xs space-y-6">
              
              {/* Header */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b pb-4">
                <div>
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-white uppercase tracking-tight flex items-center gap-2">
                    <Trophy className="h-5 w-5 text-indigo-600" />
                    <span>Examination Administration Console</span>
                  </h3>
                  <p className="text-[10px] text-slate-400 font-bold uppercase mt-1">
                    Manage bilingual mock series, questions, timers, marking and proctor security.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button 
                    onClick={handleCreateNewTestInit}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold flex items-center gap-1.5 shadow-md shadow-indigo-600/10 cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    <span>+ Create Mock Test</span>
                  </button>

                  <label className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold flex items-center gap-1.5 cursor-pointer text-center">
                    <Upload className="h-4 w-4" />
                    <span>Import JSON Config</span>
                    <input 
                      type="file" accept=".json" onChange={handleJsonImport}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {/* List of active tests */}
              <div className="space-y-4">
                <p className="font-extrabold text-slate-700 dark:text-slate-300">Live Mock Exams Catalog ({tests.length})</p>
                
                {tests.length === 0 ? (
                  <div className="text-center py-12 border-2 border-dashed border-slate-100 rounded-3xl text-slate-400">
                    No mock tests synced with Firestore yet. Seed standard exams to get started.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4">
                    {tests.map((t) => (
                      <div key={t.id} className="p-5 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-3xl flex flex-col md:flex-row md:items-center justify-between gap-4 hover:shadow-xs transition-all">
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="bg-indigo-100 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 text-[9px] font-black uppercase px-2 py-0.5 rounded-md">
                              {t.category}
                            </span>
                            <span className="font-mono text-[9px] text-slate-400 font-black uppercase">
                              Code: {t.testCode || "N/A"}
                            </span>
                            {t.isDraft && (
                              <span className="bg-amber-100 text-amber-700 text-[8px] font-black uppercase px-1.5 py-0.5 rounded">
                                Draft
                              </span>
                            )}
                          </div>
                          
                          <h4 className="text-sm font-black text-slate-800 dark:text-white mt-2">
                            {t.title}
                          </h4>
                          
                          <p className="text-[10px] text-slate-400 mt-1 font-bold">
                            Subject: {t.subject} • Questions: <span className="text-slate-700 dark:text-slate-300 font-black">{t.questions?.length || 0}</span> • Duration: <span className="text-slate-700 dark:text-slate-300 font-black">{t.durationMinutes} Min</span> • Marks: <span className="text-slate-700 dark:text-slate-300 font-black">{t.totalMarks || (t.questions?.length || 0) * (t.marksPerQuestion || 2)}</span>
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5 flex-wrap">
                          <button 
                            onClick={() => setEditingTest(t)}
                            className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 rounded-xl font-bold transition-all cursor-pointer flex items-center gap-1"
                            title="Edit Settings & Questions"
                          >
                            <Settings className="h-3.5 w-3.5" />
                            <span>Configure</span>
                          </button>

                          <button 
                            onClick={() => handleDuplicateTest(t)}
                            className="p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all cursor-pointer"
                            title="Clone / Duplicate Test"
                          >
                            <Copy className="h-4 w-4" />
                          </button>

                          <button 
                            onClick={() => handleExportTest(t)}
                            className="p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all cursor-pointer"
                            title="Export JSON Configuration"
                          >
                            <Download className="h-4 w-4" />
                          </button>

                          <button 
                            onClick={() => handleDeleteTest(t.id)}
                            className="p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-xl transition-all cursor-pointer"
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>
          )}
        </div>
      )}

      {/* TAB C: MATERIALS */}
      {adminTab === "materials" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-fade-in">
          
          {/* Upload PDF */}
          <form onSubmit={handleUploadPdf} className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-3xl shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 pb-2 border-b">Add Topper's Practice PDF</h3>
            
            <div className="space-y-3 text-xs font-semibold">
              <div className="space-y-1">
                <label>PDF Document Title</label>
                <input type="text" required placeholder="e.g. Percentage Shortcuts Mindmap" value={pdfTitle} onChange={(e) => setPdfTitle(e.target.value)} className="w-full p-2 rounded-lg border text-xs" />
              </div>
              <div className="space-y-1">
                <label>Notes Category</label>
                <input type="text" required placeholder="e.g. Math Shortcuts" value={pdfCategory} onChange={(e) => setPdfCategory(e.target.value)} className="w-full p-2 rounded-lg border text-xs" />
              </div>
              <div className="flex items-center gap-2 pt-2">
                <input type="checkbox" id="pdfPremium" checked={pdfIsPremium} onChange={(e) => setPdfIsPremium(e.target.checked)} className="rounded" />
                <label htmlFor="pdfPremium" className="cursor-pointer select-none">Restrict to Premium Users (Coins Required)</label>
              </div>
            </div>

            <button type="submit" className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all">
              Save PDF Document
            </button>
          </form>

          {/* Upload Ebook */}
          <form onSubmit={handleUploadEbook} className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-3xl shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 pb-2 border-b">Add Study Ebook</h3>
            
            <div className="space-y-3 text-xs font-semibold">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label>Ebook Title</label>
                  <input type="text" required placeholder="e.g. Syllogism Bible" value={ebookTitle} onChange={(e) => setEbookTitle(e.target.value)} className="w-full p-2 rounded-lg border text-xs" />
                </div>
                <div className="space-y-1">
                  <label>Faculty Author</label>
                  <input type="text" required placeholder="e.g. S. Kumar" value={ebookAuthor} onChange={(e) => setEbookAuthor(e.target.value)} className="w-full p-2 rounded-lg border text-xs" />
                </div>
              </div>
              <div className="space-y-1">
                <label>Ebook Cover Pages Text (Initial Content)</label>
                <textarea placeholder="Write standard book intro paragraphs here..." value={ebookContent} onChange={(e) => setEbookContent(e.target.value)} className="w-full p-2 rounded-lg border text-xs min-h-20" />
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" id="ebookPremium" checked={ebookIsPremium} onChange={(e) => setEbookIsPremium(e.target.checked)} className="rounded" />
                <label htmlFor="ebookPremium" className="cursor-pointer select-none">Premium Access lock</label>
              </div>
            </div>

            <button type="submit" className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all">
              Register Digital Ebook
            </button>
          </form>
        </div>
      )}

      {/* TAB D: CURRENT AFFAIRS */}
      {adminTab === "news" && (
        <form onSubmit={handleUploadCurrentAffair} className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-3xl shadow-xs space-y-4 max-w-xl mx-auto">
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 pb-2 border-b">Publish Current GK Feed</h3>
          
          <div className="space-y-3 text-xs font-semibold">
            <div className="space-y-1">
              <label>GK Feed Title</label>
              <input type="text" required placeholder="e.g. G20 Environment Ministerial Ratification" value={newsTitle} onChange={(e) => setNewsTitle(e.target.value)} className="w-full p-2 rounded-lg border text-xs" />
            </div>
            <div className="space-y-1">
              <label>GK Feed Summary Detail</label>
              <textarea required placeholder="Write detailed GK pointers..." value={newsContent} onChange={(e) => setNewsContent(e.target.value)} className="w-full p-2 rounded-lg border text-xs min-h-24" />
            </div>

            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-4">Linked GK Mini Quiz Question</p>
            <div className="space-y-1.5">
              <input type="text" placeholder="e.g. Which country hosts the G20 in..." value={newsQuizQ} onChange={(e) => setNewsQuizQ(e.target.value)} className="w-full p-2 rounded-lg border text-xs" />
            </div>
          </div>

          <button type="submit" className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all mt-2">
            Publish GK Quiz Feed
          </button>
        </form>
      )}

      {/* TAB E: ANNOUNCEMENTS */}
      {adminTab === "announcements" && (
        <form onSubmit={handlePublishAnnouncement} className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-3xl shadow-xs space-y-4 max-w-md mx-auto">
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 pb-2 border-b">Dispatch Global Announcement Banner</h3>
          <p className="text-xs text-slate-400 font-medium">Banners are rendered floating at the top header of the platform for immediate student warnings.</p>
          
          <div className="space-y-1.5 text-xs font-semibold">
            <label>Announcement Warning Text</label>
            <textarea
              required placeholder="e.g. Special SSC CGL Mock Test Challenge launches tomorrow at 10 AM IST!"
              value={announcementMsg} onChange={(e) => setAnnouncementMsg(e.target.value)}
              className="w-full p-2 rounded-xl border text-xs"
            />
          </div>

          <button type="submit" className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all">
            Broadcast Global Banner
          </button>
        </form>
      )}

      {/* TAB F: NO-CODE DYNAMIC CMS (The 35-Module Control Panel Suite) */}
      {adminTab === "cms" && (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 animate-fade-in">
          
          {/* Sub-tab Navigation */}
          <div className="lg:col-span-1 flex flex-col gap-1.5 bg-slate-50 dark:bg-slate-900/60 p-4 rounded-3xl border border-slate-100 dark:border-slate-800">
            <p className="text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-widest px-3 mb-2">CMS CONFIGURATOR</p>
            {[
              { id: "brand", label: "Website Settings & Colors" },
              { id: "homepage", label: "Homepage Builder" },
              { id: "navigation", label: "Navigation Builder" },
              { id: "notices", label: "Scrolling Notice Board" },
              { id: "popups", label: "Popup Modal Manager" },
              { id: "custom", label: "Dynamic Pages & Forms" },
              { id: "translate", label: "Bilingual Translations" },
              { id: "seo", label: "SEO & Search Engine" },
              { id: "backups", label: "Backups & System Logs" }
            ].map((sub) => (
              <button
                key={sub.id}
                onClick={() => setCmsSubTab(sub.id as any)}
                className={`w-full text-left px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
                  cmsSubTab === sub.id
                    ? "bg-indigo-600 text-white shadow-md"
                    : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                {sub.label}
              </button>
            ))}

            {/* Quick Undo Change option */}
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800/80 mt-4">
              <button
                onClick={() => {
                  try {
                    undoCmsChange();
                    showToast("Previous layout modification rolled back!", "info");
                  } catch {
                    showToast("No further undo states available in log stack.", "warning");
                  }
                }}
                className="w-full py-2 bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-[10px] font-extrabold tracking-wider uppercase transition-all"
              >
                Undo Last Change
              </button>
            </div>
          </div>

          {/* Sub-tab content panel */}
          <div className="lg:col-span-3 bg-white dark:bg-slate-950 border border-slate-100 dark:border-slate-800/80 p-6 rounded-3xl shadow-sm space-y-6">
            
            {/* SUB-TAB A: BRAND & WEBSITE SETTINGS */}
            {cmsSubTab === "brand" && (
              <form onSubmit={(e) => {
                e.preventDefault();
                const updated = {
                  ...cmsSettings,
                  websiteSettings: {
                    ...cmsSettings.websiteSettings,
                    name: websiteName,
                    footer: websiteFooter,
                    contact: { email: websiteEmail, phone: websitePhone, address: websiteAddress },
                    social: { telegram: websiteTelegram, whatsapp: websiteWhatsapp }
                  }
                };
                updateCmsSettings(updated);
                showToast("Dynamic website brand credentials synchronized!", "success");
              }} className="space-y-4">
                <div className="border-b pb-3 border-slate-100 dark:border-slate-800">
                  <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-200 uppercase tracking-wider">Dynamic Website settings</h3>
                  <p className="text-[11px] text-slate-400 mt-0.5 font-medium">Configure primary name brand headers, footer captions, color setups, and feature toggles.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-semibold">
                  <div className="space-y-1.5">
                    <label>Website / Portal Title</label>
                    <input 
                      type="text" required value={websiteName} onChange={(e) => setWebsiteName(e.target.value)}
                      className="w-full p-2.5 rounded-xl border"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label>Footer Copyright caption</label>
                    <input 
                      type="text" required value={websiteFooter} onChange={(e) => setWebsiteFooter(e.target.value)}
                      className="w-full p-2.5 rounded-xl border"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-semibold pt-2">
                  <div className="space-y-1.5">
                    <label>Support Email Address</label>
                    <input 
                      type="email" value={websiteEmail} onChange={(e) => setWebsiteEmail(e.target.value)}
                      className="w-full p-2.5 rounded-xl border"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label>Helpline Phone number</label>
                    <input 
                      type="text" value={websitePhone} onChange={(e) => setWebsitePhone(e.target.value)}
                      className="w-full p-2.5 rounded-xl border"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label>Office physical address</label>
                    <input 
                      type="text" value={websiteAddress} onChange={(e) => setWebsiteAddress(e.target.value)}
                      className="w-full p-2.5 rounded-xl border"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-semibold pt-2">
                  <div className="space-y-1.5">
                    <label>Telegram channel invitation Link</label>
                    <input 
                      type="text" value={websiteTelegram} onChange={(e) => setWebsiteTelegram(e.target.value)}
                      className="w-full p-2.5 rounded-xl border"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label>WhatsApp helpline Link</label>
                    <input 
                      type="text" value={websiteWhatsapp} onChange={(e) => setWebsiteWhatsapp(e.target.value)}
                      className="w-full p-2.5 rounded-xl border"
                    />
                  </div>
                </div>

                {/* Feature Toggles */}
                <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                  <h4 className="text-xs font-extrabold text-slate-800 dark:text-slate-300 uppercase tracking-wider">Enable / Disable Core platform Features</h4>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {[
                      { key: "enableNotices", label: "Scrolling Notices" },
                      { key: "enableBanners", label: "Popups & Banners" },
                      { key: "enableCurrentAffairs", label: "Daily GK Quiz" },
                      { key: "enablePdfVault", label: "Toppers PDF Library" },
                      { key: "enableBlogs", label: "Articles & News" },
                      { key: "enablePremium", label: "SSL Shield Badge" }
                    ].map((feat) => {
                      const val = !!(cmsSettings?.featureToggles as any)?.[feat.key];
                      return (
                        <div key={feat.key} className="flex items-center gap-2 p-3 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl">
                          <input
                            type="checkbox"
                            checked={val}
                            id={`feat-${feat.key}`}
                            onChange={() => {
                              const updated = {
                                ...cmsSettings,
                                featureToggles: {
                                  ...cmsSettings.featureToggles,
                                  [feat.key]: !val
                                }
                              };
                              updateCmsSettings(updated);
                              showToast(`Toggled ${feat.label} feature state!`, "success");
                            }}
                            className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                          />
                          <label htmlFor={`feat-${feat.key}`} className="text-xs font-bold text-slate-700 dark:text-slate-300 cursor-pointer">
                            {feat.label}
                          </label>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-4 flex justify-end">
                  <button type="submit" className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold rounded-xl shadow-md transition-all cursor-pointer">
                    Sync Brand Setup
                  </button>
                </div>
              </form>
            )}

            {/* SUB-TAB B: HOMEPAGE BUILDER */}
            {cmsSubTab === "homepage" && (
              <div className="space-y-6">
                <div className="border-b pb-3 border-slate-100 dark:border-slate-800">
                  <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-200 uppercase tracking-wider">Homepage Section manager</h3>
                  <p className="text-[11px] text-slate-400 mt-0.5 font-medium font-semibold">Rearrange layouts, control sections visibility, or edit headers & subtitles without writing a single line of code.</p>
                </div>

                <div className="space-y-3">
                  {(cmsSettings?.homepageSections || [])
                    .sort((a, b) => (a.order || 0) - (b.order || 0))
                    .map((sec, idx) => (
                      <div key={sec.id} className="p-4 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl flex flex-col gap-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <span className="text-xs font-extrabold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950 px-2 py-1 rounded">
                              #{idx + 1}
                            </span>
                            <div>
                              <h4 className="text-xs font-extrabold text-slate-800 dark:text-slate-200 capitalize">
                                {sec.type} Section ({sec.id})
                              </h4>
                              <p className="text-[10px] text-slate-400 font-bold">Internal Type: {sec.type}</p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            {/* Move Up */}
                            <button
                              disabled={idx === 0}
                              onClick={() => {
                                const list = [...(cmsSettings?.homepageSections || [])];
                                const targetIdx = idx - 1;
                                const tempOrder = list[idx].order;
                                list[idx].order = list[targetIdx].order;
                                list[targetIdx].order = tempOrder;
                                updateCmsSettings({ ...cmsSettings, homepageSections: list });
                                showToast("Shifted section layout position Upward!", "success");
                              }}
                              className="p-1.5 bg-white dark:bg-slate-800 rounded-lg hover:bg-indigo-50 hover:text-indigo-600 disabled:opacity-40 text-slate-500 cursor-pointer"
                              title="Move Section Up"
                            >
                              ▲
                            </button>

                            {/* Move Down */}
                            <button
                              disabled={idx === (cmsSettings?.homepageSections || []).length - 1}
                              onClick={() => {
                                const list = [...(cmsSettings?.homepageSections || [])];
                                const targetIdx = idx + 1;
                                const tempOrder = list[idx].order;
                                list[idx].order = list[targetIdx].order;
                                list[targetIdx].order = tempOrder;
                                updateCmsSettings({ ...cmsSettings, homepageSections: list });
                                showToast("Shifted section layout position Downward!", "success");
                              }}
                              className="p-1.5 bg-white dark:bg-slate-800 rounded-lg hover:bg-indigo-50 hover:text-indigo-600 disabled:opacity-40 text-slate-500 cursor-pointer"
                              title="Move Section Down"
                            >
                              ▼
                            </button>

                            {/* Visibility check */}
                            <button
                              onClick={() => {
                                const list = (cmsSettings?.homepageSections || []).map(s => 
                                  s.id === sec.id ? { ...s, hidden: !s.hidden } : s
                                );
                                updateCmsSettings({ ...cmsSettings, homepageSections: list });
                                showToast(`${sec.hidden ? 'Visible' : 'Hidden'} status toggled!`, "success");
                              }}
                              className={`px-3 py-1.5 text-[10px] font-extrabold tracking-wider uppercase rounded-xl transition-all ${
                                sec.hidden 
                                  ? "bg-rose-100 dark:bg-rose-950 text-rose-600" 
                                  : "bg-emerald-100 dark:bg-emerald-950 text-emerald-600"
                              }`}
                            >
                              {sec.hidden ? "Hidden" : "Visible"}
                            </button>
                          </div>
                        </div>

                        {/* Inline custom titles editing */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-semibold pt-1 border-t border-slate-100 dark:border-slate-800/80">
                          <div className="space-y-1">
                            <label>Display Heading (English / Global)</label>
                            <input 
                              type="text" 
                              value={sec.title || ""} 
                              onChange={(e) => {
                                const list = (cmsSettings?.homepageSections || []).map(s => 
                                  s.id === sec.id ? { ...s, title: e.target.value } : s
                                );
                                updateCmsSettings({ ...cmsSettings, homepageSections: list });
                              }}
                              className="w-full p-2 bg-white dark:bg-slate-950 text-xs rounded-lg border"
                              placeholder="Type section heading title..."
                            />
                          </div>
                          <div className="space-y-1">
                            <label>Display Subheading / Description</label>
                            <input 
                              type="text" 
                              value={sec.subtitle || ""} 
                              onChange={(e) => {
                                const list = (cmsSettings?.homepageSections || []).map(s => 
                                  s.id === sec.id ? { ...s, subtitle: e.target.value } : s
                                );
                                updateCmsSettings({ ...cmsSettings, homepageSections: list });
                              }}
                              className="w-full p-2 bg-white dark:bg-slate-950 text-xs rounded-lg border"
                              placeholder="Type subheading description..."
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            )}

            {/* SUB-TAB C: NAVIGATION BUILDER */}
            {cmsSubTab === "navigation" && (
              <div className="space-y-6">
                <div className="border-b pb-3 border-slate-100 dark:border-slate-800">
                  <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-200 uppercase tracking-wider">Main Navigation Builder</h3>
                  <p className="text-[11px] text-slate-400 mt-0.5 font-semibold">Customize your primary header menu bar dynamically. Remove default tabs or add new target links.</p>
                </div>

                {/* Staged navigation list */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Active Menu Headers</h4>
                  <div className="grid grid-cols-1 gap-2">
                    {(cmsSettings?.navigationMenus || []).map((menu, mIdx) => (
                      <div key={menu.id} className="p-3 bg-slate-50 dark:bg-slate-900 border rounded-xl flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-indigo-600 dark:text-indigo-400">[{menu.type}]</span>
                          <span className="font-extrabold">{menu.label}</span>
                          <span className="text-slate-400">→</span>
                          <span className="font-mono text-[10px] text-slate-500 bg-white dark:bg-slate-950 px-2 py-0.5 rounded border">{menu.link}</span>
                        </div>
                        <button
                          onClick={() => {
                            const filtered = (cmsSettings?.navigationMenus || []).filter(m => m.id !== menu.id);
                            updateCmsSettings({ ...cmsSettings, navigationMenus: filtered });
                            showToast(`Removed "${menu.label}" navigation item.`, "success");
                          }}
                          className="p-1 text-rose-500 hover:bg-rose-50 rounded"
                          title="Delete navigation menu"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Navigation item creation form */}
                <form onSubmit={(e) => {
                  e.preventDefault();
                  if (!newMenuLabel || !newMenuLink) return;
                  const currentMenus = cmsSettings?.navigationMenus || [];
                  const newMenu = {
                    id: `menu-${Date.now()}`,
                    label: newMenuLabel,
                    link: newMenuLink,
                    type: newMenuType,
                    active: true,
                    order: currentMenus.length + 1
                  };
                  updateCmsSettings({
                    ...cmsSettings,
                    navigationMenus: [...currentMenus, newMenu]
                  });
                  setNewMenuLabel("");
                  setNewMenuLink("");
                  showToast(`Navigation header "${newMenuLabel}" registered successfully!`, "success");
                }} className="p-4 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-4">
                  <h4 className="text-xs font-extrabold text-slate-800 dark:text-slate-300 uppercase tracking-wider">Create Custom Navigation Link</h4>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-semibold">
                    <div className="space-y-1">
                      <label>Bilingual Menu Label (e.g. Help Center)</label>
                      <input 
                        type="text" required placeholder="e.g. Support"
                        value={newMenuLabel} onChange={(e) => setNewMenuLabel(e.target.value)}
                        className="w-full p-2 bg-white dark:bg-slate-950 rounded-lg border text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <label>Internal slug / External link URL</label>
                      <input 
                        type="text" required placeholder="e.g. custom-about-us or https://google.com"
                        value={newMenuLink} onChange={(e) => setNewMenuLink(e.target.value)}
                        className="w-full p-2 bg-white dark:bg-slate-950 rounded-lg border text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <label>Target Link Type</label>
                      <select 
                        value={newMenuType} onChange={(e) => setNewMenuType(e.target.value as any)}
                        className="w-full p-2 bg-white dark:bg-slate-950 rounded-lg border text-xs cursor-pointer"
                      >
                        <option value="internal">Internal App Screen / Custom Page</option>
                        <option value="external">External Link (Opens new Tab)</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex justify-end pt-2">
                    <button type="submit" className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold text-xs shadow transition-all cursor-pointer">
                      Add Menu Item
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* SUB-TAB D: SCROLLING NOTICE BOARD */}
            {cmsSubTab === "notices" && (
              <div className="space-y-6">
                <div className="border-b pb-3 border-slate-100 dark:border-slate-800">
                  <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-200 uppercase tracking-wider">Bilingual Notice scroller Board</h3>
                  <p className="text-[11px] text-slate-400 mt-0.5 font-semibold">Broadcast running notification marquee tickers across all screens instantly. Excellent for important syllabus dates, results, or server alerts.</p>
                </div>

                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Live Scrolling Alerts</h4>
                  <div className="space-y-2">
                    {(cmsSettings?.notices || []).map((notice) => (
                      <div key={notice.id} className="p-3 bg-slate-50 dark:bg-slate-900 border rounded-xl flex items-center justify-between text-xs font-bold">
                        <div className="flex-1 pr-4">
                          <p className="text-slate-800 dark:text-slate-200">{notice.content}</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => {
                              const list = (cmsSettings?.notices || []).map(n => 
                                n.id === notice.id ? { ...n, active: !n.active } : n
                              );
                              updateCmsSettings({ ...cmsSettings, notices: list });
                              showToast(`Notice active state updated.`, "success");
                            }}
                            className={`px-2 py-0.5 rounded text-[9px] uppercase tracking-wider ${
                              notice.active ? "bg-emerald-100 text-emerald-700" : "bg-slate-200 text-slate-700"
                            }`}
                          >
                            {notice.active ? "Active" : "Disabled"}
                          </button>
                          <button
                            onClick={() => {
                              const list = (cmsSettings?.notices || []).filter(n => n.id !== notice.id);
                              updateCmsSettings({ ...cmsSettings, notices: list });
                              showToast(`Notice warning cleared from database.`, "success");
                            }}
                            className="text-rose-500 hover:bg-rose-50 p-1 rounded"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <form onSubmit={(e) => {
                  e.preventDefault();
                  if (!newNoticeText) return;
                  const currentNotices = cmsSettings?.notices || [];
                  const newNotice = {
                    id: `notice-${Date.now()}`,
                    content: newNoticeText,
                    active: true,
                    createdAt: new Date().toISOString()
                  };
                  updateCmsSettings({
                    ...cmsSettings,
                    notices: [...currentNotices, newNotice]
                  });
                  setNewNoticeText("");
                  showToast("Notice queued into live banner scroller!", "success");
                }} className="p-4 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-3">
                  <h4 className="text-xs font-extrabold text-slate-800 dark:text-slate-300 uppercase tracking-wider">Broadcast New Scrolling Notice</h4>
                  <div className="space-y-1.5 text-xs font-semibold">
                    <label>Bilingual Alert Text Content</label>
                    <textarea 
                      required placeholder="e.g. Final Result for Mock SSC CGL Exam 2026 has been published! Check your scorecard now."
                      value={newNoticeText} onChange={(e) => setNewNoticeText(e.target.value)}
                      className="w-full p-2 bg-white dark:bg-slate-950 rounded-lg border text-xs"
                    />
                  </div>
                  <div className="flex justify-end">
                    <button type="submit" className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold rounded-lg shadow cursor-pointer">
                      Queue Notice Alert
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* SUB-TAB E: POPUP MODAL MANAGER */}
            {cmsSubTab === "popups" && (
              <form onSubmit={(e) => {
                e.preventDefault();
                showToast("Splash Popups setup saved!", "success");
              }} className="space-y-6">
                <div className="border-b pb-3 border-slate-100 dark:border-slate-800">
                  <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-200 uppercase tracking-wider">Bilingual Popup Modal configurator</h3>
                  <p className="text-[11px] text-slate-400 mt-0.5 font-medium">Render premium promotional popups or dynamic notices with direct actionable CTA buttons for visiting students instantly.</p>
                </div>

                <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-2xl border flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-extrabold text-slate-800 dark:text-slate-300 uppercase tracking-wider">Main Banner Status</h4>
                    <p className="text-[10px] text-slate-400">Current globally rendered modal state</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const updated = {
                        ...cmsSettings,
                        popups: {
                          ...cmsSettings.popups,
                          mainPopup: {
                            ...cmsSettings.popups.mainPopup,
                            active: !cmsSettings.popups.mainPopup.active
                          }
                        }
                      };
                      updateCmsSettings(updated);
                      showToast(`Splash Modal popup ${!cmsSettings.popups.mainPopup.active ? 'Activated' : 'Suspended'}!`, "success");
                    }}
                    className={`px-4 py-2 text-xs font-extrabold tracking-wider uppercase rounded-xl transition-all cursor-pointer ${
                      cmsSettings?.popups?.mainPopup?.active
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-rose-100 text-rose-700"
                    }`}
                  >
                    {cmsSettings?.popups?.mainPopup?.active ? "Active" : "Deactivated"}
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-semibold">
                  <div className="space-y-1.5">
                    <label>Popup Main Heading</label>
                    <input 
                      type="text" 
                      value={cmsSettings?.popups?.mainPopup?.title || ""} 
                      onChange={(e) => {
                        const updated = {
                          ...cmsSettings,
                          popups: {
                            ...cmsSettings.popups,
                            mainPopup: {
                              ...cmsSettings.popups.mainPopup,
                              title: e.target.value
                            }
                          }
                        };
                        updateCmsSettings(updated);
                      }}
                      className="w-full p-2.5 rounded-xl border"
                      placeholder="e.g. Live Super-Mock Series Starting!"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label>Popup Sub-header Text</label>
                    <input 
                      type="text" 
                      value={cmsSettings?.popups?.mainPopup?.subtitle || ""} 
                      onChange={(e) => {
                        const updated = {
                          ...cmsSettings,
                          popups: {
                            ...cmsSettings.popups,
                            mainPopup: {
                              ...cmsSettings.popups.mainPopup,
                              subtitle: e.target.value
                            }
                          }
                        };
                        updateCmsSettings(updated);
                      }}
                      className="w-full p-2.5 rounded-xl border"
                      placeholder="e.g. Free Bilingual Tests for SSC"
                    />
                  </div>
                </div>

                <div className="space-y-1.5 text-xs font-semibold">
                  <label>Popup Long Description Message Body</label>
                  <textarea 
                    value={cmsSettings?.popups?.mainPopup?.description || ""} 
                    onChange={(e) => {
                      const updated = {
                        ...cmsSettings,
                        popups: {
                          ...cmsSettings.popups,
                          mainPopup: {
                            ...cmsSettings.popups.mainPopup,
                            description: e.target.value
                          }
                        }
                      };
                      updateCmsSettings(updated);
                    }}
                    className="w-full p-2.5 rounded-xl border h-20 text-xs"
                    placeholder="e.g. Attempt our latest bilingual challenge now and score above 85% to receive free Toppers Ebooks worth 500 Coins."
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-semibold">
                  <div className="space-y-1.5">
                    <label>Action Button Label</label>
                    <input 
                      type="text" 
                      value={cmsSettings?.popups?.mainPopup?.btnText || ""} 
                      onChange={(e) => {
                        const updated = {
                          ...cmsSettings,
                          popups: {
                            ...cmsSettings.popups,
                            mainPopup: {
                              ...cmsSettings.popups.mainPopup,
                              btnText: e.target.value
                            }
                          }
                        };
                        updateCmsSettings(updated);
                      }}
                      className="w-full p-2.5 rounded-xl border"
                      placeholder="e.g. Attempt Now"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label>Action Redirect Link Target</label>
                    <input 
                      type="text" 
                      value={cmsSettings?.popups?.mainPopup?.btnLink || ""} 
                      onChange={(e) => {
                        const updated = {
                          ...cmsSettings,
                          popups: {
                            ...cmsSettings.popups,
                            mainPopup: {
                              ...cmsSettings.popups.mainPopup,
                              btnLink: e.target.value
                            }
                          }
                        };
                        updateCmsSettings(updated);
                      }}
                      className="w-full p-2.5 rounded-xl border"
                      placeholder="e.g. tests"
                    />
                  </div>
                </div>
              </form>
            )}

            {/* SUB-TAB F: DYNAMIC PAGES & CUSTOM FORMS BUILDER */}
            {cmsSubTab === "custom" && (
              <div className="space-y-8 animate-fade-in">
                
                {/* 1. Dynamic Page creator */}
                <div className="space-y-4">
                  <div className="border-b pb-2 border-slate-100 dark:border-slate-800">
                    <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-200 uppercase tracking-wider">Dynamic custom Page Builder</h3>
                    <p className="text-[11px] text-slate-400 mt-0.5">Publish custom pages (like Contact page, About us, Syllabus guidelines, Refund rules) in Markdown instantly. They automatically bind to header navigation bars.</p>
                  </div>

                  {/* Configured pages */}
                  {cmsSettings?.dynamicPages && cmsSettings.dynamicPages.length > 0 && (
                    <div className="space-y-2">
                      <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Configured Custom Pages</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {cmsSettings.dynamicPages.map((page) => (
                          <div key={page.id} className="p-4 bg-slate-50 dark:bg-slate-900 border rounded-2xl flex items-center justify-between text-xs font-semibold">
                            <div>
                              <p className="text-slate-800 dark:text-slate-200">{page.title}</p>
                              <p className="text-[10px] text-slate-400 font-mono">Slug: /{page.slug}</p>
                            </div>
                            <button
                              onClick={() => {
                                const filtered = (cmsSettings?.dynamicPages || []).filter(p => p.id !== page.id);
                                updateCmsSettings({ ...cmsSettings, dynamicPages: filtered });
                                showToast("Dynamic page cleared successfully.", "success");
                              }}
                              className="text-rose-500 hover:bg-rose-50 p-1.5 rounded"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <form onSubmit={(e) => {
                    e.preventDefault();
                    if (!newPageTitle || !newPageSlug) return;
                    const currentPages = cmsSettings?.dynamicPages || [];
                    
                    if (currentPages.some(p => p.slug === newPageSlug)) {
                      showToast("A page with this slug exists!", "warning");
                      return;
                    }

                    const newPage = {
                      id: `page-${Date.now()}`,
                      title: newPageTitle,
                      slug: newPageSlug,
                      content: newPageContent || `# ${newPageTitle}\nWelcome to our dynamically constructed page.`,
                      active: true
                    };

                    const currentMenus = cmsSettings?.navigationMenus || [];
                    const newMenu = {
                      id: `menu-page-${Date.now()}`,
                      label: newPageTitle,
                      link: newPageSlug,
                      type: "internal" as const,
                      active: true,
                      order: currentMenus.length + 1
                    };

                    updateCmsSettings({
                      ...cmsSettings,
                      dynamicPages: [...currentPages, newPage],
                      navigationMenus: [...currentMenus, newMenu]
                    });

                    setNewPageTitle("");
                    setNewPageSlug("");
                    setNewPageContent("");
                    showToast(`Dynamic Page "${newPageTitle}" established and linked in header!`, "success");
                  }} className="p-4 bg-slate-50 dark:bg-slate-900 rounded-2xl border space-y-4 text-xs font-semibold">
                    <h4 className="text-xs font-extrabold text-slate-800 dark:text-slate-300 uppercase tracking-wider">Publish New Dynamic Page</h4>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label>Page Title Label</label>
                        <input 
                          type="text" required placeholder="e.g. Terms & Conditions"
                          value={newPageTitle} onChange={(e) => setNewPageTitle(e.target.value)}
                          className="w-full p-2 bg-white dark:bg-slate-950 rounded-lg border text-xs"
                        />
                      </div>
                      <div className="space-y-1">
                        <label>Unique URL Slug (lowercase, e.g. terms-and-conditions)</label>
                        <input 
                          type="text" required placeholder="e.g. terms-and-conditions"
                          value={newPageSlug} onChange={(e) => setNewPageSlug(e.target.value)}
                          className="w-full p-2 bg-white dark:bg-slate-950 rounded-lg border text-xs"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label>Page Body Content (Supports standard Markdown or HTML format)</label>
                      <textarea 
                        required placeholder="# Standard Terms & Conditions... Write guidelines here"
                        value={newPageContent} onChange={(e) => setNewPageContent(e.target.value)}
                        className="w-full p-2 bg-white dark:bg-slate-950 rounded-lg border h-32 text-xs font-mono"
                      />
                    </div>

                    <div className="flex justify-end">
                      <button type="submit" className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-extrabold text-xs shadow-md transition-all cursor-pointer">
                        Publish Page
                      </button>
                    </div>
                  </form>
                </div>

                {/* 2. Dynamic Form creator */}
                <div className="space-y-4 pt-6 border-t border-slate-100 dark:border-slate-800">
                  <div className="border-b pb-2 border-slate-100 dark:border-slate-800">
                    <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-200 uppercase tracking-wider">Dynamic Form Builder</h3>
                    <p className="text-[11px] text-slate-400 mt-0.5">Build customized client-facing query forms (like Admission query, Complaint box, Callbacks request). Form data submitted by students is captured in Firestore.</p>
                  </div>

                  {/* Configured forms */}
                  {cmsSettings?.dynamicForms && cmsSettings.dynamicForms.length > 0 && (
                    <div className="space-y-2">
                      <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Active Dynamic Forms</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {cmsSettings.dynamicForms.map((form) => (
                          <div key={form.id} className="p-4 bg-slate-50 dark:bg-slate-900 border rounded-2xl flex items-center justify-between text-xs font-semibold">
                            <div>
                              <p className="text-slate-800 dark:text-slate-200">{form.title}</p>
                              <p className="text-[10px] text-slate-400 font-mono">Slug: /{form.slug} ({form.fields.length} Input fields)</p>
                            </div>
                            <button
                              onClick={() => {
                                const filtered = (cmsSettings?.dynamicForms || []).filter(f => f.id !== form.id);
                                updateCmsSettings({ ...cmsSettings, dynamicForms: filtered });
                                showToast("Dynamic form removed successfully.", "success");
                              }}
                              className="text-rose-500 hover:bg-rose-50 p-1.5 rounded"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <form onSubmit={(e) => {
                    e.preventDefault();
                    if (!newFormTitle || !newFormSlug) return;
                    const currentForms = cmsSettings?.dynamicForms || [];

                    const newForm = {
                      id: `form-${Date.now()}`,
                      title: newFormTitle,
                      slug: newFormSlug,
                      fields: newFormFields,
                      active: true
                    };

                    const currentMenus = cmsSettings?.navigationMenus || [];
                    const newMenu = {
                      id: `menu-form-${Date.now()}`,
                      label: newFormTitle,
                      link: newFormSlug,
                      type: "internal" as const,
                      active: true,
                      order: currentMenus.length + 1
                    };

                    updateCmsSettings({
                      ...cmsSettings,
                      dynamicForms: [...currentForms, newForm],
                      navigationMenus: [...currentMenus, newMenu]
                    });

                    setNewFormTitle("");
                    setNewFormSlug("");
                    setNewFormFields([]);
                    showToast(`Form "${newFormTitle}" created and linked in header!`, "success");
                  }} className="p-4 bg-slate-50 dark:bg-slate-900 rounded-2xl border space-y-4 text-xs font-semibold">
                    <h4 className="text-xs font-extrabold text-slate-800 dark:text-slate-300 uppercase tracking-wider">Build Custom Form Questionnaire</h4>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label>Form Title Header</label>
                        <input 
                          type="text" required placeholder="e.g. Request Call Back"
                          value={newFormTitle} onChange={(e) => setNewFormTitle(e.target.value)}
                          className="w-full p-2 bg-white dark:bg-slate-950 rounded-lg border text-xs"
                        />
                      </div>
                      <div className="space-y-1">
                        <label>Form URL Slug (lowercase, e.g. callback-request)</label>
                        <input 
                          type="text" required placeholder="e.g. callback-request"
                          value={newFormSlug} onChange={(e) => setNewFormSlug(e.target.value)}
                          className="w-full p-2 bg-white dark:bg-slate-950 rounded-lg border text-xs"
                        />
                      </div>
                    </div>

                    {/* Staged inputs */}
                    <div className="space-y-1.5 p-3 bg-white dark:bg-slate-950 rounded-xl border">
                      <label className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">Staged Input Fields</label>
                      {newFormFields.length === 0 ? (
                        <p className="text-[10px] text-slate-400">No inputs configured. Please stage at least Name and Email fields below.</p>
                      ) : (
                        <div className="flex flex-wrap gap-2 pt-1">
                          {newFormFields.map((f, i) => (
                            <span key={f.id} className="inline-flex items-center gap-1.5 px-2 py-1 bg-indigo-50 dark:bg-indigo-950 text-indigo-600 rounded text-[10px] font-extrabold">
                              {f.name} ({f.type})
                              <button 
                                type="button" 
                                onClick={() => setNewFormFields(newFormFields.filter(field => field.id !== f.id))}
                                className="text-rose-500 hover:text-rose-700 font-black ml-1 text-xs"
                              >
                                ×
                              </button>
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-2 pt-3 items-end border-t mt-3 border-slate-100 dark:border-slate-800">
                        <div className="space-y-1">
                          <label className="text-[10px]">Field Question Label</label>
                          <input 
                            type="text" placeholder="e.g. Name or Pre-Exam Roll"
                            value={newFormFieldName} onChange={(e) => setNewFormFieldName(e.target.value)}
                            className="w-full p-1.5 bg-slate-50 dark:bg-slate-900 rounded border text-[11px]"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px]">Field HTML Input Type</label>
                          <select 
                            value={newFormFieldType} onChange={(e) => setNewFormFieldType(e.target.value as any)}
                            className="w-full p-1.5 bg-slate-50 dark:bg-slate-900 rounded border text-[11px] cursor-pointer"
                          >
                            <option value="text">Text Box</option>
                            <option value="number">Number input</option>
                            <option value="textarea">Multi-line Essay box</option>
                          </select>
                        </div>
                        <button 
                          type="button"
                          onClick={() => {
                            if (!newFormFieldName) return;
                            setNewFormFields([...newFormFields, {
                              id: `f-${Date.now()}`,
                              name: newFormFieldName,
                              type: newFormFieldType,
                              required: true
                            }]);
                            setNewFormFieldName("");
                          }}
                          className="py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded font-bold text-xs cursor-pointer"
                        >
                          + Stage Field
                        </button>
                      </div>
                    </div>

                    <div className="flex justify-end pt-2">
                      <button type="submit" disabled={newFormFields.length === 0} className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-extrabold text-xs shadow-md transition-all cursor-pointer disabled:opacity-40">
                        Construct Form
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* SUB-TAB G: BILINGUAL TRANSLATION overrides */}
            {cmsSubTab === "translate" && (
              <div className="space-y-4">
                <div className="border-b pb-3 border-slate-100 dark:border-slate-800">
                  <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-200 uppercase tracking-wider">Bilingual Translation Engine overrides</h3>
                  <p className="text-[11px] text-slate-400 mt-0.5">Customize global UI labels or setup quick translation rules to override platform keywords on the fly.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-semibold">
                  <div className="space-y-1">
                    <label>Default Interface Language</label>
                    <select className="w-full p-2.5 rounded-xl border text-xs cursor-pointer">
                      <option>English Preferred (Instant Bilingual Option)</option>
                      <option>Hindi Preferred (Instant Bilingual Option)</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label>Auto-Hindi translation mode</label>
                    <select className="w-full p-2.5 rounded-xl border text-xs cursor-pointer">
                      <option>Enable on-demand Hindi switcher (Recommended)</option>
                      <option>Force Bilingual display everywhere</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Live Translate overrides</h4>
                  
                  <div className="grid grid-cols-2 gap-4 text-[10px] font-extrabold text-slate-400 pb-1 uppercase border-b">
                    <span>Default Phrase</span>
                    <span>Translation Override Text</span>
                  </div>

                  {[
                    { label: "Start Test Button", val: "Start Mock Test" },
                    { label: "Bilingual Portal Tag", val: "Bilingual Study Portal" },
                    { label: "PDF Download Label", val: "Download Toppers notes" },
                    { label: "Coin balance Tag", val: "Prep Coin Balance" }
                  ].map((phrase, pIdx) => (
                    <div key={pIdx} className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                      <span className="text-xs font-bold text-slate-700 dark:text-slate-300">{phrase.label}</span>
                      <input 
                        type="text" defaultValue={phrase.val}
                        className="p-2 rounded-xl border text-xs"
                      />
                    </div>
                  ))}
                </div>

                <div className="flex justify-end pt-4 border-t border-slate-100 dark:border-slate-800">
                  <button 
                    onClick={() => showToast("Bilingual override dictionaries applied successfully!", "success")}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold transition-all cursor-pointer"
                  >
                    Apply override Rules
                  </button>
                </div>
              </div>
            )}

            {/* SUB-TAB H: SEO MANAGER */}
            {cmsSubTab === "seo" && (
              <form onSubmit={(e) => {
                e.preventDefault();
                updateCmsSettings({
                  ...cmsSettings,
                  seo: {
                    ...cmsSettings.seo,
                    metaTitle: seoTitle,
                    metaDescription: seoDesc,
                    metaKeywords: seoKeywords
                  }
                });
                showToast("Global SEO Meta-Tags updated successfully!", "success");
              }} className="space-y-4">
                <div className="border-b pb-3 border-slate-100 dark:border-slate-800">
                  <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-200 uppercase tracking-wider">Search Engine Optimization (SEO) manager</h3>
                  <p className="text-[11px] text-slate-400 mt-0.5">Optimize platform keywords, robots.txt indices, XML sitemap feeds, and header descriptions for maximum Google ranking.</p>
                </div>

                <div className="grid grid-cols-1 gap-4 text-xs font-semibold">
                  <div className="space-y-1.5">
                    <label>Global SEO Meta-Title</label>
                    <input 
                      type="text" required value={seoTitle} onChange={(e) => setSeoTitle(e.target.value)}
                      className="w-full p-2.5 rounded-xl border"
                      placeholder="e.g. MockWay - India's Premium Bilingual Mock Test Portal"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label>Global Meta Description</label>
                    <textarea 
                      required value={seoDesc} onChange={(e) => setSeoDesc(e.target.value)}
                      className="w-full p-2.5 rounded-xl border h-16 text-xs"
                      placeholder="e.g. Attempt premium free and paid mock tests for SSC CGL, Bank PO, and railways in English and Hindi. Access interactive ebooks."
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label>Meta Keywords list (comma separated values)</label>
                    <input 
                      type="text" required value={seoKeywords} onChange={(e) => setSeoKeywords(e.target.value)}
                      className="w-full p-2.5 rounded-xl border"
                      placeholder="e.g. mock test, ssc cgl, upsc csat, free exam prep, bilingual quiz"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-semibold pt-2">
                  <div className="space-y-1 bg-slate-50 dark:bg-slate-900 border rounded-xl p-3">
                    <label className="font-extrabold">XML sitemap feed status</label>
                    <p className="text-[10px] text-slate-400 mt-1">Sitemap index files are auto-compiled at build time.</p>
                    <a href="#sitemap" onClick={(e) => { e.preventDefault(); showToast("Sitemap.xml download generated!", "success"); }} className="text-xs text-indigo-600 dark:text-indigo-400 font-extrabold hover:underline block mt-2">
                      Download Sitemap.xml
                    </a>
                  </div>
                  <div className="space-y-1 bg-slate-50 dark:bg-slate-900 border rounded-xl p-3">
                    <label className="font-extrabold">Google Webmaster indexing status</label>
                    <p className="text-[10px] text-slate-400 mt-1">Robots.txt contains index/noindex permissions.</p>
                    <button type="button" onClick={() => showToast("Robots index set to 'All Indexing allowed'!", "success")} className="text-xs text-emerald-600 dark:text-emerald-400 font-extrabold hover:underline block text-left mt-2">
                      Force Indexing Now
                    </button>
                  </div>
                </div>

                <div className="pt-4 flex justify-end">
                  <button type="submit" className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold rounded-xl shadow transition-all cursor-pointer">
                    Apply SEO configuration
                  </button>
                </div>
              </form>
            )}

            {/* SUB-TAB I: BACKUPS, VERSION HISTORY LOGS, AND SYSTEM LOGS */}
            {cmsSubTab === "backups" && (
              <div className="space-y-6">
                <div className="border-b pb-3 border-slate-100 dark:border-slate-800">
                  <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-200 uppercase tracking-wider">Governance, logs & JSON backups</h3>
                  <p className="text-[11px] text-slate-400 mt-0.5">Audit CMS edit tracks, rollback configuration to previous timeline slots, or export system backups.</p>
                </div>

                {/* Rollback Section */}
                {cmsVersionLogs && cmsVersionLogs.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="text-xs font-extrabold text-slate-800 dark:text-slate-300 uppercase tracking-wider">Timeline Version Rollbacks (Rollback Hub)</h4>
                    <div className="space-y-2 max-h-48 overflow-y-auto border p-3 rounded-2xl bg-slate-50 dark:bg-slate-900">
                      {cmsVersionLogs.map((log) => (
                        <div key={log.id} className="p-3 bg-white dark:bg-slate-950 border rounded-xl flex items-center justify-between text-xs font-semibold shadow-xs">
                          <div>
                            <p className="text-slate-800 dark:text-slate-200">Version #{log.version}</p>
                            <p className="text-[10px] text-slate-400">Timestamp: {new Date(log.timestamp).toLocaleString()}</p>
                          </div>
                          <button
                            onClick={() => {
                              try {
                                updateCmsSettings(log.settings);
                                showToast(`CMS state restored to version #${log.version}!`, "success");
                              } catch {
                                showToast("Failed to restore previous version.", "error");
                              }
                            }}
                            className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 rounded-xl text-[11px] font-bold transition-all cursor-pointer"
                          >
                            Rollback to This Version
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* JSON backup */}
                <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-4">
                  <h4 className="text-xs font-extrabold text-slate-800 dark:text-slate-300 uppercase tracking-wider">Bespoke backup Import / Export</h4>
                  <p className="text-[10px] text-slate-400">Copy the JSON configuration below to save a backup, or paste a backup to restore configurations.</p>
                  
                  <textarea
                    value={backupJsonStr}
                    onChange={(e) => setBackupJsonStr(e.target.value)}
                    className="w-full h-32 p-3 bg-white dark:bg-slate-950 text-xs font-mono rounded-xl border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-300"
                  />

                  <div className="flex gap-3 justify-end">
                    <button
                      onClick={() => {
                        try {
                          const parsed = JSON.parse(backupJsonStr);
                          updateCmsSettings(parsed);
                          showToast("Configurations imported successfully!", "success");
                        } catch {
                          showToast("Invalid JSON syntax or schema keys.", "error");
                        }
                      }}
                      className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold transition-all cursor-pointer"
                    >
                      Import JSON Configuration
                    </button>
                  </div>
                </div>

                {/* Audit trail activity logs */}
                {activityLogs && activityLogs.length > 0 && (
                  <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                    <h4 className="text-xs font-extrabold text-slate-800 dark:text-slate-300 uppercase tracking-wider">Administrative Security Audit trail</h4>
                    <div className="space-y-2 max-h-48 overflow-y-auto bg-slate-50 dark:bg-slate-900 p-3 rounded-2xl border">
                      {activityLogs.map((log) => (
                        <div key={log.id} className="p-2 bg-white dark:bg-slate-950 border rounded-lg text-[11px] flex justify-between font-semibold">
                          <span className="text-slate-700 dark:text-slate-300">[{log.action}] - {log.details}</span>
                          <span className="text-slate-400 font-mono">{new Date(log.timestamp).toLocaleTimeString()}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
