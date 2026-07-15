import React, { useState } from "react";
import { useApp } from "../context/AppContext";
import { ExamPattern, PatternSection } from "../types";
import { 
  Trophy, Clock, ShieldAlert, CheckCircle, Plus, Trash2, Edit2, Copy, 
  Download, Upload, FileText, ChevronRight, HelpCircle, Award, BarChart3, 
  RotateCcw, AlertTriangle, Settings, Languages, Lock, RefreshCcw, 
  Layers, Camera, Key, CheckSquare, ListPlus, ToggleLeft, ToggleRight,
  ArrowUp, ArrowDown, Sparkles
} from "lucide-react";

export const PatternBuilder: React.FC = () => {
  const { 
    patterns, 
    savePattern, 
    deletePattern, 
    duplicatePattern, 
    showToast 
  } = useApp();

  const [editingPattern, setEditingPattern] = useState<ExamPattern | null>(null);
  const [activeFormTab, setActiveFormTab] = useState<"details" | "sections" | "marking" | "timer" | "result" | "security">("details");
  
  // Section index that is currently open/expanded for detailed editing
  const [expandedSectionIdx, setExpandedSectionIdx] = useState<number | null>(0);

  const handleCreatePattern = () => {
    const blankPattern: ExamPattern = {
      id: `pattern-${Date.now()}`,
      name: "New Exam Pattern",
      shortName: "NEW_EXAM",
      logo: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=200",
      category: "SSC Exams",
      description: "Custom exam pattern template.",
      instructions: "Please follow all instructions during the test.",
      languages: ["English"],
      isFree: true,
      isActive: true,
      isTemplate: true,
      sections: [
        {
          id: `sec-${Date.now()}-1`,
          name: "Section A",
          code: "SEC_A",
          questionsCount: 20,
          marksPerQuestion: 2,
          negativeMarksPerQuestion: 0.5,
          durationMinutes: 30,
          isOptional: false,
          isMandatory: true,
          enableSectionTimer: false,
          lockPrevious: false,
          allowBackNavigation: true,
          shuffleQuestions: true,
          shuffleOptions: true,
          allowedQuestionTypes: ["single", "multiple", "numerical"]
        }
      ],
      marksPerQuestion: 2,
      negativeMarks: 0.5,
      partialMarking: false,
      bonusMarks: 0,
      graceMarks: 0,
      overallTimer: true,
      durationMinutes: 30,
      sectionalTimer: false,
      countdown: true,
      autoSubmit: true,
      pauseEnable: true,
      resumeEnable: true,
      showRank: true,
      showPercentile: true,
      showAccuracy: true,
      showTimeTaken: true,
      showSpeedAnalysis: true,
      showSectionAnalysis: true,
      showQuestionAnalysis: true,
      showDifficultyAnalysis: true,
      fullScreenMode: false,
      disableCopy: true,
      disableRightClick: true,
      tabSwitchDetection: true,
      autoSubmitOnMultipleTabSwitch: true,
      webcamMonitoring: false,
      passwordProtected: false
    };
    setEditingPattern(blankPattern);
    setActiveFormTab("details");
    setExpandedSectionIdx(0);
  };

  const handleExportPattern = (pattern: ExamPattern) => {
    try {
      const jsonStr = JSON.stringify(pattern, null, 2);
      const blob = new Blob([jsonStr], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `Pattern_${pattern.shortName.replace(/\s+/g, "_")}.json`;
      link.click();
      showToast(`Exported "${pattern.name}" pattern successfully!`, "success");
    } catch (err) {
      showToast("Export failed.", "error");
    }
  };

  const handleImportPattern = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const content = evt.target?.result as string;
        const parsed = JSON.parse(content) as ExamPattern;
        if (!parsed.name || !parsed.shortName || !Array.isArray(parsed.sections)) {
          throw new Error("Invalid Exam Pattern file format.");
        }
        const imported: ExamPattern = {
          ...parsed,
          id: `pattern-${Date.now()}`
        };
        await savePattern(imported);
        showToast(`Pattern "${imported.name}" imported successfully!`, "success");
      } catch (err: any) {
        showToast(`Failed to import Pattern: ${err.message}`, "error");
      }
    };
    reader.readAsText(file);
  };

  const handleSavePatternForm = async () => {
    if (!editingPattern) return;
    if (!editingPattern.name.trim()) {
      showToast("Exam Name is required.", "warning");
      return;
    }
    if (!editingPattern.shortName.trim()) {
      showToast("Short Name is required.", "warning");
      return;
    }
    await savePattern(editingPattern);
    setEditingPattern(null);
  };

  // Sections management helper
  const updateSectionField = (idx: number, field: keyof PatternSection, val: any) => {
    if (!editingPattern) return;
    const updatedSecs = [...editingPattern.sections];
    updatedSecs[idx] = {
      ...updatedSecs[idx],
      [field]: val
    };
    setEditingPattern({
      ...editingPattern,
      sections: updatedSecs
    });
  };

  const handleAddSection = () => {
    if (!editingPattern) return;
    const newSec: PatternSection = {
      id: `sec-${Date.now()}-${editingPattern.sections.length}`,
      name: `Section ${String.fromCharCode(65 + editingPattern.sections.length)}`,
      code: `SEC_${String.fromCharCode(65 + editingPattern.sections.length)}`,
      questionsCount: 25,
      marksPerQuestion: editingPattern.marksPerQuestion || 2,
      negativeMarksPerQuestion: editingPattern.negativeMarks || 0.5,
      durationMinutes: 20,
      isOptional: false,
      isMandatory: true,
      enableSectionTimer: editingPattern.sectionalTimer,
      lockPrevious: true,
      allowBackNavigation: true,
      shuffleQuestions: true,
      shuffleOptions: true,
      allowedQuestionTypes: ["single", "multiple", "numerical"]
    };
    setEditingPattern({
      ...editingPattern,
      sections: [...editingPattern.sections, newSec]
    });
    setExpandedSectionIdx(editingPattern.sections.length);
    showToast("Added new section.", "success");
  };

  const handleDeleteSection = (idx: number) => {
    if (!editingPattern) return;
    if (editingPattern.sections.length <= 1) {
      showToast("An exam pattern must have at least one section.", "warning");
      return;
    }
    const updatedSecs = editingPattern.sections.filter((_, i) => i !== idx);
    setEditingPattern({
      ...editingPattern,
      sections: updatedSecs
    });
    setExpandedSectionIdx(0);
    showToast("Section deleted.", "info");
  };

  const handleDuplicateSection = (idx: number) => {
    if (!editingPattern) return;
    const source = editingPattern.sections[idx];
    const duplicated: PatternSection = {
      ...source,
      id: `sec-${Date.now()}-${editingPattern.sections.length}`,
      name: `${source.name} (Copy)`,
      code: `${source.code}_CP`
    };
    setEditingPattern({
      ...editingPattern,
      sections: [...editingPattern.sections, duplicated]
    });
    setExpandedSectionIdx(editingPattern.sections.length);
    showToast("Section duplicated.", "success");
  };

  const handleMoveSection = (idx: number, direction: "up" | "down") => {
    if (!editingPattern) return;
    const sections = [...editingPattern.sections];
    if (direction === "up" && idx > 0) {
      const temp = sections[idx];
      sections[idx] = sections[idx - 1];
      sections[idx - 1] = temp;
      setEditingPattern({ ...editingPattern, sections });
      setExpandedSectionIdx(idx - 1);
    } else if (direction === "down" && idx < sections.length - 1) {
      const temp = sections[idx];
      sections[idx] = sections[idx + 1];
      sections[idx + 1] = temp;
      setEditingPattern({ ...editingPattern, sections });
      setExpandedSectionIdx(idx + 1);
    }
  };

  // Supported Question Types list
  const QUESTION_TYPES = [
    { value: "single", label: "Single Correct (MCQ)" },
    { value: "multiple", label: "Multiple Correct" },
    { value: "numerical", label: "Numerical Answer" },
    { value: "descriptive", label: "Descriptive Writing" },
    { value: "image", label: "Image-based Question" },
    { value: "audio", label: "Audio Comprehension" },
    { value: "video", label: "Video Demonstration" },
    { value: "matching", label: "Match the Following" },
    { value: "assertion_reason", label: "Assertion Reason" },
    { value: "case_study", label: "Case Study Prompt" },
    { value: "paragraph", label: "Paragraph-based Comprehension" }
  ];

  return (
    <div className="space-y-6 text-xs font-semibold text-slate-700 dark:text-slate-300">
      
      {/* 1. EDITING STATE FORM */}
      {editingPattern ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-3xl shadow-sm space-y-6 animate-fade-in">
          
          {/* Editor Header */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-4 border-b border-slate-100 dark:border-slate-800 gap-4">
            <div>
              <span className="bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider">
                Pattern Configurator
              </span>
              <h3 className="text-base font-black text-slate-900 dark:text-white mt-1">
                {editingPattern.name || "Configure Pattern"}
              </h3>
            </div>
            
            <div className="flex items-center gap-2">
              <button 
                onClick={() => setEditingPattern(null)}
                className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl font-bold transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button 
                onClick={handleSavePatternForm}
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold flex items-center gap-1.5 shadow-md shadow-indigo-600/10 cursor-pointer"
              >
                <CheckCircle className="h-4 w-4" />
                <span>Save Pattern</span>
              </button>
            </div>
          </div>

          {/* Form Tabs */}
          <div className="flex overflow-x-auto gap-1 bg-slate-50 dark:bg-slate-950 p-1 rounded-xl border border-slate-100/85 dark:border-slate-800">
            {[
              { id: "details", label: "Exam Details", icon: <Trophy className="h-3.5 w-3.5" /> },
              { id: "sections", label: "Section Builder", icon: <Layers className="h-3.5 w-3.5" /> },
              { id: "marking", label: "Marking Rules", icon: <Award className="h-3.5 w-3.5" /> },
              { id: "timer", label: "Timer Rules", icon: <Clock className="h-3.5 w-3.5" /> },
              { id: "result", label: "Result Settings", icon: <BarChart3 className="h-3.5 w-3.5" /> },
              { id: "security", label: "Security & Proctor", icon: <ShieldAlert className="h-3.5 w-3.5" /> }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveFormTab(tab.id as any)}
                className={`px-3 py-2 rounded-lg font-bold flex items-center gap-1.5 shrink-0 transition-all ${
                  activeFormTab === tab.id
                    ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs"
                    : "text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          {/* Form Content Switch Box */}
          <div className="pt-2">
            
            {/* TAB: DETAILS */}
            {activeFormTab === "details" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in">
                <div className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-slate-500 dark:text-slate-400 font-extrabold uppercase tracking-wider text-[10px]">Exam Name</label>
                    <input 
                      type="text"
                      className="w-full p-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl"
                      placeholder="e.g. SBI PO Mains Standard"
                      value={editingPattern.name}
                      onChange={(e) => setEditingPattern({ ...editingPattern, name: e.target.value })}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-slate-500 dark:text-slate-400 font-extrabold uppercase tracking-wider text-[10px]">Short Name</label>
                      <input 
                        type="text"
                        className="w-full p-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl"
                        placeholder="e.g. SBI PO"
                        value={editingPattern.shortName}
                        onChange={(e) => setEditingPattern({ ...editingPattern, shortName: e.target.value })}
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-slate-500 dark:text-slate-400 font-extrabold uppercase tracking-wider text-[10px]">Exam Category</label>
                      <select 
                        className="w-full p-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl"
                        value={editingPattern.category}
                        onChange={(e) => setEditingPattern({ ...editingPattern, category: e.target.value })}
                      >
                        <option value="Banking Exams">Banking Exams</option>
                        <option value="SSC Exams">SSC Exams</option>
                        <option value="Railway Exams">Railway Exams</option>
                        <option value="UPSC Exams">UPSC Exams</option>
                        <option value="State PSC Exams">State PSC Exams</option>
                        <option value="Custom Exams">Custom Exams</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-slate-500 dark:text-slate-400 font-extrabold uppercase tracking-wider text-[10px]">Exam Logo Link (URL)</label>
                    <input 
                      type="text"
                      className="w-full p-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl"
                      placeholder="https://..."
                      value={editingPattern.logo}
                      onChange={(e) => setEditingPattern({ ...editingPattern, logo: e.target.value })}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4 pt-2">
                    <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-100 dark:border-slate-850">
                      <div>
                        <p className="font-bold text-slate-800 dark:text-slate-200">Free Pattern</p>
                        <p className="text-[10px] text-slate-400">Accessible by guests</p>
                      </div>
                      <input 
                        type="checkbox"
                        className="rounded h-4 w-4 text-indigo-600 focus:ring-indigo-500"
                        checked={editingPattern.isFree}
                        onChange={(e) => setEditingPattern({ ...editingPattern, isFree: e.target.checked })}
                      />
                    </div>

                    <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-100 dark:border-slate-850">
                      <div>
                        <p className="font-bold text-slate-800 dark:text-slate-200">Active Template</p>
                        <p className="text-[10px] text-slate-400">Available to link tests</p>
                      </div>
                      <input 
                        type="checkbox"
                        className="rounded h-4 w-4 text-indigo-600 focus:ring-indigo-500"
                        checked={editingPattern.isActive}
                        onChange={(e) => setEditingPattern({ ...editingPattern, isActive: e.target.checked })}
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-slate-500 dark:text-slate-400 font-extrabold uppercase tracking-wider text-[10px]">Languages Supported</label>
                    <div className="flex flex-wrap gap-4 p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl">
                      {["English", "Hindi", "Regional"].map((lang) => (
                        <label key={lang} className="flex items-center gap-1.5 cursor-pointer select-none">
                          <input 
                            type="checkbox"
                            className="rounded text-indigo-600"
                            checked={editingPattern.languages?.includes(lang)}
                            onChange={(e) => {
                              const current = editingPattern.languages || [];
                              const updated = e.target.checked 
                                ? [...current, lang]
                                : current.filter(l => l !== lang);
                              setEditingPattern({ ...editingPattern, languages: updated });
                            }}
                          />
                          <span>{lang}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-slate-500 dark:text-slate-400 font-extrabold uppercase tracking-wider text-[10px]">Short Description</label>
                    <textarea 
                      className="w-full p-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl min-h-[60px]"
                      placeholder="Brief details about the pattern purpose..."
                      value={editingPattern.description}
                      onChange={(e) => setEditingPattern({ ...editingPattern, description: e.target.value })}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-slate-500 dark:text-slate-400 font-extrabold uppercase tracking-wider text-[10px]">General Instructions</label>
                    <textarea 
                      className="w-full p-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl min-h-[90px]"
                      placeholder="Write markdown instructions to display before starting the test..."
                      value={editingPattern.instructions}
                      onChange={(e) => setEditingPattern({ ...editingPattern, instructions: e.target.value })}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* TAB: SECTION BUILDER */}
            {activeFormTab === "sections" && (
              <div className="space-y-6 animate-fade-in">
                
                {/* Header Actions */}
                <div className="flex justify-between items-center bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-100 dark:border-slate-850">
                  <div>
                    <h4 className="font-extrabold text-slate-800 dark:text-slate-200">Configure Sections ({editingPattern.sections.length})</h4>
                    <p className="text-[10px] text-slate-400">Add, duplicate, reorder, or customize allowed question types per section.</p>
                  </div>
                  <button 
                    onClick={handleAddSection}
                    className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Section</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  
                  {/* Left Side: Section list & reordering */}
                  <div className="lg:col-span-4 space-y-2">
                    {editingPattern.sections.map((sec, idx) => (
                      <div 
                        key={sec.id}
                        onClick={() => setExpandedSectionIdx(idx)}
                        className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-2 ${
                          expandedSectionIdx === idx 
                            ? "bg-indigo-50/50 dark:bg-indigo-950/20 border-indigo-400 dark:border-indigo-800/80" 
                            : "bg-slate-50 dark:bg-slate-950 border-slate-100 dark:border-slate-800 hover:bg-slate-100"
                        }`}
                      >
                        <div className="truncate flex-1">
                          <p className="font-black text-slate-800 dark:text-slate-200 truncate">{sec.name}</p>
                          <p className="text-[9px] text-slate-400 mt-0.5">Code: {sec.code} • {sec.questionsCount} Qs</p>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button 
                            onClick={(e) => { e.stopPropagation(); handleMoveSection(idx, "up"); }}
                            disabled={idx === 0}
                            className="p-1 hover:bg-slate-200 dark:hover:bg-slate-800 rounded disabled:opacity-30"
                          >
                            <ArrowUp className="h-3 w-3" />
                          </button>
                          <button 
                            onClick={(e) => { e.stopPropagation(); handleMoveSection(idx, "down"); }}
                            disabled={idx === editingPattern.sections.length - 1}
                            className="p-1 hover:bg-slate-200 dark:hover:bg-slate-800 rounded disabled:opacity-30"
                          >
                            <ArrowDown className="h-3 w-3" />
                          </button>
                          <button 
                            onClick={(e) => { e.stopPropagation(); handleDuplicateSection(idx); }}
                            className="p-1 text-slate-400 hover:text-indigo-600 rounded"
                            title="Duplicate Section"
                          >
                            <Copy className="h-3 w-3" />
                          </button>
                          <button 
                            onClick={(e) => { e.stopPropagation(); handleDeleteSection(idx); }}
                            className="p-1 text-slate-400 hover:text-rose-600 rounded"
                            title="Delete Section"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Right Side: Detailed properties for the selected section */}
                  <div className="lg:col-span-8 bg-slate-50 dark:bg-slate-950/40 p-5 rounded-2xl border border-slate-100 dark:border-slate-850">
                    {expandedSectionIdx !== null && editingPattern.sections[expandedSectionIdx] ? (
                      (() => {
                        const sec = editingPattern.sections[expandedSectionIdx];
                        return (
                          <div className="space-y-4 animate-fade-in">
                            <div className="flex justify-between items-center pb-2 border-b">
                              <h5 className="font-black text-slate-800 dark:text-white uppercase tracking-wider">
                                Editing: <span className="text-indigo-600">{sec.name}</span>
                              </h5>
                              <span className="font-mono text-[9px] bg-slate-200 dark:bg-slate-800 px-2 py-0.5 rounded text-slate-500">
                                Index: #{expandedSectionIdx + 1}
                              </span>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-1">
                                <label className="text-[10px] text-slate-400 uppercase font-black">Section Name</label>
                                <input 
                                  type="text"
                                  className="w-full p-2 bg-white dark:bg-slate-900 border rounded-lg"
                                  value={sec.name}
                                  onChange={(e) => updateSectionField(expandedSectionIdx, "name", e.target.value)}
                                />
                              </div>

                              <div className="space-y-1">
                                <label className="text-[10px] text-slate-400 uppercase font-black">Section Code</label>
                                <input 
                                  type="text"
                                  className="w-full p-2 bg-white dark:bg-slate-900 border rounded-lg font-mono"
                                  value={sec.code}
                                  onChange={(e) => updateSectionField(expandedSectionIdx, "code", e.target.value)}
                                />
                              </div>
                            </div>

                            <div className="grid grid-cols-4 gap-3">
                              <div className="space-y-1">
                                <label className="text-[9px] text-slate-400 uppercase font-black">Questions</label>
                                <input 
                                  type="number"
                                  className="w-full p-2 bg-white dark:bg-slate-900 border rounded-lg"
                                  value={sec.questionsCount}
                                  onChange={(e) => updateSectionField(expandedSectionIdx, "questionsCount", parseInt(e.target.value) || 0)}
                                />
                              </div>
                              <div className="space-y-1">
                                <label className="text-[9px] text-slate-400 uppercase font-black">Marks/Q</label>
                                <input 
                                  type="number" step="0.1"
                                  className="w-full p-2 bg-white dark:bg-slate-900 border rounded-lg"
                                  value={sec.marksPerQuestion}
                                  onChange={(e) => updateSectionField(expandedSectionIdx, "marksPerQuestion", parseFloat(e.target.value) || 0)}
                                />
                              </div>
                              <div className="space-y-1">
                                <label className="text-[9px] text-slate-400 uppercase font-black">Negative/Q</label>
                                <input 
                                  type="number" step="0.01"
                                  className="w-full p-2 bg-white dark:bg-slate-900 border rounded-lg"
                                  value={sec.negativeMarksPerQuestion}
                                  onChange={(e) => updateSectionField(expandedSectionIdx, "negativeMarksPerQuestion", parseFloat(e.target.value) || 0)}
                                />
                              </div>
                              <div className="space-y-1">
                                <label className="text-[9px] text-slate-400 uppercase font-black">Duration (Min)</label>
                                <input 
                                  type="number"
                                  className="w-full p-2 bg-white dark:bg-slate-900 border rounded-lg"
                                  value={sec.durationMinutes}
                                  onChange={(e) => updateSectionField(expandedSectionIdx, "durationMinutes", parseInt(e.target.value) || 0)}
                                />
                              </div>
                            </div>

                            {/* Switches Grid */}
                            <div className="grid grid-cols-2 gap-3 pt-2">
                              {[
                                { key: "isMandatory", label: "Mandatory Section", desc: "Must be attempted" },
                                { key: "isOptional", label: "Optional Section", desc: "Candidate can skip" },
                                { key: "enableSectionTimer", label: "Section Timer", desc: "Strict independent countdown" },
                                { key: "lockPrevious", label: "Lock Previous Section", desc: "Cannot return to section" },
                                { key: "allowBackNavigation", label: "Allow Back Nav", desc: "Navigate back inside section" },
                                { key: "shuffleQuestions", label: "Shuffle Questions", desc: "Randomize question order" },
                                { key: "shuffleOptions", label: "Shuffle Options", desc: "Randomize options indexes" }
                              ].map((item) => (
                                <div key={item.key} className="flex items-center justify-between p-2 bg-white dark:bg-slate-900 border rounded-xl">
                                  <div>
                                    <p className="font-bold text-slate-800 dark:text-slate-200">{item.label}</p>
                                    <p className="text-[9px] text-slate-400">{item.desc}</p>
                                  </div>
                                  <input 
                                    type="checkbox"
                                    className="rounded h-3.5 w-3.5 text-indigo-600 focus:ring-indigo-500"
                                    checked={!!(sec as any)[item.key]}
                                    onChange={(e) => updateSectionField(expandedSectionIdx, item.key as any, e.target.checked)}
                                  />
                                </div>
                              ))}
                            </div>

                            {/* Question Rules checklists */}
                            <div className="space-y-1 pt-2">
                              <label className="text-[10px] text-slate-400 uppercase font-black">Allowed Question Formats & Rules</label>
                              <p className="text-[9px] text-slate-400 pb-1">Define which item types this section is designed to process.</p>
                              <div className="grid grid-cols-2 gap-2 p-3 bg-white dark:bg-slate-900 border rounded-xl">
                                {QUESTION_TYPES.map((type) => (
                                  <label key={type.value} className="flex items-center gap-2 cursor-pointer text-[11px] font-semibold">
                                    <input 
                                      type="checkbox"
                                      className="rounded text-indigo-600"
                                      checked={sec.allowedQuestionTypes?.includes(type.value)}
                                      onChange={(e) => {
                                        const current = sec.allowedQuestionTypes || [];
                                        const updated = e.target.checked
                                          ? [...current, type.value]
                                          : current.filter(t => t !== type.value);
                                        updateSectionField(expandedSectionIdx, "allowedQuestionTypes", updated);
                                      }}
                                    />
                                    <span>{type.label}</span>
                                  </label>
                                ))}
                              </div>
                            </div>
                          </div>
                        );
                      })()
                    ) : (
                      <div className="text-center py-20 text-slate-400 font-bold">
                        Select a section from the left column to configure details.
                      </div>
                    )}
                  </div>
                </div>

              </div>
            )}

            {/* TAB: MARKING RULES */}
            {activeFormTab === "marking" && (
              <div className="space-y-6 animate-fade-in max-w-xl mx-auto">
                <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl border">
                  <h4 className="font-extrabold text-slate-800 dark:text-white uppercase tracking-tight flex items-center gap-1.5">
                    <Award className="h-4 w-4 text-indigo-500" />
                    <span>Evaluation & Scoring Blueprint</span>
                  </h4>
                  <p className="text-[10px] text-slate-400 mt-1">Set the default weightings and penalty marks mapping for dynamic evaluation.</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-slate-400 uppercase font-bold text-[10px]">Default Marks per Correct Q</label>
                    <input 
                      type="number" step="0.1"
                      className="w-full p-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 rounded-xl"
                      value={editingPattern.marksPerQuestion}
                      onChange={(e) => setEditingPattern({ ...editingPattern, marksPerQuestion: parseFloat(e.target.value) || 0 })}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-slate-400 uppercase font-bold text-[10px]">Default Negative Marks (Penalty)</label>
                    <input 
                      type="number" step="0.01"
                      className="w-full p-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 rounded-xl"
                      value={editingPattern.negativeMarks}
                      onChange={(e) => setEditingPattern({ ...editingPattern, negativeMarks: parseFloat(e.target.value) || 0 })}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="text-slate-400 uppercase font-bold text-[9px]">Bonus Marks</label>
                    <input 
                      type="number"
                      className="w-full p-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 rounded-xl"
                      value={editingPattern.bonusMarks}
                      onChange={(e) => setEditingPattern({ ...editingPattern, bonusMarks: parseInt(e.target.value) || 0 })}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-slate-400 uppercase font-bold text-[9px]">Grace Marks</label>
                    <input 
                      type="number"
                      className="w-full p-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 rounded-xl"
                      value={editingPattern.graceMarks}
                      onChange={(e) => setEditingPattern({ ...editingPattern, graceMarks: parseInt(e.target.value) || 0 })}
                    />
                  </div>
                  <div className="flex flex-col justify-end">
                    <div className="flex items-center justify-between p-2 bg-slate-50 dark:bg-slate-950 border rounded-xl h-[38px]">
                      <span className="font-bold text-[10px] text-slate-700 dark:text-slate-300">Partial Marking</span>
                      <input 
                        type="checkbox"
                        className="rounded"
                        checked={editingPattern.partialMarking}
                        onChange={(e) => setEditingPattern({ ...editingPattern, partialMarking: e.target.checked })}
                      />
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-amber-50 dark:bg-amber-950/20 text-amber-850 dark:text-amber-400 rounded-2xl border border-amber-500/10 text-[11px] flex items-start gap-2">
                  <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-extrabold block">Partial Marking Mode:</span>
                    If enabled, multiple correct questions will distribute proportional credits to partial correct selections. Ensure questions have defined correct answer lists.
                  </div>
                </div>
              </div>
            )}

            {/* TAB: TIMER RULES */}
            {activeFormTab === "timer" && (
              <div className="space-y-6 animate-fade-in max-w-xl mx-auto">
                <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl border">
                  <h4 className="font-extrabold text-slate-800 dark:text-white uppercase tracking-tight flex items-center gap-1.5">
                    <Clock className="h-4 w-4 text-indigo-500" />
                    <span>Timer Execution Engine</span>
                  </h4>
                  <p className="text-[10px] text-slate-400 mt-1">Specify overall countdown limits, sectional enforcement, and session pause overrides.</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-slate-400 uppercase font-bold text-[10px]">Overall Exam Duration (Minutes)</label>
                    <input 
                      type="number"
                      className="w-full p-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 rounded-xl"
                      value={editingPattern.durationMinutes}
                      onChange={(e) => setEditingPattern({ ...editingPattern, durationMinutes: parseInt(e.target.value) || 0 })}
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-2 pt-5">
                    <label className="flex items-center gap-2 cursor-pointer select-none">
                      <input 
                        type="checkbox"
                        className="rounded"
                        checked={editingPattern.overallTimer}
                        onChange={(e) => setEditingPattern({ ...editingPattern, overallTimer: e.target.checked })}
                      />
                      <div>
                        <p className="font-bold">Enable Overall Timer</p>
                        <p className="text-[10px] text-slate-400">Fixed countdown for entire test session</p>
                      </div>
                    </label>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 p-4 bg-slate-50 dark:bg-slate-950 border rounded-2xl">
                  {[
                    { key: "sectionalTimer", label: "Enforce Sectional Timer", desc: "Forces candidate to wait out section time" },
                    { key: "countdown", label: "Display Countdown Clock", desc: "Shows remaining time on main dashboard" },
                    { key: "autoSubmit", label: "Auto Submit On Expiry", desc: "Saves responses immediately when clock hits zero" },
                    { key: "pauseEnable", label: "Allow Candidate Pause", desc: "Allows candidate to pause timer (Practice Mode)" },
                    { key: "resumeEnable", label: "Allow Candidate Resume", desc: "Saves timer state to resume on browser reload" }
                  ].map((item) => (
                    <label key={item.key} className="flex items-center gap-3 cursor-pointer select-none">
                      <input 
                        type="checkbox"
                        className="rounded"
                        checked={!!(editingPattern as any)[item.key]}
                        onChange={(e) => setEditingPattern({ ...editingPattern, [item.key]: e.target.checked })}
                      />
                      <div>
                        <p className="font-bold">{item.label}</p>
                        <p className="text-[10px] text-slate-400">{item.desc}</p>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {/* TAB: RESULT SETTINGS */}
            {activeFormTab === "result" && (
              <div className="space-y-6 animate-fade-in max-w-xl mx-auto">
                <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl border">
                  <h4 className="font-extrabold text-slate-800 dark:text-white uppercase tracking-tight flex items-center gap-1.5">
                    <BarChart3 className="h-4 w-4 text-indigo-500" />
                    <span>Analytical Insights Dashboard</span>
                  </h4>
                  <p className="text-[10px] text-slate-400 mt-1">Select which feedback metrics, comparative analysis, and speed charts are accessible to the student upon test completion.</p>
                </div>

                <div className="grid grid-cols-2 gap-4 p-4 bg-slate-50 dark:bg-slate-950 border rounded-2xl">
                  {[
                    { key: "showRank", label: "State Rank Calculator", desc: "Displays rank across all test attempt logs" },
                    { key: "showPercentile", label: "Dynamic Percentile", desc: "Computes percentile based on peer group scoring" },
                    { key: "showAccuracy", label: "Accuracy Chart", desc: "Calculates ratio of correct to total selections" },
                    { key: "showTimeTaken", label: "Overall Time Spent", desc: "Breaks down total seconds occupied" },
                    { key: "showSpeedAnalysis", label: "Speed & Pace Analysis", desc: "Evaluates seconds-per-question metrics" },
                    { key: "showSectionAnalysis", label: "Sectional Performance", desc: "Graph breakdown of sectional strengths/weaknesses" },
                    { key: "showQuestionAnalysis", label: "Question Breakdown List", desc: "Lists item responses with explanation details" },
                    { key: "showDifficultyAnalysis", label: "Difficulty Split Matrix", desc: "Renders performance segmented by Easy/Med/Hard" }
                  ].map((item) => (
                    <label key={item.key} className="flex items-center gap-3 cursor-pointer select-none">
                      <input 
                        type="checkbox"
                        className="rounded"
                        checked={!!(editingPattern as any)[item.key]}
                        onChange={(e) => setEditingPattern({ ...editingPattern, [item.key]: e.target.checked })}
                      />
                      <div>
                        <p className="font-bold">{item.label}</p>
                        <p className="text-[10px] text-slate-400">{item.desc}</p>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {/* TAB: SECURITY SETTINGS */}
            {activeFormTab === "security" && (
              <div className="space-y-6 animate-fade-in max-w-xl mx-auto">
                <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl border">
                  <h4 className="font-extrabold text-slate-800 dark:text-white uppercase tracking-tight flex items-center gap-1.5">
                    <ShieldAlert className="h-4 w-4 text-indigo-500" />
                    <span>No-Cheat Proctor Security Vault</span>
                  </h4>
                  <p className="text-[10px] text-slate-400 mt-1">Configure automated defensive structures to lock browser actions, tab switching, and webcam supervision.</p>
                </div>

                <div className="grid grid-cols-2 gap-4 p-4 bg-slate-50 dark:bg-slate-950 border rounded-2xl">
                  {[
                    { key: "fullScreenMode", label: "Enforced Full Screen", desc: "Fails attempt if user exits fullscreen layout" },
                    { key: "disableCopy", label: "Block Text Copying", desc: "Disables standard highlighting and Ctrl+C" },
                    { key: "disableRightClick", label: "Disable Right-Click", desc: "Intercepts contextMenu to protect content" },
                    { key: "tabSwitchDetection", label: "Tab Switch Watchdog", desc: "Records alerts when candidate minimizes window" },
                    { key: "autoSubmitOnMultipleTabSwitch", label: "Auto Submit on Switch", desc: "Submits exam if user switches tabs 3+ times" },
                    { key: "webcamMonitoring", label: "AI WebCam Monitoring", desc: "Integrates webcam snapshot tracking logs" }
                  ].map((item) => (
                    <label key={item.key} className="flex items-center gap-3 cursor-pointer select-none">
                      <input 
                        type="checkbox"
                        className="rounded"
                        checked={!!(editingPattern as any)[item.key]}
                        onChange={(e) => setEditingPattern({ ...editingPattern, [item.key]: e.target.checked })}
                      />
                      <div>
                        <p className="font-bold">{item.label}</p>
                        <p className="text-[10px] text-slate-400">{item.desc}</p>
                      </div>
                    </label>
                  ))}
                </div>

                {/* Password Protection */}
                <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl border space-y-3">
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input 
                      type="checkbox"
                      className="rounded"
                      checked={editingPattern.passwordProtected}
                      onChange={(e) => setEditingPattern({ ...editingPattern, passwordProtected: e.target.checked })}
                    />
                    <div>
                      <p className="font-bold">Password Protected Test</p>
                      <p className="text-[10px] text-slate-400">Forced validation of passcode prior to starting</p>
                    </div>
                  </label>

                  {editingPattern.passwordProtected && (
                    <div className="space-y-1 animate-fade-in pl-7">
                      <label className="text-[10px] uppercase font-bold text-slate-400">Exam Passcode</label>
                      <input 
                        type="password"
                        placeholder="e.g. PASS1234"
                        className="w-full max-w-xs p-2 bg-white dark:bg-slate-900 border rounded-lg font-mono text-center tracking-widest text-indigo-600 font-bold"
                        value={editingPattern.password || ""}
                        onChange={(e) => setEditingPattern({ ...editingPattern, password: e.target.value })}
                      />
                    </div>
                  )}
                </div>
              </div>
            )}

          </div>

        </div>
      ) : (
        
        // 2. PATTERNS LIST (DASHBOARD)
        <div className="space-y-6">
          
          {/* Dashboard Actions */}
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-3xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                <Layers className="h-5 w-5 text-indigo-600" />
                <span>No-Code Dynamic Exam Pattern Library</span>
              </h3>
              <p className="text-[10px] text-slate-400 mt-1 uppercase font-extrabold tracking-tight">
                Establish unlimited standard examination blueprints and sync changes instantaneously.
              </p>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <button 
                onClick={handleCreatePattern}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold flex items-center gap-1.5 shadow-md shadow-indigo-600/10 cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>+ Create Pattern Template</span>
              </button>

              <label className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold flex items-center gap-1.5 cursor-pointer">
                <Upload className="h-4 w-4" />
                <span>Import Pattern JSON</span>
                <input 
                  type="file" 
                  accept=".json" 
                  onChange={handleImportPattern}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {/* List of Patterns Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {patterns.map((pat) => (
              <div 
                key={pat.id}
                className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 rounded-3xl flex flex-col justify-between gap-4 hover:shadow-md hover:border-slate-200 dark:hover:border-slate-700 transition-all"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <img 
                        src={pat.logo || "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=100"} 
                        alt="logo" 
                        referrerPolicy="no-referrer"
                        className="h-10 w-10 object-cover rounded-xl border border-slate-100/85 dark:border-slate-800 shrink-0" 
                      />
                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 px-2 py-0.5 rounded-md text-[8px] font-black uppercase tracking-wider">
                            {pat.category}
                          </span>
                          <span className="font-mono text-[9px] text-slate-400 uppercase font-black">
                            {pat.shortName}
                          </span>
                          {pat.isActive ? (
                            <span className="bg-emerald-100 text-emerald-800 text-[8px] font-black uppercase px-1.5 py-0.5 rounded">
                              Active
                            </span>
                          ) : (
                            <span className="bg-slate-100 text-slate-500 text-[8px] font-black uppercase px-1.5 py-0.5 rounded">
                              Inactive
                            </span>
                          )}
                        </div>
                        <h4 className="text-sm font-black text-slate-800 dark:text-white mt-1.5 truncate">
                          {pat.name}
                        </h4>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-1">
                      <button 
                        onClick={() => setEditingPattern(pat)}
                        className="p-1.5 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-lg text-indigo-600 transition-colors cursor-pointer"
                        title="Edit Pattern Rules"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </button>
                      <button 
                        onClick={() => duplicatePattern(pat)}
                        className="p-1.5 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-lg text-slate-500 transition-colors cursor-pointer"
                        title="Duplicate Pattern"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                      <button 
                        onClick={() => handleExportPattern(pat)}
                        className="p-1.5 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-lg text-slate-500 transition-colors cursor-pointer"
                        title="Export JSON"
                      >
                        <Download className="h-3.5 w-3.5" />
                      </button>
                      <button 
                        onClick={() => deletePattern(pat.id)}
                        className="p-1.5 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/20 rounded-lg text-rose-500 transition-colors cursor-pointer"
                        title="Delete Pattern"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <p className="text-[10px] text-slate-400 mt-3 leading-relaxed line-clamp-2">
                    {pat.description || "No description provided for this template."}
                  </p>

                  {/* Section Badges */}
                  <div className="mt-4 flex flex-wrap gap-1.5 border-t border-dashed border-slate-100 dark:border-slate-800/80 pt-3">
                    {pat.sections?.map((sec, sIdx) => (
                      <span 
                        key={sec.id || sIdx}
                        className="bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700/85 text-slate-500 dark:text-slate-400 px-2 py-1 rounded-lg text-[9px] font-bold flex items-center gap-1"
                      >
                        <span className="font-mono text-indigo-500 font-extrabold">{sec.code}</span>
                        <span className="opacity-45">|</span>
                        <span>{sec.questionsCount} Qs</span>
                      </span>
                    ))}
                  </div>
                </div>

                {/* Footer details */}
                <div className="flex items-center justify-between text-[9px] text-slate-400 border-t border-slate-50 dark:border-slate-800/50 pt-3">
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    <span>Duration: {pat.durationMinutes} Min</span>
                  </span>
                  <span>Languages: {pat.languages?.join(", ") || "English"}</span>
                </div>
              </div>
            ))}
          </div>

        </div>
      )}

    </div>
  );
};
