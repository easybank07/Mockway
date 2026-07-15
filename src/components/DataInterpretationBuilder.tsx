import React, { useState, useRef, useEffect } from "react";
import { useApp } from "../context/AppContext";
import { DISet, DISetQuestion, DIChartConfig, DITableConfig, DIType } from "../types";
import { uploadImageToStorage } from "../lib/examFirestore";
import { 
  Bar, 
  Line, 
  Pie, 
  Radar, 
  Doughnut 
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
  Title,
  Tooltip,
  Legend,
  Filler
} from "chart.js";
import { 
  Trophy, Layers, Plus, Trash2, Edit, Save, Download, Upload, 
  Eye, Settings, Table as TableIcon, ChevronRight, ChevronLeft, 
  Maximize2, Minimize2, ZoomIn, ZoomOut, Bold, Italic, Underline, 
  List, Image as ImageIcon, Sparkles, AlertCircle, Copy, FileSpreadsheet, 
  RefreshCcw, Check, Info, HelpCircle
} from "lucide-react";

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
  Title,
  Tooltip,
  Legend,
  Filler
);

export const DataInterpretationBuilder: React.FC = () => {
  const { diSets, saveDISet, deleteDISet, showToast, tests, saveTest } = useApp();

  // Mode: "list" | "edit" | "preview_set"
  const [viewMode, setViewMode] = useState<"list" | "edit">("list");
  
  // Current edited set
  const [activeSet, setActiveSet] = useState<DISet | null>(null);
  const [isNewSet, setIsNewSet] = useState(false);

  // Active sub-tab inside the editor
  const [editorTab, setEditorTab] = useState<"setup" | "representation" | "questions" | "preview">("setup");

  // Rich text preview toggles
  const [passageLang, setPassageLang] = useState<"en" | "hi">("en");
  const [previewLang, setPreviewLang] = useState<"en" | "hi">("en");

  // Zoom and fullscreen states for Student View Preview
  const [zoomLevel, setZoomLevel] = useState<number>(100);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [selectedPreviewQIdx, setSelectedPreviewQIdx] = useState<number>(0);

  // Copy paste import state
  const [csvPasteData, setCsvPasteData] = useState<string>("");
  const [showCsvImportModal, setShowCsvImportModal] = useState(false);

  // JSON string import
  const [importJsonStr, setImportJsonStr] = useState<string>("");
  const [showJsonImportModal, setShowJsonImportModal] = useState(false);

  // Association with an existing Mock Test & section
  const [linkTestId, setLinkTestId] = useState<string>("");
  const [linkSectionId, setLinkSectionId] = useState<string>("");

  // Refs for rich editors
  const passageEnRef = useRef<HTMLTextAreaElement>(null);
  const passageHiRef = useRef<HTMLTextAreaElement>(null);
  const questionEnRef = useRef<HTMLTextAreaElement>(null);
  const questionHiRef = useRef<HTMLTextAreaElement>(null);

  // Question editing local state
  const [selectedQId, setSelectedQId] = useState<string | null>(null);
  const [draftQuestion, setDraftQuestion] = useState<DISetQuestion | null>(null);

  // Search filter
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<string>("all");

  // Pre-configured elegant colors for charts
  const CHART_COLORS = [
    "#3b82f6", // Blue
    "#ef4444", // Red
    "#10b981", // Emerald
    "#f59e0b", // Amber
    "#8b5cf6", // Purple
    "#ec4899", // Pink
    "#06b6d4", // Cyan
    "#14b8a6", // Teal
    "#f97316"  // Orange
  ];

  // Initialize a blank set
  const handleCreateNewSet = () => {
    const newId = `di-set-${Date.now()}`;
    const newSet: DISet = {
      id: newId,
      title: "New Data Interpretation Set",
      type: "table",
      passageEn: "<b>Directions (Q1-Q5):</b> Study the following information carefully and answer the questions.",
      passageHi: "<b>निर्देश (प्र. 1-5):</b> निम्नलिखित जानकारी का ध्यानपूर्वक अध्ययन करें और प्रश्नों के उत्तर दें।",
      category: "IBPS PO",
      subject: "Quantitative Aptitude",
      questions: [],
      chartConfig: {
        title: "DI Chart Analytics",
        xAxisName: "Categories",
        yAxisName: "Values",
        legends: ["Series 1"],
        colors: ["#3b82f6"],
        labels: ["A", "B", "C", "D"],
        datasets: [
          { label: "Series 1", data: [45, 60, 55, 80] }
        ],
        units: "units",
        grid: true,
        scale: "linear",
        percentage: false,
        decimalValues: false
      },
      tableConfig: {
        headers: ["Category", "Total Registered", "Appeared", "Passed"],
        rows: [
          [{ value: "General" }, { value: "1200" }, { value: "1150" }, { value: "820" }],
          [{ value: "OBC" }, { value: "950" }, { value: "910" }, { value: "640" }],
          [{ value: "SC / ST" }, { value: "600" }, { value: "580" }, { value: "410" }]
        ]
      }
    };
    setActiveSet(newSet);
    setIsNewSet(true);
    setViewMode("edit");
    setEditorTab("setup");
    setSelectedQId(null);
  };

  const handleEditSet = (set: DISet) => {
    // deep clone to avoid modifying context until saved
    setActiveSet(JSON.parse(JSON.stringify(set)));
    setIsNewSet(false);
    setViewMode("edit");
    setEditorTab("setup");
    setSelectedQId(null);
  };

  const handleSaveSet = async () => {
    if (!activeSet) return;
    if (!activeSet.title.trim()) {
      showToast("Please provide a title for this DI set", "error");
      return;
    }
    await saveDISet(activeSet);
    setViewMode("list");
    setActiveSet(null);
  };

  const handleDeleteSet = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this Data Interpretation set from Firestore?")) {
      await deleteDISet(id);
    }
  };

  const handleDuplicateSet = async (set: DISet) => {
    const duplicated: DISet = {
      ...JSON.parse(JSON.stringify(set)),
      id: `di-set-${Date.now()}`,
      title: `${set.title} (Copy)`,
      createdAt: new Date().toISOString()
    };
    await saveDISet(duplicated);
  };

  // Export set as JSON
  const handleExportSet = (set: DISet) => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(set, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `${set.title.replace(/\s+/g, "_")}_export.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    showToast("DI Set JSON exported successfully!", "success");
  };

  // Import JSON string
  const handleImportJson = () => {
    try {
      const parsed = JSON.parse(importJsonStr);
      if (!parsed.title || !parsed.type || !Array.isArray(parsed.questions)) {
        showToast("Invalid DI set structure. Needs title, type and questions.", "error");
        return;
      }
      const importedSet: DISet = {
        ...parsed,
        id: `di-set-${Date.now()}`
      };
      saveDISet(importedSet);
      setShowJsonImportModal(false);
      setImportJsonStr("");
    } catch (e: any) {
      showToast(`Import failed: ${e.message}`, "error");
    }
  };

  // Format Helper for Textarea Editor
  const insertTextAtCursor = (
    ref: React.RefObject<HTMLTextAreaElement | null>,
    before: string,
    after: string = ""
  ) => {
    const textarea = ref.current;
    if (!textarea) return;
    const startPos = textarea.selectionStart;
    const endPos = textarea.selectionEnd;
    const text = textarea.value;
    const selected = text.substring(startPos, endPos);
    const replacement = before + selected + after;
    
    textarea.value = text.substring(0, startPos) + replacement + text.substring(endPos);
    textarea.focus();
    textarea.selectionStart = startPos + before.length;
    textarea.selectionEnd = startPos + before.length + selected.length;

    // Trigger state update
    const event = new Event("input", { bubbles: true });
    textarea.dispatchEvent(event);
  };

  // Rich Editor Custom Toolbar Actions
  const handleToolbarAction = (
    type: "bold" | "italic" | "underline" | "fraction" | "sqrt" | "super" | "sub" | "latex" | "bullet" | "table",
    target: "passageEn" | "passageHi" | "questionEn" | "questionHi"
  ) => {
    let targetRef: React.RefObject<HTMLTextAreaElement | null>;
    if (target === "passageEn") targetRef = passageEnEnRefAndHi(passageEnRef);
    else if (target === "passageHi") targetRef = passageEnEnRefAndHi(passageHiRef);
    else if (target === "questionEn") targetRef = passageEnEnRefAndHi(questionEnRef);
    else targetRef = passageEnEnRefAndHi(questionHiRef);

    const updateState = (val: string) => {
      if (!activeSet) return;
      if (target === "passageEn") {
        setActiveSet({ ...activeSet, passageEn: val });
      } else if (target === "passageHi") {
        setActiveSet({ ...activeSet, passageHi: val });
      } else if (draftQuestion) {
        if (target === "questionEn") {
          setDraftQuestion({ ...draftQuestion, titleEn: val });
        } else {
          setDraftQuestion({ ...draftQuestion, titleHi: val });
        }
      }
    };

    let before = "";
    let after = "";

    switch (type) {
      case "bold":
        before = "<b>";
        after = "</b>";
        break;
      case "italic":
        before = "<i>";
        after = "</i>";
        break;
      case "underline":
        before = "<u>";
        after = "</u>";
        break;
      case "super":
        before = "<sup>";
        after = "</sup>";
        break;
      case "sub":
        before = "<sub>";
        after = "</sub>";
        break;
      case "fraction":
        before = "$$\\frac{";
        after = "}{}$$";
        break;
      case "sqrt":
        before = "$$\\sqrt{";
        after = "}$$";
        break;
      case "latex":
        before = "$$";
        after = "$$";
        break;
      case "bullet":
        before = "\n• ";
        after = "";
        break;
      case "table":
        before = "\n<table class=\"w-full border-collapse border border-slate-300 text-center my-3\">\n  <thead>\n    <tr class=\"bg-slate-100\">\n      <th class=\"border p-2 font-bold\">Header 1</th>\n      <th class=\"border p-2 font-bold\">Header 2</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td class=\"border p-2\">Cell 1</td>\n      <td class=\"border p-2\">Cell 2</td>\n    </tr>\n  </tbody>\n</table>\n";
        after = "";
        break;
    }

    insertTextAtCursor(targetRef, before, after);
    if (targetRef.current) {
      updateState(targetRef.current.value);
    }
  };

  const passageEnEnRefAndHi = (ref: React.RefObject<HTMLTextAreaElement | null>) => ref;

  // Chart configuration updater
  const updateChartField = (field: keyof DIChartConfig, value: any) => {
    if (!activeSet || !activeSet.chartConfig) return;
    setActiveSet({
      ...activeSet,
      chartConfig: {
        ...activeSet.chartConfig,
        [field]: value
      }
    });
  };

  const handleAddChartCategory = () => {
    if (!activeSet || !activeSet.chartConfig) return;
    const labels = [...activeSet.chartConfig.labels, `Label ${activeSet.chartConfig.labels.length + 1}`];
    const datasets = activeSet.chartConfig.datasets.map(ds => ({
      ...ds,
      data: [...ds.data, 0]
    }));
    setActiveSet({
      ...activeSet,
      chartConfig: {
        ...activeSet.chartConfig,
        labels,
        datasets
      }
    });
  };

  const handleRemoveChartCategory = (index: number) => {
    if (!activeSet || !activeSet.chartConfig || activeSet.chartConfig.labels.length <= 1) return;
    const labels = activeSet.chartConfig.labels.filter((_, i) => i !== index);
    const datasets = activeSet.chartConfig.datasets.map(ds => ({
      ...ds,
      data: ds.data.filter((_, i) => i !== index)
    }));
    setActiveSet({
      ...activeSet,
      chartConfig: {
        ...activeSet.chartConfig,
        labels,
        datasets
      }
    });
  };

  const handleAddChartSeries = () => {
    if (!activeSet || !activeSet.chartConfig) return;
    const count = activeSet.chartConfig.datasets.length;
    const newSeriesLabel = `Series ${count + 1}`;
    const newSeries = {
      label: newSeriesLabel,
      data: activeSet.chartConfig.labels.map(() => 0)
    };
    const legends = [...activeSet.chartConfig.legends, newSeriesLabel];
    const colors = [...activeSet.chartConfig.colors, CHART_COLORS[count % CHART_COLORS.length]];
    setActiveSet({
      ...activeSet,
      chartConfig: {
        ...activeSet.chartConfig,
        legends,
        colors,
        datasets: [...activeSet.chartConfig.datasets, newSeries]
      }
    });
  };

  const handleRemoveChartSeries = (index: number) => {
    if (!activeSet || !activeSet.chartConfig || activeSet.chartConfig.datasets.length <= 1) return;
    const datasets = activeSet.chartConfig.datasets.filter((_, i) => i !== index);
    const legends = activeSet.chartConfig.legends.filter((_, i) => i !== index);
    const colors = activeSet.chartConfig.colors.filter((_, i) => i !== index);
    setActiveSet({
      ...activeSet,
      chartConfig: {
        ...activeSet.chartConfig,
        legends,
        colors,
        datasets
      }
    });
  };

  const handleChartDataChange = (dsIdx: number, valIdx: number, val: string) => {
    if (!activeSet || !activeSet.chartConfig) return;
    const parsed = val === "" ? null : parseFloat(val);
    const datasets = [...activeSet.chartConfig.datasets];
    datasets[dsIdx].data[valIdx] = parsed;
    setActiveSet({
      ...activeSet,
      chartConfig: {
        ...activeSet.chartConfig,
        datasets
      }
    });
  };

  const handleChartLabelChange = (index: number, val: string) => {
    if (!activeSet || !activeSet.chartConfig) return;
    const labels = [...activeSet.chartConfig.labels];
    labels[index] = val;
    setActiveSet({
      ...activeSet,
      chartConfig: {
        ...activeSet.chartConfig,
        labels
      }
    });
  };

  const handleChartColorChange = (index: number, color: string) => {
    if (!activeSet || !activeSet.chartConfig) return;
    const colors = [...activeSet.chartConfig.colors];
    colors[index] = color;
    setActiveSet({
      ...activeSet,
      chartConfig: {
        ...activeSet.chartConfig,
        colors
      }
    });
  };

  const handleChartSeriesNameChange = (index: number, name: string) => {
    if (!activeSet || !activeSet.chartConfig) return;
    const datasets = [...activeSet.chartConfig.datasets];
    datasets[index].label = name;
    const legends = [...activeSet.chartConfig.legends];
    legends[index] = name;
    setActiveSet({
      ...activeSet,
      chartConfig: {
        ...activeSet.chartConfig,
        datasets,
        legends
      }
    });
  };

  // Table Config helpers
  const handleAddTableColumn = () => {
    if (!activeSet || !activeSet.tableConfig) return;
    const headers = [...activeSet.tableConfig.headers, `Col ${activeSet.tableConfig.headers.length + 1}`];
    const rows = activeSet.tableConfig.rows.map(row => [...row, { value: "-" }]);
    setActiveSet({
      ...activeSet,
      tableConfig: { headers, rows }
    });
  };

  const handleRemoveTableColumn = (colIndex: number) => {
    if (!activeSet || !activeSet.tableConfig || activeSet.tableConfig.headers.length <= 1) return;
    const headers = activeSet.tableConfig.headers.filter((_, i) => i !== colIndex);
    const rows = activeSet.tableConfig.rows.map(row => row.filter((_, i) => i !== colIndex));
    setActiveSet({
      ...activeSet,
      tableConfig: { headers, rows }
    });
  };

  const handleAddTableRow = () => {
    if (!activeSet || !activeSet.tableConfig) return;
    const colCount = activeSet.tableConfig.headers.length;
    const newRow = Array.from({ length: colCount }, () => ({ value: "-" }));
    setActiveSet({
      ...activeSet,
      tableConfig: {
        ...activeSet.tableConfig,
        rows: [...activeSet.tableConfig.rows, newRow]
      }
    });
  };

  const handleRemoveTableRow = (rowIndex: number) => {
    if (!activeSet || !activeSet.tableConfig || activeSet.tableConfig.rows.length <= 1) return;
    const rows = activeSet.tableConfig.rows.filter((_, i) => i !== rowIndex);
    setActiveSet({
      ...activeSet,
      tableConfig: {
        ...activeSet.tableConfig,
        rows
      }
    });
  };

  const handleTableCellChange = (rIdx: number, cIdx: number, val: string) => {
    if (!activeSet || !activeSet.tableConfig) return;
    const rows = [...activeSet.tableConfig.rows];
    rows[rIdx][cIdx].value = val;
    setActiveSet({
      ...activeSet,
      tableConfig: {
        ...activeSet.tableConfig,
        rows
      }
    });
  };

  const handleTableHeaderChange = (cIdx: number, val: string) => {
    if (!activeSet || !activeSet.tableConfig) return;
    const headers = [...activeSet.tableConfig.headers];
    headers[cIdx] = val;
    setActiveSet({
      ...activeSet,
      tableConfig: {
        ...activeSet.tableConfig,
        headers
      }
    });
  };

  // Merge cells helper
  const handleMergeCells = (rIdx: number, cIdx: number) => {
    if (!activeSet || !activeSet.tableConfig) return;
    const rows = [...activeSet.tableConfig.rows];
    const cell = rows[rIdx][cIdx];
    
    const mergeOption = window.prompt("Enter 'right' to merge with right column, or 'down' to merge with row below:");
    if (mergeOption === "right") {
      if (cIdx + 1 >= activeSet.tableConfig.headers.length) {
        showToast("Cannot merge further right", "warning");
        return;
      }
      cell.colSpan = (cell.colSpan || 1) + 1;
      rows[rIdx][cIdx + 1].isMerged = true;
    } else if (mergeOption === "down") {
      if (rIdx + 1 >= activeSet.tableConfig.rows.length) {
        showToast("Cannot merge further down", "warning");
        return;
      }
      cell.rowSpan = (cell.rowSpan || 1) + 1;
      rows[rIdx + 1][cIdx].isMerged = true;
    } else if (mergeOption === "reset" || !mergeOption) {
      // Reset cell merges
      cell.colSpan = 1;
      cell.rowSpan = 1;
      // unmerge neighbors
      if (cIdx + 1 < activeSet.tableConfig.headers.length) rows[rIdx][cIdx + 1].isMerged = false;
      if (rIdx + 1 < activeSet.tableConfig.rows.length) rows[rIdx + 1][cIdx].isMerged = false;
    }

    setActiveSet({
      ...activeSet,
      tableConfig: {
        ...activeSet.tableConfig,
        rows
      }
    });
    showToast("Table layout merges updated!", "success");
  };

  // Import CSV/Excel paste
  const handleImportCsvPaste = () => {
    if (!csvPasteData.trim()) return;
    const parsed = parseCSV(csvPasteData);
    if (parsed.headers.length === 0) {
      showToast("Could not parse table data.", "error");
      return;
    }
    if (activeSet) {
      setActiveSet({
        ...activeSet,
        tableConfig: {
          headers: parsed.headers,
          rows: parsed.rows
        }
      });
      showToast("Successfully imported data into the table!", "success");
    }
    setCsvPasteData("");
    setShowCsvImportModal(false);
  };

  const parseCSV = (text: string) => {
    const lines = text.split("\n").map(l => l.trim()).filter(l => l.length > 0);
    if (lines.length === 0) return { headers: [], rows: [] };
    // Split by comma or tab (Excel copy-paste is tab delimited!)
    const headers = lines[0].split(/[,\t]/).map(h => h.replace(/^"|"$/g, "").trim());
    const rows = lines.slice(1).map(line => {
      return line.split(/[,\t]/).map(val => ({ value: val.replace(/^"|"$/g, "").trim() }));
    });
    return { headers, rows };
  };

  // Image Support helper
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeSet) return;
    showToast("Uploading infographic image...", "info");
    try {
      const url = await uploadImageToStorage(file);
      setActiveSet({
        ...activeSet,
        imageUrl: url,
        imageType: activeSet.imageType === "none" ? "chart" : activeSet.imageType
      });
      showToast("Infographic uploaded and linked to DI set successfully!", "success");
    } catch (err: any) {
      showToast(`Upload failed: ${err.message}`, "error");
    }
  };

  // Linked Question management
  const handleAddNewQuestion = () => {
    const newQ: DISetQuestion = {
      id: `di-q-${Date.now()}`,
      titleEn: "",
      titleHi: "",
      optionsEn: ["", "", "", ""],
      optionsHi: ["", "", "", ""],
      correctAnswer: 0,
      explanationEn: "",
      explanationHi: "",
      marks: 2,
      negativeMarks: 0.5,
      difficulty: "Medium"
    };
    setSelectedQId("new");
    setDraftQuestion(newQ);
  };

  const handleSelectQuestionForEdit = (q: DISetQuestion) => {
    setSelectedQId(q.id);
    setDraftQuestion({ ...q });
  };

  const handleSaveDraftQuestion = () => {
    if (!activeSet || !draftQuestion) return;
    if (!draftQuestion.titleEn.trim()) {
      showToast("Question title (English) is required.", "error");
      return;
    }

    let updatedQuestions = [...activeSet.questions];
    if (selectedQId === "new") {
      updatedQuestions.push(draftQuestion);
      showToast("Linked new question to set!", "success");
    } else {
      updatedQuestions = updatedQuestions.map(q => q.id === selectedQId ? draftQuestion : q);
      showToast("Updated linked question!", "success");
    }

    setActiveSet({
      ...activeSet,
      questions: updatedQuestions
    });
    setSelectedQId(null);
    setDraftQuestion(null);
  };

  const handleRemoveQuestion = (qId: string) => {
    if (!activeSet) return;
    if (window.confirm("Are you sure you want to remove this question from this DI set?")) {
      setActiveSet({
        ...activeSet,
        questions: activeSet.questions.filter(q => q.id !== qId)
      });
      showToast("Removed question from DI set.", "info");
    }
  };

  // Association with existing tests
  const handleAssociateWithTest = async () => {
    if (!activeSet || !linkTestId) {
      showToast("Please select a target Mock Exam", "warning");
      return;
    }
    const test = tests.find(t => t.id === linkTestId);
    if (!test) return;

    // Convert DI questions to standard exam questions
    const standardQuestions = activeSet.questions.map((diQ, idx) => {
      return {
        id: `${activeSet.id}-linked-${diQ.id}`,
        testId: test.id,
        titleEn: `<b>[DATA INTERPRETATION SET]</b><br/>${activeSet.title}<br/><br/>${diQ.titleEn}`,
        titleHi: `<b>[आंकड़ा निर्वाचन सेट]</b><br/>${activeSet.title}<br/><br/>${diQ.titleHi}`,
        optionsEn: diQ.optionsEn,
        optionsHi: diQ.optionsHi,
        correctAnswer: diQ.correctAnswer,
        explanationEn: diQ.explanationEn,
        explanationHi: diQ.explanationHi,
        marks: diQ.marks,
        negativeMarks: diQ.negativeMarks,
        difficulty: diQ.difficulty,
        topic: `Data Interpretation (${activeSet.type.toUpperCase()})`,
        subject: activeSet.subject || "Quantitative Aptitude",
        category: test.category,
        sectionId: linkSectionId || undefined,
        type: "paragraph" as const,
        // Carry over passage/chart config in paragraphText
        paragraphTextEn: activeSet.passageEn + (activeSet.imageUrl ? `<br/><img src="${activeSet.imageUrl}" class="max-h-80 mx-auto" />` : ""),
        paragraphTextHi: activeSet.passageHi + (activeSet.imageUrl ? `<br/><img src="${activeSet.imageUrl}" class="max-h-80 mx-auto" />` : "")
      };
    });

    const updatedTest = {
      ...test,
      questions: [...(test.questions || []), ...standardQuestions],
      questionsCount: (test.questionsCount || 0) + standardQuestions.length,
      totalMarks: (test.totalMarks || 0) + standardQuestions.reduce((sum, q) => sum + q.marks, 0)
    };

    await saveTest(updatedTest);
    showToast(`Instantly imported all ${activeSet.questions.length} questions into "${test.title}"!`, "success");
    setLinkTestId("");
    setLinkSectionId("");
  };

  // Chart configuration compiler for Chart.js
  const compileChartData = (set: DISet) => {
    if (!set.chartConfig) return { labels: [], datasets: [] };
    const { labels, datasets, colors } = set.chartConfig;
    
    return {
      labels,
      datasets: datasets.map((ds, idx) => ({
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

  const compileChartOptions = (set: DISet) => {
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
            font: { family: "Inter", weight: "bold", size: 11 }
          }
        },
        title: {
          display: !!title,
          text: title,
          font: { family: "Inter", weight: "black", size: 14 }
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
          title: { display: !!xAxisName, text: xAxisName, font: { weight: "bold" } },
          grid: { display: grid }
        },
        y: {
          type: scale || "linear",
          display: true,
          title: { display: !!yAxisName, text: yAxisName, font: { weight: "bold" } },
          grid: { display: grid }
        }
      } : undefined
    };
  };

  // Render correct Chart Component
  const renderChart = (set: DISet) => {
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
        // bar, double-bar, triple-bar, stacked-bar, mixed
        return <Bar data={data} options={options as any} />;
    }
  };

  // Filtering list
  const filteredSets = diSets.filter(set => {
    const matchesSearch = set.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      set.category?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      set.subject?.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (filterType === "all") return matchesSearch;
    return set.type === filterType && matchesSearch;
  });

  return (
    <div className="max-w-7xl mx-auto space-y-6 text-xs p-1" id="di-builder-root">
      
      {/* 1. ADMIN LIST VIEW */}
      {viewMode === "list" && (
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm">
            <div>
              <h2 className="text-xl font-black text-slate-800 dark:text-white flex items-center gap-2">
                <Layers className="h-6 w-6 text-indigo-600" />
                <span>Professional Data Interpretation (DI) Vault</span>
              </h2>
              <p className="text-slate-500 mt-1">
                Construct and manage complex DI sets for IBPS, SBI, RBI, SSC and CAT. Build custom charts, billingual tables, math formulas, and link multi-question blocks dynamically.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button 
                onClick={handleCreateNewSet}
                className="px-4 py-2.5 bg-indigo-600 text-white font-bold rounded-xl flex items-center gap-1.5 hover:bg-indigo-700 transition cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>Create Professional DI Set</span>
              </button>

              <button 
                onClick={() => setShowJsonImportModal(true)}
                className="px-4 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold rounded-xl flex items-center gap-1.5 hover:bg-slate-200 dark:hover:bg-slate-700 transition cursor-pointer"
              >
                <Upload className="h-4 w-4" />
                <span>Import JSON</span>
              </button>
            </div>
          </div>

          {/* Filters Bar */}
          <div className="flex flex-col sm:flex-row gap-3 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm">
            <div className="flex-1 relative">
              <span className="absolute left-3 top-3.5 text-slate-400">
                <HelpCircle className="h-4 w-4" />
              </span>
              <input 
                type="text"
                placeholder="Search DI sets by title, category, subject..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200/60 dark:border-slate-800 font-medium focus:bg-white focus:ring-0"
              />
            </div>

            <div className="w-full sm:w-64">
              <select 
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="w-full p-2.5 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200/60 dark:border-slate-800 font-bold text-slate-700 dark:text-slate-300 cursor-pointer"
              >
                <option value="all">All DI Formats</option>
                <option value="table">Table DI</option>
                <option value="bar">Bar Chart</option>
                <option value="double-bar">Double Bar Chart</option>
                <option value="triple-bar">Triple Bar Chart</option>
                <option value="stacked-bar">Stacked Bar Chart</option>
                <option value="line">Line Graph</option>
                <option value="double-line">Double Line Graph</option>
                <option value="pie">Pie Chart</option>
                <option value="multi-pie">Multiple Pie Charts</option>
                <option value="mixed">Mixed Graph</option>
                <option value="area">Area Chart</option>
                <option value="radar">Radar Chart</option>
                <option value="funnel">Funnel Chart</option>
                <option value="caselet">Caselet Passage</option>
                <option value="missing">Missing DI</option>
                <option value="data-sufficiency">Data Sufficiency</option>
                <option value="arithmetic">Arithmetic DI</option>
              </select>
            </div>
          </div>

          {/* List Display */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredSets.length === 0 ? (
              <div className="col-span-full py-16 text-center bg-white dark:bg-slate-900 rounded-3xl border border-dashed border-slate-200 dark:border-slate-800">
                <HelpCircle className="h-10 w-10 text-slate-300 mx-auto mb-3" />
                <h4 className="text-sm font-black text-slate-700 dark:text-slate-300">No DI sets matched search filters</h4>
                <p className="text-slate-400 mt-1">Get started by creating a new SBI/CAT style dynamic DI set above.</p>
              </div>
            ) : (
              filteredSets.map(set => (
                <div 
                  key={set.id}
                  className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm hover:shadow-md transition p-5 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="px-2.5 py-1 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 font-extrabold rounded-lg tracking-wider text-[10px] uppercase">
                        {set.type.replace("-", " ")}
                      </span>
                      <span className="text-slate-400 font-bold text-[10px]">
                        {set.questions.length} Linked Questions
                      </span>
                    </div>

                    <h3 className="font-extrabold text-slate-800 dark:text-slate-200 text-sm leading-snug line-clamp-2">
                      {set.title}
                    </h3>

                    <p className="text-[10px] text-slate-400 mt-2 flex items-center gap-1.5 font-semibold">
                      <span>Category: {set.category || "General"}</span>
                      <span>•</span>
                      <span>Subject: {set.subject || "Quant"}</span>
                    </p>

                    {/* Quick Preview of the Graphic representation */}
                    <div className="mt-4 p-3 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-2xl h-28 flex items-center justify-center overflow-hidden">
                      {set.imageUrl ? (
                        <img src={set.imageUrl} alt="preview" className="max-h-full object-contain" />
                      ) : set.type === "table" || set.type === "missing" ? (
                        <div className="w-full text-center space-y-1 text-slate-400">
                          <TableIcon className="h-6 w-6 mx-auto text-slate-300" />
                          <p className="text-[9px] font-bold uppercase tracking-wider">Dynamic Bilingual Table</p>
                        </div>
                      ) : set.chartConfig ? (
                        <div className="w-full h-full opacity-75">
                          {renderChart(set)}
                        </div>
                      ) : (
                        <div className="text-slate-400 text-center">
                          <AlertCircle className="h-6 w-6 mx-auto mb-1 text-slate-300" />
                          <p className="text-[9px]">Bilingual Caselet Passage</p>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-50 dark:border-slate-800/60 flex items-center justify-between gap-2">
                    <div className="flex gap-1.5">
                      <button 
                        onClick={() => handleEditSet(set)}
                        className="p-2 text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 rounded-xl cursor-pointer"
                        title="Edit DI Set"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button 
                        onClick={() => handleDuplicateSet(set)}
                        className="p-2 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 rounded-xl cursor-pointer"
                        title="Duplicate"
                      >
                        <Copy className="h-4 w-4" />
                      </button>
                      <button 
                        onClick={() => handleExportSet(set)}
                        className="p-2 text-indigo-600 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl cursor-pointer"
                        title="Export JSON"
                      >
                        <Download className="h-4 w-4" />
                      </button>
                      <button 
                        onClick={() => handleDeleteSet(set.id)}
                        className="p-2 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-xl cursor-pointer"
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    {/* Exam Link Quick Action */}
                    <div className="flex items-center gap-1">
                      <select 
                        onChange={(e) => {
                          setLinkTestId(e.target.value);
                          // Reset section
                          const selectedTest = tests.find(t => t.id === e.target.value);
                          if (selectedTest?.sections && selectedTest.sections.length > 0) {
                            setLinkSectionId(selectedTest.sections[0].id);
                          }
                        }}
                        className="p-1 bg-slate-50 dark:bg-slate-950 border border-slate-200 text-[10px] rounded font-bold"
                        title="Import questions into exam"
                      >
                        <option value="">-- Inject into Exam --</option>
                        {tests.map(t => (
                          <option key={t.id} value={t.id}>{t.title}</option>
                        ))}
                      </select>

                      {linkTestId && (
                        <button 
                          onClick={handleAssociateWithTest}
                          className="px-2 py-1 bg-indigo-600 text-white rounded font-bold text-[10px]"
                          title="Confirm Inject"
                        >
                          Confirm
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* 2. MAIN CREATOR / EDITOR VIEW */}
      {viewMode === "edit" && activeSet && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-3xl border shadow-sm">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 font-extrabold rounded text-[10px] uppercase">
                  DI BUILDER PORTAL
                </span>
                <span className="text-slate-400">•</span>
                <span className="font-bold text-slate-500">{activeSet.type.toUpperCase()}</span>
              </div>
              <h2 className="text-lg font-black text-slate-800 dark:text-white mt-1">
                {isNewSet ? "Create Professional DI Set" : `Editing: ${activeSet.title}`}
              </h2>
            </div>

            <div className="flex gap-2">
              <button 
                onClick={handleSaveSet}
                className="px-4 py-2 bg-indigo-600 text-white font-black rounded-xl hover:bg-indigo-700 shadow-sm transition flex items-center gap-1.5 cursor-pointer"
              >
                <Save className="h-4 w-4" />
                <span>Save & Publish Set</span>
              </button>
              <button 
                onClick={() => {
                  setViewMode("list");
                  setActiveSet(null);
                }}
                className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-black rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 transition cursor-pointer"
              >
                Cancel Changes
              </button>
            </div>
          </div>

          {/* Sub Navigation Tabs */}
          <div className="flex border-b border-slate-100 dark:border-slate-800 overflow-x-auto whitespace-nowrap gap-2 pb-1">
            {[
              { id: "setup", label: "1. Core & Bilingual Passages", icon: <Settings className="h-4 w-4" /> },
              { id: "representation", label: "2. Chart, Table & Infographics", icon: <TableIcon className="h-4 w-4" /> },
              { id: "questions", label: `3. Linked Questions (${activeSet.questions.length})`, icon: <Trophy className="h-4 w-4" /> },
              { id: "preview", label: "4. Student Screen Preview", icon: <Eye className="h-4 w-4" /> }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setEditorTab(tab.id as any)}
                className={`flex items-center gap-1.5 px-4 py-2.5 font-bold transition border-b-2 cursor-pointer ${
                  editorTab === tab.id 
                    ? "border-indigo-600 text-indigo-600 dark:text-indigo-400" 
                    : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          {/* EDITOR TAB CONTENT */}
          
          {/* TAB 1: SETUP */}
          {editorTab === "setup" && (
            <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm space-y-6 animate-fade-in">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-1.5">
                  <label className="font-extrabold text-slate-700 dark:text-slate-300">DI Set Title Name</label>
                  <input 
                    type="text"
                    value={activeSet.title}
                    onChange={(e) => setActiveSet({ ...activeSet, title: e.target.value })}
                    placeholder="e.g. SBI PO Year-on-Year Expenditure Line Graph Set"
                    className="w-full p-2.5 rounded-xl border bg-slate-50 dark:bg-slate-950 dark:border-slate-800 font-bold text-slate-800 dark:text-slate-200"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-extrabold text-slate-700 dark:text-slate-300">DI Format Category</label>
                  <select 
                    value={activeSet.type}
                    onChange={(e) => setActiveSet({ ...activeSet, type: e.target.value as DIType })}
                    className="w-full p-2.5 rounded-xl border bg-slate-50 dark:bg-slate-950 dark:border-slate-800 font-bold text-slate-700 dark:text-slate-300 cursor-pointer"
                  >
                    <option value="table">Table DI</option>
                    <option value="bar">Bar Chart</option>
                    <option value="double-bar">Double Bar Chart</option>
                    <option value="triple-bar">Triple Bar Chart</option>
                    <option value="stacked-bar">Stacked Bar Chart</option>
                    <option value="line">Line Graph</option>
                    <option value="double-line">Double Line Graph</option>
                    <option value="pie">Pie Chart</option>
                    <option value="multi-pie">Multiple Pie Charts</option>
                    <option value="mixed">Mixed Graph</option>
                    <option value="area">Area Chart</option>
                    <option value="radar">Radar Chart</option>
                    <option value="funnel">Funnel Chart</option>
                    <option value="caselet">Caselet DI (Passage only)</option>
                    <option value="missing">Missing DI</option>
                    <option value="data-sufficiency">Data Sufficiency</option>
                    <option value="arithmetic">Arithmetic DI</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="font-extrabold text-slate-700 dark:text-slate-300">Exam Target</label>
                    <input 
                      type="text"
                      value={activeSet.category || ""}
                      onChange={(e) => setActiveSet({ ...activeSet, category: e.target.value })}
                      placeholder="e.g. SBI PO / CAT"
                      className="w-full p-2.5 rounded-xl border bg-slate-50 dark:bg-slate-950 dark:border-slate-800 font-bold"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="font-extrabold text-slate-700 dark:text-slate-300">Subject Class</label>
                    <input 
                      type="text"
                      value={activeSet.subject || ""}
                      onChange={(e) => setActiveSet({ ...activeSet, subject: e.target.value })}
                      placeholder="e.g. Quantitative Aptitude"
                      className="w-full p-2.5 rounded-xl border bg-slate-50 dark:bg-slate-950 dark:border-slate-800 font-bold"
                    />
                  </div>
                </div>
              </div>

              {/* Bilingual Passage Editors */}
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b pb-2">
                  <h3 className="font-black text-slate-800 dark:text-white flex items-center gap-1">
                    <Sparkles className="h-4.5 w-4.5 text-indigo-500" />
                    <span>Bilingual DI Directions / Scenario Passages</span>
                  </h3>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => setPassageLang("en")}
                      className={`px-3 py-1 font-bold rounded-lg ${passageLang === "en" ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-600"}`}
                    >
                      English Passage
                    </button>
                    <button 
                      onClick={() => setPassageLang("hi")}
                      className={`px-3 py-1 font-bold rounded-lg ${passageLang === "hi" ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-600"}`}
                    >
                      हिंदी निर्देश
                    </button>
                  </div>
                </div>

                {passageLang === "en" ? (
                  <div className="space-y-2">
                    {/* Formatting Toolbar */}
                    <div className="flex flex-wrap gap-1 bg-slate-50 dark:bg-slate-950 p-2 rounded-xl border dark:border-slate-800">
                      <button onClick={() => handleToolbarAction("bold", "passageEn")} className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-800 rounded font-bold" title="Bold"><b>B</b></button>
                      <button onClick={() => handleToolbarAction("italic", "passageEn")} className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-800 rounded italic" title="Italic"><i>I</i></button>
                      <button onClick={() => handleToolbarAction("underline", "passageEn")} className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-800 rounded underline" title="Underline"><u>U</u></button>
                      <span className="border-r mx-1 my-1"></span>
                      <button onClick={() => handleToolbarAction("fraction", "passageEn")} className="px-2 py-1 bg-indigo-50 text-indigo-600 text-[10px] rounded font-bold" title="Math Fraction">{"$$\\frac{x}{y}$$"}</button>
                      <button onClick={() => handleToolbarAction("sqrt", "passageEn")} className="px-2 py-1 bg-indigo-50 text-indigo-600 text-[10px] rounded font-bold" title="Square Root">{"$$\\sqrt{x}$$"}</button>
                      <button onClick={() => handleToolbarAction("super", "passageEn")} className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-800 rounded text-[10px] font-bold" title="Superscript">x²</button>
                      <button onClick={() => handleToolbarAction("sub", "passageEn")} className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-800 rounded text-[10px] font-bold" title="Subscript">y₁</button>
                      <button onClick={() => handleToolbarAction("table", "passageEn")} className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-800 text-indigo-600 rounded" title="Insert styled grid table"><TableIcon className="h-3.5 w-3.5" /></button>
                    </div>

                    <textarea
                      ref={passageEnRef}
                      value={activeSet.passageEn}
                      onChange={(e) => setActiveSet({ ...activeSet, passageEn: e.target.value })}
                      rows={6}
                      placeholder="Insert standard study directions in English. HTML tags and KaTeX math formulas are fully rendered."
                      className="w-full p-3 font-mono text-xs rounded-xl border bg-slate-50 focus:bg-white dark:bg-slate-950 dark:border-slate-800"
                    />

                    {/* Instant Live HTML Preview */}
                    <div className="p-4 bg-slate-50 dark:bg-slate-950 border rounded-2xl">
                      <p className="text-[10px] text-slate-400 font-bold tracking-wider uppercase mb-2">Instant Passage Preview (English):</p>
                      <div className="prose prose-sm dark:prose-invert max-w-none text-slate-800 dark:text-slate-300" dangerouslySetInnerHTML={{ __html: activeSet.passageEn }} />
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {/* Formatting Toolbar */}
                    <div className="flex flex-wrap gap-1 bg-slate-50 dark:bg-slate-950 p-2 rounded-xl border dark:border-slate-800">
                      <button onClick={() => handleToolbarAction("bold", "passageHi")} className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-800 rounded font-bold" title="Bold"><b>B</b></button>
                      <button onClick={() => handleToolbarAction("italic", "passageHi")} className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-800 rounded italic" title="Italic"><i>I</i></button>
                      <button onClick={() => handleToolbarAction("underline", "passageHi")} className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-800 rounded underline" title="Underline"><u>U</u></button>
                      <span className="border-r mx-1 my-1"></span>
                      <button onClick={() => handleToolbarAction("fraction", "passageHi")} className="px-2 py-1 bg-indigo-50 text-indigo-600 text-[10px] rounded font-bold" title="Math Fraction">{"$$\\frac{x}{y}$$"}</button>
                      <button onClick={() => handleToolbarAction("sqrt", "passageHi")} className="px-2 py-1 bg-indigo-50 text-indigo-600 text-[10px] rounded font-bold" title="Square Root">{"$$\\sqrt{x}$$"}</button>
                      <button onClick={() => handleToolbarAction("super", "passageHi")} className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-800 rounded text-[10px] font-bold" title="Superscript">x²</button>
                      <button onClick={() => handleToolbarAction("sub", "passageHi")} className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-800 rounded text-[10px] font-bold" title="Subscript">y₁</button>
                      <button onClick={() => handleToolbarAction("table", "passageHi")} className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-800 text-indigo-600 rounded" title="Insert styled grid table"><TableIcon className="h-3.5 w-3.5" /></button>
                    </div>

                    <textarea
                      ref={passageHiRef}
                      value={activeSet.passageHi}
                      onChange={(e) => setActiveSet({ ...activeSet, passageHi: e.target.value })}
                      rows={6}
                      placeholder="Insert translation of study directions in Hindi..."
                      className="w-full p-3 font-mono text-xs rounded-xl border bg-slate-50 focus:bg-white dark:bg-slate-950 dark:border-slate-800"
                    />

                    {/* Instant Live HTML Preview */}
                    <div className="p-4 bg-slate-50 dark:bg-slate-950 border rounded-2xl">
                      <p className="text-[10px] text-slate-400 font-bold tracking-wider uppercase mb-2">Instant Passage Preview (Hindi):</p>
                      <div className="prose prose-sm dark:prose-invert max-w-none text-slate-800 dark:text-slate-300" dangerouslySetInnerHTML={{ __html: activeSet.passageHi }} />
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: REPRESENTATION BUILDER */}
          {editorTab === "representation" && (
            <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm space-y-6 animate-fade-in">
              <div className="flex items-center justify-between border-b pb-2">
                <h3 className="font-black text-slate-800 dark:text-white flex items-center gap-1.5">
                  <TableIcon className="h-4.5 w-4.5 text-indigo-500" />
                  <span>Configure Interactive Chart, Dynamic Table or Infographic Graphic</span>
                </h3>
                <span className="text-slate-400 font-bold">Format: <span className="text-indigo-600 font-extrabold uppercase">{activeSet.type.replace("-", " ")}</span></span>
              </div>

              {/* 2.1 IN-LINE CHART BUILDER (For charts only) */}
              {activeSet.type !== "table" && activeSet.type !== "missing" && activeSet.type !== "caselet" && activeSet.type !== "data-sufficiency" && activeSet.type !== "arithmetic" && activeSet.chartConfig && (
                <div className="space-y-6 bg-indigo-50/10 p-5 rounded-2xl border border-indigo-500/10">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 bg-indigo-100 dark:bg-indigo-950 text-indigo-600 rounded-lg">
                      <Sparkles className="h-4 w-4" />
                    </div>
                    <h4 className="font-extrabold text-slate-800 dark:text-slate-200">No-Code Interactive Chart Configurator</h4>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
                    <div className="space-y-1">
                      <label className="font-bold text-slate-600 dark:text-slate-400">Chart Title Banner</label>
                      <input 
                        type="text" value={activeSet.chartConfig.title} 
                        onChange={(e) => updateChartField("title", e.target.value)}
                        className="w-full p-2 border rounded-lg bg-white dark:bg-slate-950"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-bold text-slate-600 dark:text-slate-400">X-Axis Label</label>
                      <input 
                        type="text" value={activeSet.chartConfig.xAxisName} 
                        onChange={(e) => updateChartField("xAxisName", e.target.value)}
                        className="w-full p-2 border rounded-lg bg-white dark:bg-slate-950"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-bold text-slate-600 dark:text-slate-400">Y-Axis Label</label>
                      <input 
                        type="text" value={activeSet.chartConfig.yAxisName} 
                        onChange={(e) => updateChartField("yAxisName", e.target.value)}
                        className="w-full p-2 border rounded-lg bg-white dark:bg-slate-950"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-bold text-slate-600 dark:text-slate-400">Display Units suffix</label>
                      <input 
                        type="text" value={activeSet.chartConfig.units} 
                        onChange={(e) => updateChartField("units", e.target.value)}
                        placeholder="e.g. Millions / %"
                        className="w-full p-2 border rounded-lg bg-white dark:bg-slate-950"
                      />
                    </div>
                  </div>

                  {/* Toggles */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-white dark:bg-slate-950 p-3 rounded-xl border">
                    <label className="flex items-center gap-1.5 font-bold text-slate-600 dark:text-slate-400 cursor-pointer select-none">
                      <input 
                        type="checkbox" checked={activeSet.chartConfig.grid} 
                        onChange={(e) => updateChartField("grid", e.target.checked)}
                      />
                      <span>Show Grid Lines</span>
                    </label>
                    <label className="flex items-center gap-1.5 font-bold text-slate-600 dark:text-slate-400 cursor-pointer select-none">
                      <input 
                        type="checkbox" checked={activeSet.chartConfig.percentage} 
                        onChange={(e) => updateChartField("percentage", e.target.checked)}
                      />
                      <span>Format as %</span>
                    </label>
                    <label className="flex items-center gap-1.5 font-bold text-slate-600 dark:text-slate-400 cursor-pointer select-none">
                      <input 
                        type="checkbox" checked={activeSet.chartConfig.decimalValues} 
                        onChange={(e) => updateChartField("decimalValues", e.target.checked)}
                      />
                      <span>Allow Decimal values</span>
                    </label>
                    <div className="flex items-center gap-1.5 font-bold text-slate-600 dark:text-slate-400">
                      <span>Scale:</span>
                      <select 
                        value={activeSet.chartConfig.scale} 
                        onChange={(e) => updateChartField("scale", e.target.value)}
                        className="p-1 border rounded bg-slate-50 dark:bg-slate-900"
                      >
                        <option value="linear">Linear Scale</option>
                        <option value="logarithmic">Logarithmic Scale</option>
                      </select>
                    </div>
                  </div>

                  {/* Core Data Values and Series Mapping */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h5 className="font-extrabold text-slate-800 dark:text-slate-200">Set Data Categories & Series Points</h5>
                      <div className="flex gap-2">
                        <button 
                          onClick={handleAddChartCategory}
                          className="px-2.5 py-1.5 bg-indigo-600 text-white font-bold rounded-lg flex items-center gap-1 hover:bg-indigo-700 transition"
                        >
                          <Plus className="h-3 w-3" /> Add Category Point (X-Axis)
                        </button>
                        <button 
                          onClick={handleAddChartSeries}
                          className="px-2.5 py-1.5 bg-emerald-600 text-white font-bold rounded-lg flex items-center gap-1 hover:bg-emerald-700 transition"
                        >
                          <Plus className="h-3 w-3" /> Add Series Legend (Dataset)
                        </button>
                      </div>
                    </div>

                    <div className="overflow-x-auto border dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-950">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-400 font-extrabold border-b">
                            <th className="p-3">Series Setup</th>
                            {activeSet.chartConfig.labels.map((lbl, idx) => (
                              <th key={idx} className="p-3 border-l min-w-[100px]">
                                <div className="flex items-center justify-between gap-1">
                                  <input 
                                    type="text" value={lbl} 
                                    onChange={(e) => handleChartLabelChange(idx, e.target.value)}
                                    className="p-1 bg-slate-100 dark:bg-slate-800 rounded w-full font-bold text-center"
                                  />
                                  <button 
                                    onClick={() => handleRemoveChartCategory(idx)}
                                    className="text-rose-500 hover:bg-rose-50 p-0.5 rounded cursor-pointer"
                                    title="Delete category"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {activeSet.chartConfig.datasets.map((ds, dsIdx) => (
                            <tr key={dsIdx} className="border-b last:border-b-0 hover:bg-slate-50/50 dark:hover:bg-slate-900/40">
                              <td className="p-3 font-semibold space-y-1.5 min-w-[200px]">
                                <div className="flex items-center gap-2">
                                  <input 
                                    type="color" value={activeSet.chartConfig!.colors[dsIdx] || "#000000"} 
                                    onChange={(e) => handleChartColorChange(dsIdx, e.target.value)}
                                    className="h-6 w-6 rounded cursor-pointer border-0"
                                  />
                                  <input 
                                    type="text" value={ds.label} 
                                    onChange={(e) => handleChartSeriesNameChange(dsIdx, e.target.value)}
                                    placeholder="Series Name"
                                    className="p-1 border rounded w-full font-bold"
                                  />
                                  <button 
                                    onClick={() => handleRemoveChartSeries(dsIdx)}
                                    className="text-rose-500 hover:bg-rose-50 p-1 rounded cursor-pointer"
                                    title="Delete Series Legend"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </button>
                                </div>
                              </td>
                              {ds.data.map((val, valIdx) => (
                                <td key={valIdx} className="p-3 border-l">
                                  <input 
                                    type="number" step="any"
                                    value={val === null ? "" : val}
                                    onChange={(e) => handleChartDataChange(dsIdx, valIdx, e.target.value)}
                                    placeholder="Null / No value"
                                    className="p-1.5 border rounded w-full text-center font-mono font-bold"
                                  />
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Instant Interactive Chart Preview */}
                  <div className="bg-white dark:bg-slate-950 p-4 rounded-2xl border">
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-2">Instant Dynamic Chart Rendering Preview:</p>
                    <div className="h-64 relative">
                      {renderChart(activeSet)}
                    </div>
                  </div>
                </div>
              )}

              {/* 2.2 BILINGUAL TABLE BUILDER */}
              {(activeSet.type === "table" || activeSet.type === "missing") && activeSet.tableConfig && (
                <div className="space-y-6 bg-amber-50/10 p-5 rounded-2xl border border-amber-500/10">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 bg-amber-100 text-amber-600 rounded-lg">
                        <TableIcon className="h-4 w-4" />
                      </div>
                      <h4 className="font-extrabold text-slate-800 dark:text-slate-200">Dynamic Bilingual Table Architect</h4>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button 
                        onClick={() => setShowCsvImportModal(true)}
                        className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold rounded-lg flex items-center gap-1 hover:bg-slate-200 transition cursor-pointer"
                      >
                        <FileSpreadsheet className="h-3.5 w-3.5" />
                        <span>Import Excel / CSV</span>
                      </button>

                      <button 
                        onClick={handleAddTableColumn}
                        className="px-3 py-1.5 bg-indigo-600 text-white font-bold rounded-lg flex items-center gap-1 hover:bg-indigo-700 transition cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Add Column</span>
                      </button>

                      <button 
                        onClick={handleAddTableRow}
                        className="px-3 py-1.5 bg-emerald-600 text-white font-bold rounded-lg flex items-center gap-1 hover:bg-emerald-700 transition cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Add Row</span>
                      </button>
                    </div>
                  </div>

                  <div className="overflow-x-auto border dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-950">
                    <table className="w-full text-center border-collapse">
                      <thead>
                        <tr className="bg-slate-50 dark:bg-slate-900 border-b">
                          <th className="p-3 text-slate-500 font-bold text-left min-w-[60px]">Row Action</th>
                          {activeSet.tableConfig.headers.map((h, hIdx) => (
                            <th key={hIdx} className="p-3 border-l min-w-[120px]">
                              <div className="flex items-center justify-between gap-1">
                                <input 
                                  type="text" value={h} 
                                  onChange={(e) => handleTableHeaderChange(hIdx, e.target.value)}
                                  className="p-1 bg-slate-100 dark:bg-slate-800 rounded font-black text-center text-xs text-slate-800 dark:text-white"
                                />
                                <button 
                                  onClick={() => handleRemoveTableColumn(hIdx)}
                                  className="text-rose-500 hover:bg-rose-50 p-0.5 rounded cursor-pointer"
                                  title="Delete Column"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {activeSet.tableConfig.rows.map((row, rIdx) => (
                          <tr key={rIdx} className="border-b last:border-b-0 hover:bg-slate-50/50 dark:hover:bg-slate-900/40">
                            <td className="p-3 text-left">
                              <button 
                                onClick={() => handleRemoveTableRow(rIdx)}
                                className="text-rose-500 hover:bg-rose-50 p-1 rounded cursor-pointer"
                                title="Delete row"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </td>
                            {row.map((cell, cIdx) => {
                              if (cell.isMerged) return null; // skipped due to spans
                              return (
                                <td 
                                  key={cIdx} 
                                  className="p-2 border-l"
                                  rowSpan={cell.rowSpan || 1}
                                  colSpan={cell.colSpan || 1}
                                >
                                  <div className="relative group">
                                    <textarea 
                                      value={cell.value} 
                                      onChange={(e) => handleTableCellChange(rIdx, cIdx, e.target.value)}
                                      rows={1}
                                      className="w-full p-1.5 border text-center font-bold text-xs bg-slate-50 focus:bg-white resize-none"
                                      placeholder="-"
                                    />
                                    {/* Merge toolbar on hover */}
                                    <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition">
                                      <button 
                                        onClick={() => handleMergeCells(rIdx, cIdx)}
                                        className="p-0.5 bg-slate-200 hover:bg-slate-300 text-slate-700 text-[9px] font-black rounded border cursor-pointer"
                                        title="Merge options / reset"
                                      >
                                        Merge
                                      </button>
                                    </div>
                                    {(cell.colSpan || 1) > 1 && (
                                      <span className="absolute bottom-1 right-2 text-[8px] bg-indigo-500 text-white px-1 py-0.2 rounded font-bold">
                                        Span: {cell.colSpan}x{cell.rowSpan || 1}
                                      </span>
                                    )}
                                  </div>
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="p-3.5 bg-slate-50 dark:bg-slate-950 rounded-xl border flex items-center gap-1.5">
                    <Info className="h-4 w-4 text-indigo-500" />
                    <p className="text-slate-500 text-[10px]">
                      Tip: Double click or hover cell and click <b>Merge</b> to merge columns/rows. Standard <b>Excel cells</b> can be copied and directly imported using the <b>Import Excel / CSV</b> button. Use hyphen <code>-</code> to indicate missing values for <b>Missing DI</b> scenarios.
                    </p>
                  </div>
                </div>
              )}

              {/* 2.3 GRAPHICS / DIAGRAM IMAGE SUPPORT */}
              <div className="bg-slate-50 dark:bg-slate-950 p-5 rounded-2xl border border-slate-200/60 dark:border-slate-800 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ImageIcon className="h-4.5 w-4.5 text-indigo-500" />
                    <h4 className="font-extrabold text-slate-800 dark:text-slate-200">Graphic Image / Diagrams Upload (Bilingual Overlay)</h4>
                  </div>
                  {activeSet.imageUrl && (
                    <button 
                      onClick={() => setActiveSet({ ...activeSet, imageUrl: undefined, imageType: "none" })}
                      className="text-rose-500 hover:underline font-bold text-[10px]"
                    >
                      Remove Infographic Image
                    </button>
                  )}
                </div>

                <p className="text-slate-400 mt-0.5 text-[10px]">
                  Attach a custom table chart, Venn diagram, bar schema, roadmap or infographic representing this set. It overrides/complements the dynamic chart engine.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                  <div className="p-4 bg-white dark:bg-slate-900 border border-dashed rounded-2xl text-center space-y-2">
                    <Upload className="h-8 w-8 text-indigo-500 mx-auto" />
                    <div className="text-xs">
                      <label className="cursor-pointer text-indigo-600 hover:underline font-bold">
                        Click here to upload infographic image
                        <input 
                          type="file" 
                          accept="image/*" 
                          onChange={handleImageUpload} 
                          className="hidden" 
                        />
                      </label>
                      <p className="text-[10px] text-slate-400 mt-1">Supports JPEG, PNG, GIF up to 5MB. Standard Firebase storage uploads with base64 fail-safe.</p>
                    </div>
                  </div>

                  {activeSet.imageUrl ? (
                    <div className="p-3 border bg-white dark:bg-slate-900 rounded-2xl flex items-center justify-center h-32 relative">
                      <img src={activeSet.imageUrl} alt="Infographic linked" className="max-h-full object-contain rounded-lg" />
                      <span className="absolute bottom-1 right-2 bg-indigo-600 text-white font-extrabold text-[8px] px-1.5 py-0.5 rounded uppercase">
                        Link Active
                      </span>
                    </div>
                  ) : (
                    <div className="h-32 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center border text-slate-400">
                      <span>No visual illustration uploaded</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: QUESTIONS MAPPING */}
          {editorTab === "questions" && (
            <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm space-y-6 animate-fade-in">
              <div className="flex items-center justify-between border-b pb-2">
                <div>
                  <h3 className="font-black text-slate-800 dark:text-white flex items-center gap-1.5">
                    <Trophy className="h-4.5 w-4.5 text-indigo-500" />
                    <span>Map Linked Exam Questions</span>
                  </h3>
                  <p className="text-slate-400 text-[10px] mt-0.5">Link between 2 to 10 questions that reference this exact DI block in an SBI, CAT, or IBPS layout.</p>
                </div>

                {selectedQId === null && (
                  <button 
                    onClick={handleAddNewQuestion}
                    className="px-3 py-1.5 bg-indigo-600 text-white font-bold rounded-xl flex items-center gap-1 hover:bg-indigo-700 transition cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Create Linked Question</span>
                  </button>
                )}
              </div>

              {selectedQId === null ? (
                // Table of linked questions
                <div className="space-y-4">
                  {activeSet.questions.length === 0 ? (
                    <div className="p-12 text-center bg-slate-50 dark:bg-slate-950 border border-dashed rounded-3xl text-slate-400">
                      <Trophy className="h-8 w-8 mx-auto mb-2 text-slate-300" />
                      <h4 className="text-sm font-bold text-slate-700 dark:text-slate-300">No linked questions created yet</h4>
                      <p className="text-[10px] text-slate-400 mt-0.5">Click the "Create Linked Question" button to configure your first DI math question.</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {activeSet.questions.map((q, idx) => (
                        <div 
                          key={q.id}
                          className="p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl border dark:border-slate-800 flex items-center justify-between gap-4"
                        >
                          <div>
                            <p className="font-black text-slate-800 dark:text-slate-200">
                              Q{idx + 1}. EN: {q.titleEn.substring(0, 100) || "Blank draft question..."}...
                            </p>
                            <p className="text-[10px] text-slate-400 mt-1 font-semibold flex items-center gap-2">
                              <span>Difficulty: <span className="text-indigo-600 font-bold">{q.difficulty}</span></span>
                              <span>•</span>
                              <span>Marks: {q.marks}</span>
                              <span>•</span>
                              <span>Correct Choice: Option {String.fromCharCode(65 + q.correctAnswer)}</span>
                            </p>
                          </div>

                          <div className="flex gap-1.5">
                            <button 
                              onClick={() => handleSelectQuestionForEdit(q)}
                              className="p-2 text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 rounded-lg cursor-pointer"
                              title="Edit question parameters"
                            >
                              <Edit className="h-4 w-4" />
                            </button>
                            <button 
                              onClick={() => handleRemoveQuestion(q.id)}
                              className="p-2 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg cursor-pointer"
                              title="Delete question"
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
                // Interactive Question configuration sub-form
                draftQuestion && (
                  <div className="p-5 bg-slate-50 dark:bg-slate-950 rounded-2xl border dark:border-slate-800 space-y-4">
                    <div className="flex items-center justify-between border-b pb-2">
                      <p className="font-black text-slate-800 dark:text-white">
                        {selectedQId === "new" ? "Configure New Linked DI Question" : "Modify Question Parameters"}
                      </p>
                      <button 
                        onClick={() => {
                          setSelectedQId(null);
                          setDraftQuestion(null);
                        }}
                        className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
                      >
                        Cancel Question Edit
                      </button>
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                      <div className="space-y-1">
                        <label className="font-bold text-slate-600">Marks value</label>
                        <input 
                          type="number" step="0.5" value={draftQuestion.marks}
                          onChange={(e) => setDraftQuestion({ ...draftQuestion, marks: parseFloat(e.target.value) || 2 })}
                          className="w-full p-2 border rounded-lg bg-white dark:bg-slate-900"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="font-bold text-slate-600">Negative Marks</label>
                        <input 
                          type="number" step="0.1" value={draftQuestion.negativeMarks}
                          onChange={(e) => setDraftQuestion({ ...draftQuestion, negativeMarks: parseFloat(e.target.value) || 0.5 })}
                          className="w-full p-2 border rounded-lg bg-white dark:bg-slate-900"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="font-bold text-slate-600">Difficulty Grade</label>
                        <select 
                          value={draftQuestion.difficulty}
                          onChange={(e) => setDraftQuestion({ ...draftQuestion, difficulty: e.target.value as any })}
                          className="w-full p-2 border rounded-lg bg-white dark:bg-slate-900 cursor-pointer"
                        >
                          <option value="Easy">Easy</option>
                          <option value="Medium">Medium</option>
                          <option value="Hard">Hard</option>
                        </select>
                      </div>
                    </div>

                    {/* Bilingual Question text content */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center justify-between">
                          <label className="font-bold text-slate-600">Question EN (English)</label>
                          <div className="flex gap-1">
                            <button onClick={() => handleToolbarAction("bold", "questionEn")} className="px-1 bg-white hover:bg-slate-200 rounded border font-bold text-[9px]">B</button>
                            <button onClick={() => handleToolbarAction("italic", "questionEn")} className="px-1 bg-white hover:bg-slate-200 rounded border italic text-[9px]">I</button>
                            <button onClick={() => handleToolbarAction("fraction", "questionEn")} className="px-1 bg-white hover:bg-slate-200 rounded border text-[9px]">{"$$\\frac{a}{b}$$"}</button>
                            <button onClick={() => handleToolbarAction("sqrt", "questionEn")} className="px-1 bg-white hover:bg-slate-200 rounded border text-[9px]">{"$$\\sqrt{x}$$"}</button>
                          </div>
                        </div>
                        <textarea 
                          ref={questionEnRef}
                          value={draftQuestion.titleEn}
                          onChange={(e) => setDraftQuestion({ ...draftQuestion, titleEn: e.target.value })}
                          rows={3} className="w-full p-2 border rounded-lg font-mono text-xs bg-white dark:bg-slate-900"
                          placeholder="What is the ratio between profit in 2021 and expenditure in 2022?"
                        />
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center justify-between">
                          <label className="font-bold text-slate-600">प्रश्न HI (हिंदी)</label>
                          <div className="flex gap-1">
                            <button onClick={() => handleToolbarAction("bold", "questionHi")} className="px-1 bg-white hover:bg-slate-200 rounded border font-bold text-[9px]">B</button>
                            <button onClick={() => handleToolbarAction("italic", "questionHi")} className="px-1 bg-white hover:bg-slate-200 rounded border italic text-[9px]">I</button>
                            <button onClick={() => handleToolbarAction("fraction", "questionHi")} className="px-1 bg-white hover:bg-slate-200 rounded border text-[9px]">{"$$\\frac{a}{b}$$"}</button>
                            <button onClick={() => handleToolbarAction("sqrt", "questionHi")} className="px-1 bg-white hover:bg-slate-200 rounded border text-[9px]">{"$$\\sqrt{x}$$"}</button>
                          </div>
                        </div>
                        <textarea 
                          ref={questionHiRef}
                          value={draftQuestion.titleHi}
                          onChange={(e) => setDraftQuestion({ ...draftQuestion, titleHi: e.target.value })}
                          rows={3} className="w-full p-2 border rounded-lg font-mono text-xs bg-white dark:bg-slate-900"
                          placeholder="2021 में लाभ और 2022 में व्यय के बीच का अनुपात क्या है?"
                        />
                      </div>
                    </div>

                    {/* Options (Bilingual EN/HI pairs) */}
                    <div className="space-y-2.5">
                      <p className="font-extrabold text-slate-700 dark:text-slate-300">Option Choices (Bilingual mapping)</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {[0, 1, 2, 3].map(optIdx => (
                          <div key={optIdx} className="p-3 bg-white dark:bg-slate-900 border rounded-xl space-y-1.5 relative">
                            <span className="font-black text-indigo-600 absolute top-2.5 left-3">
                              {String.fromCharCode(65 + optIdx)}.
                            </span>
                            <div className="pl-6 space-y-1">
                              <input 
                                type="text" placeholder="Option text (English)"
                                value={draftQuestion!.optionsEn[optIdx] || ""}
                                onChange={(e) => {
                                  const opts = [...draftQuestion!.optionsEn];
                                  opts[optIdx] = e.target.value;
                                  setDraftQuestion({ ...draftQuestion!, optionsEn: opts });
                                }}
                                className="w-full p-1 border text-xs rounded"
                              />
                              <input 
                                type="text" placeholder="विकल्प पाठ (हिंदी)"
                                value={draftQuestion!.optionsHi[optIdx] || ""}
                                onChange={(e) => {
                                  const opts = [...draftQuestion!.optionsHi];
                                  opts[optIdx] = e.target.value;
                                  setDraftQuestion({ ...draftQuestion!, optionsHi: opts });
                                }}
                                className="w-full p-1 border text-xs rounded"
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Correct Choice */}
                    <div className="p-3 bg-white dark:bg-slate-900 border rounded-xl">
                      <label className="font-extrabold text-slate-700 dark:text-slate-300">Mark Correct Answer Index</label>
                      <select 
                        value={draftQuestion.correctAnswer}
                        onChange={(e) => setDraftQuestion({ ...draftQuestion, correctAnswer: parseInt(e.target.value) })}
                        className="w-full p-2 border rounded-lg bg-slate-50 cursor-pointer"
                      >
                        <option value={0}>Option A</option>
                        <option value={1}>Option B</option>
                        <option value={2}>Option C</option>
                        <option value={3}>Option D</option>
                      </select>
                    </div>

                    {/* Explanations (Bilingual) */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="font-bold text-slate-600">Explanation / Answer Steps (English)</label>
                        <textarea 
                          value={draftQuestion.explanationEn}
                          onChange={(e) => setDraftQuestion({ ...draftQuestion, explanationEn: e.target.value })}
                          rows={2} className="w-full p-2 border rounded-lg text-xs"
                          placeholder="Explain step by step calculating profit percentage..."
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="font-bold text-slate-600">समाधान और विवरण (हिंदी)</label>
                        <textarea 
                          value={draftQuestion.explanationHi}
                          onChange={(e) => setDraftQuestion({ ...draftQuestion, explanationHi: e.target.value })}
                          rows={2} className="w-full p-2 border rounded-lg text-xs"
                          placeholder="चरण-दर-चरण समाधान समझाएं..."
                        />
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button 
                        onClick={handleSaveDraftQuestion}
                        className="px-4 py-2 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 cursor-pointer"
                      >
                        Apply Question to Set
                      </button>
                      <button 
                        onClick={() => {
                          setSelectedQId(null);
                          setDraftQuestion(null);
                        }}
                        className="px-4 py-2 bg-slate-100 text-slate-600 rounded-xl font-bold hover:bg-slate-200 cursor-pointer"
                      >
                        Discard Changes
                      </button>
                    </div>
                  </div>
                )
              )}
            </div>
          )}

          {/* TAB 4: REAL-TIME STUDENT PREVIEW */}
          {editorTab === "preview" && (
            <div className="space-y-4 animate-fade-in">
              <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-1.5 text-indigo-600 font-extrabold">
                  <Info className="h-4.5 w-4.5" />
                  <span>Student View Simulation Sandbox</span>
                </div>
                <div className="flex items-center flex-wrap gap-2">
                  <button 
                    onClick={() => setPreviewLang(previewLang === "en" ? "hi" : "en")}
                    className="px-3 py-1 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 font-bold rounded"
                  >
                    Translate Interface ({previewLang === "en" ? "EN" : "हिंदी"})
                  </button>
                  <button 
                    onClick={() => setZoomLevel(Math.max(50, zoomLevel - 10))}
                    className="p-1.5 bg-slate-100 hover:bg-slate-200 rounded cursor-pointer"
                    title="Zoom Out"
                  >
                    <ZoomOut className="h-4 w-4" />
                  </button>
                  <span className="font-mono font-bold">{zoomLevel}%</span>
                  <button 
                    onClick={() => setZoomLevel(Math.min(200, zoomLevel + 10))}
                    className="p-1.5 bg-slate-100 hover:bg-slate-200 rounded cursor-pointer"
                    title="Zoom In"
                  >
                    <ZoomIn className="h-4 w-4" />
                  </button>
                  <button 
                    onClick={() => setIsFullscreen(!isFullscreen)}
                    className="p-1.5 bg-slate-100 hover:bg-slate-200 rounded cursor-pointer"
                    title="Toggle Fullscreen"
                  >
                    {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {/* Student Iframe Mock Window */}
              <div 
                className={`grid grid-cols-1 lg:grid-cols-12 gap-4 bg-slate-100 dark:bg-slate-950 p-4 border rounded-3xl overflow-hidden transition-all ${
                  isFullscreen ? "fixed inset-0 z-50 p-6 h-screen w-screen" : "min-h-[500px]"
                }`}
                style={{ fontSize: `${zoomLevel}%` }}
              >
                {/* Left Side: Infographics and Directions */}
                <div className="lg:col-span-7 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/50 dark:border-slate-800 shadow-sm overflow-y-auto space-y-4 max-h-[600px]">
                  <div className="flex items-center justify-between border-b pb-2">
                    <span className="font-extrabold text-slate-500 uppercase tracking-wide">DI Scenario Block</span>
                    <span className="px-2 py-0.5 bg-rose-50 text-rose-600 font-black rounded text-[10px] tracking-wider uppercase">
                      Exam Medium Mode
                    </span>
                  </div>

                  {/* Bilingual Passage */}
                  <div className="prose prose-sm dark:prose-invert max-w-none text-slate-800 dark:text-slate-300">
                    <div dangerouslySetInnerHTML={{ __html: previewLang === "en" ? activeSet.passageEn : activeSet.passageHi }} />
                  </div>

                  {/* Graphic Display Layer */}
                  {activeSet.imageUrl && (
                    <div className="p-3 border bg-white dark:bg-slate-950 rounded-2xl">
                      <img src={activeSet.imageUrl} alt="Infographic linked" className="mx-auto max-h-80 object-contain rounded-lg" />
                    </div>
                  )}

                  {/* If Chart DI */}
                  {activeSet.type !== "table" && activeSet.type !== "missing" && activeSet.type !== "caselet" && activeSet.type !== "data-sufficiency" && activeSet.type !== "arithmetic" && activeSet.chartConfig && (
                    <div className="p-4 border dark:border-slate-800 bg-white dark:bg-slate-950 rounded-2xl h-80 relative">
                      {renderChart(activeSet)}
                    </div>
                  )}

                  {/* If Table DI */}
                  {(activeSet.type === "table" || activeSet.type === "missing") && activeSet.tableConfig && (
                    <div className="overflow-x-auto border dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-950">
                      <table className="w-full text-center border-collapse text-xs">
                        <thead>
                          <tr className="bg-slate-100 dark:bg-slate-800 border-b">
                            {activeSet.tableConfig.headers.map((h, idx) => (
                              <th key={idx} className="p-3 border-l font-black text-slate-800 dark:text-white">
                                {h}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {activeSet.tableConfig.rows.map((row, rIdx) => (
                            <tr key={rIdx} className="border-b last:border-b-0 hover:bg-slate-50 dark:hover:bg-slate-900/60 font-semibold">
                              {row.map((cell, cIdx) => {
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
                </div>

                {/* Right Side: Interactive Linked Questions */}
                <div className="lg:col-span-5 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/50 dark:border-slate-800 shadow-sm flex flex-col justify-between max-h-[600px] overflow-y-auto">
                  
                  {activeSet.questions.length === 0 ? (
                    <div className="p-12 text-center text-slate-400">
                      <p className="font-bold">No linked questions loaded for this DI set.</p>
                      <p className="text-[10px] mt-1">Please map linked questions in Tab 3 first.</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {/* Section Title */}
                      <div className="flex items-center justify-between border-b pb-2">
                        <span className="font-black text-indigo-600 uppercase tracking-wider text-[10px]">
                          SBI PO Style Linked Set
                        </span>
                        <div className="flex gap-1">
                          {activeSet.questions.map((_, idx) => (
                            <button
                              key={idx}
                              onClick={() => setSelectedPreviewQIdx(idx)}
                              className={`h-6 w-6 rounded-full font-bold text-xs flex items-center justify-center transition cursor-pointer ${
                                selectedPreviewQIdx === idx 
                                  ? "bg-indigo-600 text-white shadow-sm" 
                                  : "bg-slate-100 dark:bg-slate-800 text-slate-600 hover:bg-slate-200"
                              }`}
                            >
                              {idx + 1}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Display Selected question */}
                      {activeSet.questions[selectedPreviewQIdx] && (
                        <div className="space-y-4">
                          <div className="flex items-center justify-between text-[10px]">
                            <span className="font-bold text-slate-400">Question {selectedPreviewQIdx + 1} of {activeSet.questions.length}</span>
                            <span className="bg-indigo-50 dark:bg-indigo-950 text-indigo-600 px-2 py-0.5 rounded font-bold">
                              Marks: {activeSet.questions[selectedPreviewQIdx].marks} | Neg: {activeSet.questions[selectedPreviewQIdx].negativeMarks}
                            </span>
                          </div>

                          <div className="prose prose-sm dark:prose-invert font-black text-slate-800 dark:text-slate-100 text-sm leading-relaxed">
                            <div dangerouslySetInnerHTML={{ __html: previewLang === "en" ? activeSet.questions[selectedPreviewQIdx].titleEn : activeSet.questions[selectedPreviewQIdx].titleHi }} />
                          </div>

                          {/* Choices */}
                          <div className="space-y-2">
                            {(previewLang === "en" ? activeSet.questions[selectedPreviewQIdx].optionsEn : activeSet.questions[selectedPreviewQIdx].optionsHi).map((choice, cIdx) => (
                              <label 
                                key={cIdx}
                                className="flex items-center gap-3 p-3 bg-slate-50 hover:bg-slate-100 dark:bg-slate-950 dark:hover:bg-slate-900 border rounded-2xl cursor-pointer transition select-none"
                              >
                                <span className="h-6 w-6 rounded-full border bg-white flex items-center justify-center font-bold text-indigo-600 text-[10px]">
                                  {String.fromCharCode(65 + cIdx)}
                                </span>
                                <span className="font-bold text-xs text-slate-700 dark:text-slate-300">
                                  {choice}
                                </span>
                              </label>
                            ))}
                          </div>

                          {/* Reveal Answer Solution Section */}
                          <div className="bg-emerald-50/40 dark:bg-emerald-950/15 p-4 rounded-2xl border border-emerald-500/15 space-y-2">
                            <h5 className="font-extrabold text-emerald-800 dark:text-emerald-400 flex items-center gap-1 text-[11px]">
                              <Check className="h-4 w-4" />
                              <span>Correct Option: Option {String.fromCharCode(65 + activeSet.questions[selectedPreviewQIdx].correctAnswer)}</span>
                            </h5>
                            <div className="text-[10px] text-slate-600 dark:text-slate-400 leading-relaxed font-semibold">
                              <span className="font-bold">Step-by-step Solution:</span>
                              <div dangerouslySetInnerHTML={{ __html: previewLang === "en" ? activeSet.questions[selectedPreviewQIdx].explanationEn : activeSet.questions[selectedPreviewQIdx].explanationHi }} />
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Nav links */}
                  <div className="mt-4 pt-3 border-t flex items-center justify-between">
                    <button
                      onClick={() => setSelectedPreviewQIdx(Math.max(0, selectedPreviewQIdx - 1))}
                      disabled={selectedPreviewQIdx === 0}
                      className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 text-slate-600 rounded font-black disabled:opacity-50 cursor-pointer"
                    >
                      &larr; Prev Linked
                    </button>
                    <span className="text-slate-400 font-bold text-[10px]">Bilingual Screen</span>
                    <button
                      onClick={() => setSelectedPreviewQIdx(Math.min(activeSet.questions.length - 1, selectedPreviewQIdx + 1))}
                      disabled={selectedPreviewQIdx === activeSet.questions.length - 1}
                      className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 text-slate-600 rounded font-black disabled:opacity-50 cursor-pointer"
                    >
                      Next Linked &rarr;
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* CSV IMPORT MODAL */}
      {showCsvImportModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-fade-in text-xs">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-lg w-full p-6 shadow-xl border border-slate-100 dark:border-slate-800 space-y-4">
            <div className="flex items-center justify-between border-b pb-2">
              <h4 className="font-extrabold text-slate-800 dark:text-slate-100 text-sm flex items-center gap-1">
                <FileSpreadsheet className="h-4.5 w-4.5 text-indigo-500" />
                <span>Import Table from Excel or CSV</span>
              </h4>
              <button onClick={() => setShowCsvImportModal(false)} className="text-slate-400 hover:text-slate-600 font-bold">X</button>
            </div>
            
            <p className="text-slate-500 text-[10px]">
              Copy the table data in Excel or Google Sheets, or copy standard comma-separated lines (CSV) and paste them directly in the window below:
            </p>

            <textarea 
              value={csvPasteData}
              onChange={(e) => setCsvPasteData(e.target.value)}
              rows={8}
              placeholder="Header 1, Header 2, Header 3&#10;General, 1200, 850&#10;OBC, 950, 610"
              className="w-full p-3 font-mono rounded-xl border bg-slate-50 dark:bg-slate-950 text-xs text-slate-800 dark:text-slate-200"
            />

            <div className="flex gap-2 justify-end">
              <button 
                onClick={handleImportCsvPaste}
                className="px-4 py-2 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 cursor-pointer"
              >
                Parse & Import Data
              </button>
              <button 
                onClick={() => setShowCsvImportModal(false)}
                className="px-4 py-2 bg-slate-100 text-slate-600 rounded-xl font-bold hover:bg-slate-200 cursor-pointer"
              >
                Discard
              </button>
            </div>
          </div>
        </div>
      )}

      {/* JSON IMPORT MODAL */}
      {showJsonImportModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-fade-in text-xs">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-lg w-full p-6 shadow-xl border border-slate-100 dark:border-slate-800 space-y-4">
            <div className="flex items-center justify-between border-b pb-2">
              <h4 className="font-extrabold text-slate-800 dark:text-slate-100 text-sm flex items-center gap-1.5">
                <Upload className="h-4.5 w-4.5 text-indigo-500" />
                <span>Import DI Set from exported JSON</span>
              </h4>
              <button onClick={() => setShowJsonImportModal(false)} className="text-slate-400 hover:text-slate-600 font-bold">X</button>
            </div>

            <textarea 
              value={importJsonStr}
              onChange={(e) => setImportJsonStr(e.target.value)}
              rows={10}
              placeholder="Paste exported DI set JSON text here..."
              className="w-full p-3 font-mono rounded-xl border bg-slate-50 dark:bg-slate-950 text-xs text-slate-800 dark:text-slate-200"
            />

            <div className="flex gap-2 justify-end">
              <button 
                onClick={handleImportJson}
                className="px-4 py-2 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 cursor-pointer"
              >
                Verify & Import Set
              </button>
              <button 
                onClick={() => setShowJsonImportModal(false)}
                className="px-4 py-2 bg-slate-100 text-slate-600 rounded-xl font-bold hover:bg-slate-200 cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
