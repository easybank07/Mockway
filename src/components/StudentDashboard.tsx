import React, { useState } from "react";
import { useApp } from "../context/AppContext";
import { MockWayDB } from "../data";
import { TestAttempt, MockTest } from "../types";
import { 
  User, Award, Trophy, Flame, Sparkles, Clock, CheckCircle2, XCircle, 
  ChevronRight, Calendar, Bookmark, ShieldAlert, BadgeCheck, Download, Eye, RotateCcw
} from "lucide-react";
import { WorkspaceConsole } from "./WorkspaceConsole.tsx";

export const StudentDashboard: React.FC = () => {
  const { user, navigateTo, bookmarks, startTest, showToast, testAttemptsList, tests } = useApp();

  if (!user) {
    return (
      <div className="max-w-md mx-auto text-center py-16 px-4 space-y-4">
        <div className="h-12 w-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto text-slate-400">
          <User className="h-6 w-6" />
        </div>
        <h3 className="text-base font-bold text-slate-800">Student Profile Locked</h3>
        <p className="text-xs text-slate-400">Please sign in from the login button at the top header to view study logs, badges, and take full-length mock examinations.</p>
      </div>
    );
  }

  // --- QUERY CORE PROFILE DB ARTIFACTS ---
  const attempts = testAttemptsList && testAttemptsList.length > 0 ? testAttemptsList : MockWayDB.getAttempts(user.uid);
  const pdfs = MockWayDB.getPDFs();
  const ebooks = MockWayDB.getEbooks();

  // Filter bookmarked items
  const bookmarkedPdfs = pdfs.filter(p => bookmarks.includes(p.id));
  const bookmarkedEbooks = ebooks.filter(eb => bookmarks.includes(eb.id));

  // --- COMPUTE WEAK AND STRONG SUBJECTS DYNAMICALLY ---
  let weakTopics: string[] = ["Algebra Formulas", "Logical Syllogisms"];
  let strongTopics: string[] = ["Ancient History Pointers", "Vocabulary Roots"];

  if (attempts.length > 0) {
    // If we have actual attempts, parse topics dynamically
    const subjectWrongMap: { [sub: string]: number } = {};
    const subjectCorrectMap: { [sub: string]: number } = {};

    attempts.forEach(att => {
      const correspondingTest = tests.find(t => t.id === att.testId);
      if (correspondingTest) {
        correspondingTest.questions.forEach(q => {
          const answerSelected = att.answers[q.id];
          if (answerSelected !== undefined) {
            if (answerSelected === q.correctAnswer) {
              subjectCorrectMap[q.subject] = (subjectCorrectMap[q.subject] || 0) + 1;
            } else {
              subjectWrongMap[q.subject] = (subjectWrongMap[q.subject] || 0) + 1;
            }
          }
        });
      }
    });

    const parsedWeak: string[] = [];
    const parsedStrong: string[] = [];

    Object.keys(subjectWrongMap).forEach(sub => {
      const wrongs = subjectWrongMap[sub];
      const corrects = subjectCorrectMap[sub] || 0;
      if (wrongs > corrects) {
        parsedWeak.push(sub);
      } else {
        parsedStrong.push(sub);
      }
    });

    if (parsedWeak.length > 0) weakTopics = parsedWeak;
    if (parsedStrong.length > 0) strongTopics = parsedStrong;
  }

  // --- CERTIFICATE MODAL VISUALIZER ---
  const [selectedCertificate, setSelectedCertificate] = useState<{ title: string; date: string } | null>(null);

  const handleDownloadCertificate = () => {
    showToast("Preparing secure academic certificate PDF...", "info");
    setTimeout(() => {
      showToast("Download Complete: MockWay_Certificate.pdf", "success");
    }, 1500);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-10 animate-fade-in">
      
      {/* 1. Student Bio Banner */}
      <section id="student-bio" className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-3xl shadow-sm flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
        {/* Background Ambient glow */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-xl" />

        <div className="flex flex-col sm:flex-row items-center gap-5">
          {/* Avatar sphere */}
          <div className="h-20 w-20 rounded-full bg-gradient-to-tr from-indigo-600 to-violet-500 text-white flex items-center justify-center font-extrabold text-2xl shadow-lg relative">
            {user.name.charAt(0).toUpperCase()}
            {/* Online pill */}
            <span className="absolute bottom-1 right-1 h-3.5 w-3.5 bg-emerald-500 rounded-full border-2 border-white dark:border-slate-900" />
          </div>

          <div className="text-center sm:text-left space-y-1.5">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center justify-center sm:justify-start gap-1.5">
              <span>{user.name}</span>
            </h2>
            <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">{user.email}</p>
            
            {/* Quick Badges list */}
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1.5 mt-2">
              {user.badges.map((badge, idx) => (
                <span 
                  key={idx} 
                  className="px-2.5 py-0.5 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 text-[9px] font-bold rounded-full uppercase tracking-wide border border-indigo-100/30"
                >
                  {badge}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Dynamic stat metrics */}
        <div className="flex gap-4 border-t sm:border-t-0 border-slate-50 dark:border-slate-800 pt-4 sm:pt-0 w-full sm:w-auto justify-around">
          
          {/* Coins item */}
          <div className="text-center p-3 bg-amber-500/5 rounded-2xl border border-amber-500/10 min-w-24">
            <div className="flex items-center justify-center gap-1 text-amber-600 dark:text-amber-400">
              <Sparkles className="h-4 w-4 fill-amber-400 text-amber-400" />
              <span className="text-base font-black leading-none">{user.coins}</span>
            </div>
            <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mt-1">Prep Coins</p>
          </div>

          {/* Streaks item */}
          <div className="text-center p-3 bg-orange-500/5 rounded-2xl border border-orange-500/10 min-w-24">
            <div className="flex items-center justify-center gap-1 text-orange-500">
              <Flame className="h-4 w-4 fill-orange-500" />
              <span className="text-base font-black leading-none">{user.streak}</span>
            </div>
            <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mt-1">Days Streak</p>
          </div>

          {/* Attempts item */}
          <div className="text-center p-3 bg-indigo-500/5 rounded-2xl border border-indigo-500/10 min-w-24">
            <div className="flex items-center justify-center gap-1 text-indigo-600 dark:text-indigo-400">
              <Trophy className="h-4 w-4" />
              <span className="text-base font-black leading-none">{attempts.length}</span>
            </div>
            <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mt-1">Mocks Done</p>
          </div>
        </div>
      </section>

      {/* Google Workspace Connectivity Hub */}
      <WorkspaceConsole />

      {/* 2. Topic Performance Insights & Certificates */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Dynamic Weak vs Strong Topics panel */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-3xl shadow-sm space-y-5">
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 uppercase tracking-widest pb-2 border-b border-slate-50 dark:border-slate-800 flex items-center gap-1.5">
            <ShieldAlert className="h-4.5 w-4.5 text-indigo-500" />
            <span>AI Skill Map Insights</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Strong Topics */}
            <div className="space-y-3 p-4 bg-emerald-500/5 border border-emerald-500/10 rounded-2xl">
              <h4 className="text-xs font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
                <CheckCircle2 className="h-4 w-4" /> Strong Focus Domains
              </h4>
              <ul className="space-y-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 list-disc list-inside">
                {strongTopics.map((topic, i) => <li key={i}>{topic}</li>)}
              </ul>
            </div>

            {/* Weak Topics */}
            <div className="space-y-3 p-4 bg-rose-500/5 border border-rose-500/10 rounded-2xl">
              <h4 className="text-xs font-bold text-rose-700 dark:text-rose-400 flex items-center gap-1">
                <ShieldAlert className="h-4 w-4" /> Needs Core Review
              </h4>
              <ul className="space-y-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 list-disc list-inside">
                {weakTopics.map((topic, i) => <li key={i}>{topic}</li>)}
              </ul>
            </div>
          </div>
        </div>

        {/* Certificates Showcase column */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-3xl shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 uppercase tracking-widest pb-2 border-b border-slate-50 dark:border-slate-800 flex items-center gap-1.5">
            <BadgeCheck className="h-4.5 w-4.5 text-emerald-500" />
            <span>Mock Certificates</span>
          </h3>

          {attempts.length > 0 ? (
            <div className="space-y-3">
              {attempts.slice(0, 2).map((att) => (
                <div 
                  key={att.id}
                  className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-100 dark:border-slate-800 flex items-center justify-between"
                >
                  <div className="truncate flex-1 pr-3">
                    <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">Certificate of Excellence</p>
                    <p className="text-[9px] text-slate-400 mt-0.5 truncate">{att.testTitle}</p>
                  </div>
                  <button 
                    onClick={() => setSelectedCertificate({ title: att.testTitle, date: att.submittedAt })}
                    className="p-1.5 bg-indigo-50 text-indigo-600 rounded-lg text-xs font-bold shrink-0 hover:bg-indigo-100 transition-colors"
                  >
                    <Eye className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-4 text-xs text-slate-400 font-medium">
              Score above the 70th percentile in mock exams to unlock verified certificates.
            </div>
          )}
        </div>
      </section>

      {/* 3. Attempt History List */}
      <section className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-3xl shadow-sm space-y-5">
        <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 uppercase tracking-widest pb-2 border-b border-slate-50 dark:border-slate-800">
          Mock Attempt Records ({attempts.length})
        </h3>

        {attempts.length > 0 ? (
          <div className="space-y-4">
            {attempts.map((att) => (
              <div 
                key={att.id}
                className="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
              >
                {/* Details */}
                <div className="space-y-1 flex-1 min-w-0">
                  <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">{att.testTitle}</h4>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-[10px] text-slate-400 font-bold">
                    <span className="flex items-center gap-1"><CheckCircle2 className="h-3 w-3 text-emerald-500" /> {att.correctAnswers} Correct</span>
                    <span className="flex items-center gap-1"><XCircle className="h-3 w-3 text-rose-500" /> {att.wrongAnswers} Incorrect</span>
                    <span>Date: {att.submittedAt}</span>
                  </div>
                </div>

                {/* Accuracy & Button */}
                <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-200/50">
                  <div className="text-right">
                    <p className="text-xs font-black text-indigo-600 dark:text-indigo-400">{att.score} / {att.totalMarks}</p>
                    <p className="text-[9px] text-slate-400 font-bold">Accuracy: {att.accuracy}%</p>
                  </div>
                  
                  {/* Re-attempt / view results callback */}
                  <button 
                    onClick={() => {
                      const mockTestObj = tests.find(t => t.id === att.testId);
                      if (mockTestObj) startTest(mockTestObj);
                    }}
                    className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold cursor-pointer"
                  >
                    Re-Analyze Solutions
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-10 space-y-3">
            <p className="text-xs text-slate-400 font-bold">You have not completed any mock examinations yet!</p>
            <button 
              onClick={() => navigateTo("tests")}
              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all"
            >
              Take Your First Free Mock
            </button>
          </div>
        )}
      </section>

      {/* 4. Bookmarks Library */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Bookmarked PDFs */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-3xl shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 uppercase tracking-widest pb-2 border-b flex items-center gap-1.5">
            <Bookmark className="h-4 w-4 text-indigo-500" />
            <span>Saved PDF Notes ({bookmarkedPdfs.length})</span>
          </h3>

          {bookmarkedPdfs.length > 0 ? (
            <div className="space-y-3">
              {bookmarkedPdfs.map((pdf) => (
                <div key={pdf.id} className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl flex items-center justify-between">
                  <span className="text-xs font-bold truncate pr-3">{pdf.title}</span>
                  <button onClick={() => navigateTo("pdfs")} className="text-[10px] text-indigo-600 font-bold hover:underline">Get File</button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-400 text-center py-4 font-medium">No bookmarked PDFs yet.</p>
          )}
        </div>

        {/* Bookmarked Ebooks */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-3xl shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 uppercase tracking-widest pb-2 border-b flex items-center gap-1.5">
            <Bookmark className="h-4 w-4 text-indigo-500" />
            <span>Saved Smart Ebooks ({bookmarkedEbooks.length})</span>
          </h3>

          {bookmarkedEbooks.length > 0 ? (
            <div className="space-y-3">
              {bookmarkedEbooks.map((eb) => (
                <div key={eb.id} className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl flex items-center justify-between">
                  <span className="text-xs font-bold truncate pr-3">{eb.title}</span>
                  <button onClick={() => navigateTo("ebooks")} className="text-[10px] text-indigo-600 font-bold hover:underline">Read Book</button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-400 text-center py-4 font-medium">No bookmarked ebooks yet.</p>
          )}
        </div>
      </section>

      {/* CERTIFICATE MODAL COMPONENT */}
      {selectedCertificate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white p-8 max-w-xl w-full border-8 border-indigo-900 rounded-3xl shadow-2xl relative text-center space-y-6">
            <button 
              onClick={() => setSelectedCertificate(null)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600"
            >
              ✕
            </button>

            {/* Certificate Header */}
            <div className="space-y-1">
              <Trophy className="h-10 w-10 text-amber-500 mx-auto fill-amber-500" />
              <h2 className="text-lg font-black text-slate-900 uppercase tracking-widest">MockWay Excellence Registry</h2>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Verified Examination Credentials</p>
            </div>

            {/* Certificate Body */}
            <div className="border-t border-b border-slate-100 py-6 space-y-4">
              <p className="text-xs text-slate-500 italic">This document certifies that student</p>
              <p className="text-xl font-bold text-indigo-950 underline">{user.name}</p>
              <p className="text-xs text-slate-600 leading-relaxed max-w-md mx-auto">
                Successfully attempted all sections of the mock series <br />
                <strong className="text-slate-950">{selectedCertificate.title}</strong> <br />
                and placed above the eligibility percentile on {selectedCertificate.date}.
              </p>
            </div>

            {/* Download Button */}
            <div className="flex justify-center gap-3">
              <button 
                onClick={handleDownloadCertificate}
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold inline-flex items-center gap-2"
              >
                <Download className="h-4 w-4" />
                <span>Download PDF Certificate</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
