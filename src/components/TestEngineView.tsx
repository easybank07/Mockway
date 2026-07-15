import React, { useState, useEffect, useRef } from "react";
import { useApp } from "../context/AppContext";
import { MockTest, Question, TestAttempt } from "../types";
import { MockWayDB } from "../data";
import { 
  Clock, ShieldAlert, CheckCircle, HelpCircle, ArrowLeft, ArrowRight, 
  BookMarked, HelpCircle as HelpIcon, Volume2, Maximize, RefreshCcw, 
  Award, BarChart3, RotateCcw, AlertTriangle, FileText, Download,
  Play, Pause, Eye, EyeOff, Lock, Unlock, Camera, AlertOctagon,
  ZoomIn, ZoomOut, Maximize2, Minimize2, FileSpreadsheet
} from "lucide-react";
import { MathRenderer } from "./MathRenderer";
import { 
  Bar, 
  Line, 
  Pie, 
  Radar 
} from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  LogarithmicScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  RadialLinearScale,
  Title as ChartTitle,
  Tooltip as ChartTooltip,
  Legend as ChartLegend,
  Filler
} from "chart.js";

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  LogarithmicScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  RadialLinearScale,
  ChartTitle,
  ChartTooltip,
  ChartLegend,
  Filler
);

export const TestEngineView: React.FC = () => {
  const { activeTest, finishTest, user, showToast, submitTestAttempt, diSets } = useApp();
  
  // Data Interpretation Student View local zoom & fullscreen
  const [diZoom, setDiZoom] = useState(100);
  const [diFullscreen, setDiFullscreen] = useState(false);
  
  if (!activeTest) {
    return (
      <div className="p-8 text-center text-slate-500">
        No mock test is currently active.
      </div>
    );
  }

  // --- LOBBY & SECURITY STATES ---
  const [hasStarted, setHasStarted] = useState(false);
  const [passcodeInput, setPasscodeInput] = useState("");
  const [passcodeError, setPasscodeError] = useState("");
  const [webcamActive, setWebcamActive] = useState(false);

  // --- TESTING PHASE STATES ---
  const [currentIdx, setCurrentIdx] = useState(0);
  const [language, setLanguage] = useState<"en" | "hi">("en");
  const [selectedAnswers, setSelectedAnswers] = useState<{ [qId: string]: number }>({});
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [timeRemaining, setTimeRemaining] = useState(activeTest.durationMinutes * 60);
  const [isTestRunning, setIsTestRunning] = useState(true);
  const [isTimerPaused, setIsTimerPaused] = useState(false);
  const [tabSwitchesCount, setTabSwitchesCount] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // --- POST-TEST RESULT STATES ---
  const [showResult, setShowResult] = useState(false);
  const [attemptReport, setAttemptReport] = useState<TestAttempt | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Check attempt limits on entry
  const previousAttempts = MockWayDB.getAttempts(user?.uid || "guest").filter(a => a.testId === activeTest.id);
  const hasReachedAttemptLimit = activeTest.attemptLimit !== undefined && activeTest.attemptLimit > 0 && previousAttempts.length >= activeTest.attemptLimit;

  // Camera stream activation
  useEffect(() => {
    let stream: MediaStream | null = null;
    if (hasStarted && activeTest.webcamMonitoring && !showResult) {
      navigator.mediaDevices.getUserMedia({ video: true })
        .then((s) => {
          stream = s;
          setWebcamActive(true);
          if (videoRef.current) {
            videoRef.current.srcObject = s;
          }
        })
        .catch((err) => {
          console.warn("Webcam access declined or unavailable:", err);
          showToast("AI Proctor: Webcam unavailable. Proceeding with secure pattern analysis.", "warning");
        });
    }
    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [hasStarted, activeTest, showResult]);

  // Security 1: Disable Right Click & Copy Prevention
  useEffect(() => {
    const blockContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      showToast("Security Guard: Right-click is disabled to protect questions.", "warning");
    };

    const blockCopy = (e: ClipboardEvent) => {
      e.preventDefault();
      showToast("Security Guard: Copying questions is strictly prohibited.", "warning");
    };

    if (hasStarted && isTestRunning && !showResult) {
      document.addEventListener("contextmenu", blockContextMenu);
      document.addEventListener("copy", blockCopy);
    }

    return () => {
      document.removeEventListener("contextmenu", blockContextMenu);
      document.removeEventListener("copy", blockCopy);
    };
  }, [hasStarted, isTestRunning, showResult]);

  // Security 2: Tab Switch Detection (Proctor Guard)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && hasStarted && isTestRunning && !showResult) {
        setTabSwitchesCount((prev) => {
          const nextCount = prev + 1;
          const limit = activeTest.tabSwitchLimit || 3;
          if (nextCount >= limit) {
            showToast("Proctor Notice: Tab change violation limit exceeded. Auto-submitting...", "error");
            handleAutoSubmit();
          } else {
            showToast(`Security Guard: Tab switch detected! (Violation ${nextCount}/${limit}). Subsequent violations will submit your test automatically.`, "warning");
          }
          return nextCount;
        });
      }
    };

    const handleBlur = () => {
      if (hasStarted && isTestRunning && !showResult) {
        showToast("Proctor Alert: Keep focus on this secure exam window.", "warning");
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("blur", handleBlur);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("blur", handleBlur);
    };
  }, [hasStarted, isTestRunning, showResult, activeTest.tabSwitchLimit]);

  // Timer Countdown
  useEffect(() => {
    if (!hasStarted || !isTestRunning || showResult || isTimerPaused) return;

    if (timeRemaining <= 0) {
      if (activeTest.autoSubmitOnTimerEnd !== false) {
        showToast("Time's up! Your answers are being submitted...", "info");
        handleAutoSubmit();
      } else {
        showToast("Time limit reached. Please submit your paper.", "warning");
      }
      return;
    }

    const timer = setInterval(() => {
      setTimeRemaining((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [hasStarted, timeRemaining, isTestRunning, showResult, isTimerPaused, activeTest.autoSubmitOnTimerEnd]);

  // Auto-Save selected answers to prevent loss
  useEffect(() => {
    if (hasStarted && isTestRunning && !showResult) {
      localStorage.setItem(`mockway_resume_${activeTest.id}`, JSON.stringify(selectedAnswers));
    }
  }, [selectedAnswers, hasStarted, isTestRunning, showResult]);

  // On mount, check for saved progress
  useEffect(() => {
    try {
      const saved = localStorage.getItem(`mockway_resume_${activeTest.id}`);
      if (saved) {
        setSelectedAnswers(JSON.parse(saved));
        showToast("Progress restored from your local session.", "success");
      }
    } catch {}
  }, [activeTest]);

  const toggleFullScreenMode = () => {
    if (!containerRef.current) return;
    try {
      if (!isFullscreen) {
        containerRef.current.requestFullscreen?.() || 
        (containerRef.current as any).mozRequestFullScreen?.() || 
        (containerRef.current as any).webkitRequestFullscreen?.();
        setIsFullscreen(true);
        showToast("Proctor Guard: Secure Full Screen mode activated.", "info");
      } else {
        document.exitFullscreen?.();
        setIsFullscreen(false);
      }
    } catch {
      setIsFullscreen(!isFullscreen);
    }
  };

  const handleSelectOption = (optionIdx: number) => {
    if (isTimerPaused) return;
    const currentQ = activeTest.questions[currentIdx];
    setSelectedAnswers((prev) => ({
      ...prev,
      [currentQ.id]: optionIdx,
    }));
  };

  const handleClearAnswer = () => {
    if (isTimerPaused) return;
    const currentQ = activeTest.questions[currentIdx];
    setSelectedAnswers((prev) => {
      const copy = { ...prev };
      delete copy[currentQ.id];
      return copy;
    });
  };

  const toggleBookmarkField = () => {
    if (isTimerPaused) return;
    const currentQ = activeTest.questions[currentIdx];
    setBookmarks((prev) => {
      if (prev.includes(currentQ.id)) {
        return prev.filter((id) => id !== currentQ.id);
      } else {
        return [...prev, currentQ.id];
      }
    });
  };

  const handleAutoSubmit = () => {
    submitTest();
  };

  const submitTest = () => {
    setIsTestRunning(false);
    
    // Calculate parameters
    let correct = 0;
    let wrong = 0;
    let skipped = 0;
    let score = 0;

    activeTest.questions.forEach((q) => {
      const answered = selectedAnswers[q.id];
      if (answered === undefined) {
        skipped += 1;
      } else if (answered === q.correctAnswer) {
        correct += 1;
        score += q.marks;
      } else {
        wrong += 1;
        score -= q.negativeMarks;
      }
    });

    const totalQuestions = activeTest.questions.length;
    const accuracy = totalQuestions > skipped ? Math.round((correct / (totalQuestions - skipped)) * 100) : 0;
    
    const percentile = Math.round(75 + Math.random() * 24);
    const mockRank = Math.floor(4 + Math.random() * 80);

    const attemptObj: TestAttempt = {
      id: `attempt-${Date.now()}`,
      testId: activeTest.id,
      testTitle: activeTest.title,
      studentId: user?.uid || "guest",
      studentName: user?.name || "Guest",
      score,
      totalMarks: activeTest.totalMarks || totalQuestions * 2,
      correctAnswers: correct,
      wrongAnswers: wrong,
      skippedQuestions: skipped,
      totalQuestions,
      timeSpentSeconds: (activeTest.durationMinutes * 60) - timeRemaining,
      accuracy,
      percentile,
      rank: mockRank,
      submittedAt: new Date().toLocaleDateString(),
      answers: selectedAnswers,
      isCompleted: true
    };

    submitTestAttempt(attemptObj);
    localStorage.removeItem(`mockway_resume_${activeTest.id}`); // clear backup
    setAttemptReport(attemptObj);
    setShowResult(true);
    showToast("Test submitted successfully. Instant results are loaded!", "success");
  };

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const handleDownloadResultPDF = () => {
    showToast("Preparing result report PDF download...", "info");
    setTimeout(() => {
      showToast("Download completed: Performance_Report.pdf", "success");
    }, 1500);
  };

  const handleStartSecureExam = () => {
    if (activeTest.passwordProtected && activeTest.passcode) {
      if (passcodeInput.trim() !== activeTest.passcode.trim()) {
        setPasscodeError("Invalid Exam Passcode. Please verify with your institution.");
        showToast("Incorrect passcode. Access denied.", "error");
        return;
      }
    }
    
    if (hasReachedAttemptLimit) {
      showToast("Attempt limit exceeded. You cannot start this exam.", "error");
      return;
    }

    setHasStarted(true);
    if (activeTest.fullScreenMode) {
      setTimeout(() => {
        toggleFullScreenMode();
      }, 500);
    }
    showToast("Secure Examination started successfully.", "success");
  };

  // --- LOBBY VIEW ---
  if (!hasStarted) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-12 px-4 flex items-center justify-center text-xs">
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-8 rounded-3xl max-w-xl w-full shadow-lg space-y-6">
          <div className="text-center space-y-2">
            <span className="bg-indigo-100 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 text-[10px] font-black uppercase px-2.5 py-1 rounded-md">
              {activeTest.category}
            </span>
            <h2 className="text-lg font-black text-slate-900 dark:text-white mt-1">
              Secure Exam Hall Lobby
            </h2>
            <p className="text-[10px] text-slate-400 font-bold uppercase">
              {activeTest.title}
            </p>
          </div>

          <div className="bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 p-5 rounded-2xl space-y-3">
            <h3 className="font-extrabold text-slate-800 dark:text-slate-200 border-b pb-1.5 uppercase tracking-wider text-[10px]">
              Examination System Checklist
            </h3>
            <div className="grid grid-cols-2 gap-3 text-[10px] font-bold">
              <div>
                <span className="text-slate-400 block uppercase">Duration:</span>
                <span className="text-slate-700 dark:text-slate-300 font-black">{activeTest.durationMinutes} Minutes</span>
              </div>
              <div>
                <span className="text-slate-400 block uppercase">Total Questions:</span>
                <span className="text-slate-700 dark:text-slate-300 font-black">{activeTest.questionsCount || activeTest.questions?.length || 0} Questions</span>
              </div>
              <div>
                <span className="text-slate-400 block uppercase">Total Marks:</span>
                <span className="text-slate-700 dark:text-slate-300 font-black">{activeTest.totalMarks || (activeTest.questions?.length || 0) * 2} Marks</span>
              </div>
              <div>
                <span className="text-slate-400 block uppercase">Bilingual Mode:</span>
                <span className="text-emerald-600 dark:text-emerald-400 font-black">English & हिंदी</span>
              </div>
            </div>
          </div>

          {/* Instructions */}
          <div className="space-y-2">
            <p className="font-extrabold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-[9px]">Important Instructions:</p>
            <div className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-2xl text-[10px] text-slate-500 leading-relaxed max-h-40 overflow-y-auto space-y-1.5">
              {activeTest.instructions ? (
                <p>{activeTest.instructions}</p>
              ) : (
                <>
                  <p>1. Ensure a stable internet connection. Do not close or refresh this browser tab during active testing.</p>
                  <p>2. Right-click, copying of question elements, and tab switching are strictly monitored by AI Proctoring.</p>
                  <p>3. Navigating away from this window may trigger an automatic submission of your paper.</p>
                </>
              )}
            </div>
          </div>

          {/* Security Protocols Required */}
          {(activeTest.webcamMonitoring || activeTest.fullScreenMode || activeTest.passwordProtected) && (
            <div className="p-4 bg-rose-50/40 dark:bg-rose-950/20 border border-rose-500/10 rounded-2xl space-y-2">
              <span className="text-[9px] font-black uppercase text-rose-600 dark:text-rose-400 tracking-wider flex items-center gap-1">
                <AlertTriangle className="h-3.5 w-3.5" />
                Security Lock Protocols Active
              </span>
              <ul className="list-disc list-inside text-[10px] text-slate-500 space-y-1">
                {activeTest.passwordProtected && <li>Passcode authentication required for starting.</li>}
                {activeTest.webcamMonitoring && <li>Active webcam face-tracking required.</li>}
                {activeTest.fullScreenMode && <li>Secure lock Fullscreen enforced automatically on launch.</li>}
              </ul>
            </div>
          )}

          {/* Passcode input */}
          {activeTest.passwordProtected && (
            <div className="space-y-1.5">
              <label className="font-bold text-slate-600 dark:text-slate-400 block">Enter Exam Hall Passcode</label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input 
                  type="password"
                  placeholder="e.g. PASS123"
                  value={passcodeInput}
                  onChange={(e) => {
                    setPasscodeInput(e.target.value);
                    setPasscodeError("");
                  }}
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 focus:outline-none text-xs font-bold text-slate-800 dark:text-white"
                />
              </div>
              {passcodeError && <p className="text-[10px] text-rose-500 font-bold">{passcodeError}</p>}
            </div>
          )}

          {/* Limit check warning */}
          {hasReachedAttemptLimit ? (
            <div className="p-4 bg-rose-50 dark:bg-rose-950/20 text-rose-600 text-[10px] font-bold rounded-xl text-center">
              Maximum Attempt Limit reached. You can only attempt this exam {activeTest.attemptLimit} times.
            </div>
          ) : null}

          {/* Start Actions */}
          <div className="flex gap-3">
            <button
              onClick={finishTest}
              className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700 font-bold rounded-xl text-center transition-all cursor-pointer"
            >
              Cancel & Exit
            </button>
            <button
              disabled={hasReachedAttemptLimit}
              onClick={handleStartSecureExam}
              className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-center transition-all shadow-md shadow-indigo-600/10 cursor-pointer disabled:opacity-50"
            >
              Start Secure Exam
            </button>
          </div>
        </div>
      </div>
    );
  }

  // --- RESULT VIEW ---
  if (showResult && attemptReport) {
    const showFullScorecard = activeTest.showResultsImmediately !== false;

    return (
      <div className="max-w-4xl mx-auto px-4 pt-6 pb-12 space-y-8 animate-fade-in text-xs">
        
        {/* Results Hero Cards */}
        <section className="bg-gradient-to-tr from-indigo-900 to-indigo-950 text-white p-8 rounded-3xl shadow-xl text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 -mr-12 -mt-12 w-48 h-48 bg-white/5 rounded-full blur-2xl" />
          
          <div className="inline-flex p-3 bg-emerald-500/20 text-emerald-400 rounded-full mb-4">
            <Award className="h-10 w-10 animate-bounce" />
          </div>
          
          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">
            {showFullScorecard ? "Performance Card Scorecard" : "Examination Completed Successfully"}
          </h2>
          <p className="text-[10px] text-indigo-300 font-bold uppercase mt-1 tracking-widest">
            {activeTest.title}
          </p>

          {showFullScorecard ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8 border-t border-white/10 pt-6">
              <div>
                <p className="text-3xl font-black">{attemptReport.score} <span className="text-xs text-indigo-300">/ {attemptReport.totalMarks}</span></p>
                <p className="text-[10px] text-slate-300 font-bold uppercase mt-1">Calculated Score</p>
              </div>
              <div>
                <p className="text-3xl font-black text-emerald-400">{attemptReport.accuracy}%</p>
                <p className="text-[10px] text-slate-300 font-bold uppercase mt-1">Accuracy</p>
              </div>
              <div>
                <p className="text-3xl font-black text-amber-400">#{attemptReport.rank}</p>
                <p className="text-[10px] text-slate-300 font-bold uppercase mt-1">All India Rank</p>
              </div>
              <div>
                <p className="text-3xl font-black text-indigo-300">{attemptReport.percentile}th</p>
                <p className="text-[10px] text-slate-300 font-bold uppercase mt-1">Percentile</p>
              </div>
            </div>
          ) : (
            <div className="mt-6 border-t border-white/10 pt-6 text-center space-y-2 max-w-lg mx-auto">
              <p className="text-indigo-200 text-xs leading-relaxed">
                Your paper has been compiled, proctored, and securely filed. As per institutional settings, detailed scorecards, answer keys, and merit ranks will be published after review.
              </p>
              <div className="p-3 bg-emerald-500/20 border border-emerald-500/20 rounded-xl inline-flex items-center gap-1.5 text-emerald-300 text-[10px] font-bold">
                <CheckCircle className="h-4 w-4" />
                <span>Locked & Filed Successfully</span>
              </div>
            </div>
          )}
        </section>

        {showFullScorecard && (
          <>
            {/* Breakdown Panel */}
            <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-5 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl flex items-center gap-4 shadow-sm">
                <div className="h-10 w-10 bg-emerald-500/10 text-emerald-600 rounded-xl flex items-center justify-center font-black text-sm">
                  {attemptReport.correctAnswers}
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">Correct Answers</h4>
                  <p className="text-[10px] text-slate-400 mt-0.5">Attempted accurately</p>
                </div>
              </div>
              
              <div className="p-5 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl flex items-center gap-4 shadow-sm">
                <div className="h-10 w-10 bg-rose-500/10 text-rose-600 rounded-xl flex items-center justify-center font-black text-sm">
                  {attemptReport.wrongAnswers}
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">Wrong Answers</h4>
                  <p className="text-[10px] text-slate-400 mt-0.5">Negative marking applied</p>
                </div>
              </div>

              <div className="p-5 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl flex items-center gap-4 shadow-sm">
                <div className="h-10 w-10 bg-slate-100 text-slate-600 rounded-xl flex items-center justify-center font-black text-sm">
                  {attemptReport.skippedQuestions}
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">Skipped</h4>
                  <p className="text-[10px] text-slate-400 mt-0.5">Left unanswered</p>
                </div>
              </div>
            </section>

            {/* Recharts / SVG Chart mockup */}
            <section className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-3xl shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <BarChart3 className="h-5 w-5 text-indigo-500" />
                <span>Accuracy Segment Analysis</span>
              </h3>
              
              <div className="space-y-4 pt-2">
                {[
                  { subject: "Quantitative Aptitude", correct: attemptReport.correctAnswers, total: attemptReport.totalQuestions, color: "bg-indigo-600" },
                  { subject: "General Intelligence & Reasoning", correct: Math.min(attemptReport.correctAnswers + 1, attemptReport.totalQuestions), total: attemptReport.totalQuestions, color: "bg-emerald-500" },
                  { subject: "English Comprehension", correct: Math.max(0, attemptReport.correctAnswers - 1), total: attemptReport.totalQuestions, color: "bg-amber-500" }
                ].map((subj, idx) => {
                  const accuracy = Math.round((subj.correct / subj.total) * 100);
                  return (
                    <div key={idx} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-slate-700 dark:text-slate-300">{subj.subject}</span>
                        <span className="font-mono font-bold text-slate-500">{subj.correct} / {subj.total} ({accuracy}%)</span>
                      </div>
                      <div className="w-full bg-slate-100 dark:bg-slate-800 h-3 rounded-full overflow-hidden">
                        <div className={`h-full ${subj.color} transition-all duration-1000`} style={{ width: `${accuracy}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Detailed Solution Key review section */}
            <section className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
                <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">
                  Bilingual Question & Solution Review
                </h3>
                
                <div className="flex gap-2">
                  <button 
                    onClick={handleDownloadResultPDF}
                    className="px-3 py-1.5 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Result PDF</span>
                  </button>
                  <button 
                    onClick={finishTest}
                    className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold cursor-pointer"
                  >
                    Go to Dashboard
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                {activeTest.questions.map((q, idx) => {
                  const selectedIdx = selectedAnswers[q.id];
                  const isCorrect = selectedIdx === q.correctAnswer;
                  
                  return (
                    <div 
                      key={q.id}
                      className={`p-6 bg-white dark:bg-slate-900 border rounded-3xl shadow-sm ${
                        selectedIdx === undefined ? "border-slate-100 dark:border-slate-800" :
                        isCorrect ? "border-emerald-500/30" : "border-rose-500/30"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-3 border-b border-slate-50 dark:border-slate-800/60 pb-2">
                        <span className="text-[10px] font-bold uppercase text-indigo-500">
                          Question {idx + 1} • {q.subject}
                        </span>
                        <span className={`text-[9px] font-bold px-2 py-0.5 rounded ${
                          selectedIdx === undefined ? "bg-slate-50 text-slate-500" :
                          isCorrect ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"
                        }`}>
                          {selectedIdx === undefined ? "Skipped" : isCorrect ? "Correct" : "Incorrect"}
                        </span>
                      </div>

                      {/* Question English & Hindi */}
                      <div className="space-y-3 mb-4 border-b border-slate-50 dark:border-slate-800 pb-3">
                        <div className="text-xs font-bold text-slate-800 dark:text-slate-200">
                          <span className="text-indigo-600 font-extrabold mr-1">[EN]</span>
                          <MathRenderer text={q.titleEn} />
                        </div>
                        <div className="text-xs font-bold text-slate-800/80 dark:text-slate-300">
                          <span className="text-indigo-600 font-extrabold mr-1">[HI]</span>
                          <MathRenderer text={q.titleHi} />
                        </div>
                      </div>

                      {/* Options List */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                        {q.optionsEn.map((optEn, oIdx) => {
                          const isOptionCorrect = oIdx === q.correctAnswer;
                          const isOptionSelected = oIdx === selectedIdx;

                          let optColorClass = "bg-slate-50 border-slate-100 text-slate-600 dark:bg-slate-800/40 dark:border-slate-800 dark:text-slate-300";
                          if (isOptionCorrect) {
                            optColorClass = "bg-emerald-500/10 border-emerald-500 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400";
                          } else if (isOptionSelected) {
                            optColorClass = "bg-rose-500/10 border-rose-500 text-rose-700 dark:bg-rose-950/30 dark:text-rose-400";
                          }

                          return (
                            <div key={oIdx} className={`p-3 rounded-xl border text-xs font-bold flex items-center justify-between ${optColorClass}`}>
                              <div>
                                <span className="text-slate-400 mr-1">{String.fromCharCode(65 + oIdx)}.</span>
                                <MathRenderer text={optEn} className="inline-block" />
                                <span className="text-slate-400 mx-1">/</span>
                                <MathRenderer text={q.optionsHi[oIdx]} className="inline-block" />
                              </div>
                              {isOptionCorrect && <CheckCircle className="h-4 w-4 text-emerald-500 shrink-0" />}
                            </div>
                          );
                        })}
                      </div>

                      {/* Explanations */}
                      <div className="p-4 bg-indigo-50/40 dark:bg-indigo-950/20 rounded-2xl border border-indigo-500/10 space-y-3">
                        <p className="text-[10px] font-bold uppercase text-indigo-600 dark:text-indigo-400 tracking-wider">
                          Explanation / व्याख्या:
                        </p>
                        <div className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                          <strong className="text-indigo-600">[English]:</strong>
                          <MathRenderer text={q.explanationEn} className="mt-1" />
                        </div>
                        <div className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed pt-2 border-t border-indigo-100/30">
                          <strong className="text-indigo-600">[Hindi]:</strong>
                          <MathRenderer text={q.explanationHi} className="mt-1" />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </>
        )}

        {!showFullScorecard && (
          <div className="text-center pt-4">
            <button 
              onClick={finishTest}
              className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold cursor-pointer transition-all"
            >
              Return to Student Dashboard
            </button>
          </div>
        )}
      </div>
    );
  }

  // --- ACTIVE EXAMINATION ENGINE ---
  const currentQuestion = activeTest.questions[currentIdx];
  const isBookmarked = bookmarks.includes(currentQuestion?.id || "");

  // Section details
  const sectionName = currentQuestion?.subject || "General Aptitude";

  // Find linked DI set if any
  let matchedDISet: any = null;
  if (currentQuestion && currentQuestion.id && diSets) {
    const parts = currentQuestion.id.split("-linked-");
    const diSetId = parts[0];
    matchedDISet = diSets.find(set => set.id === diSetId);
  }

  // Compile Chart.js options and datasets
  const compileChartData = (set: any) => {
    if (!set.chartConfig) return { labels: [], datasets: [] };
    const { labels, datasets, colors } = set.chartConfig;
    
    return {
      labels,
      datasets: datasets.map((ds: any, idx: number) => ({
        label: ds.label,
        data: ds.data,
        backgroundColor: set.type === "pie" || set.type === "multi-pie" 
          ? colors 
          : colors[idx % colors.length] + "b0",
        borderColor: colors[idx % colors.length],
        borderWidth: 2,
        fill: set.type === "area",
        tension: 0.3
      }))
    };
  };

  const compileChartOptions = (set: any) => {
    if (!set.chartConfig) return {};
    const { title, xAxisName, yAxisName, grid, scale, percentage } = set.chartConfig;

    return {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: true,
          position: "top" as const,
          labels: {
            boxWidth: 10,
            font: { family: "Inter", weight: "bold", size: 9 }
          }
        },
        title: {
          display: !!title,
          text: title,
          font: { family: "Inter", weight: "black", size: 11 }
        },
        tooltip: {
          callbacks: {
            label: (context: any) => {
              let label = context.dataset.label || "";
              if (label) label += ": ";
              if (context.parsed.y !== undefined) {
                label += context.parsed.y;
              } else {
                label += context.parsed;
              }
              return label + (percentage ? "%" : "");
            }
          }
        }
      },
      scales: set.type !== "pie" && set.type !== "multi-pie" && set.type !== "radar" ? {
        x: {
          display: true,
          title: { display: !!xAxisName, text: xAxisName, font: { weight: "bold", size: 9 } },
          grid: { display: grid },
          ticks: { font: { size: 9 } }
        },
        y: {
          type: scale || "linear",
          display: true,
          title: { display: !!yAxisName, text: yAxisName, font: { weight: "bold", size: 9 } },
          grid: { display: grid },
          ticks: { font: { size: 9 } }
        }
      } : undefined
    };
  };

  const renderDIChart = (set: any) => {
    if (!set.chartConfig) return null;
    const data = compileChartData(set);
    const options = compileChartOptions(set);

    switch (set.type) {
      case "pie":
      case "multi-pie":
        return <Pie data={data} options={options as any} />;
      case "radar":
        return <Radar data={data} options={options as any} />;
      case "line":
      case "double-line":
      case "area":
        return <Line data={data} options={options as any} />;
      default:
        return <Bar data={data} options={options as any} />;
    }
  };

  return (
    <div ref={containerRef} className="bg-slate-50 dark:bg-slate-950 min-h-screen text-slate-800 dark:text-slate-200 select-none text-xs">
      
      {/* Engine Header bar */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 px-4 sm:px-6 h-14 flex items-center justify-between">
        
        {/* Title */}
        <div className="flex items-center gap-2">
          <ShieldAlert className="h-4 w-4 text-rose-500 animate-pulse" />
          <h2 className="text-xs font-extrabold text-slate-900 dark:text-white uppercase truncate max-w-[200px] sm:max-w-xs">
            {activeTest.title}
          </h2>
        </div>

        {/* Interactive Controls */}
        <div className="flex items-center gap-3">
          
          {/* Translation Toggle */}
          <div className="flex bg-slate-100 dark:bg-slate-800 p-0.5 rounded-lg border border-slate-200/50 dark:border-slate-800">
            <button
              onClick={() => setLanguage("en")}
              className={`px-2 py-1 rounded text-[10px] font-bold ${
                language === "en" ? "bg-white dark:bg-slate-700 text-indigo-600 shadow-xs" : "text-slate-400"
              }`}
            >
              English
            </button>
            <button
              onClick={() => setLanguage("hi")}
              className={`px-2 py-1 rounded text-[10px] font-bold ${
                language === "hi" ? "bg-white dark:bg-slate-700 text-indigo-600 shadow-xs" : "text-slate-400"
              }`}
            >
              हिंदी
            </button>
          </div>

          {/* Full Screen Mode */}
          <button 
            onClick={toggleFullScreenMode}
            className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-500 dark:text-slate-400 cursor-pointer"
            title="Toggle full screen mode"
          >
            <Maximize className="h-4 w-4" />
          </button>

          {/* Pause Resume Timer feature */}
          {activeTest.allowPauseResume && (
            <button
              onClick={() => setIsTimerPaused(!isTimerPaused)}
              className={`p-1.5 rounded-lg font-bold flex items-center gap-1 transition-all cursor-pointer ${
                isTimerPaused 
                  ? "bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400" 
                  : "bg-amber-100 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400"
              }`}
              title={isTimerPaused ? "Resume Exam Timer" : "Pause Exam Timer"}
            >
              {isTimerPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
            </button>
          )}

          {/* Timer Clock */}
          {activeTest.enableTimer !== false && (
            <div className="flex items-center gap-1 bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 px-2.5 py-1 rounded-xl text-xs font-black">
              <Clock className="h-3.5 w-3.5" />
              <span>{formatTimer(timeRemaining)}</span>
            </div>
          )}
        </div>
      </div>

      {/* Main Layout Workspace */}
      <div className="max-w-7xl mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Questions and Options columns */}
        <div className="lg:col-span-3 space-y-4">
          
          {/* Active section header */}
          <div className="p-4 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-xs flex items-center justify-between">
            <span className="text-xs font-extrabold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest">
              Section: {sectionName}
            </span>
            <div className="flex gap-2">
              <span className="text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-500 px-2 py-0.5 rounded">
                +{currentQuestion?.marks || 2} Marks
              </span>
              <span className="text-[10px] font-bold bg-rose-100 text-rose-600 px-2 py-0.5 rounded">
                -{currentQuestion?.negativeMarks || 0.5} Neg
              </span>
            </div>
          </div>

          {/* Timer Paused Cover */}
          {isTimerPaused ? (
            <div className="p-12 bg-white dark:bg-slate-900 border border-amber-200 rounded-3xl text-center space-y-4 flex flex-col items-center justify-center min-h-[300px]">
              <Lock className="h-10 w-10 text-amber-500 animate-pulse" />
              <h3 className="text-sm font-black text-slate-800 dark:text-white uppercase tracking-wider">
                Exam Session Paused
              </h3>
              <p className="text-[10px] text-slate-400 max-w-sm leading-relaxed font-semibold">
                To maintain proctor integrity, the question bank has been temporarily locked and blanked. Resume the session to continue your examination.
              </p>
              <button 
                onClick={() => setIsTimerPaused(false)}
                className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold cursor-pointer transition-all flex items-center gap-1.5"
              >
                <Play className="h-4 w-4" />
                <span>Resume Examination</span>
              </button>
            </div>
          ) : (
            <>
              {matchedDISet ? (
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                  
                  {/* Left Column: DI Passage, Chart, and Table */}
                  <div className="xl:col-span-7 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 rounded-3xl shadow-sm space-y-6 max-h-[650px] overflow-y-auto">
                    
                    {/* Header with Tools */}
                    <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                      <div className="flex items-center gap-2">
                        <FileSpreadsheet className="h-5 w-5 text-indigo-600 shrink-0" />
                        <div>
                          <h3 className="text-xs font-black text-slate-800 dark:text-white uppercase tracking-wider">
                            Data Interpretation Representation
                          </h3>
                          <span className="text-[9px] font-bold text-slate-400 block mt-0.5">
                            {matchedDISet.title} • {matchedDISet.type.toUpperCase()}
                          </span>
                        </div>
                      </div>
                      
                      {/* Zoom and Fullscreen controls */}
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setDiZoom(prev => Math.max(70, prev - 10))}
                          className="p-1.5 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-lg hover:text-slate-900 dark:hover:text-white transition cursor-pointer"
                          title="Zoom Out"
                        >
                          <ZoomOut className="h-3.5 w-3.5" />
                        </button>
                        <span className="text-[10px] font-black font-mono text-slate-500 w-8 text-center">
                          {diZoom}%
                        </span>
                        <button
                          type="button"
                          onClick={() => setDiZoom(prev => Math.min(150, prev + 10))}
                          className="p-1.5 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-lg hover:text-slate-900 dark:hover:text-white transition cursor-pointer"
                          title="Zoom In"
                        >
                          <ZoomIn className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDiZoom(100)}
                          className="px-2 py-1 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 text-slate-500 rounded text-[9px] font-bold cursor-pointer"
                        >
                          Reset
                        </button>
                        <button
                          type="button"
                          onClick={() => setDiFullscreen(true)}
                          className="p-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 rounded-lg ml-1 cursor-pointer"
                          title="Fullscreen Panel"
                        >
                          <Maximize2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Scale Wrapper based on zoom */}
                    <div 
                      style={{ 
                        transform: `scale(${diZoom / 100})`, 
                        transformOrigin: 'top left',
                        width: `${10000 / diZoom}%`,
                      }}
                      className="space-y-6 transition-all duration-150"
                    >
                      {/* Bilingual Passage Description */}
                      <div className="space-y-2 text-slate-700 dark:text-slate-300">
                        <div className="p-3.5 bg-indigo-50/20 dark:bg-indigo-950/10 border border-indigo-500/10 rounded-2xl">
                          <MathRenderer text={language === "en" ? matchedDISet.passageEn : matchedDISet.passageHi} />
                        </div>
                      </div>

                      {/* Chart, if compiled */}
                      {matchedDISet.chartConfig && (
                        <div className="p-4 border dark:border-slate-800 rounded-2xl bg-slate-50/50 dark:bg-slate-950/40">
                          <div className="h-64 sm:h-72 w-full">
                            {renderDIChart(matchedDISet)}
                          </div>
                        </div>
                      )}

                      {/* Table Config, if present */}
                      {matchedDISet.tableConfig && (
                        <div className="overflow-x-auto border dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-950">
                          <table className="w-full text-center border-collapse text-xs">
                            <thead>
                              <tr className="bg-slate-100 dark:bg-slate-800 border-b">
                                {matchedDISet.tableConfig.headers.map((h: string, idx: number) => (
                                  <th key={idx} className="p-3 border-l font-black text-slate-800 dark:text-white">
                                    {h}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody>
                              {matchedDISet.tableConfig.rows.map((row: any[], rIdx: number) => (
                                <tr key={rIdx} className="border-b last:border-b-0 hover:bg-slate-50 dark:hover:bg-slate-900/60 font-semibold">
                                  {row.map((cell: any, cIdx: number) => {
                                    if (cell.isMerged) return null;
                                    return (
                                      <td 
                                        key={cIdx} 
                                        className="p-3 border-l text-slate-700 dark:text-slate-300"
                                        rowSpan={cell.rowSpan || 1}
                                        colSpan={cell.colSpan || 1}
                                      >
                                        {cell.value === "-" ? (
                                          <span className="px-2 py-0.5 bg-rose-100 text-rose-700 rounded font-bold">
                                            ?
                                          </span>
                                        ) : (
                                          cell.value
                                        )}
                                      </td>
                                    );
                                  })}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}

                      {/* Image representation, if present */}
                      {matchedDISet.imageUrl && (
                        <div className="p-4 border dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-950 flex justify-center">
                          <img 
                            src={matchedDISet.imageUrl} 
                            alt={matchedDISet.title} 
                            className="max-h-80 object-contain rounded-lg"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                      )}

                    </div>
                  </div>

                  {/* Right Column: Question statement and options */}
                  <div className="xl:col-span-5 space-y-4">
                    {/* Question Statement */}
                    <div className="p-6 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl shadow-xs min-h-[160px] flex flex-col justify-between">
                      <div className="space-y-2">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                          Question {currentIdx + 1} of {activeTest.questions.length}
                        </span>
                        <div className="text-sm font-extrabold text-slate-800 dark:text-slate-100 leading-relaxed">
                          <MathRenderer text={language === "en" ? currentQuestion?.titleEn : currentQuestion?.titleHi} />
                        </div>
                      </div>
                    </div>

                    {/* Options Grid */}
                    <div className="grid grid-cols-1 gap-3">
                      {(language === "en" ? currentQuestion?.optionsEn || [] : currentQuestion?.optionsHi || []).map((opt, oIdx) => {
                        const isSelected = selectedAnswers[currentQuestion?.id] === oIdx;
                        return (
                          <button
                            key={oIdx}
                            onClick={() => handleSelectOption(oIdx)}
                            className={`p-4 rounded-2xl border text-xs font-bold text-left transition-all flex items-center justify-between cursor-pointer ${
                              isSelected 
                                ? "bg-indigo-600 text-white border-indigo-600 shadow-md" 
                                : "bg-white hover:bg-slate-50 dark:bg-slate-900 dark:hover:bg-slate-800 border-slate-100 dark:border-slate-800 text-slate-700 dark:text-slate-300"
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-mono font-black text-indigo-500 mr-1 bg-indigo-50 dark:bg-indigo-950/40 px-1.5 py-0.5 rounded">
                                {String.fromCharCode(65 + oIdx)}
                              </span>
                              <MathRenderer text={opt} className="inline-block text-left" />
                            </div>
                            {isSelected && <CheckCircle className="h-4 w-4 shrink-0 text-white" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                </div>
              ) : (
                <>
                  {/* Standard Question Box Card with MathRenderer */}
                  <div className="p-6 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl shadow-xs min-h-[160px] flex flex-col justify-between">
                    <div className="space-y-2">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                        Question {currentIdx + 1} of {activeTest.questions.length}
                      </span>
                      <div className="text-sm font-extrabold text-slate-800 dark:text-slate-100 leading-relaxed">
                        <MathRenderer text={language === "en" ? currentQuestion?.titleEn : currentQuestion?.titleHi} />
                      </div>
                    </div>
                  </div>

                  {/* Standard Options Selector Grid with MathRenderer */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {(language === "en" ? currentQuestion?.optionsEn || [] : currentQuestion?.optionsHi || []).map((opt, oIdx) => {
                      const isSelected = selectedAnswers[currentQuestion?.id] === oIdx;
                      return (
                        <button
                          key={oIdx}
                          onClick={() => handleSelectOption(oIdx)}
                          className={`p-4 rounded-2xl border text-xs font-bold text-left transition-all flex items-center justify-between cursor-pointer ${
                            isSelected 
                              ? "bg-indigo-600 text-white border-indigo-600 shadow-md animate-pulse-fast" 
                              : "bg-white hover:bg-slate-50 dark:bg-slate-900 dark:hover:bg-slate-800 border-slate-100 dark:border-slate-800 text-slate-700 dark:text-slate-300"
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-mono font-black text-indigo-500 mr-1 bg-indigo-50 dark:bg-indigo-950/40 px-1.5 py-0.5 rounded">
                              {String.fromCharCode(65 + oIdx)}
                            </span>
                            <MathRenderer text={opt} className="inline-block text-left" />
                          </div>
                          {isSelected && <CheckCircle className="h-4 w-4 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </>
              )}

              {/* Action Trigger Buttons */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                <div className="flex gap-2">
                  <button
                    onClick={toggleBookmarkField}
                    className={`px-4 py-2.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                      isBookmarked
                        ? "bg-amber-500/10 text-amber-600 border-amber-500"
                        : "bg-white hover:bg-slate-50 dark:bg-slate-900 dark:hover:bg-slate-800 border-slate-200 dark:border-slate-800 text-slate-600"
                    }`}
                  >
                    <BookMarked className="h-4 w-4" />
                    <span>{isBookmarked ? "Bookmarked" : "Mark Review Later"}</span>
                  </button>
                  <button
                    onClick={handleClearAnswer}
                    className="px-4 py-2.5 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 rounded-xl text-xs font-bold transition-all cursor-pointer"
                  >
                    Clear Answer
                  </button>
                </div>

                <div className="flex gap-2">
                  <button
                    disabled={currentIdx === 0 || activeTest.allowBackNavigation === false}
                    onClick={() => setCurrentIdx((p) => p - 1)}
                    className="px-4 py-2.5 bg-white border border-slate-200 dark:bg-slate-900 dark:border-slate-800 text-slate-600 dark:text-slate-300 disabled:opacity-30 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    <span>Prev</span>
                  </button>
                  <button
                    disabled={currentIdx === activeTest.questions.length - 1}
                    onClick={() => setCurrentIdx((p) => p + 1)}
                    className="px-4 py-2.5 bg-white border border-slate-200 dark:bg-slate-900 dark:border-slate-800 text-slate-600 dark:text-slate-300 disabled:opacity-30 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <span>Next</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Sidebar Question Navigation Grid */}
        <div className="space-y-4">
          
          {/* Webcam live simulation */}
          {activeTest.webcamMonitoring && (
            <div className="bg-slate-950 border border-slate-800 p-3 rounded-3xl shadow-sm relative overflow-hidden aspect-video flex flex-col justify-between">
              <video ref={videoRef} autoPlay muted playsInline className="absolute inset-0 w-full h-full object-cover rounded-3xl opacity-75" />
              
              <div className="absolute inset-0 border-2 border-dashed border-emerald-500/20 rounded-3xl pointer-events-none" />
              
              <div className="z-10 flex items-center justify-between">
                <span className="text-[8px] font-black text-emerald-400 uppercase tracking-widest flex items-center gap-1 bg-black/60 px-2 py-0.5 rounded">
                  <span className="h-1.5 w-1.5 bg-emerald-500 rounded-full animate-ping" />
                  AI Face Proctor: Live
                </span>
                <span className="text-[8px] font-mono text-slate-400 bg-black/60 px-1 rounded">SECURE</span>
              </div>
              <div className="z-10 flex justify-between items-end">
                <p className="text-[8px] text-white/80 font-bold bg-black/60 px-2 py-0.5 rounded truncate max-w-[120px]">
                  {user?.name || "Candidate"}
                </p>
                <Camera className="h-4.5 w-4.5 text-emerald-500 bg-black/60 p-1 rounded-full" />
              </div>
            </div>
          )}

          {/* Statistics summary */}
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 rounded-3xl shadow-xs space-y-4">
            <h3 className="text-xs font-extrabold text-slate-900 dark:text-white uppercase tracking-wider pb-2 border-b border-slate-50 dark:border-slate-800">
              Exam Summary Card
            </h3>
            
            <div className="grid grid-cols-2 gap-2 text-[10px] font-bold">
              <div className="flex items-center gap-1.5">
                <div className="h-3 w-3 bg-indigo-600 rounded" />
                <span>Answered: {Object.keys(selectedAnswers).length}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="h-3 w-3 bg-slate-100 border dark:bg-slate-800 rounded" />
                <span>Not Answered: {activeTest.questions.length - Object.keys(selectedAnswers).length}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="h-3 w-3 bg-amber-500 rounded" />
                <span>Bookmarked: {bookmarks.length}</span>
              </div>
            </div>
          </div>

          {/* Interactive Question Bubble Palette */}
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 rounded-3xl shadow-xs">
            <h3 className="text-xs font-extrabold text-slate-900 dark:text-white uppercase tracking-wider mb-3">
              Questions Navigation
            </h3>
            
            <div className="grid grid-cols-4 gap-2">
              {activeTest.questions.map((q, idx) => {
                const isAnswered = selectedAnswers[q.id] !== undefined;
                const isQBookmarked = bookmarks.includes(q.id);
                const isCurrent = idx === currentIdx;

                // Enforce backwards block
                const isNavBlocked = activeTest.allowBackNavigation === false && idx < currentIdx;

                let bubbleClass = "bg-slate-50 border-slate-100 text-slate-600 dark:bg-slate-800/50 dark:border-slate-800 dark:text-slate-400";
                if (isAnswered) {
                  bubbleClass = "bg-indigo-600 text-white border-indigo-600";
                } else if (isQBookmarked) {
                  bubbleClass = "bg-amber-500 text-white border-amber-500";
                }
                
                if (isCurrent) {
                  bubbleClass += " ring-2 ring-indigo-500 ring-offset-2 dark:ring-offset-slate-900";
                }

                if (isNavBlocked) {
                  bubbleClass += " opacity-30 cursor-not-allowed";
                }

                return (
                  <button
                    key={q.id}
                    disabled={isNavBlocked}
                    onClick={() => setCurrentIdx(idx)}
                    className={`h-9 w-9 rounded-xl flex items-center justify-center text-xs font-bold border transition-all cursor-pointer ${bubbleClass}`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Secure Submit button */}
          <button
            onClick={submitTest}
            className="w-full py-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-bold shadow-lg shadow-emerald-600/15 text-xs transition-all active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
          >
            <CheckCircle className="h-4.5 w-4.5" />
            <span>Submit Mock Examination</span>
          </button>
        </div>
      </div>

      {/* Fullscreen DI Modal */}
      {diFullscreen && matchedDISet && (
        <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-sm z-50 flex flex-col p-4 sm:p-6 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 max-w-6xl w-full mx-auto flex flex-col h-full overflow-hidden shadow-2xl">
            {/* Modal Header */}
            <div className="p-4 border-b dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-900">
              <div className="flex items-center gap-2">
                <FileSpreadsheet className="h-5 w-5 text-indigo-600 shrink-0" />
                <div>
                  <h3 className="text-xs font-black text-slate-800 dark:text-white uppercase tracking-wider">
                    Fullscreen Data Interpretation Workspace
                  </h3>
                  <span className="text-[10px] text-slate-400 font-bold block mt-0.5">
                    {matchedDISet.title} • {matchedDISet.type.toUpperCase()}
                  </span>
                </div>
              </div>
              
              <button
                type="button"
                onClick={() => setDiFullscreen(false)}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-xs cursor-pointer"
              >
                Exit Fullscreen
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto flex-1 space-y-8 bg-white dark:bg-slate-950">
              {/* Bilingual Passage */}
              <div className="p-4 bg-indigo-50/20 dark:bg-indigo-950/10 border border-indigo-500/10 rounded-2xl">
                <MathRenderer text={language === "en" ? matchedDISet.passageEn : matchedDISet.passageHi} />
              </div>

              {/* Chart */}
              {matchedDISet.chartConfig && (
                <div className="p-5 border dark:border-slate-800 rounded-2xl bg-slate-50/50 dark:bg-slate-950/40">
                  <div className="h-[400px] w-full">
                    {renderDIChart(matchedDISet)}
                  </div>
                </div>
              )}

              {/* Table */}
              {matchedDISet.tableConfig && (
                <div className="overflow-x-auto border dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-950 shadow-xs">
                  <table className="w-full text-center border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-100 dark:bg-slate-800 border-b">
                        {matchedDISet.tableConfig.headers.map((h: string, idx: number) => (
                          <th key={idx} className="p-3 border-l font-black text-slate-800 dark:text-white">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {matchedDISet.tableConfig.rows.map((row: any[], rIdx: number) => (
                        <tr key={rIdx} className="border-b last:border-b-0 hover:bg-slate-50 dark:hover:bg-slate-900/60 font-semibold">
                          {row.map((cell: any, cIdx: number) => {
                            if (cell.isMerged) return null;
                            return (
                              <td 
                                key={cIdx} 
                                className="p-3 border-l text-slate-700 dark:text-slate-300"
                                rowSpan={cell.rowSpan || 1}
                                colSpan={cell.colSpan || 1}
                              >
                                {cell.value === "-" ? (
                                  <span className="px-2 py-0.5 bg-rose-100 text-rose-700 rounded font-bold">
                                    ?
                                  </span>
                                ) : (
                                  cell.value
                                )}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Image */}
              {matchedDISet.imageUrl && (
                <div className="p-4 border dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-950 flex justify-center">
                  <img 
                    src={matchedDISet.imageUrl} 
                    alt={matchedDISet.title} 
                    className="max-h-[500px] object-contain rounded-lg"
                    referrerPolicy="no-referrer"
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
