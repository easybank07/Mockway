import React, { useState, useEffect } from "react";
import { MockTest, Question, ExamSection, TestAttempt } from "../types";
import { useApp } from "../context/AppContext";
import { uploadImageToStorage, exportTestToJson, duplicateTestInFirestore } from "../lib/examFirestore";
import { 
  Trophy, Clock, ShieldAlert, CheckCircle, Plus, Trash2, Edit2, Copy, 
  Download, Upload, FileText, ChevronRight, HelpCircle, ArrowRight, Star,
  Award, BarChart3, RotateCcw, AlertTriangle, Eye, Settings, Languages, 
  Lock, RefreshCcw, Search, FileSpreadsheet, Key, CheckSquare, ListPlus
} from "lucide-react";

interface MockTestConfigPanelProps {
  test: MockTest;
  onSave: (updatedTest: MockTest) => void;
  onCancel: () => void;
}

export const MockTestConfigPanel: React.FC<MockTestConfigPanelProps> = ({ test, onSave, onCancel }) => {
  const { showToast, testAttemptsList, user, patterns } = useApp();
  const [activeTab, setActiveTab] = useState<"basic" | "time" | "sections" | "questions" | "marking_nav" | "result_security" | "advanced" | "analytics">("basic");
  
  // Local mutable state representing the draft mock test
  const [draft, setDraft] = useState<MockTest>({
    ...test,
    sections: test.sections || [],
    questions: test.questions || [],
    instructions: test.instructions || "",
    testCode: test.testCode || `CODE-${test.category.substring(0,3).toUpperCase()}-${Date.now().toString().slice(-4)}`,
    language: test.language || "Bilingual",
    isDraft: test.isDraft !== undefined ? test.isDraft : false,
    isActive: test.isActive !== undefined ? test.isActive : true,
    enableTimer: test.enableTimer !== undefined ? test.enableTimer : true,
    autoSubmitOnTimerEnd: test.autoSubmitOnTimerEnd !== undefined ? test.autoSubmitOnTimerEnd : true,
    pauseTimer: test.pauseTimer !== undefined ? test.pauseTimer : false,
    resumeTimer: test.resumeTimer !== undefined ? test.resumeTimer : true,
    timeZone: test.timeZone || "IST (UTC+5:30)",
    marksPerQuestion: test.marksPerQuestion || 2,
    negativeMarks: test.negativeMarks || 0.5,
    partialMarking: test.partialMarking !== undefined ? test.partialMarking : false,
    bonusMarks: test.bonusMarks || 0,
    skipAllowed: test.skipAllowed !== undefined ? test.skipAllowed : true,
    navEnableNext: test.navEnableNext !== undefined ? test.navEnableNext : true,
    navEnablePrevious: test.navEnablePrevious !== undefined ? test.navEnablePrevious : true,
    navEnableJump: test.navEnableJump !== undefined ? test.navEnableJump : true,
    navEnableMarkForReview: test.navEnableMarkForReview !== undefined ? test.navEnableMarkForReview : true,
    navEnableSaveNext: test.navEnableSaveNext !== undefined ? test.navEnableSaveNext : true,
    navEnableClearResponse: test.navEnableClearResponse !== undefined ? test.navEnableClearResponse : true,
    navEnableReviewScreen: test.navEnableReviewScreen !== undefined ? test.navEnableReviewScreen : true,
    instantResult: test.instantResult !== undefined ? test.instantResult : true,
    resultAfterExamEnds: test.resultAfterExamEnds !== undefined ? test.resultAfterExamEnds : false,
    showScore: test.showScore !== undefined ? test.showScore : true,
    showRank: test.showRank !== undefined ? test.showRank : true,
    showPercentile: test.showPercentile !== undefined ? test.showPercentile : true,
    showAccuracy: test.showAccuracy !== undefined ? test.showAccuracy : true,
    showTimeTaken: test.showTimeTaken !== undefined ? test.showTimeTaken : true,
    showCorrectAnswers: test.showCorrectAnswers !== undefined ? test.showCorrectAnswers : true,
    showExplanation: test.showExplanation !== undefined ? test.showExplanation : true,
    downloadScorecard: test.downloadScorecard !== undefined ? test.downloadScorecard : true,
    fullScreenMode: test.fullScreenMode !== undefined ? test.fullScreenMode : false,
    disableCopy: test.disableCopy !== undefined ? test.disableCopy : true,
    disableRightClick: test.disableRightClick !== undefined ? test.disableRightClick : true,
    disableScreenshotWarning: test.disableScreenshotWarning !== undefined ? test.disableScreenshotWarning : true,
    tabSwitchDetection: test.tabSwitchDetection !== undefined ? test.tabSwitchDetection : true,
    autoSubmitOnMultipleTabSwitch: test.autoSubmitOnMultipleTabSwitch !== undefined ? test.autoSubmitOnMultipleTabSwitch : true,
    webcamMonitoring: test.webcamMonitoring !== undefined ? test.webcamMonitoring : false,
    randomQuestions: test.randomQuestions !== undefined ? test.randomQuestions : false,
    randomOptions: test.randomOptions !== undefined ? test.randomOptions : false,
    attemptLimit: test.attemptLimit || 0,
    passingMarks: test.passingMarks || 40,
    passingPercentage: test.passingPercentage || 40,
    certificateAfterPassing: test.certificateAfterPassing !== undefined ? test.certificateAfterPassing : true,
    testVisibility: test.testVisibility || "public",
    passwordProtected: test.passwordProtected !== undefined ? test.passwordProtected : false,
    password: test.password || ""
  });

  // Keep track of the currently edited or added question
  const [selectedQId, setSelectedQId] = useState<string | null>(null);
  const [editingQuestion, setEditingQuestion] = useState<Question>({
    id: `q-${Date.now()}`,
    titleEn: "",
    titleHi: "",
    optionsEn: ["", "", "", ""],
    optionsHi: ["", "", "", ""],
    correctAnswer: 0,
    explanationEn: "",
    explanationHi: "",
    marks: 2,
    negativeMarks: 0.5,
    difficulty: "Medium",
    topic: "General",
    subject: "Integrated",
    category: draft.category,
    type: "single"
  });

  // Bulk Upload states
  const [bulkInput, setBulkInput] = useState("");
  const [bulkFormat, setBulkFormat] = useState<"csv" | "json">("csv");

  // Section States
  const [newSectionName, setNewSectionName] = useState("");
  const [newSectionTimer, setNewSectionTimer] = useState(20);

  // Filter attempts for this test
  const testAttempts = testAttemptsList?.filter(a => a.testId === draft.id) || [];

  const updateDraftField = (field: keyof MockTest, value: any) => {
    setDraft(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSave = () => {
    if (!draft.title.trim()) {
      showToast("Test Name is required.", "warning");
      return;
    }
    // Sync counters
    const finalDraft = {
      ...draft,
      questionsCount: draft.questions.length,
      totalMarks: draft.questions.reduce((sum, q) => sum + (q.marks || 2), 0)
    };
    onSave(finalDraft);
  };

  // --- SECTION BUILDERS ---
  const handleAddSection = () => {
    if (!newSectionName.trim()) return;
    const newSec: ExamSection = {
      id: `sec-${Date.now()}`,
      name: newSectionName,
      questionsCount: 0,
      totalMarks: 0,
      negativeMarks: 0.5,
      durationMinutes: newSectionTimer,
      enableSectionTimer: true,
      order: (draft.sections?.length || 0) + 1,
      lockPrevious: true,
      allowBackNavigation: true,
      shuffleQuestions: false,
      shuffleOptions: false
    };
    updateDraftField("sections", [...(draft.sections || []), newSec]);
    setNewSectionName("");
    showToast(`Section "${newSec.name}" added successfully.`, "success");
  };

  const handleRemoveSection = (secId: string) => {
    updateDraftField("sections", (draft.sections || []).filter(s => s.id !== secId));
    showToast("Section removed.", "info");
  };

  // --- QUESTION BUILDERS ---
  const handleSelectQuestionForEdit = (q: Question) => {
    setSelectedQId(q.id);
    setEditingQuestion({
      ...q,
      optionsEn: q.optionsEn?.length ? [...q.optionsEn] : ["", "", "", ""],
      optionsHi: q.optionsHi?.length ? [...q.optionsHi] : ["", "", "", ""],
      correctAnswers: q.correctAnswers || []
    });
  };

  const handleCreateNewQuestionInit = () => {
    setSelectedQId("new");
    setEditingQuestion({
      id: `q-${Date.now()}`,
      titleEn: "",
      titleHi: "",
      optionsEn: ["", "", "", ""],
      optionsHi: ["", "", "", ""],
      correctAnswer: 0,
      explanationEn: "",
      explanationHi: "",
      marks: draft.marksPerQuestion || 2,
      negativeMarks: draft.negativeMarks || 0.5,
      difficulty: "Medium",
      topic: "General Reasoning",
      subject: "Quantitative Aptitude",
      category: draft.category,
      type: "single"
    });
  };

  const handleSaveQuestion = () => {
    if (!editingQuestion.titleEn.trim() && !editingQuestion.titleHi.trim()) {
      showToast("Question title is required.", "warning");
      return;
    }

    let updatedQuestions = [...draft.questions];
    if (selectedQId === "new") {
      updatedQuestions.push(editingQuestion);
      showToast("New Question added to drafting exam.", "success");
    } else {
      updatedQuestions = updatedQuestions.map(q => q.id === editingQuestion.id ? editingQuestion : q);
      showToast("Question edits updated successfully.", "success");
    }

    setDraft(prev => ({
      ...prev,
      questions: updatedQuestions,
      questionsCount: updatedQuestions.length,
      totalMarks: updatedQuestions.reduce((sum, q) => sum + (q.marks || 2), 0)
    }));

    setSelectedQId(null);
  };

  const handleRemoveQuestion = (qId: string) => {
    const updated = draft.questions.filter(q => q.id !== qId);
    setDraft(prev => ({
      ...prev,
      questions: updated,
      questionsCount: updated.length,
      totalMarks: updated.reduce((sum, q) => sum + (q.marks || 2), 0)
    }));
    showToast("Question deleted from test configuration.", "success");
  };

  const handleQuestionImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      showToast("Uploading image to secure storage...", "info");
      const url = await uploadImageToStorage(file);
      setEditingQuestion(prev => ({ ...prev, imageUrl: url }));
      showToast("Question Image added successfully!", "success");
    } catch (err) {
      showToast("Image upload failed.", "error");
    }
  };

  // --- BULK IMPORTERS ---
  const handleBulkImport = () => {
    if (!bulkInput.trim()) {
      showToast("Please paste contents into bulk upload box first.", "warning");
      return;
    }

    try {
      if (bulkFormat === "json") {
        const parsed = JSON.parse(bulkInput);
        const newQs: Question[] = Array.isArray(parsed) ? parsed : [parsed];
        const sanitized = newQs.map((item, idx) => {
          const q = item as any;
          return {
            id: q.id || `q-imported-${Date.now()}-${idx}`,
            titleEn: q.titleEn || q.question || "Untitled Question En",
            titleHi: q.titleHi || q.questionHi || "शीर्षक रहित हिंदी प्रश्न",
            optionsEn: q.optionsEn || q.options || ["", "", "", ""],
            optionsHi: q.optionsHi || q.optionsHi || ["", "", "", ""],
            correctAnswer: q.correctAnswer !== undefined ? q.correctAnswer : 0,
            explanationEn: q.explanationEn || q.explanation || "",
            explanationHi: q.explanationHi || q.explanationHi || "",
            marks: q.marks || draft.marksPerQuestion || 2,
            negativeMarks: q.negativeMarks || draft.negativeMarks || 0.5,
            difficulty: q.difficulty || "Medium",
            topic: q.topic || "General",
            subject: q.subject || draft.subject || "Quantitative Aptitude",
            category: draft.category,
            type: q.type || "single"
          };
        });

        setDraft(prev => ({
          ...prev,
          questions: [...prev.questions, ...sanitized],
          questionsCount: prev.questions.length + sanitized.length,
          totalMarks: prev.questions.reduce((sum, q) => sum + (q.marks || 2), 0) + sanitized.reduce((sum, q) => sum + q.marks, 0)
        }));
        setBulkInput("");
        showToast(`Bulk imported ${sanitized.length} questions successfully!`, "success");
      } else {
        // Simple CSV parser
        const lines = bulkInput.split("\n").filter(l => l.trim().length > 0);
        const importedList: Question[] = [];

        lines.forEach((line, idx) => {
          // Format: QuestionEn|QuestionHi|OptA_En|OptB_En|OptC_En|OptD_En|OptA_Hi|OptB_Hi|CorrectIdx|ExplanationEn|ExplanationHi
          const parts = line.split("|").map(p => p.trim());
          if (parts.length >= 8) {
            importedList.push({
              id: `q-csv-${Date.now()}-${idx}`,
              titleEn: parts[0],
              titleHi: parts[1] || parts[0],
              optionsEn: [parts[2], parts[3], parts[4], parts[5]].filter(Boolean),
              optionsHi: [parts[6], parts[7], parts[6], parts[7]].map(o => o || ""),
              correctAnswer: parseInt(parts[8]) || 0,
              explanationEn: parts[9] || "",
              explanationHi: parts[10] || "",
              marks: draft.marksPerQuestion || 2,
              negativeMarks: draft.negativeMarks || 0.5,
              difficulty: "Medium",
              topic: "General Aptitude",
              subject: draft.subject || "Quantitative Aptitude",
              category: draft.category,
              type: "single"
            });
          }
        });

        if (importedList.length === 0) {
          throw new Error("No rows matched the CSV pipeline schema format.");
        }

        setDraft(prev => ({
          ...prev,
          questions: [...prev.questions, ...importedList],
          questionsCount: prev.questions.length + importedList.length,
          totalMarks: prev.questions.reduce((sum, q) => sum + (q.marks || 2), 0) + importedList.reduce((sum, q) => sum + q.marks, 0)
        }));
        setBulkInput("");
        showToast(`Bulk parsed ${importedList.length} CSV rows!`, "success");
      }
    } catch (err: any) {
      showToast(`Bulk Import Failed: ${err.message}`, "error");
    }
  };

  // Compute stats for analytics tab
  const avgScore = testAttempts.length > 0 
    ? Math.round(testAttempts.reduce((sum, a) => sum + a.score, 0) / testAttempts.length) 
    : 0;
  const maxScore = testAttempts.length > 0 
    ? Math.max(...testAttempts.map(a => a.score)) 
    : 0;
  const minScore = testAttempts.length > 0 
    ? Math.min(...testAttempts.map(a => a.score)) 
    : 0;
  const passCount = testAttempts.filter(a => a.score >= (draft.passingMarks || 40)).length;
  const passPercent = testAttempts.length > 0 ? Math.round((passCount / testAttempts.length) * 100) : 0;

  return (
    <div id="mock-test-config-panel" className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl shadow-sm overflow-hidden animate-fade-in max-w-5xl mx-auto">
      {/* Header bar */}
      <div className="bg-slate-50 dark:bg-slate-800/50 px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Settings className="h-5 w-5 text-indigo-600 animate-spin" style={{ animationDuration: '6s' }} />
          <div>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white uppercase tracking-tight">
              Exam Studio Engine Settings
            </h3>
            <p className="text-[10px] text-slate-400 font-bold uppercase mt-0.5">
              Drafting: <span className="text-indigo-600">{draft.title || "Untitled Test"}</span> • {draft.testCode}
            </p>
          </div>
        </div>

        <div className="flex gap-2 text-xs">
          <button 
            onClick={onCancel}
            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-lg font-bold transition-all cursor-pointer"
          >
            Go Back
          </button>
          <button 
            onClick={handleSave}
            className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold shadow-md shadow-indigo-600/10 hover:shadow-indigo-600/20 active:scale-95 transition-all cursor-pointer"
          >
            Deploy Engine Settings
          </button>
        </div>
      </div>

      {/* Tabs list */}
      <div className="flex overflow-x-auto border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 p-2 gap-1.5">
        {[
          { id: "basic", label: "Basic Setup" },
          { id: "time", label: "Time Settings" },
          { id: "sections", label: "Exam Sections" },
          { id: "questions", label: "Question Bank Builder" },
          { id: "marking_nav", label: "Marking & Navigation" },
          { id: "result_security", label: "Result & Security" },
          { id: "advanced", label: "Advanced Controls" },
          { id: "analytics", label: "Exam Analytics" }
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id as any)}
            className={`px-3.5 py-1.5 text-xs font-bold rounded-xl whitespace-nowrap transition-all ${
              activeTab === t.id 
                ? "bg-indigo-600 text-white shadow-xs" 
                : "text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Inner Panels */}
      <div className="p-6 min-h-[400px]">

        {/* 1. BASIC SETTINGS PANEL */}
        {activeTab === "basic" && (
          <div className="space-y-6 animate-fade-in text-xs">
            <h4 className="text-sm font-extrabold text-slate-800 dark:text-slate-200 border-b pb-2 flex items-center gap-1.5">
              <Trophy className="h-4.5 w-4.5 text-indigo-500" />
              <span>Core Examination Identifiers</span>
            </h4>

            {/* Reusable Pattern Loader */}
            {patterns && patterns.length > 0 && (
              <div className="bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-500/10 p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h5 className="font-extrabold text-slate-800 dark:text-slate-200">Load Setup from No-Code Exam Pattern</h5>
                  <p className="text-[10px] text-slate-400 mt-0.5">Instantly auto-configure sections, marking schemes, proctoring security, and timer settings from a reusable template.</p>
                </div>
                <select
                  onChange={(e) => {
                    const patternId = e.target.value;
                    if (!patternId) return;
                    const selected = patterns.find(p => p.id === patternId);
                    if (selected) {
                      setDraft(prev => ({
                        ...prev,
                        title: selected.examName,
                        category: selected.examCategory || prev.category,
                        language: selected.languages ? selected.languages.join(", ") : prev.language,
                        isFree: selected.freePremium === "free",
                        isLive: selected.activeInactive === "active",
                        sections: selected.sections ? selected.sections.map((sec, idx) => ({
                          id: sec.id || `sec-${Date.now()}-${idx}`,
                          name: sec.sectionName,
                          code: sec.sectionCode,
                          questionsCount: 0,
                          totalMarks: sec.marks || 50,
                          negativeMarks: sec.negativeMarks || 0.5,
                          durationMinutes: sec.sectionTime || 20,
                          enableSectionTimer: sec.enableSectionTimer !== undefined ? sec.enableSectionTimer : true,
                          order: sec.sectionOrder || (idx + 1),
                          lockPrevious: sec.lockPreviousSection !== undefined ? sec.lockPreviousSection : true,
                          allowBackNavigation: sec.allowBackNavigation !== undefined ? sec.allowBackNavigation : true,
                          shuffleQuestions: sec.shuffleQuestions !== undefined ? sec.shuffleQuestions : false,
                          shuffleOptions: sec.shuffleOptions !== undefined ? sec.shuffleOptions : false
                        })) : prev.sections,
                        durationMinutes: selected.sections ? selected.sections.reduce((sum, s) => sum + (s.sectionTime || 0), 0) : prev.durationMinutes,
                        enableTimer: true,
                        autoSubmitOnTimerEnd: true,
                        fullScreenMode: selected.securityRules?.fullScreenMode || prev.fullScreenMode,
                        disableCopy: selected.securityRules?.disableCopyPaste || prev.disableCopy,
                        disableRightClick: selected.securityRules?.disableRightClick || prev.disableRightClick,
                        disableScreenshotWarning: selected.securityRules?.disableScreenshotAndPrint || prev.disableScreenshotWarning,
                        tabSwitchDetection: selected.securityRules?.tabSwitchAlerts || prev.tabSwitchDetection,
                        autoSubmitOnMultipleTabSwitch: selected.securityRules?.autoSubmitOnTabSwitchViolation || prev.autoSubmitOnMultipleTabSwitch,
                        webcamMonitoring: selected.securityRules?.webcamMonitoringAndAiProctoring || prev.webcamMonitoring,
                        instantResult: selected.resultsPublishing?.instantResultGeneration || prev.instantResult,
                        resultAfterExamEnds: selected.resultsPublishing?.delayedPublishAfterDateRange || prev.resultAfterExamEnds,
                        showScore: selected.resultsPublishing?.displayComprehensiveMarksheet || prev.showScore,
                        showRank: selected.resultsPublishing?.displayGlobalRankings || prev.showRank,
                        showPercentile: selected.resultsPublishing?.displayStudentPercentile || prev.showPercentile,
                        showAccuracy: selected.resultsPublishing?.displayAccuracyPercentage || prev.showAccuracy,
                        showTimeTaken: selected.resultsPublishing?.displayTimeTakenPerSection || prev.showTimeTaken,
                        showCorrectAnswers: selected.resultsPublishing?.allowAnswerKeyDownload || prev.showCorrectAnswers,
                        showExplanation: selected.resultsPublishing?.allowAnswerKeyDownload || prev.showExplanation,
                      }));
                      showToast(`Applied "${selected.examName}" (${selected.shortName}) template! All sections, rules & metrics are mapped.`, "success");
                    }
                  }}
                  className="p-2 bg-white dark:bg-slate-900 border text-xs rounded-xl font-bold text-slate-700 dark:text-slate-300 cursor-pointer min-w-[200px]"
                >
                  <option value="">-- Apply Reusable Template --</option>
                  {patterns.map(p => (
                    <option key={p.id} value={p.id}>{p.examName} ({p.shortName})</option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="font-bold text-slate-600 dark:text-slate-400">Exam Title Name</label>
                <input 
                  type="text" value={draft.title} onChange={(e) => updateDraftField("title", e.target.value)}
                  placeholder="e.g. SSC CGL Quant Super Series-01" className="w-full p-2.5 rounded-xl border text-xs bg-slate-50 focus:bg-white dark:bg-slate-950 dark:border-slate-800 font-medium"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-bold text-slate-600 dark:text-slate-400">Official Test Code</label>
                <input 
                  type="text" value={draft.testCode} onChange={(e) => updateDraftField("testCode", e.target.value)}
                  placeholder="e.g. SSC-Q-01" className="w-full p-2.5 rounded-xl border text-xs bg-slate-50 focus:bg-white dark:bg-slate-950 dark:border-slate-800 font-mono font-medium"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-bold text-slate-600 dark:text-slate-400">Category Group</label>
                <select 
                  value={draft.category} onChange={(e) => updateDraftField("category", e.target.value)}
                  className="w-full p-2.5 rounded-xl border text-xs bg-slate-50 dark:bg-slate-950 dark:border-slate-800 font-medium"
                >
                  <option value="SSC Exams">SSC Exams</option>
                  <option value="Banking & Insurance">Banking & Insurance</option>
                  <option value="UPSC Exams">UPSC Exams</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="font-bold text-slate-600 dark:text-slate-400">Primary Subject</label>
                <input 
                  type="text" value={draft.subject} onChange={(e) => updateDraftField("subject", e.target.value)}
                  placeholder="e.g. Mathematics" className="w-full p-2.5 rounded-xl border text-xs bg-slate-50 focus:bg-white dark:bg-slate-950 dark:border-slate-800 font-medium"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-bold text-slate-600 dark:text-slate-400">Medium Language</label>
                <select 
                  value={draft.language} onChange={(e) => updateDraftField("language", e.target.value)}
                  className="w-full p-2.5 rounded-xl border text-xs bg-slate-50 dark:bg-slate-950 dark:border-slate-800 font-medium"
                >
                  <option value="English">English Only</option>
                  <option value="Hindi">Hindi Only</option>
                  <option value="Bilingual">Bilingual (Hindi + English)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="font-bold text-slate-600 dark:text-slate-400">Difficulty Scale</label>
                <select 
                  value={draft.difficulty} onChange={(e) => updateDraftField("difficulty", e.target.value as any)}
                  className="w-full p-2.5 rounded-xl border text-xs bg-slate-50 dark:bg-slate-950 dark:border-slate-800 font-medium"
                >
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="font-bold text-slate-600 dark:text-slate-400">Exam Summary / Description</label>
              <textarea 
                value={draft.description} onChange={(e) => updateDraftField("description", e.target.value)}
                placeholder="Brief summary of syllabus coverage..." rows={3}
                className="w-full p-2.5 rounded-xl border text-xs bg-slate-50 focus:bg-white dark:bg-slate-950 dark:border-slate-800 font-medium"
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-bold text-slate-600 dark:text-slate-400">Student instructions (Shown on Entry Screen)</label>
              <textarea 
                value={draft.instructions} onChange={(e) => updateDraftField("instructions", e.target.value)}
                placeholder="Provide test policies (e.g. 1. There is negative marking...)" rows={4}
                className="w-full p-2.5 rounded-xl border text-xs bg-slate-50 focus:bg-white dark:bg-slate-950 dark:border-slate-800 font-medium"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 font-bold">
              <div className="flex items-center gap-2">
                <input 
                  type="checkbox" id="isFree" checked={draft.isFree} onChange={(e) => updateDraftField("isFree", e.target.checked)}
                  className="rounded h-4 w-4 text-indigo-600 focus:ring-0"
                />
                <label htmlFor="isFree" className="cursor-pointer select-none">Free Public Access (No Coins Required)</label>
              </div>

              <div className="flex items-center gap-2">
                <input 
                  type="checkbox" id="isDraft" checked={draft.isDraft} onChange={(e) => updateDraftField("isDraft", e.target.checked)}
                  className="rounded h-4 w-4 text-indigo-600 focus:ring-0"
                />
                <label htmlFor="isDraft" className="cursor-pointer select-none">Draft Mode (Hidden from Catalog)</label>
              </div>

              <div className="flex items-center gap-2">
                <input 
                  type="checkbox" id="isActive" checked={draft.isActive} onChange={(e) => updateDraftField("isActive", e.target.checked)}
                  className="rounded h-4 w-4 text-indigo-600 focus:ring-0"
                />
                <label htmlFor="isActive" className="cursor-pointer select-none">Active / Open for Admissions</label>
              </div>
            </div>
          </div>
        )}

        {/* 2. TIME SETTINGS PANEL */}
        {activeTab === "time" && (
          <div className="space-y-6 animate-fade-in text-xs">
            <h4 className="text-sm font-extrabold text-slate-800 dark:text-slate-200 border-b pb-2 flex items-center gap-1.5">
              <Clock className="h-4.5 w-4.5 text-indigo-500" />
              <span>Exam Clock & Scheduling Limits</span>
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="font-bold text-slate-600 dark:text-slate-400">Total Test Duration (Minutes)</label>
                <input 
                  type="number" value={draft.durationMinutes} onChange={(e) => updateDraftField("durationMinutes", parseInt(e.target.value) || 0)}
                  placeholder="60" className="w-full p-2.5 rounded-xl border text-xs bg-slate-50 dark:bg-slate-950 dark:border-slate-800 font-semibold"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-bold text-slate-600 dark:text-slate-400">Default Time Zone</label>
                <input 
                  type="text" value={draft.timeZone} onChange={(e) => updateDraftField("timeZone", e.target.value)}
                  placeholder="IST (UTC+5:30)" className="w-full p-2.5 rounded-xl border text-xs bg-slate-50 dark:bg-slate-950 dark:border-slate-800 font-semibold"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-bold text-slate-600 dark:text-slate-400">Start Time (For scheduled tests)</label>
                <input 
                  type="datetime-local" value={draft.startTime || ""} onChange={(e) => updateDraftField("startTime", e.target.value)}
                  className="w-full p-2.5 rounded-xl border text-xs bg-slate-50 dark:bg-slate-950 dark:border-slate-800 font-semibold"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-bold text-slate-600 dark:text-slate-400">End Admission Time</label>
                <input 
                  type="datetime-local" value={draft.endTime || ""} onChange={(e) => updateDraftField("endTime", e.target.value)}
                  className="w-full p-2.5 rounded-xl border text-xs bg-slate-50 dark:bg-slate-950 dark:border-slate-800 font-semibold"
                />
              </div>
            </div>

            <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-3 font-bold">
              <div className="flex items-center gap-2">
                <input 
                  type="checkbox" id="enableTimer" checked={draft.enableTimer} onChange={(e) => updateDraftField("enableTimer", e.target.checked)}
                  className="rounded"
                />
                <label htmlFor="enableTimer" className="cursor-pointer select-none">Enable Count-Down Exam Timer</label>
              </div>

              <div className="flex items-center gap-2 pl-6">
                <input 
                  type="checkbox" id="autoSubmitOnTimerEnd" checked={draft.autoSubmitOnTimerEnd} disabled={!draft.enableTimer}
                  onChange={(e) => updateDraftField("autoSubmitOnTimerEnd", e.target.checked)}
                  className="rounded"
                />
                <label htmlFor="autoSubmitOnTimerEnd" className="cursor-pointer select-none text-slate-500">Auto Submit Exam on Timer Expiration</label>
              </div>

              <div className="flex items-center gap-2">
                <input 
                  type="checkbox" id="pauseTimer" checked={draft.pauseTimer} onChange={(e) => updateDraftField("pauseTimer", e.target.checked)}
                  className="rounded"
                />
                <label htmlFor="pauseTimer" className="cursor-pointer select-none">Allow Student to Pause Exam Timer (Discretionary)</label>
              </div>

              <div className="flex items-center gap-2">
                <input 
                  type="checkbox" id="scheduleTest" checked={draft.scheduleTest} onChange={(e) => updateDraftField("scheduleTest", e.target.checked)}
                  className="rounded"
                />
                <label htmlFor="scheduleTest" className="cursor-pointer select-none">Strictly Restrict Attempt to Scheduled Window</label>
              </div>
            </div>
          </div>
        )}

        {/* 3. EXAM SECTIONS PANEL */}
        {activeTab === "sections" && (
          <div className="space-y-6 animate-fade-in text-xs">
            <h4 className="text-sm font-extrabold text-slate-800 dark:text-slate-200 border-b pb-2 flex items-center gap-1.5">
              <ListPlus className="h-4.5 w-4.5 text-indigo-500" />
              <span>Multi-Section Architecture Settings</span>
            </h4>

            {/* Existing Sections List */}
            <div className="space-y-2">
              <h5 className="font-bold text-slate-500">Active Test Sections ({(draft.sections || []).length})</h5>
              {(draft.sections || []).length === 0 ? (
                <div className="p-6 text-center border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl text-slate-400">
                  No custom sections drafted. This test will run in a single-stage composite section.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {(draft.sections || []).map((sec, idx) => (
                    <div key={sec.id} className="p-4 bg-slate-50 dark:bg-slate-950 border rounded-2xl flex items-center justify-between">
                      <div>
                        <p className="font-bold text-slate-800 dark:text-slate-200">{sec.name}</p>
                        <p className="text-[10px] text-slate-400 mt-0.5">Timer: {sec.durationMinutes} Mins • Order: {sec.order}</p>
                      </div>
                      <button 
                        onClick={() => handleRemoveSection(sec.id)}
                        className="p-2 text-rose-500 hover:bg-rose-50 rounded-xl cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Create Section form */}
            <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-4">
              <p className="font-bold text-slate-700 dark:text-slate-300">Create New Composite Section</p>
              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
                <div className="space-y-1.5">
                  <label className="font-bold text-slate-600">Section Name</label>
                  <input 
                    type="text" placeholder="e.g. Reasoning Ability" value={newSectionName}
                    onChange={(e) => setNewSectionName(e.target.value)}
                    className="w-full p-2 rounded-lg border text-xs bg-white dark:bg-slate-900"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-bold text-slate-600">Section Clock (Minutes)</label>
                  <input 
                    type="number" placeholder="20" value={newSectionTimer}
                    onChange={(e) => setNewSectionTimer(parseInt(e.target.value) || 0)}
                    className="w-full p-2 rounded-lg border text-xs bg-white dark:bg-slate-900"
                  />
                </div>

                <button 
                  type="button" onClick={handleAddSection}
                  className="p-2 bg-indigo-600 text-white font-bold text-xs rounded-lg hover:bg-indigo-700 cursor-pointer"
                >
                  Create & Mount Section
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 4. QUESTION BANK BUILDER PANEL */}
        {activeTab === "questions" && (
          <div className="space-y-6 animate-fade-in text-xs">
            
            {/* Header Info */}
            <div className="flex items-center justify-between border-b pb-2">
              <h4 className="text-sm font-extrabold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                <FileText className="h-4.5 w-4.5 text-indigo-500" />
                <span>Question Bank Inventory ({draft.questions.length})</span>
              </h4>
              
              <div className="flex gap-2">
                <button 
                  onClick={handleCreateNewQuestionInit}
                  className="px-3 py-1 bg-indigo-600 text-white rounded-lg font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>+ Create Question</span>
                </button>
              </div>
            </div>

            {/* If not building question, show list of questions */}
            {selectedQId === null ? (
              <div className="space-y-3">
                {/* Bulk Paste option */}
                <div className="p-4 bg-slate-50 dark:bg-slate-950 border border-indigo-100 dark:border-indigo-950/40 rounded-2xl space-y-3">
                  <p className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                    <FileSpreadsheet className="h-4.5 w-4.5 text-indigo-600" />
                    <span>Bulk Spreadsheet Importer Pipeline</span>
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs font-semibold">
                    <label className="flex items-center gap-1">
                      <input 
                        type="radio" checked={bulkFormat === "csv"} onChange={() => setBulkFormat("csv")} 
                        className="text-indigo-600"
                      />
                      <span>CSV Format (Pipe-Separated)</span>
                    </label>
                    <label className="flex items-center gap-1">
                      <input 
                        type="radio" checked={bulkFormat === "json"} onChange={() => setBulkFormat("json")}
                        className="text-indigo-600"
                      />
                      <span>JSON Schema Array</span>
                    </label>
                  </div>

                  <textarea 
                    value={bulkInput} onChange={(e) => setBulkInput(e.target.value)}
                    rows={4}
                    placeholder={
                      bulkFormat === "csv" 
                        ? "English Question|Hindi Question|Option A English|Option B English|Option C English|Option D English|Option A Hindi|Option B Hindi|Correct Index(0-based)|ExplanationEn|ExplanationHi" 
                        : '[\n  {\n    "titleEn": "Question English",\n    "titleHi": "हिंदी प्रश्न",\n    "optionsEn": ["OptA", "OptB"],\n    "correctAnswer": 0\n  }\n]'
                    }
                    className="w-full p-2.5 rounded-xl border text-[11px] font-mono bg-white dark:bg-slate-900 focus:outline-none"
                  />
                  <button 
                    onClick={handleBulkImport}
                    className="px-4 py-1.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-lg cursor-pointer"
                  >
                    Initiate Parser Stream
                  </button>
                </div>

                {/* Question Items list */}
                {draft.questions.length === 0 ? (
                  <div className="text-center py-12 border-2 border-dashed border-slate-100 rounded-3xl text-slate-400">
                    No questions created yet. Use the builders or bulk pipeline.
                  </div>
                ) : (
                  <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
                    {draft.questions.map((q, idx) => (
                      <div key={q.id} className="p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl border flex items-center justify-between gap-4">
                        <div className="truncate flex-1">
                          <p className="font-bold text-slate-800 dark:text-slate-200 truncate">
                            {idx + 1}. EN: {q.titleEn || "Untitled Title"}
                          </p>
                          <p className="text-[10px] text-slate-400 mt-1">
                            Topic: {q.topic} • Marks: {q.marks || 2} • Type: <span className="text-indigo-600 font-extrabold uppercase">{q.type || "single"}</span>
                          </p>
                        </div>
                        
                        <div className="flex gap-1">
                          <button 
                            onClick={() => handleSelectQuestionForEdit(q)}
                            className="p-1.5 text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 rounded-lg cursor-pointer"
                            title="Edit"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button 
                            onClick={() => handleRemoveQuestion(q.id)}
                            className="p-1.5 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg cursor-pointer"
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
            ) : (
              // Individual question builder
              <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-200/50 dark:border-slate-800 space-y-4">
                <div className="flex items-center justify-between border-b pb-2">
                  <p className="font-black text-slate-800 dark:text-white">
                    {selectedQId === "new" ? "Add New Exam Question" : `Editing Question: ID: ${editingQuestion.id}`}
                  </p>
                  <button 
                    onClick={() => setSelectedQId(null)}
                    className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    Cancel Edit
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="font-bold text-slate-600">Question Type</label>
                    <select 
                      value={editingQuestion.type || "single"}
                      onChange={(e) => setEditingQuestion(prev => ({ ...prev, type: e.target.value as any }))}
                      className="w-full p-2 rounded-lg border text-xs"
                    >
                      <option value="single">Single Correct Choice</option>
                      <option value="multiple">Multiple Correct Choice</option>
                      <option value="numerical">Numerical Decimal Input</option>
                      <option value="boolean">True / False</option>
                      <option value="paragraph">Paragraph Passage Based</option>
                      <option value="image">Image Display Based</option>
                      <option value="casestudy">Case Study Analytics</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-slate-600">Difficulty Scale</label>
                    <select 
                      value={editingQuestion.difficulty}
                      onChange={(e) => setEditingQuestion(prev => ({ ...prev, difficulty: e.target.value as any }))}
                      className="w-full p-2 rounded-lg border text-xs"
                    >
                      <option value="Easy">Easy</option>
                      <option value="Medium">Medium</option>
                      <option value="Hard">Hard</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-slate-600">Allocation Marks</label>
                    <input 
                      type="number" step="0.5" value={editingQuestion.marks}
                      onChange={(e) => setEditingQuestion(prev => ({ ...prev, marks: parseFloat(e.target.value) || 2 }))}
                      className="w-full p-2 rounded-lg border text-xs font-semibold"
                    />
                  </div>
                </div>

                {/* Sub-inputs for paragraph passage or case study text */}
                {(editingQuestion.type === "paragraph" || editingQuestion.type === "casestudy") && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-100 rounded-xl">
                    <div className="space-y-1">
                      <label className="font-bold text-indigo-600">Passage Text (English)</label>
                      <textarea 
                        value={editingQuestion.paragraphTextEn || ""}
                        onChange={(e) => setEditingQuestion(prev => ({ ...prev, paragraphTextEn: e.target.value }))}
                        rows={3} className="w-full p-2 rounded-lg border text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-bold text-indigo-600">पैसेज पाठ (हिंदी)</label>
                      <textarea 
                        value={editingQuestion.paragraphTextHi || ""}
                        onChange={(e) => setEditingQuestion(prev => ({ ...prev, paragraphTextHi: e.target.value }))}
                        rows={3} className="w-full p-2 rounded-lg border text-xs"
                      />
                    </div>
                  </div>
                )}

                {/* Sub-inputs for image based */}
                {(editingQuestion.type === "image" || editingQuestion.imageUrl) && (
                  <div className="p-3 bg-amber-50/50 dark:bg-amber-950/15 border border-amber-200 rounded-xl space-y-3">
                    <label className="font-bold text-amber-700 dark:text-amber-400">Question Photo / Illustration Upload</label>
                    <input type="file" accept="image/*" onChange={handleQuestionImageUpload} className="w-full text-xs" />
                    {editingQuestion.imageUrl && (
                      <div className="p-2 border bg-white rounded-lg inline-block">
                        <img src={editingQuestion.imageUrl} alt="preview" className="max-h-24 object-contain" />
                      </div>
                    )}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="font-bold text-slate-600">Question Content (English)</label>
                    <textarea 
                      value={editingQuestion.titleEn}
                      onChange={(e) => setEditingQuestion(prev => ({ ...prev, titleEn: e.target.value }))}
                      rows={3} className="w-full p-2.5 rounded-lg border text-xs" placeholder="e.g. Find the missing element..."
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-slate-600">प्रश्न सामग्री (हिंदी)</label>
                    <textarea 
                      value={editingQuestion.titleHi}
                      onChange={(e) => setEditingQuestion(prev => ({ ...prev, titleHi: e.target.value }))}
                      rows={3} className="w-full p-2.5 rounded-lg border text-xs" placeholder="हिंदी में प्रश्न लिखे..."
                    />
                  </div>
                </div>

                {/* Option fields if single or multiple type */}
                {(editingQuestion.type === "single" || editingQuestion.type === "multiple" || editingQuestion.type === "image" || editingQuestion.type === "paragraph" || editingQuestion.type === "casestudy") && (
                  <div className="space-y-3">
                    <p className="font-bold text-slate-600">Options Config (En / Hi pairings)</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {[0, 1, 2, 3].map((oIdx) => (
                        <div key={oIdx} className="p-2.5 bg-white dark:bg-slate-900 border rounded-xl flex items-center gap-2">
                          <span className="font-bold text-indigo-600">{String.fromCharCode(65 + oIdx)}.</span>
                          <div className="flex-1 space-y-1">
                            <input 
                              type="text" placeholder="English text"
                              value={editingQuestion.optionsEn[oIdx] || ""}
                              onChange={(e) => {
                                const newOpts = [...editingQuestion.optionsEn];
                                newOpts[oIdx] = e.target.value;
                                setEditingQuestion(prev => ({ ...prev, optionsEn: newOpts }));
                              }}
                              className="w-full p-1 border text-xs rounded"
                            />
                            <input 
                              type="text" placeholder="हिंदी पाठ"
                              value={editingQuestion.optionsHi[oIdx] || ""}
                              onChange={(e) => {
                                const newOpts = [...editingQuestion.optionsHi];
                                newOpts[oIdx] = e.target.value;
                                setEditingQuestion(prev => ({ ...prev, optionsHi: newOpts }));
                              }}
                              className="w-full p-1 border text-xs rounded"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Correct answer fields depending on type */}
                <div className="p-3 bg-slate-100 dark:bg-slate-900 border rounded-xl">
                  {editingQuestion.type === "single" && (
                    <div className="space-y-1.5">
                      <label className="font-bold text-slate-700">Correct Option index (0-based)</label>
                      <select 
                        value={editingQuestion.correctAnswer}
                        onChange={(e) => setEditingQuestion(prev => ({ ...prev, correctAnswer: parseInt(e.target.value) }))}
                        className="p-2 border text-xs rounded-lg w-full bg-white dark:bg-slate-950"
                      >
                        <option value={0}>Option A</option>
                        <option value={1}>Option B</option>
                        <option value={2}>Option C</option>
                        <option value={3}>Option D</option>
                      </select>
                    </div>
                  )}

                  {editingQuestion.type === "multiple" && (
                    <div className="space-y-1.5">
                      <label className="font-bold text-slate-700">Select All Correct options</label>
                      <div className="flex gap-4 text-xs font-bold mt-1">
                        {[0, 1, 2, 3].map((idx) => {
                          const isSel = (editingQuestion.correctAnswers || []).includes(idx);
                          return (
                            <label key={idx} className="flex items-center gap-1.5 cursor-pointer select-none">
                              <input 
                                type="checkbox" checked={isSel}
                                onChange={(e) => {
                                  const list = [...(editingQuestion.correctAnswers || [])];
                                  if (e.target.checked) {
                                    list.push(idx);
                                  } else {
                                    const index = list.indexOf(idx);
                                    if (index >= 0) list.splice(index, 1);
                                  }
                                  setEditingQuestion(prev => ({ ...prev, correctAnswers: list }));
                                }}
                              />
                              <span>Option {String.fromCharCode(65 + idx)}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {editingQuestion.type === "numerical" && (
                    <div className="space-y-1.5">
                      <label className="font-bold text-slate-700">Target Decimal Numerical Value</label>
                      <input 
                        type="text" placeholder="e.g. 14.5"
                        value={editingQuestion.correctNumericalAnswer || ""}
                        onChange={(e) => setEditingQuestion(prev => ({ ...prev, correctNumericalAnswer: e.target.value }))}
                        className="p-2 border text-xs rounded-lg w-full bg-white dark:bg-slate-950 font-mono font-bold"
                      />
                    </div>
                  )}

                  {editingQuestion.type === "boolean" && (
                    <div className="space-y-1.5">
                      <label className="font-bold text-slate-700">Correct Binary Value</label>
                      <select 
                        value={editingQuestion.correctBooleanAnswer ? "true" : "false"}
                        onChange={(e) => setEditingQuestion(prev => ({ ...prev, correctBooleanAnswer: e.target.value === "true" }))}
                        className="p-2 border text-xs rounded-lg w-full bg-white dark:bg-slate-950 font-bold"
                      >
                        <option value="true">True (सही)</option>
                        <option value="false">False (गलत)</option>
                      </select>
                    </div>
                  )}
                </div>

                {/* Solutions Explanations */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="font-bold text-slate-600">Explanation / Solutions (English)</label>
                    <textarea 
                      value={editingQuestion.explanationEn}
                      onChange={(e) => setEditingQuestion(prev => ({ ...prev, explanationEn: e.target.value }))}
                      rows={2} className="w-full p-2 rounded-lg border text-xs"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-slate-600">समाधान विवरण (हिंदी)</label>
                    <textarea 
                      value={editingQuestion.explanationHi}
                      onChange={(e) => setEditingQuestion(prev => ({ ...prev, explanationHi: e.target.value }))}
                      rows={2} className="w-full p-2 rounded-lg border text-xs"
                    />
                  </div>
                </div>

                <div className="flex gap-2">
                  <button 
                    onClick={handleSaveQuestion}
                    className="p-2 bg-indigo-600 text-white rounded-lg font-bold text-xs hover:bg-indigo-700 cursor-pointer"
                  >
                    Save Question to Draft
                  </button>
                  <button 
                    onClick={() => setSelectedQId(null)}
                    className="p-2 bg-slate-100 text-slate-600 rounded-lg font-bold text-xs hover:bg-slate-200 cursor-pointer"
                  >
                    Discard Changes
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* 5. MARKING & NAVIGATION PANEL */}
        {activeTab === "marking_nav" && (
          <div className="space-y-6 animate-fade-in text-xs">
            <h4 className="text-sm font-extrabold text-slate-800 dark:text-slate-200 border-b pb-2 flex items-center gap-1.5">
              <CheckSquare className="h-4.5 w-4.5 text-indigo-500" />
              <span>Marking Schemes & Interface Controls</span>
            </h4>

            {/* Marking configs */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-50 dark:bg-slate-950 p-4 rounded-3xl border">
              <div className="space-y-4">
                <p className="font-black text-slate-700 dark:text-slate-300">Marks Distribution Schema</p>
                
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-bold text-slate-600">Correct Question Marks</label>
                    <input 
                      type="number" step="0.5" value={draft.marksPerQuestion}
                      onChange={(e) => updateDraftField("marksPerQuestion", parseFloat(e.target.value) || 2)}
                      className="w-full p-2 rounded-lg border text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-slate-600">Negative Question Marks</label>
                    <input 
                      type="number" step="0.1" value={draft.negativeMarks}
                      onChange={(e) => updateDraftField("negativeMarks", parseFloat(e.target.value) || 0.5)}
                      className="w-full p-2 rounded-lg border text-xs"
                    />
                  </div>
                </div>

                <div className="space-y-3 pt-2 font-bold">
                  <div className="flex items-center gap-2">
                    <input 
                      type="checkbox" id="partialMarking" checked={draft.partialMarking}
                      onChange={(e) => updateDraftField("partialMarking", e.target.checked)}
                      className="rounded"
                    />
                    <label htmlFor="partialMarking" className="cursor-pointer select-none">Enable Partial Marking (For Multi-Choice)</label>
                  </div>
                  <div className="flex items-center gap-2">
                    <input 
                      type="checkbox" id="skipAllowed" checked={draft.skipAllowed}
                      onChange={(e) => updateDraftField("skipAllowed", e.target.checked)}
                      className="rounded"
                    />
                    <label htmlFor="skipAllowed" className="cursor-pointer select-none">Allow Student to Skip Questions</label>
                  </div>
                </div>
              </div>

              {/* Interface nav settings */}
              <div className="space-y-4">
                <p className="font-black text-slate-700 dark:text-slate-300">Examination Console Controls</p>
                
                <div className="grid grid-cols-2 gap-3 font-bold text-slate-600 dark:text-slate-400">
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input type="checkbox" checked={draft.navEnableNext} onChange={(e) => updateDraftField("navEnableNext", e.target.checked)} className="rounded" />
                    <span>Next Button</span>
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input type="checkbox" checked={draft.navEnablePrevious} onChange={(e) => updateDraftField("navEnablePrevious", e.target.checked)} className="rounded" />
                    <span>Previous Button</span>
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input type="checkbox" checked={draft.navEnableJump} onChange={(e) => updateDraftField("navEnableJump", e.target.checked)} className="rounded" />
                    <span>Jump to Question Grid</span>
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input type="checkbox" checked={draft.navEnableMarkForReview} onChange={(e) => updateDraftField("navEnableMarkForReview", e.target.checked)} className="rounded" />
                    <span>Mark for Review Action</span>
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input type="checkbox" checked={draft.navEnableSaveNext} onChange={(e) => updateDraftField("navEnableSaveNext", e.target.checked)} className="rounded" />
                    <span>Save & Next Button</span>
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input type="checkbox" checked={draft.navEnableClearResponse} onChange={(e) => updateDraftField("navEnableClearResponse", e.target.checked)} className="rounded" />
                    <span>Clear Response Button</span>
                  </label>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 6. RESULT & SECURITY PANEL */}
        {activeTab === "result_security" && (
          <div className="space-y-6 animate-fade-in text-xs">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Result settings */}
              <div className="space-y-4 border-r pr-6 border-slate-100">
                <h4 className="text-sm font-extrabold text-slate-800 dark:text-slate-200 border-b pb-2 flex items-center gap-1.5">
                  <Award className="h-4.5 w-4.5 text-indigo-500" />
                  <span>Interactive Performance Card Metrics</span>
                </h4>

                <div className="space-y-3 font-bold text-slate-600 dark:text-slate-400">
                  <div className="flex items-center gap-2 p-1.5 bg-slate-50 dark:bg-slate-950 rounded-xl">
                    <input 
                      type="radio" id="resInstant" name="resultType" checked={draft.instantResult}
                      onChange={() => {
                        setDraft(prev => ({ ...prev, instantResult: true, resultAfterExamEnds: false }));
                      }}
                      className="text-indigo-600"
                    />
                    <label htmlFor="resInstant" className="cursor-pointer select-none">Declare Performance scorecard Instantly</label>
                  </div>

                  <div className="flex items-center gap-2 p-1.5 bg-slate-50 dark:bg-slate-950 rounded-xl">
                    <input 
                      type="radio" id="resScheduled" name="resultType" checked={draft.resultAfterExamEnds}
                      onChange={() => {
                        setDraft(prev => ({ ...prev, instantResult: false, resultAfterExamEnds: true }));
                      }}
                      className="text-indigo-600"
                    />
                    <label htmlFor="resScheduled" className="cursor-pointer select-none">Publish report Only After Official Duration Ends</label>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-2">
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input type="checkbox" checked={draft.showScore} onChange={(e) => updateDraftField("showScore", e.target.checked)} className="rounded" />
                      <span>Show Marks Score</span>
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input type="checkbox" checked={draft.showRank} onChange={(e) => updateDraftField("showRank", e.target.checked)} className="rounded" />
                      <span>Show All India Rank</span>
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input type="checkbox" checked={draft.showPercentile} onChange={(e) => updateDraftField("showPercentile", e.target.checked)} className="rounded" />
                      <span>Show Percentile Rank</span>
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input type="checkbox" checked={draft.showAccuracy} onChange={(e) => updateDraftField("showAccuracy", e.target.checked)} className="rounded" />
                      <span>Show Accuracy Rate</span>
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input type="checkbox" checked={draft.showTimeTaken} onChange={(e) => updateDraftField("showTimeTaken", e.target.checked)} className="rounded" />
                      <span>Show Clock Time Taken</span>
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input type="checkbox" checked={draft.showExplanation} onChange={(e) => updateDraftField("showExplanation", e.target.checked)} className="rounded" />
                      <span>Show Solutions Keys</span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Security configs */}
              <div className="space-y-4">
                <h4 className="text-sm font-extrabold text-slate-800 dark:text-slate-200 border-b pb-2 flex items-center gap-1.5">
                  <ShieldAlert className="h-4.5 w-4.5 text-indigo-500" />
                  <span>Secure Exam Anti-Cheat Controls</span>
                </h4>

                <div className="space-y-3 font-bold text-slate-600 dark:text-slate-400">
                  <label className="flex items-center gap-1.5 cursor-pointer p-2 bg-indigo-50/40 border border-indigo-100 rounded-xl">
                    <input type="checkbox" checked={draft.fullScreenMode} onChange={(e) => updateDraftField("fullScreenMode", e.target.checked)} className="rounded h-4 w-4 text-indigo-600" />
                    <div>
                      <p className="text-[11px] text-indigo-900 font-black">Secure Full-Screen Enforcer</p>
                      <p className="text-[9px] text-indigo-600 mt-0.5">Force and locks browser into dedicated fullscreen mode.</p>
                    </div>
                  </label>

                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input type="checkbox" checked={draft.disableCopy} onChange={(e) => updateDraftField("disableCopy", e.target.checked)} className="rounded" />
                    <span>Block Text Copying & Selection (Clipboard Shield)</span>
                  </label>

                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input type="checkbox" checked={draft.disableRightClick} onChange={(e) => updateDraftField("disableRightClick", e.target.checked)} className="rounded" />
                    <span>Block Context Mouse Menu (Disable Right-click)</span>
                  </label>

                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input type="checkbox" checked={draft.tabSwitchDetection} onChange={(e) => updateDraftField("tabSwitchDetection", e.target.checked)} className="rounded" />
                    <span>Monitor Visibility Tab Switches (Proctor Tracker)</span>
                  </label>

                  <label className="flex items-center gap-1.5 cursor-pointer pl-6">
                    <input type="checkbox" checked={draft.autoSubmitOnMultipleTabSwitch} disabled={!draft.tabSwitchDetection} onChange={(e) => updateDraftField("autoSubmitOnMultipleTabSwitch", e.target.checked)} className="rounded" />
                    <span className="text-slate-500">Auto-Submit Exam on 3 Proctor Switch Violations</span>
                  </label>

                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input type="checkbox" checked={draft.webcamMonitoring} onChange={(e) => updateDraftField("webcamMonitoring", e.target.checked)} className="rounded" />
                    <span className="text-rose-600 font-extrabold flex items-center gap-1">
                      <span>Webcam AI Feed Monitoring (Simulated Overlay)</span>
                      <span className="bg-rose-100 text-[8px] px-1.5 py-0.5 rounded text-rose-600 uppercase">Beta</span>
                    </span>
                  </label>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 7. ADVANCED SETTINGS PANEL */}
        {activeTab === "advanced" && (
          <div className="space-y-6 animate-fade-in text-xs">
            <h4 className="text-sm font-extrabold text-slate-800 dark:text-slate-200 border-b pb-2 flex items-center gap-1.5">
              <Key className="h-4.5 w-4.5 text-indigo-500" />
              <span>Advanced Control & Certification Policies</span>
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="font-bold text-slate-600">Max Attempts Allowed Per Student</label>
                <input 
                  type="number" value={draft.attemptLimit} onChange={(e) => updateDraftField("attemptLimit", parseInt(e.target.value) || 0)}
                  placeholder="0 for unlimited" className="w-full p-2 rounded-lg border text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-bold text-slate-600">Passing Score Limit (Marks)</label>
                <input 
                  type="number" value={draft.passingMarks} onChange={(e) => updateDraftField("passingMarks", parseInt(e.target.value) || 0)}
                  className="w-full p-2 rounded-lg border text-xs font-semibold"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-bold text-slate-600">Passing Ratio (%)</label>
                <input 
                  type="number" value={draft.passingPercentage} onChange={(e) => updateDraftField("passingPercentage", parseInt(e.target.value) || 0)}
                  className="w-full p-2 rounded-lg border text-xs font-semibold"
                />
              </div>
            </div>

            <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-3xl border space-y-4">
              <p className="font-black text-slate-700 dark:text-slate-300">Security & Visibility Settings</p>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-semibold">
                <div className="space-y-1">
                  <label className="font-bold text-slate-600">Test Accessibility Tier</label>
                  <select 
                    value={draft.testVisibility} onChange={(e) => updateDraftField("testVisibility", e.target.value as any)}
                    className="w-full p-2 border rounded-lg"
                  >
                    <option value="public">Public (Open for Everyone)</option>
                    <option value="private">Private (Restricted to Premium Users)</option>
                    <option value="invite_only">Invite Only (Via direct administrator code)</option>
                  </select>
                </div>

                <div className="space-y-2 font-bold">
                  <div className="flex items-center gap-2 pt-2">
                    <input 
                      type="checkbox" id="passProt" checked={draft.passwordProtected}
                      onChange={(e) => updateDraftField("passwordProtected", e.target.checked)}
                      className="rounded"
                    />
                    <label htmlFor="passProt" className="cursor-pointer select-none">Lock Exam behind Entry Password Shield</label>
                  </div>
                  {draft.passwordProtected && (
                    <input 
                      type="text" placeholder="Passcode code" value={draft.password || ""}
                      onChange={(e) => updateDraftField("password", e.target.value)}
                      className="p-1.5 border rounded-lg text-xs font-mono w-full"
                    />
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-bold pt-2">
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input type="checkbox" checked={draft.randomQuestions} onChange={(e) => updateDraftField("randomQuestions", e.target.checked)} className="rounded" />
                  <span>Shuffle Questions Order (Anti-Collusion)</span>
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input type="checkbox" checked={draft.randomOptions} onChange={(e) => updateDraftField("randomOptions", e.target.checked)} className="rounded" />
                  <span>Shuffle Multiple choices Order</span>
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input type="checkbox" checked={draft.certificateAfterPassing} onChange={(e) => updateDraftField("certificateAfterPassing", e.target.checked)} className="rounded" />
                  <span>Issue Passing Certificate automatically</span>
                </label>
              </div>
            </div>
          </div>
        )}

        {/* 8. ANALYTICS VIEW PANEL */}
        {activeTab === "analytics" && (
          <div className="space-y-6 animate-fade-in text-xs">
            <h4 className="text-sm font-extrabold text-slate-800 dark:text-slate-200 border-b pb-2 flex items-center gap-1.5">
              <BarChart3 className="h-4.5 w-4.5 text-indigo-500" />
              <span>Real-Time Candidates Attempts Analytics</span>
            </h4>

            {testAttempts.length === 0 ? (
              <div className="text-center py-12 border-2 border-dashed border-slate-100 rounded-3xl text-slate-400">
                No mock attempts registered for this exam code yet. Live dashboards will pop once students submit scorecards.
              </div>
            ) : (
              <div className="space-y-6">
                
                {/* Visual Stats widgets */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {[
                    { label: "Total Attempts", val: testAttempts.length, color: "text-indigo-600" },
                    { label: "Average Score", val: `${avgScore} Marks`, color: "text-blue-600" },
                    { label: "Highest Record", val: `${maxScore} Marks`, color: "text-emerald-600" },
                    { label: "Passing Student Ratio", val: `${passPercent}%`, color: "text-amber-600" }
                  ].map((stat, idx) => (
                    <div key={idx} className="p-4 bg-slate-50 dark:bg-slate-950 border rounded-2xl">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{stat.label}</p>
                      <p className={`text-xl font-black ${stat.color} mt-1.5`}>{stat.val}</p>
                    </div>
                  ))}
                </div>

                {/* Simulated charts using CSS/SVG */}
                <div className="p-6 bg-slate-50 dark:bg-slate-950 rounded-3xl border space-y-4">
                  <p className="font-extrabold text-slate-700 dark:text-slate-300">Marks Distribution Density Curve</p>
                  
                  <div className="h-40 flex items-end justify-between gap-1 pt-6 border-b border-l border-slate-200 px-4 relative">
                    {/* Y Axis grid guides */}
                    <div className="absolute left-0 bottom-10 right-0 border-t border-slate-100 dark:border-slate-800/60 pointer-events-none" />
                    <div className="absolute left-0 bottom-24 right-0 border-t border-slate-100 dark:border-slate-800/60 pointer-events-none" />

                    {testAttempts.slice(0, 15).map((att, idx) => {
                      const heightPercent = Math.max(10, Math.min(100, Math.round((att.score / draft.totalMarks) * 100)));
                      return (
                        <div key={idx} className="flex-1 flex flex-col items-center group relative cursor-pointer">
                          {/* Tooltip */}
                          <div className="absolute bottom-full mb-1 bg-slate-900 text-white text-[9px] font-mono px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-50">
                            {att.studentName}: {att.score}/{draft.totalMarks}
                          </div>
                          <div 
                            className="w-full bg-gradient-to-t from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 rounded-t-lg transition-all"
                            style={{ height: `${heightPercent}%` }}
                          />
                          <span className="text-[8px] text-slate-400 font-mono mt-1 font-bold truncate max-w-10">
                            {att.studentName.substring(0, 5)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Candidate list table */}
                <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 overflow-hidden">
                  <table className="w-full text-left border-collapse text-[11px] font-medium text-slate-700 dark:text-slate-300">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-800/50 border-b font-extrabold text-slate-900 dark:text-white uppercase tracking-wider">
                        <th className="p-3">Candidate</th>
                        <th className="p-3">Accuracy</th>
                        <th className="p-3">Time taken</th>
                        <th className="p-3">Scorecard</th>
                        <th className="p-3">Outcome</th>
                      </tr>
                    </thead>
                    <tbody>
                      {testAttempts.map((att, idx) => {
                        const passed = att.score >= (draft.passingMarks || 40);
                        return (
                          <tr key={idx} className="border-b last:border-0 hover:bg-slate-50/50">
                            <td className="p-3 font-bold text-slate-900 dark:text-white">{att.studentName}</td>
                            <td className="p-3 font-mono font-bold text-indigo-600">{att.accuracy}%</td>
                            <td className="p-3">{Math.round(att.timeSpentSeconds / 60)} Mins</td>
                            <td className="p-3 font-bold">{att.score} / {draft.totalMarks}</td>
                            <td className="p-3">
                              <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase ${
                                passed 
                                  ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400" 
                                  : "bg-rose-100 text-rose-800 dark:bg-rose-950/40 dark:text-rose-400"
                              }`}>
                                {passed ? "Passed" : "Failed"}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
};
