import React, { useState, useEffect, useRef } from "react";
import { 
  Plus, Trash, ArrowUp, ArrowDown, Eye, Save, FileJson, FileText, 
  FileSpreadsheet, Sparkles, RefreshCw, Settings, Type as TypeIcon, 
  HelpCircle, Image as ImageIcon, Table as TableIcon, BarChart2, 
  Activity, Grid, Edit3, Square, Circle, ArrowRight, Check, BookOpen, 
  Award, Download, Upload, Monitor, Tablet, Smartphone, Undo2, 
  Redo2, Scissors, Type, Lock, HelpCircle as HelpIcon, Languages,
  Info, AlertTriangle, CheckSquare
} from "lucide-react";
import { MathRenderer } from "./MathRenderer";
import { useApp } from "../context/AppContext";

// Types
export type QuestionType = 
  | "MCQ" 
  | "MultiCorrect" 
  | "Numerical" 
  | "FillBlank" 
  | "Matching" 
  | "Rearrangement" 
  | "DragDrop" 
  | "CaseStudy" 
  | "ReadingComp" 
  | "DataInterpretation" 
  | "DataSufficiency";

export interface CanvasBlock {
  id: string;
  type: "text" | "instructions" | "image" | "table" | "chart" | "formula" | "shape";
  contentEn: string;
  contentHi: string;
  alignment: "left" | "center" | "right";
  fontSize: "sm" | "base" | "lg" | "xl" | "2xl";
  meta?: any; // Config for table, chart, image, shape, etc.
}

interface VersionHistoryItem {
  id: string;
  timestamp: string;
  label: string;
  blocks: CanvasBlock[];
  questionType: QuestionType;
}

export const VisualQuestionDesigner: React.FC = () => {
  const { saveDISet, diSets, saveTest, tests, addActivityLog } = useApp();

  // Core designer states
  const [questionType, setQuestionType] = useState<QuestionType>("MCQ");
  const [blocks, setBlocks] = useState<CanvasBlock[]>([
    {
      id: "b1",
      type: "text",
      contentEn: "Given below is the data showing the production of fertilizers (in lakh tonnes) by a company over the years from 2011 to 2015. Study the data carefully and answer the question.",
      contentHi: "नीचे दिया गया डेटा 2011 से 2015 तक के वर्षों में एक कंपनी द्वारा उर्वरकों के उत्पादन (लाख टन में) को दर्शाता है। डेटा का ध्यानपूर्वक अध्ययन करें और प्रश्न का उत्तर दें।",
      alignment: "left",
      fontSize: "base"
    }
  ]);

  // Answer Options State (adapts to question type)
  const [optionsEn, setOptionsEn] = useState<string[]>(["Option A", "Option B", "Option C", "Option D"]);
  const [optionsHi, setOptionsHi] = useState<string[]>(["विकल्प A", "विकल्प B", "विकल्प C", "विकल्प D"]);
  const [correctAnswer, setCorrectAnswer] = useState<number>(0); // MCQ correct index
  const [correctAnswers, setCorrectAnswers] = useState<number[]>([0]); // MultiCorrect correct indices
  const [correctNumerical, setCorrectNumerical] = useState<string>("45.5"); // Numerical target
  const [numericalRange, setNumericalRange] = useState<{ min: string; max: string }>({ min: "45.0", max: "46.0" });
  const [fillBlanksAnswers, setFillBlanksAnswers] = useState<string[]>(["increase", "decrease"]);
  const [matchingPairs, setMatchingPairs] = useState<{ left: string; right: string }[]>([
    { left: "Year 2011", right: "45 Lakh Tonnes" },
    { left: "Year 2012", right: "52 Lakh Tonnes" },
    { left: "Year 2013", right: "48 Lakh Tonnes" }
  ]);
  const [rearrangementItems, setRearrangementItems] = useState<string[]>([
    "Statement A: The company started production in 2011.",
    "Statement B: In 2012, the production grew by 15%.",
    "Statement C: There was a drop in production in 2013.",
    "Statement D: Production recovered and reached its peak in 2015."
  ]);

  // Common Question Settings
  const [subject, setSubject] = useState<string>("Quantitative Aptitude");
  const [topic, setTopic] = useState<string>("Data Interpretation");
  const [difficulty, setDifficulty] = useState<"Easy" | "Medium" | "Hard">("Medium");
  const [marks, setMarks] = useState<number>(1);
  const [negativeMarks, setNegativeMarks] = useState<number>(0.25);
  const [explanationEn, setExplanationEn] = useState<string>("");
  const [explanationHi, setExplanationHi] = useState<string>("");

  // Editor Workspace states
  const [activeBlockId, setActiveBlockId] = useState<string | null>("b1");
  const [previewMode, setPreviewMode] = useState<"desktop" | "tablet" | "mobile">("desktop");
  const [autoSaveActive, setAutoSaveActive] = useState<boolean>(true);
  const [lastSaved, setLastSaved] = useState<string>("Never");
  const [versionHistory, setVersionHistory] = useState<VersionHistoryItem[]>([]);
  const [activeTab, setActiveTab] = useState<"blocks" | "templates" | "history">("blocks");

  // AI Assistant states
  const [aiPrompt, setAiPrompt] = useState<string>("");
  const [aiGenerating, setAiGenerating] = useState<boolean>(false);
  const [aiResult, setAiResult] = useState<any>(null);
  const [aiNotification, setAiNotification] = useState<string>("");

  // Active inputs / focus elements for formula bar insertion
  const [focusedInputId, setFocusedInputId] = useState<{ blockId: string; field: "en" | "hi" } | null>(null);

  // Auto Save timer
  useEffect(() => {
    if (!autoSaveActive) return;
    const interval = setInterval(() => {
      saveDraftSnapshot("Auto Save");
    }, 30000);
    return () => clearInterval(interval);
  }, [autoSaveActive, blocks, questionType, optionsEn, optionsHi, correctAnswer, correctAnswers, correctNumerical, fillBlanksAnswers, matchingPairs, rearrangementItems]);

  // Save snapshot to local storage & version stack
  const saveDraftSnapshot = (label: string = "Manual Snapshot") => {
    const timestamp = new Date().toLocaleTimeString();
    const snapshot: VersionHistoryItem = {
      id: "v-" + Date.now(),
      timestamp,
      label,
      blocks: JSON.parse(JSON.stringify(blocks)),
      questionType
    };

    setVersionHistory(prev => [snapshot, ...prev].slice(0, 15)); // Keep last 15 versions
    localStorage.setItem("mw_designer_blocks", JSON.stringify(blocks));
    localStorage.setItem("mw_designer_type", questionType);
    setLastSaved(timestamp);
    
    // Add activity log
    addActivityLog(`Visual Question Designer: Saved snapshot "${label}" at ${timestamp}`);
  };

  // Restore snapshot
  const restoreSnapshot = (item: VersionHistoryItem) => {
    setBlocks(item.blocks);
    setQuestionType(item.questionType);
    setAiNotification(`Restored version from ${item.timestamp} (${item.label})`);
    setTimeout(() => setAiNotification(""), 3000);
  };

  // Import local storage if exists
  useEffect(() => {
    const savedBlocks = localStorage.getItem("mw_designer_blocks");
    const savedType = localStorage.getItem("mw_designer_type");
    if (savedBlocks) {
      try {
        setBlocks(JSON.parse(savedBlocks));
      } catch (e) {}
    }
    if (savedType) {
      setQuestionType(savedType as QuestionType);
    }
  }, []);

  // Add Blocks
  const addBlock = (type: CanvasBlock["type"]) => {
    const newId = "b-" + Date.now();
    let newBlock: CanvasBlock = {
      id: newId,
      type,
      contentEn: "",
      contentHi: "",
      alignment: "left",
      fontSize: "base"
    };

    // Specific Block setups
    if (type === "instructions") {
      newBlock.contentEn = "Instructions: Read the data carefully and select the correct alternative.";
      newBlock.contentHi = "निर्देश: डेटा को ध्यानपूर्वक पढ़ें और सही विकल्प का चयन करें।";
    } else if (type === "formula") {
      newBlock.contentEn = "$$\\bar{x} = \\frac{\\sum_{i=1}^{n} x_i}{n}$$";
      newBlock.contentHi = "$$\\bar{x} = \\frac{\\sum_{i=1}^{n} x_i}{n}$$";
    } else if (type === "table") {
      newBlock.meta = {
        headers: ["Year", "Production (Lakh Tonnes)", "Growth %"],
        rows: [
          [{ value: "2011" }, { value: "45" }, { value: "-" }],
          [{ value: "2012" }, { value: "52" }, { value: "15.5%" }],
          [{ value: "2013" }, { value: "48" }, { value: "-7.6%" }],
          [{ value: "2014" }, { value: "60" }, { value: "25.0%" }],
          [{ value: "2015" }, { value: "65" }, { value: "8.3%" }]
        ]
      };
    } else if (type === "chart") {
      newBlock.meta = {
        chartType: "bar",
        title: "Fertilizer Production Performance",
        xAxisName: "Year",
        yAxisName: "Lakh Tonnes",
        labels: ["2011", "2012", "2013", "2014", "2015"],
        datasets: [
          {
            label: "Production",
            data: [45, 52, 48, 60, 65],
            color: "#6366f1"
          }
        ],
        showGrid: true,
        showLegend: true,
        unit: "Lakh Tonnes",
        fontSize: 12
      };
    } else if (type === "image") {
      newBlock.meta = {
        url: "https://images.unsplash.com/photo-1543286386-7a39e2d97dbc?auto=format&fit=crop&w=800&q=80",
        rotation: 0,
        scale: 100,
        annotations: [] as any[]
      };
    }

    setBlocks(prev => [...prev, newBlock]);
    setActiveBlockId(newId);
  };

  // Move Block
  const moveBlock = (index: number, direction: "up" | "down") => {
    if (direction === "up" && index === 0) return;
    if (direction === "down" && index === blocks.length - 1) return;

    const newBlocks = [...blocks];
    const targetIdx = direction === "up" ? index - 1 : index + 1;
    const temp = newBlocks[index];
    newBlocks[index] = newBlocks[targetIdx];
    newBlocks[targetIdx] = temp;
    setBlocks(newBlocks);
  };

  // Remove Block
  const removeBlock = (id: string) => {
    setBlocks(prev => prev.filter(b => b.id !== id));
    if (activeBlockId === id) setActiveBlockId(null);
  };

  // Update block properties
  const updateBlock = (id: string, updates: Partial<CanvasBlock>) => {
    setBlocks(prev => prev.map(b => b.id === id ? { ...b, ...updates } : b));
  };

  // Formula Insertion Bar Functions
  const insertFormula = (formula: string) => {
    if (!focusedInputId) return;
    const { blockId, field } = focusedInputId;
    const targetBlock = blocks.find(b => b.id === blockId);
    if (!targetBlock) return;

    const oldText = field === "en" ? targetBlock.contentEn : targetBlock.contentHi;
    const newText = oldText + " " + formula + " ";

    updateBlock(blockId, {
      [field === "en" ? "contentEn" : "contentHi"]: newText
    });
  };

  // Interactive Table Builders
  const handleTableCellChange = (blockId: string, rIdx: number, cIdx: number, val: string) => {
    const block = blocks.find(b => b.id === blockId);
    if (!block || !block.meta || !block.meta.rows) return;

    const newRows = [...block.meta.rows];
    newRows[rIdx][cIdx].value = val;
    
    updateBlock(blockId, {
      meta: {
        ...block.meta,
        rows: newRows
      }
    });
  };

  const handleTableColumnMerge = (blockId: string, rIdx: number, cIdx: number) => {
    const block = blocks.find(b => b.id === blockId);
    if (!block || !block.meta || !block.meta.rows) return;

    const newRows = JSON.parse(JSON.stringify(block.meta.rows));
    if (cIdx < block.meta.headers.length - 1) {
      newRows[rIdx][cIdx].colSpan = (newRows[rIdx][cIdx].colSpan || 1) + 1;
      newRows[rIdx][cIdx + 1].isMerged = true;
      updateBlock(blockId, { meta: { ...block.meta, rows: newRows } });
    }
  };

  const handleTableSplitCell = (blockId: string, rIdx: number, cIdx: number) => {
    const block = blocks.find(b => b.id === blockId);
    if (!block || !block.meta || !block.meta.rows) return;

    const newRows = JSON.parse(JSON.stringify(block.meta.rows));
    newRows[rIdx].forEach((cell: any) => {
      cell.colSpan = 1;
      cell.rowSpan = 1;
      cell.isMerged = false;
    });
    updateBlock(blockId, { meta: { ...block.meta, rows: newRows } });
  };

  const handleTableHeaderChange = (blockId: string, idx: number, val: string) => {
    const block = blocks.find(b => b.id === blockId);
    if (!block || !block.meta) return;

    const newHeaders = [...block.meta.headers];
    newHeaders[idx] = val;
    updateBlock(blockId, { meta: { ...block.meta, headers: newHeaders } });
  };

  const addTableRow = (blockId: string) => {
    const block = blocks.find(b => b.id === blockId);
    if (!block || !block.meta) return;

    const colsCount = block.meta.headers.length;
    const newRow = Array.from({ length: colsCount }, () => ({ value: "" }));
    updateBlock(blockId, {
      meta: {
        ...block.meta,
        rows: [...block.meta.rows, newRow]
      }
    });
  };

  const addTableColumn = (blockId: string) => {
    const block = blocks.find(b => b.id === blockId);
    if (!block || !block.meta) return;

    const newHeaders = [...block.meta.headers, `Header ${block.meta.headers.length + 1}`];
    const newRows = block.meta.rows.map((row: any[]) => [...row, { value: "" }]);
    updateBlock(blockId, {
      meta: {
        ...block.meta,
        headers: newHeaders,
        rows: newRows
      }
    });
  };

  // Import CSV paste logic
  const [csvInput, setCsvInput] = useState<string>("");
  const [showCsvImport, setShowCsvImport] = useState<boolean>(false);

  const handleCsvImport = (blockId: string) => {
    if (!csvInput.trim()) return;
    const lines = csvInput.trim().split("\n");
    if (lines.length === 0) return;

    const headers = lines[0].split(",").map(h => h.trim());
    const rows = lines.slice(1).map(line => 
      line.split(",").map(cell => ({ value: cell.trim() }))
    );

    updateBlock(blockId, {
      meta: {
        headers,
        rows
      }
    });
    setShowCsvImport(false);
    setCsvInput("");
  };

  // Chart configuration updater
  const updateChartMeta = (blockId: string, key: string, val: any) => {
    const block = blocks.find(b => b.id === blockId);
    if (!block || !block.meta) return;

    updateBlock(blockId, {
      meta: {
        ...block.meta,
        [key]: val
      }
    });
  };

  const handleChartDataChange = (blockId: string, idx: number, val: number) => {
    const block = blocks.find(b => b.id === blockId);
    if (!block || !block.meta) return;

    const newDatasets = JSON.parse(JSON.stringify(block.meta.datasets));
    newDatasets[0].data[idx] = Number(val);
    updateBlock(blockId, {
      meta: {
        ...block.meta,
        datasets: newDatasets
      }
    });
  };

  const handleChartLabelChange = (blockId: string, idx: number, val: string) => {
    const block = blocks.find(b => b.id === blockId);
    if (!block || !block.meta) return;

    const newLabels = [...block.meta.labels];
    newLabels[idx] = val;
    updateBlock(blockId, {
      meta: {
        ...block.meta,
        labels: newLabels
      }
    });
  };

  const addChartDataPoint = (blockId: string) => {
    const block = blocks.find(b => b.id === blockId);
    if (!block || !block.meta) return;

    const nextLabel = `Category ${block.meta.labels.length + 1}`;
    const newLabels = [...block.meta.labels, nextLabel];
    const newDatasets = JSON.parse(JSON.stringify(block.meta.datasets));
    newDatasets[0].data.push(50);

    updateBlock(blockId, {
      meta: {
        ...block.meta,
        labels: newLabels,
        datasets: newDatasets
      }
    });
  };

  // Interactive Image Annotator (Highlight, Arrow, Shapes, Blur, Text over canvas)
  const [annotationType, setAnnotationType] = useState<"arrow" | "rect" | "circle" | "blur" | "text" | "none">("none");
  const [activeColor, setActiveColor] = useState<string>("#e11d48");
  const [annotText, setAnnotText] = useState<string>("");
  const imageContainerRef = useRef<HTMLDivElement>(null);

  const addImageAnnotation = (blockId: string, e: React.MouseEvent<HTMLDivElement>) => {
    if (annotationType === "none" || !imageContainerRef.current) return;
    const block = blocks.find(b => b.id === blockId);
    if (!block || !block.meta) return;

    const rect = imageContainerRef.current.getBoundingClientRect();
    const xPercent = Math.round(((e.clientX - rect.left) / rect.width) * 100);
    const yPercent = Math.round(((e.clientY - rect.top) / rect.height) * 100);

    const newAnnotation = {
      id: "ann-" + Date.now(),
      type: annotationType,
      x: xPercent,
      y: yPercent,
      w: annotationType === "text" ? 0 : 15,
      h: annotationType === "text" ? 0 : 8,
      color: activeColor,
      text: annotationType === "text" ? (annotText || "Annotated Label") : ""
    };

    updateBlock(blockId, {
      meta: {
        ...block.meta,
        annotations: [...(block.meta.annotations || []), newAnnotation]
      }
    });

    if (annotationType === "text") setAnnotText("");
  };

  const removeImageAnnotation = (blockId: string, annId: string) => {
    const block = blocks.find(b => b.id === blockId);
    if (!block || !block.meta) return;

    updateBlock(blockId, {
      meta: {
        ...block.meta,
        annotations: block.meta.annotations.filter((a: any) => a.id !== annId)
      }
    });
  };

  // AI Assistant Integrator
  const callAIAssistant = async (action: string) => {
    setAiGenerating(true);
    setAiNotification("Processing AI request...");

    const questionsList = tests.flatMap(t => t.questions.map(q => q.titleEn));

    try {
      let body: any = { action };

      if (action === "generate-question") {
        body.payload = {
          subject,
          topic,
          difficulty,
          type: questionType,
          context: blocks.map(b => b.contentEn).join("\n\n")
        };
      } else if (action === "generate-explanation") {
        body.payload = {
          questionEn: blocks.filter(b => b.type === "text").map(b => b.contentEn).join(" "),
          questionHi: blocks.filter(b => b.type === "text").map(b => b.contentHi).join(" "),
          optionsEn,
          optionsHi,
          correctAnswer
        };
      } else if (action === "generate-hint") {
        body.payload = {
          questionEn: blocks.filter(b => b.type === "text").map(b => b.contentEn).join(" ")
        };
      } else if (action === "translate") {
        const activeBlock = blocks.find(b => b.id === activeBlockId);
        body.payload = {
          text: activeBlock ? activeBlock.contentEn : "",
          direction: "en-to-hi"
        };
      } else if (action === "suggest-difficulty") {
        body.payload = {
          questionEn: blocks.filter(b => b.type === "text").map(b => b.contentEn).join(" "),
          optionsEn
        };
      } else if (action === "detect-duplicate") {
        body.payload = {
          questionText: blocks.filter(b => b.type === "text").map(b => b.contentEn).join(" "),
          existingQuestions: questionsList
        };
      }

      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });

      if (!res.ok) {
        throw new Error("AI Server returned error");
      }

      const data = await res.json();
      setAiResult(data);

      // Map response to designer fields
      if (action === "generate-question") {
        setBlocks([
          {
            id: "b-ai-q",
            type: "text",
            contentEn: data.titleEn || "",
            contentHi: data.titleHi || "",
            alignment: "left",
            fontSize: "base"
          }
        ]);
        if (data.optionsEn && data.optionsEn.length > 0) {
          setOptionsEn(data.optionsEn);
          setOptionsHi(data.optionsHi || []);
        }
        if (data.correctAnswer !== undefined) {
          setCorrectAnswer(data.correctAnswer);
        }
        if (data.explanationEn) {
          setExplanationEn(data.explanationEn);
          setExplanationHi(data.explanationHi || "");
        }
        setAiNotification("AI Question Generated successfully!");
      } else if (action === "generate-explanation") {
        setExplanationEn(data.explanationEn || "");
        setExplanationHi(data.explanationHi || "");
        setAiNotification("AI Explanation generated!");
      } else if (action === "generate-hint") {
        setExplanationEn(prev => prev + `\n\nHint: ${data.hintEn}`);
        setExplanationHi(prev => prev + `\n\nसंकेत: ${data.hintHi}`);
        setAiNotification("AI Hint appended!");
      } else if (action === "translate") {
        if (activeBlockId) {
          updateBlock(activeBlockId, { contentHi: data.translatedText });
          setAiNotification("Translation complete!");
        }
      } else if (action === "suggest-difficulty") {
        setDifficulty(data.difficulty || "Medium");
        setAiNotification(`AI suggested difficulty: ${data.difficulty}. Rationale: ${data.rationale}`);
      } else if (action === "detect-duplicate") {
        setAiNotification(`Duplicate Check: ${data.isDuplicate ? "❌ DUPLICATE DETECTED!" : "✅ UNIQUE QUESTION"}. Similarity confidence: ${data.confidence}%`);
      }

    } catch (err: any) {
      console.error(err);
      setAiNotification("AI Operation failed. Make sure GEMINI_API_KEY is configured.");
    } finally {
      setAiGenerating(false);
      setTimeout(() => setAiNotification(""), 6000);
    }
  };

  // Reusable Template library definitions
  const applyTemplate = (exam: string) => {
    let tBlocks: CanvasBlock[] = [];
    if (exam === "IBPS PO") {
      tBlocks = [
        {
          id: "b-ibps-1",
          type: "instructions",
          contentEn: "Directions (Q. 1-5): Study the following table carefully and answer the questions given below:",
          contentHi: "निर्देश (प्रश्न 1-5): निम्नलिखित तालिका का ध्यानपूर्वक अध्ययन करें और नीचे दिए गए प्रश्नों के उत्तर दें:",
          alignment: "left",
          fontSize: "base"
        },
        {
          id: "b-ibps-2",
          type: "text",
          contentEn: "The table represents the total number of candidates appeared and qualified in an exam from 5 states.",
          contentHi: "तालिका 5 राज्यों से एक परीक्षा में उपस्थित और योग्य होने वाले उम्मीदवारों की कुल संख्या को दर्शाती है।",
          alignment: "left",
          fontSize: "base"
        },
        {
          id: "b-ibps-3",
          type: "table",
          contentEn: "",
          contentHi: "",
          alignment: "center",
          fontSize: "base",
          meta: {
            headers: ["State", "Appeared Candidates", "Qualified Percentage (%)", "Ratio of Male:Female Qualified"],
            rows: [
              [{ value: "State A" }, { value: "12,000" }, { value: "35%" }, { value: "3:2" }],
              [{ value: "State B" }, { value: "15,000" }, { value: "40%" }, { value: "5:3" }],
              [{ value: "State C" }, { value: "8,500" }, { value: "48%" }, { value: "1:1" }],
              [{ value: "State D" }, { value: "20,000" }, { value: "30%" }, { value: "7:3" }],
              [{ value: "State E" }, { value: "10,000" }, { value: "45%" }, { value: "2:3" }]
            ]
          }
        },
        {
          id: "b-ibps-4",
          type: "text",
          contentEn: "What is the average number of candidates who qualified from State B, State C, and State E together?",
          contentHi: "राज्य B, राज्य C, और राज्य E से कुल मिलाकर योग्य घोषित उम्मीदवारों की औसत संख्या क्या है?",
          alignment: "left",
          fontSize: "base"
        }
      ];
      setOptionsEn(["4,680", "4,860", "4,120", "5,120"]);
      setOptionsHi(["4,680", "4,860", "4,120", "5,120"]);
      setCorrectAnswer(1);
      setSubject("Quantitative Aptitude");
      setTopic("Data Interpretation");
    } else if (exam === "CAT") {
      tBlocks = [
        {
          id: "b-cat-1",
          type: "text",
          contentEn: "A team of five players - A, B, C, D, and E participated in a sports quiz. Let the scores of A, B, C, D, E be denoted by variables in algebraic sequence. Find the value of critical difference.",
          contentHi: "पांच खिलाड़ियों - A, B, C, D, और E की एक टीम ने खेल प्रश्नोत्तरी में भाग लिया। मान लें कि A, B, C, D, E के स्कोर बीजगणितीय अनुक्रम में चर द्वारा निरूपित किए जाते हैं। महत्वपूर्ण अंतर का मान ज्ञात कीजिए।",
          alignment: "left",
          fontSize: "base"
        },
        {
          id: "b-cat-2",
          type: "formula",
          contentEn: "$$x^2 - 12x + 35 = 0 \\quad \\text{and} \\quad y^2 - 18y + 77 = 0$$",
          contentHi: "$$x^2 - 12x + 35 = 0 \\quad \\text{and} \\quad y^2 - 18y + 77 = 0$$",
          alignment: "center",
          fontSize: "lg"
        }
      ];
      setQuestionType("Numerical");
      setCorrectNumerical("12");
      setSubject("Quantitative Aptitude");
      setTopic("Algebra");
    } else if (exam === "UPSC") {
      tBlocks = [
        {
          id: "b-upsc-1",
          type: "text",
          contentEn: "Consider the following statements regarding Indian economy: \n1. Gross Domestic Product growth is constantly rising in the last decade. \n2. The debt-to-GDP ratio has stayed strictly stable. \nWhich of the statements given above is/are correct?",
          contentHi: "भारतीय अर्थव्यवस्था के संबंध में निम्नलिखित कथनों पर विचार करें:\n1. पिछले दशक में सकल घरेलू उत्पाद की वृद्धि लगातार बढ़ रही है।\n2. ऋण-से-जीडीपी अनुपात कड़ाई से स्थिर रहा है।\nऊपर दिए गए कथनों में से कौन सा/से सही है/हैं?",
          alignment: "left",
          fontSize: "base"
        }
      ];
      setOptionsEn(["1 only", "2 only", "Both 1 and 2", "Neither 1 nor 2"]);
      setOptionsHi(["केवल 1", "केवल 2", "दोनों 1 और 2", "न तो 1 और न ही 2"]);
      setCorrectAnswer(3);
      setSubject("General Studies");
      setTopic("Economy");
    } else if (exam === "SSC CGL") {
      tBlocks = [
        {
          id: "b-ssc-1",
          type: "text",
          contentEn: "In the triangle $$\\triangle ABC$$, the angle bisector of $$\\angle A$$ meets $$BC$$ at $$D$$. If $$AB = 12\\text{ cm}$$, $$AC = 15\\text{ cm}$$ and $$BC = 18\\text{ cm}$$, find the length of $$BD$$.",
          contentHi: "त्रिभुज $$\\triangle ABC$$ में, $$\\angle A$$ का कोण समद्विभाजक $$BC$$ से $$D$$ पर मिलता है। यदि $$AB = 12\\text{ cm}$$, $$AC = 15\\text{ cm}$$ और $$BC = 18\\text{ cm}$$ है, तो $$BD$$ की लंबाई ज्ञात कीजिए।",
          alignment: "left",
          fontSize: "base"
        }
      ];
      setOptionsEn(["8 cm", "9 cm", "7.5 cm", "10 cm"]);
      setOptionsHi(["8 सेमी", "9 सेमी", "7.5 सेमी", "10 सेमी"]);
      setCorrectAnswer(0);
      setSubject("Quantitative Aptitude");
      setTopic("Geometry");
    }

    setBlocks(tBlocks);
    setActiveBlockId(tBlocks[0]?.id || null);
    addActivityLog(`Loaded template preset for ${exam}`);
  };

  // Export & Download handler
  const handleExport = (format: "json" | "csv" | "pdf") => {
    const dataObj = {
      subject,
      topic,
      difficulty,
      questionType,
      marks,
      negativeMarks,
      blocks,
      optionsEn,
      optionsHi,
      correctAnswer,
      correctAnswers,
      correctNumerical,
      matchingPairs,
      explanationEn,
      explanationHi
    };

    if (format === "json") {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(dataObj, null, 2));
      const downloadAnchor = document.createElement("a");
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", `question_export_${Date.now()}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
    } else if (format === "csv") {
      // Export Table Content as CSV if table block exists
      const tableBlock = blocks.find(b => b.type === "table");
      if (tableBlock && tableBlock.meta) {
        const headers = tableBlock.meta.headers.join(",");
        const rows = tableBlock.meta.rows.map((row: any[]) => row.map(c => `"${c.value}"`).join(",")).join("\n");
        const csvContent = "data:text/csv;charset=utf-8," + encodeURIComponent(headers + "\n" + rows);
        const downloadAnchor = document.createElement("a");
        downloadAnchor.setAttribute("href", csvContent);
        downloadAnchor.setAttribute("download", `table_export_${Date.now()}.csv`);
        document.body.appendChild(downloadAnchor);
        downloadAnchor.click();
        downloadAnchor.remove();
      } else {
        // Standard question export as single line CSV
        const csvHeaders = ["Subject", "Topic", "Difficulty", "Question Type", "Question En", "Question Hi"].join(",");
        const questionTextEn = blocks.filter(b => b.type === "text").map(b => b.contentEn).join(" ").replace(/"/g, '""');
        const questionTextHi = blocks.filter(b => b.type === "text").map(b => b.contentHi).join(" ").replace(/"/g, '""');
        const csvRow = [`"${subject}"`, `"${topic}"`, `"${difficulty}"`, `"${questionType}"`, `"${questionTextEn}"`, `"${questionTextHi}"`].join(",");
        const csvContent = "data:text/csv;charset=utf-8," + encodeURIComponent(csvHeaders + "\n" + csvRow);
        const downloadAnchor = document.createElement("a");
        downloadAnchor.setAttribute("href", csvContent);
        downloadAnchor.setAttribute("download", `question_data_${Date.now()}.csv`);
        document.body.appendChild(downloadAnchor);
        downloadAnchor.click();
        downloadAnchor.remove();
      }
    } else if (format === "pdf") {
      window.print();
    }
  };

  // Deploy to Firestore DI Sets / Question DB
  const handleDeployToDB = async () => {
    try {
      // Find table/chart metadata for the first set found
      const tableBlock = blocks.find(b => b.type === "table");
      const chartBlock = blocks.find(b => b.type === "chart");
      const textBlock = blocks.find(b => b.type === "text");

      // Construct a valid DISet schema
      const diSetPayload: any = {
        id: "di-" + Date.now(),
        title: `${subject} - ${topic} Visual Designer Question`,
        type: "table",
        passageEn: textBlock?.contentEn || "",
        passageHi: textBlock?.contentHi || "",
        imageUrl: blocks.find(b => b.type === "image")?.meta?.url || "",
        imageType: blocks.find(b => b.type === "image") ? "chart" : "none",
        tableConfig: tableBlock ? {
          headers: tableBlock.meta.headers,
          rows: tableBlock.meta.rows
        } : undefined,
        chartConfig: chartBlock ? {
          title: chartBlock.meta.title,
          xAxisName: chartBlock.meta.xAxisName,
          yAxisName: chartBlock.meta.yAxisName,
          legends: [chartBlock.meta.datasets[0].label],
          colors: [chartBlock.meta.datasets[0].color],
          labels: chartBlock.meta.labels,
          datasets: chartBlock.meta.datasets,
          units: chartBlock.meta.unit || "Units",
          grid: chartBlock.meta.showGrid,
          scale: "linear"
        } : undefined,
        questions: [
          {
            id: "q-v-1",
            titleEn: textBlock?.contentEn || "Calculated Question",
            titleHi: textBlock?.contentHi || "गणना प्रश्न",
            optionsEn,
            optionsHi,
            correctAnswer,
            explanationEn,
            explanationHi,
            marks,
            negativeMarks,
            difficulty
          }
        ],
        subject,
        category: "Visual Design Core"
      };

      await saveDISet(diSetPayload);
      setAiNotification("Successfully deployed designed question to App database! Check the live test player.");
      addActivityLog(`Deployed custom question with design assets to Firestore under ${diSetPayload.id}`);
      setTimeout(() => setAiNotification(""), 5000);
    } catch (e: any) {
      console.error(e);
      alert("Failed to save to Cloud Database. Authenticate first.");
    }
  };

  // Custom SVG Chart Generator to support complex types in the view
  const renderSVGChart = (block: CanvasBlock) => {
    const meta = block.meta;
    if (!meta) return null;

    const data = meta.datasets[0].data;
    const labels = meta.labels;
    const maxVal = Math.max(...data, 100) * 1.1;
    const svgWidth = 500;
    const svgHeight = 250;
    const padding = 40;

    if (meta.chartType === "pie" || meta.chartType === "doughnut") {
      const total = data.reduce((sum: number, v: number) => sum + v, 0);
      let cumulativePercent = 0;
      const r = 80;
      const cx = 250;
      const cy = 125;

      return (
        <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="w-full h-full max-h-[300px]">
          <rect width={svgWidth} height={svgHeight} fill="#f8fafc" rx="16" />
          {data.map((val: number, idx: number) => {
            const percent = val / total;
            const x1 = cx + r * Math.cos(2 * Math.PI * cumulativePercent);
            const y1 = cy + r * Math.sin(2 * Math.PI * cumulativePercent);
            cumulativePercent += percent;
            const x2 = cx + r * Math.cos(2 * Math.PI * cumulativePercent);
            const y2 = cy + r * Math.sin(2 * Math.PI * cumulativePercent);
            const largeArc = percent > 0.5 ? 1 : 0;
            const color = `hsl(${(idx * 360) / data.length}, 70%, 55%)`;

            return (
              <g key={idx}>
                <path 
                  d={`M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`} 
                  fill={color} 
                  stroke="#fff" 
                  strokeWidth="2"
                />
                {/* Legend indicator */}
                <rect x="20" y={20 + idx * 25} width="12" height="12" fill={color} rx="3" />
                <text x="40" y={30 + idx * 25} className="text-[10px] font-bold fill-slate-700">
                  {labels[idx]}: {val} ({Math.round(percent * 100)}%)
                </text>
              </g>
            );
          })}
          {meta.chartType === "doughnut" && (
            <circle cx={cx} cy={cy} r="45" fill="#f8fafc" />
          )}
          <text x={cx} y={cy + 5} textAnchor="middle" className="text-[11px] font-black fill-slate-800">
            {meta.title}
          </text>
        </svg>
      );
    }

    // Default bar chart SVG renderer
    const chartW = svgWidth - padding * 2;
    const chartH = svgHeight - padding * 2;
    const barW = chartW / data.length - 15;

    return (
      <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="w-full h-full max-h-[300px]">
        <rect width={svgWidth} height={svgHeight} fill="#f8fafc" rx="16" />
        {/* Title */}
        <text x="20" y="25" className="text-xs font-black fill-slate-800">
          {meta.title} ({meta.unit})
        </text>

        {/* Grid lines */}
        {meta.showGrid && (
          <>
            <line x1={padding} y1={padding} x2={svgWidth - padding} y2={padding} stroke="#e2e8f0" strokeDasharray="4 4" />
            <line x1={padding} y1={padding + chartH / 2} x2={svgWidth - padding} y2={padding + chartH / 2} stroke="#e2e8f0" strokeDasharray="4 4" />
          </>
        )}

        {/* Data Bars */}
        {data.map((val: number, idx: number) => {
          const barH = (val / maxVal) * chartH;
          const x = padding + idx * (chartW / data.length) + 7;
          const y = svgHeight - padding - barH;
          const color = meta.datasets[0].color || "#6366f1";

          return (
            <g key={idx}>
              <rect 
                x={x} 
                y={y} 
                width={barW} 
                height={barH} 
                fill={color} 
                rx="4" 
                className="transition-all duration-300 hover:opacity-80" 
              />
              <text x={x + barW / 2} y={y - 5} textAnchor="middle" className="text-[9px] font-black fill-slate-700">
                {val}
              </text>
              <text x={x + barW / 2} y={svgHeight - padding + 15} textAnchor="middle" className="text-[9px] font-bold fill-slate-500">
                {labels[idx]}
              </text>
            </g>
          );
        })}

        {/* Axis lines */}
        <line x1={padding} y1={svgHeight - padding} x2={svgWidth - padding} y2={svgHeight - padding} stroke="#94a3b8" strokeWidth="1.5" />
        <line x1={padding} y1={padding} x2={padding} y2={svgHeight - padding} stroke="#94a3b8" strokeWidth="1.5" />
      </svg>
    );
  };

  return (
    <div id="visual-question-designer-root" className="min-h-screen bg-slate-50 dark:bg-slate-900 flex flex-col">
      {/* Header Panel */}
      <header className="bg-white dark:bg-slate-950 border-b dark:border-slate-800 p-4 sticky top-0 z-20 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Award className="h-6 w-6 text-indigo-600 animate-pulse" />
          <div>
            <h1 className="text-sm font-black text-slate-800 dark:text-white uppercase tracking-wider">
              Professional Visual Question Designer
            </h1>
            <span className="text-[10px] text-slate-400 font-bold block">
              WYSIWYG No-Code Canvas Editor • SBI/IBPS/CAT/UPSC Ready
            </span>
          </div>
        </div>

        {/* Auto save ticker */}
        <div className="flex items-center gap-2 text-[11px] font-bold bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-full text-slate-600 dark:text-slate-300">
          <span className={`h-2 w-2 rounded-full ${autoSaveActive ? "bg-emerald-500 animate-ping" : "bg-slate-400"}`} />
          <span>Auto-save: {autoSaveActive ? "Active (30s)" : "Disabled"}</span>
          <span className="border-l dark:border-slate-700 pl-2">Last Saved: {lastSaved}</span>
        </div>

        {/* Primary Deploy Actions */}
        <div className="flex items-center gap-2">
          <button 
            onClick={() => handleExport("json")}
            className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer flex items-center gap-1.5"
          >
            <Download className="h-3.5 w-3.5" /> Export Data
          </button>
          <button 
            onClick={handleDeployToDB}
            className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black cursor-pointer flex items-center gap-1.5 shadow-md shadow-indigo-600/10"
          >
            <Check className="h-3.5 w-3.5" /> Save to Cloud DB
          </button>
        </div>
      </header>

      {/* Main Designer Grid */}
      <div className="flex-1 grid grid-cols-1 xl:grid-cols-12 overflow-hidden h-[calc(100vh-73px)]">
        
        {/* Left Control Rail (4 Columns) */}
        <aside className="xl:col-span-3 border-r dark:border-slate-800 bg-white dark:bg-slate-950 flex flex-col h-full overflow-y-auto">
          {/* Section Selector Tab */}
          <div className="flex border-b dark:border-slate-800">
            <button
              onClick={() => setActiveTab("blocks")}
              className={`flex-1 py-3 text-center text-xs font-black uppercase tracking-wider border-b-2 ${
                activeTab === "blocks" 
                  ? "border-indigo-600 text-indigo-600" 
                  : "border-transparent text-slate-400 hover:text-slate-600"
              }`}
            >
              Canvas Elements
            </button>
            <button
              onClick={() => setActiveTab("templates")}
              className={`flex-1 py-3 text-center text-xs font-black uppercase tracking-wider border-b-2 ${
                activeTab === "templates" 
                  ? "border-indigo-600 text-indigo-600" 
                  : "border-transparent text-slate-400 hover:text-slate-600"
              }`}
            >
              Templates
            </button>
            <button
              onClick={() => setActiveTab("history")}
              className={`flex-1 py-3 text-center text-xs font-black uppercase tracking-wider border-b-2 ${
                activeTab === "history" 
                  ? "border-indigo-600 text-indigo-600" 
                  : "border-transparent text-slate-400 hover:text-slate-600"
              }`}
            >
              History ({versionHistory.length})
            </button>
          </div>

          {/* Tab contents */}
          <div className="p-4 flex-1 space-y-6">
            {activeTab === "blocks" && (
              <>
                {/* Block insertion section */}
                <div>
                  <h3 className="text-xs font-black text-slate-800 dark:text-slate-200 uppercase tracking-wider mb-3">
                    Drag/Insert Canvas Elements
                  </h3>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => addBlock("text")}
                      className="p-3 border dark:border-slate-800 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-900 text-left transition"
                    >
                      <TypeIcon className="h-5 w-5 text-indigo-600 mb-1" />
                      <div className="text-xs font-black text-slate-700 dark:text-slate-300">Question Text</div>
                    </button>
                    <button
                      onClick={() => addBlock("instructions")}
                      className="p-3 border dark:border-slate-800 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-900 text-left transition"
                    >
                      <Info className="h-5 w-5 text-indigo-600 mb-1" />
                      <div className="text-xs font-black text-slate-700 dark:text-slate-300">Instructions</div>
                    </button>
                    <button
                      onClick={() => addBlock("table")}
                      className="p-3 border dark:border-slate-800 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-900 text-left transition"
                    >
                      <TableIcon className="h-5 w-5 text-indigo-600 mb-1" />
                      <div className="text-xs font-black text-slate-700 dark:text-slate-300">Data Table</div>
                    </button>
                    <button
                      onClick={() => addBlock("chart")}
                      className="p-3 border dark:border-slate-800 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-900 text-left transition"
                    >
                      <BarChart2 className="h-5 w-5 text-indigo-600 mb-1" />
                      <div className="text-xs font-black text-slate-700 dark:text-slate-300">Visual Charts</div>
                    </button>
                    <button
                      onClick={() => addBlock("image")}
                      className="p-3 border dark:border-slate-800 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-900 text-left transition"
                    >
                      <ImageIcon className="h-5 w-5 text-indigo-600 mb-1" />
                      <div className="text-xs font-black text-slate-700 dark:text-slate-300">Image Annotation</div>
                    </button>
                    <button
                      onClick={() => addBlock("formula")}
                      className="p-3 border dark:border-slate-800 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-900 text-left transition"
                    >
                      <HelpCircle className="h-5 w-5 text-indigo-600 mb-1" />
                      <div className="text-xs font-black text-slate-700 dark:text-slate-300">LaTeX Formula</div>
                    </button>
                  </div>
                </div>

                {/* Subject & Difficulty properties */}
                <div>
                  <h3 className="text-xs font-black text-slate-800 dark:text-slate-200 uppercase tracking-wider mb-3">
                    Question Metadata
                  </h3>
                  <div className="space-y-3">
                    <div>
                      <label className="text-[10px] uppercase font-bold text-slate-400">Subject</label>
                      <input 
                        type="text" 
                        value={subject} 
                        onChange={e => setSubject(e.target.value)}
                        className="w-full text-xs p-2 border dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200" 
                      />
                    </div>
                    <div>
                      <label className="text-[10px] uppercase font-bold text-slate-400">Topic</label>
                      <input 
                        type="text" 
                        value={topic} 
                        onChange={e => setTopic(e.target.value)}
                        className="w-full text-xs p-2 border dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200" 
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[10px] uppercase font-bold text-slate-400">Difficulty</label>
                        <select 
                          value={difficulty} 
                          onChange={e => setDifficulty(e.target.value as any)}
                          className="w-full text-xs p-2 border dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 font-bold"
                        >
                          <option>Easy</option>
                          <option>Medium</option>
                          <option>Hard</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-[10px] uppercase font-bold text-slate-400">Marks</label>
                        <input 
                          type="number" 
                          value={marks} 
                          onChange={e => setMarks(Number(e.target.value))}
                          className="w-full text-xs p-2 border dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200" 
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* LaTeX Formula Helper Bar */}
                <div className="p-3 bg-indigo-50/50 dark:bg-slate-900 border border-indigo-100 dark:border-slate-800 rounded-2xl">
                  <h4 className="text-[11px] font-black text-indigo-700 dark:text-indigo-300 uppercase tracking-wider mb-2 flex items-center gap-1">
                    <Sparkles className="h-3.5 w-3.5" /> LaTeX Quick Math Helper
                  </h4>
                  <p className="text-[10px] text-slate-400 font-medium mb-2">
                    Click any block text input first, then tap formula to insert.
                  </p>
                  <div className="grid grid-cols-4 gap-1.5">
                    <button onClick={() => insertFormula("$$\\frac{a}{b}$$")} className="p-1 text-[10px] bg-white dark:bg-slate-800 border rounded hover:bg-indigo-50 font-mono" title="Fraction">{"$$\\frac{a}{b}$$"}</button>
                    <button onClick={() => insertFormula("$$\\sqrt{x}$$")} className="p-1 text-[10px] bg-white dark:bg-slate-800 border rounded hover:bg-indigo-50 font-mono" title="Square Root">{"$$\\sqrt{x}$$"}</button>
                    <button onClick={() => insertFormula("$$\\sum_{i=1}^{n}$$")} className="p-1 text-[10px] bg-white dark:bg-slate-800 border rounded hover:bg-indigo-50 font-mono" title="Sigma">{"$$\\sum_{i=1}^{n}$$"}</button>
                    <button onClick={() => insertFormula("$$\\int_{a}^{b} f(x)\\,dx$$")} className="p-1 text-[10px] bg-white dark:bg-slate-800 border rounded hover:bg-indigo-50 font-mono" title="Integral">{"$$\\int_{a}^{b} f(x)\\,dx$$"}</button>
                    <button onClick={() => insertFormula("$$x^2$$")} className="p-1 text-[10px] bg-white dark:bg-slate-800 border rounded hover:bg-indigo-50 font-mono" title="Super">{"$$x^2$$"}</button>
                    <button onClick={() => insertFormula("$$y_1$$")} className="p-1 text-[10px] bg-white dark:bg-slate-800 border rounded hover:bg-indigo-50 font-mono" title="Sub">{"$$y_1$$"}</button>
                    <button onClick={() => insertFormula("$$\\pi$$")} className="p-1 text-[10px] bg-white dark:bg-slate-800 border rounded hover:bg-indigo-50 font-mono" title="PI">{"$$\\pi$$"}</button>
                    <button onClick={() => insertFormula("$$\\theta$$")} className="p-1 text-[10px] bg-white dark:bg-slate-800 border rounded hover:bg-indigo-50 font-mono" title="Theta">{"$$\\theta$$"}</button>
                    <button onClick={() => insertFormula("$$x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$$")} className="p-1 text-[8px] bg-white dark:bg-slate-800 border rounded hover:bg-indigo-50 font-mono col-span-2 text-center" title="Quadratic">Quadrative</button>
                    <button onClick={() => insertFormula("$$\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}$$")} className="p-1 text-[9px] bg-white dark:bg-slate-800 border rounded hover:bg-indigo-50 font-mono col-span-2 text-center" title="Matrix">Matrix</button>
                  </div>
                </div>
              </>
            )}

            {activeTab === "templates" && (
              <div className="space-y-3">
                <h3 className="text-xs font-black text-slate-800 dark:text-slate-200 uppercase tracking-wider mb-2">
                  Pre-made Layout Blueprints
                </h3>
                <p className="text-[11px] text-slate-400 font-semibold">
                  Instantly structure your canvas using target exam syllabus blueprints:
                </p>
                <div className="space-y-2 pt-2">
                  {["IBPS PO", "CAT", "UPSC", "SSC CGL"].map(exam => (
                    <button
                      key={exam}
                      onClick={() => applyTemplate(exam)}
                      className="w-full p-3 border dark:border-slate-800 rounded-xl hover:bg-indigo-50/50 dark:hover:bg-slate-950 hover:border-indigo-500 text-left font-black text-xs text-slate-700 dark:text-slate-300 transition flex items-center justify-between"
                    >
                      <span>{exam} Blueprint</span>
                      <ArrowRight className="h-4 w-4 text-slate-400" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {activeTab === "history" && (
              <div className="space-y-3">
                <h3 className="text-xs font-black text-slate-800 dark:text-slate-200 uppercase tracking-wider mb-2">
                  Version history snapshot stack
                </h3>
                {versionHistory.length === 0 ? (
                  <p className="text-xs text-slate-400 font-bold p-4 bg-slate-50 dark:bg-slate-900 rounded-xl text-center">
                    No snapshots captured yet. Make changes to trigger auto-saves.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {versionHistory.map(v => (
                      <div 
                        key={v.id} 
                        className="p-3 border dark:border-slate-800 rounded-xl bg-slate-50/50 dark:bg-slate-900 flex items-center justify-between"
                      >
                        <div>
                          <span className="text-[11px] font-black text-slate-800 dark:text-white block">{v.label}</span>
                          <span className="text-[10px] text-slate-400 font-bold block">{v.timestamp} • {v.blocks.length} blocks</span>
                        </div>
                        <button
                          onClick={() => restoreSnapshot(v)}
                          className="px-2 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded text-[10px] font-bold cursor-pointer"
                        >
                          Restore
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </aside>

        {/* Middle Canvas Editor (6 Columns) */}
        <section className="xl:col-span-6 bg-slate-100 dark:bg-slate-900 flex flex-col h-full overflow-hidden">
          {/* Active Work Area Controls */}
          <div className="bg-white dark:bg-slate-950 p-3 border-b dark:border-slate-800 flex items-center justify-between">
            <span className="text-xs font-black text-slate-800 dark:text-slate-200 uppercase tracking-wider">
              Bilingual Design Canvas
            </span>
            <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-900 p-1 rounded-lg">
              <button
                onClick={() => setPreviewMode("desktop")}
                className={`p-1.5 rounded-md ${previewMode === "desktop" ? "bg-white dark:bg-slate-800 shadow-xs" : "text-slate-400"}`}
                title="Desktop Layout"
              >
                <Monitor className="h-4 w-4" />
              </button>
              <button
                onClick={() => setPreviewMode("tablet")}
                className={`p-1.5 rounded-md ${previewMode === "tablet" ? "bg-white dark:bg-slate-800 shadow-xs" : "text-slate-400"}`}
                title="Tablet Layout"
              >
                <Tablet className="h-4 w-4" />
              </button>
              <button
                onClick={() => setPreviewMode("mobile")}
                className={`p-1.5 rounded-md ${previewMode === "mobile" ? "bg-white dark:bg-slate-800 shadow-xs" : "text-slate-400"}`}
                title="Mobile Layout"
              >
                <Smartphone className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Canvas blocks container */}
          <div className="p-6 flex-1 overflow-y-auto space-y-6 flex justify-center">
            
            {/* Styled interactive responsive container */}
            <div className={`w-full transition-all duration-300 ${
              previewMode === "desktop" ? "max-w-4xl" : (previewMode === "tablet" ? "max-w-2xl" : "max-w-sm")
            }`}>
              <div className="bg-white dark:bg-slate-950 rounded-3xl border dark:border-slate-800 p-6 shadow-md min-h-[400px] space-y-6">
                {blocks.map((block, idx) => {
                  const isActive = activeBlockId === block.id;

                  return (
                    <div 
                      key={block.id}
                      onClick={() => setActiveBlockId(block.id)}
                      className={`relative p-4 rounded-2xl border transition ${
                        isActive 
                          ? "border-indigo-600 bg-indigo-50/10 dark:bg-indigo-950/10" 
                          : "border-transparent hover:border-slate-200 dark:hover:border-slate-800"
                      }`}
                    >
                      {/* Block Controls toolbar (shown when hovered or active) */}
                      <div className="absolute -top-3 right-4 flex items-center gap-1 bg-white dark:bg-slate-800 border dark:border-slate-700 rounded-lg p-1 shadow-xs z-10">
                        <button 
                          onClick={(e) => { e.stopPropagation(); moveBlock(idx, "up"); }}
                          className="p-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded text-slate-400 hover:text-slate-700"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button 
                          onClick={(e) => { e.stopPropagation(); moveBlock(idx, "down"); }}
                          className="p-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded text-slate-400 hover:text-slate-700"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button 
                          onClick={(e) => { e.stopPropagation(); removeBlock(block.id); }}
                          className="p-1 hover:bg-rose-100 hover:text-rose-600 rounded text-slate-400"
                        >
                          <Trash className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      {/* Content editor block */}
                      <div className="space-y-4 pt-1">
                        {/* Text Block input */}
                        {(block.type === "text" || block.type === "instructions") && (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <span className="text-[9px] font-black uppercase tracking-wider text-slate-400 block mb-1">
                                English
                              </span>
                              <textarea
                                value={block.contentEn}
                                onFocus={() => setFocusedInputId({ blockId: block.id, field: "en" })}
                                onChange={e => updateBlock(block.id, { contentEn: e.target.value })}
                                placeholder="Type English text here..."
                                className="w-full text-xs font-semibold p-2 border dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900 rounded-xl"
                                rows={3}
                              />
                            </div>
                            <div>
                              <div className="flex items-center justify-between mb-1">
                                <span className="text-[9px] font-black uppercase tracking-wider text-slate-400 block">
                                  Hindi (हिन्दी)
                                </span>
                                <button
                                  onClick={() => callAIAssistant("translate")}
                                  className="text-[9px] font-bold text-indigo-600 flex items-center gap-1"
                                >
                                  <Languages className="h-3 w-3" /> Auto-Translate
                                </button>
                              </div>
                              <textarea
                                value={block.contentHi}
                                onFocus={() => setFocusedInputId({ blockId: block.id, field: "hi" })}
                                onChange={e => updateBlock(block.id, { contentHi: e.target.value })}
                                placeholder="Type Hindi text here..."
                                className="w-full text-xs font-semibold p-2 border dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900 rounded-xl"
                                rows={3}
                              />
                            </div>
                          </div>
                        )}

                        {/* LaTeX standalone Block */}
                        {block.type === "formula" && (
                          <div className="space-y-2">
                            <span className="text-[10px] font-bold text-indigo-600">LaTeX Formula String</span>
                            <input
                              type="text"
                              value={block.contentEn}
                              onChange={e => updateBlock(block.id, { contentEn: e.target.value, contentHi: e.target.value })}
                              className="w-full text-xs font-mono p-2 border dark:border-slate-800 bg-slate-900 text-indigo-400 rounded-xl"
                            />
                            <div className="p-3 bg-slate-50 dark:bg-slate-900 border dark:border-slate-800 rounded-xl">
                              <MathRenderer text={block.contentEn} />
                            </div>
                          </div>
                        )}

                        {/* Table Block Editor */}
                        {block.type === "table" && block.meta && (
                          <div className="space-y-4">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-black text-slate-700 dark:text-slate-300">
                                Grid Table Designer
                              </span>
                              <div className="flex gap-2">
                                <button 
                                  onClick={() => setShowCsvImport(!showCsvImport)}
                                  className="px-2 py-1 bg-slate-100 dark:bg-slate-800 rounded text-[10px] font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1"
                                >
                                  <FileSpreadsheet className="h-3 w-3" /> Import CSV/Excel
                                </button>
                                <button 
                                  onClick={() => addTableRow(block.id)}
                                  className="px-2 py-1 bg-indigo-50 text-indigo-600 rounded text-[10px] font-bold"
                                >
                                  + Row
                                </button>
                                <button 
                                  onClick={() => addTableColumn(block.id)}
                                  className="px-2 py-1 bg-indigo-50 text-indigo-600 rounded text-[10px] font-bold"
                                >
                                  + Column
                                </button>
                              </div>
                            </div>

                            {/* CSV Paste Area */}
                            {showCsvImport && (
                              <div className="p-3 bg-slate-50 dark:bg-slate-900 border dark:border-slate-800 rounded-xl space-y-2">
                                <label className="text-[10px] font-bold text-slate-500">Paste Comma Separated (CSV) rows:</label>
                                <textarea
                                  value={csvInput}
                                  onChange={e => setCsvInput(e.target.value)}
                                  placeholder="State,Production,Growth&#10;State A,45,15%&#10;State B,52,10%"
                                  className="w-full text-xs p-2 border dark:border-slate-800 bg-white dark:bg-slate-950 rounded-lg"
                                  rows={3}
                                />
                                <button
                                  onClick={() => handleCsvImport(block.id)}
                                  className="px-3 py-1 bg-indigo-600 text-white rounded text-[10px] font-bold"
                                >
                                  Import Data
                                </button>
                              </div>
                            )}

                            {/* Live Interactive Grid */}
                            <div className="overflow-x-auto border dark:border-slate-800 rounded-xl">
                              <table className="w-full border-collapse">
                                <thead>
                                  <tr className="bg-slate-100 dark:bg-slate-800">
                                    {block.meta.headers.map((h: string, hIdx: number) => (
                                      <th key={hIdx} className="p-2 border dark:border-slate-700">
                                        <input
                                          type="text"
                                          value={h}
                                          onChange={e => handleTableHeaderChange(block.id, hIdx, e.target.value)}
                                          className="w-full bg-transparent text-center text-xs font-black text-slate-800 dark:text-white border-b border-transparent focus:border-indigo-500"
                                        />
                                      </th>
                                    ))}
                                  </tr>
                                </thead>
                                <tbody>
                                  {block.meta.rows.map((row: any[], rIdx: number) => (
                                    <tr key={rIdx}>
                                      {row.map((cell: any, cIdx: number) => {
                                        if (cell.isMerged) return null;
                                        return (
                                          <td 
                                            key={cIdx} 
                                            className="p-1 border dark:border-slate-700 text-center relative group"
                                            colSpan={cell.colSpan || 1}
                                            rowSpan={cell.rowSpan || 1}
                                          >
                                            <input
                                              type="text"
                                              value={cell.value}
                                              onChange={e => handleTableCellChange(block.id, rIdx, cIdx, e.target.value)}
                                              className="w-full bg-transparent text-center text-xs font-bold text-slate-700 dark:text-slate-300"
                                            />
                                            {/* Cell style tools */}
                                            <div className="absolute bottom-0 right-0 hidden group-hover:flex gap-0.5 bg-white border rounded p-0.5 shadow-md">
                                              <button 
                                                onClick={() => handleTableColumnMerge(block.id, rIdx, cIdx)} 
                                                className="p-0.5 text-[8px] bg-indigo-50 text-indigo-600 rounded font-bold hover:bg-indigo-100"
                                                title="Merge Cell Right"
                                              >
                                                Merge
                                              </button>
                                              <button 
                                                onClick={() => handleTableSplitCell(block.id, rIdx, cIdx)} 
                                                className="p-0.5 text-[8px] bg-rose-50 text-rose-600 rounded font-bold hover:bg-rose-100"
                                                title="Split cells"
                                              >
                                                Split
                                              </button>
                                            </div>
                                          </td>
                                        );
                                      })}
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </div>
                        )}

                        {/* Chart Editor Block */}
                        {block.type === "chart" && block.meta && (
                          <div className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div className="space-y-3">
                                <div>
                                  <label className="text-[10px] uppercase font-bold text-slate-400">Chart Title</label>
                                  <input 
                                    type="text" 
                                    value={block.meta.title}
                                    onChange={e => updateChartMeta(block.id, "title", e.target.value)}
                                    className="w-full text-xs p-2 border dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-lg"
                                  />
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                  <div>
                                    <label className="text-[10px] uppercase font-bold text-slate-400">Chart Type</label>
                                    <select 
                                      value={block.meta.chartType}
                                      onChange={e => updateChartMeta(block.id, "chartType", e.target.value)}
                                      className="w-full text-xs p-2 border dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-lg font-bold"
                                    >
                                      <option value="bar">Bar Chart</option>
                                      <option value="pie">Pie Chart</option>
                                      <option value="doughnut">Doughnut Chart</option>
                                    </select>
                                  </div>
                                  <div>
                                    <label className="text-[10px] uppercase font-bold text-slate-400">Unit</label>
                                    <input 
                                      type="text" 
                                      value={block.meta.unit}
                                      onChange={e => updateChartMeta(block.id, "unit", e.target.value)}
                                      className="w-full text-xs p-2 border dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-lg"
                                    />
                                  </div>
                                </div>
                              </div>

                              {/* Interactive dataset labels and numbers */}
                              <div className="p-3 bg-slate-50 dark:bg-slate-900 border dark:border-slate-800 rounded-2xl space-y-2">
                                <div className="flex justify-between items-center mb-1">
                                  <span className="text-[10px] font-black uppercase text-slate-500">Data Points</span>
                                  <button 
                                    onClick={() => addChartDataPoint(block.id)}
                                    className="text-[10px] font-bold text-indigo-600"
                                  >
                                    + Add Point
                                  </button>
                                </div>
                                <div className="space-y-1 max-h-[140px] overflow-y-auto pr-1">
                                  {block.meta.labels.map((lbl: string, lIdx: number) => (
                                    <div key={lIdx} className="flex gap-2 items-center">
                                      <input 
                                        type="text" 
                                        value={lbl}
                                        onChange={e => handleChartLabelChange(block.id, lIdx, e.target.value)}
                                        className="text-xs p-1 border dark:border-slate-800 bg-white dark:bg-slate-950 rounded w-1/2 text-center"
                                      />
                                      <input 
                                        type="number" 
                                        value={block.meta.datasets[0].data[lIdx] || 0}
                                        onChange={e => handleChartDataChange(block.id, lIdx, Number(e.target.value))}
                                        className="text-xs p-1 border dark:border-slate-800 bg-white dark:bg-slate-950 rounded w-1/2 text-center"
                                      />
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>

                            {/* Rendered SVG Chart Preview */}
                            <div className="p-4 bg-slate-50 dark:bg-slate-900/40 border dark:border-slate-850 rounded-2xl flex justify-center">
                              {renderSVGChart(block)}
                            </div>
                          </div>
                        )}

                        {/* Image Editor Block */}
                        {block.type === "image" && block.meta && (
                          <div className="space-y-4">
                            <div>
                              <label className="text-[10px] uppercase font-bold text-slate-400">Image URL</label>
                              <input 
                                type="text" 
                                value={block.meta.url}
                                onChange={e => updateBlock(block.id, { meta: { ...block.meta, url: e.target.value } })}
                                className="w-full text-xs p-2 border dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-lg text-slate-600"
                              />
                            </div>

                            {/* Interactive Annotator Canvas Toolbar */}
                            <div className="p-2 bg-slate-100 dark:bg-slate-800 rounded-xl flex items-center justify-between flex-wrap gap-2">
                              <div className="flex items-center gap-1">
                                <button 
                                  onClick={() => setAnnotationType("arrow")} 
                                  className={`px-2 py-1 rounded text-[10px] font-bold ${annotationType === "arrow" ? "bg-indigo-600 text-white" : "bg-white text-slate-700"}`}
                                >
                                  Arrow
                                </button>
                                <button 
                                  onClick={() => setAnnotationType("rect")} 
                                  className={`px-2 py-1 rounded text-[10px] font-bold ${annotationType === "rect" ? "bg-indigo-600 text-white" : "bg-white text-slate-700"}`}
                                >
                                  Box Shape
                                </button>
                                <button 
                                  onClick={() => setAnnotationType("circle")} 
                                  className={`px-2 py-1 rounded text-[10px] font-bold ${annotationType === "circle" ? "bg-indigo-600 text-white" : "bg-white text-slate-700"}`}
                                >
                                  Circle
                                </button>
                                <button 
                                  onClick={() => setAnnotationType("blur")} 
                                  className={`px-2 py-1 rounded text-[10px] font-bold ${annotationType === "blur" ? "bg-indigo-600 text-white" : "bg-white text-slate-700"}`}
                                >
                                  Blur Area
                                </button>
                                <button 
                                  onClick={() => setAnnotationType("text")} 
                                  className={`px-2 py-1 rounded text-[10px] font-bold ${annotationType === "text" ? "bg-indigo-600 text-white" : "bg-white text-slate-700"}`}
                                >
                                  Text Label
                                </button>
                              </div>

                              {annotationType === "text" && (
                                <input 
                                  type="text" 
                                  placeholder="Text to apply..." 
                                  value={annotText}
                                  onChange={e => setAnnotText(e.target.value)}
                                  className="text-xs p-1 border rounded bg-white max-w-[120px]"
                                />
                              )}

                              <div className="flex items-center gap-1">
                                {["#e11d48", "#16a34a", "#2563eb", "#d97706"].map(c => (
                                  <button 
                                    key={c} 
                                    onClick={() => setActiveColor(c)} 
                                    className={`h-4 w-4 rounded-full border ${activeColor === c ? "ring-2 ring-indigo-500" : ""}`}
                                    style={{ backgroundColor: c }}
                                  />
                                ))}
                              </div>
                            </div>

                            {/* Canvas Drawing Layer over image */}
                            <div 
                              ref={imageContainerRef}
                              onClick={(e) => addImageAnnotation(block.id, e)}
                              className="relative overflow-hidden rounded-2xl cursor-crosshair border dark:border-slate-800 flex justify-center bg-slate-900 select-none max-h-[300px]"
                            >
                              <img 
                                src={block.meta.url} 
                                alt="Design block"
                                className="object-contain max-h-[300px] pointer-events-none"
                                referrerPolicy="no-referrer"
                              />

                              {/* Interactive annotations list overlay */}
                              {(block.meta.annotations || []).map((ann: any) => (
                                <div 
                                  key={ann.id}
                                  className="absolute group/ann"
                                  style={{ left: `${ann.x}%`, top: `${ann.y}%`, transform: "translate(-50%, -50%)" }}
                                >
                                  {ann.type === "arrow" && (
                                    <div className="flex items-center gap-1">
                                      <div className="h-2 w-2 rounded-full" style={{ backgroundColor: ann.color }} />
                                      <ArrowRight className="h-5 w-5" style={{ color: ann.color }} />
                                    </div>
                                  )}
                                  {ann.type === "rect" && (
                                    <div className="border-2 rounded-md bg-transparent" style={{ borderColor: ann.color, width: "50px", height: "30px" }} />
                                  )}
                                  {ann.type === "circle" && (
                                    <div className="border-2 rounded-full bg-transparent" style={{ borderColor: ann.color, width: "30px", height: "30px" }} />
                                  )}
                                  {ann.type === "blur" && (
                                    <div className="backdrop-blur-md bg-white/20 border border-white/50 shadow-xs" style={{ width: "60px", height: "25px" }} />
                                  )}
                                  {ann.type === "text" && (
                                    <span className="px-2 py-0.5 text-[9px] font-black text-white rounded shadow-md" style={{ backgroundColor: ann.color }}>
                                      {ann.text}
                                    </span>
                                  )}

                                  {/* Delete annotation */}
                                  <button 
                                    onClick={(e) => { e.stopPropagation(); removeImageAnnotation(block.id, ann.id); }}
                                    className="absolute -top-4 -right-4 bg-slate-950 text-white rounded-full p-0.5 opacity-0 group-hover/ann:opacity-100 transition text-[8px]"
                                  >
                                    ✕
                                  </button>
                                </div>
                              ))}
                            </div>
                            <span className="text-[10px] text-slate-400 font-bold block text-center">
                              Tip: Select annotation type above, then click anywhere on the image canvas to add annotations.
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}

                {/* Empty State visual */}
                {blocks.length === 0 && (
                  <div className="py-12 flex flex-col items-center justify-center text-center space-y-3">
                    <Grid className="h-12 w-12 text-slate-300" />
                    <p className="text-sm font-bold text-slate-400">
                      Empty Canvas! Insert Question Text, Formulas, Images or Tables from the Sidebar.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Right Preview, Answer Choice & AI Assistant (3 Columns) */}
        <aside className="xl:col-span-3 border-l dark:border-slate-800 bg-white dark:bg-slate-950 flex flex-col h-full overflow-y-auto">
          {/* Question types selector */}
          <div className="p-4 border-b dark:border-slate-800">
            <label className="text-[10px] uppercase font-bold text-slate-400 block mb-2">
              Question Interaction Type
            </label>
            <select
              value={questionType}
              onChange={e => setQuestionType(e.target.value as QuestionType)}
              className="w-full text-xs p-2.5 border dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-900 font-black text-slate-800 dark:text-white"
            >
              <option value="MCQ">Multiple Choice (Single Correct)</option>
              <option value="MultiCorrect">Multiple Choice (Multi-Correct)</option>
              <option value="Numerical">Numerical / Direct Answer</option>
              <option value="FillBlank">Fill in the Blanks</option>
              <option value="Matching">Match the Following</option>
              <option value="Rearrangement">Rearrangement of Statements</option>
            </select>
          </div>

          <div className="p-4 space-y-6 flex-1">
            {/* Interactive Answer Key Form */}
            <div>
              <h3 className="text-xs font-black text-slate-800 dark:text-slate-200 uppercase tracking-wider mb-3">
                Configure Interactive Answers
              </h3>

              {/* MCQ Configurator */}
              {questionType === "MCQ" && (
                <div className="space-y-3">
                  {optionsEn.map((opt, oIdx) => (
                    <div key={oIdx} className="space-y-1 bg-slate-50 dark:bg-slate-900 p-2.5 rounded-xl border dark:border-slate-800">
                      <div className="flex items-center justify-between">
                        <span className="text-[9px] font-black text-slate-400">Option {oIdx + 1}</span>
                        <input
                          type="radio"
                          name="correctAnswer"
                          checked={correctAnswer === oIdx}
                          onChange={() => setCorrectAnswer(oIdx)}
                          className="text-indigo-600 focus:ring-indigo-500 h-4 w-4 cursor-pointer"
                        />
                      </div>
                      <input
                        type="text"
                        value={opt}
                        onChange={e => {
                          const updated = [...optionsEn];
                          updated[oIdx] = e.target.value;
                          setOptionsEn(updated);
                        }}
                        className="w-full text-xs bg-white dark:bg-slate-950 p-1.5 border dark:border-slate-800 rounded font-bold"
                        placeholder="English option..."
                      />
                      <input
                        type="text"
                        value={optionsHi[oIdx] || ""}
                        onChange={e => {
                          const updated = [...optionsHi];
                          updated[oIdx] = e.target.value;
                          setOptionsHi(updated);
                        }}
                        className="w-full text-xs bg-white dark:bg-slate-950 p-1.5 border dark:border-slate-800 rounded font-bold"
                        placeholder="Hindi option..."
                      />
                    </div>
                  ))}
                </div>
              )}

              {/* Multi-Correct Configurator */}
              {questionType === "MultiCorrect" && (
                <div className="space-y-3">
                  {optionsEn.map((opt, oIdx) => (
                    <div key={oIdx} className="space-y-1 bg-slate-50 dark:bg-slate-900 p-2.5 rounded-xl border dark:border-slate-800">
                      <div className="flex items-center justify-between">
                        <span className="text-[9px] font-black text-slate-400">Option {oIdx + 1}</span>
                        <input
                          type="checkbox"
                          checked={correctAnswers.includes(oIdx)}
                          onChange={() => {
                            if (correctAnswers.includes(oIdx)) {
                              setCorrectAnswers(prev => prev.filter(i => i !== oIdx));
                            } else {
                              setCorrectAnswers(prev => [...prev, oIdx]);
                            }
                          }}
                          className="text-indigo-600 rounded focus:ring-indigo-500 h-4 w-4 cursor-pointer"
                        />
                      </div>
                      <input
                        type="text"
                        value={opt}
                        onChange={e => {
                          const updated = [...optionsEn];
                          updated[oIdx] = e.target.value;
                          setOptionsEn(updated);
                        }}
                        className="w-full text-xs bg-white dark:bg-slate-950 p-1.5 border dark:border-slate-800 rounded font-bold"
                      />
                      <input
                        type="text"
                        value={optionsHi[oIdx] || ""}
                        onChange={e => {
                          const updated = [...optionsHi];
                          updated[oIdx] = e.target.value;
                          setOptionsHi(updated);
                        }}
                        className="w-full text-xs bg-white dark:bg-slate-950 p-1.5 border dark:border-slate-800 rounded font-bold"
                      />
                    </div>
                  ))}
                </div>
              )}

              {/* Numerical Answer Configurator */}
              {questionType === "Numerical" && (
                <div className="space-y-3 bg-slate-50 dark:bg-slate-900 p-4 rounded-2xl border dark:border-slate-800">
                  <div>
                    <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Target Answer</label>
                    <input 
                      type="text" 
                      value={correctNumerical} 
                      onChange={e => setCorrectNumerical(e.target.value)}
                      className="w-full text-xs p-2 border bg-white dark:bg-slate-950 rounded-lg text-slate-800 dark:text-slate-200 font-bold" 
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Allowed Min</label>
                      <input 
                        type="text" 
                        value={numericalRange.min} 
                        onChange={e => setNumericalRange({ ...numericalRange, min: e.target.value })}
                        className="w-full text-xs p-2 border bg-white dark:bg-slate-950 rounded-lg text-slate-800 dark:text-slate-200" 
                      />
                    </div>
                    <div>
                      <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Allowed Max</label>
                      <input 
                        type="text" 
                        value={numericalRange.max} 
                        onChange={e => setNumericalRange({ ...numericalRange, max: e.target.value })}
                        className="w-full text-xs p-2 border bg-white dark:bg-slate-950 rounded-lg text-slate-800 dark:text-slate-200" 
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Matching Configurator */}
              {questionType === "Matching" && (
                <div className="space-y-2">
                  {matchingPairs.map((pair, pIdx) => (
                    <div key={pIdx} className="flex gap-2 items-center bg-slate-50 dark:bg-slate-900 p-2 rounded-xl">
                      <input 
                        type="text" 
                        value={pair.left} 
                        onChange={e => {
                          const updated = [...matchingPairs];
                          updated[pIdx].left = e.target.value;
                          setMatchingPairs(updated);
                        }}
                        className="text-xs p-1 border rounded w-1/2 bg-white"
                        placeholder="Left item"
                      />
                      <span className="text-slate-400 text-xs">↔</span>
                      <input 
                        type="text" 
                        value={pair.right} 
                        onChange={e => {
                          const updated = [...matchingPairs];
                          updated[pIdx].right = e.target.value;
                          setMatchingPairs(updated);
                        }}
                        className="text-xs p-1 border rounded w-1/2 bg-white"
                        placeholder="Right item"
                      />
                    </div>
                  ))}
                  <button 
                    onClick={() => setMatchingPairs([...matchingPairs, { left: "", right: "" }])}
                    className="text-xs text-indigo-600 font-bold block mt-2"
                  >
                    + Add Pair
                  </button>
                </div>
              )}
            </div>

            {/* Explanation & Solutions Builder */}
            <div>
              <h3 className="text-xs font-black text-slate-800 dark:text-slate-200 uppercase tracking-wider mb-2">
                Detailed Solutions
              </h3>
              <div className="space-y-3">
                <div>
                  <label className="text-[10px] uppercase font-bold text-slate-400">Explanation (English)</label>
                  <textarea 
                    value={explanationEn} 
                    onChange={e => setExplanationEn(e.target.value)}
                    className="w-full text-xs p-2.5 border dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-xl"
                    rows={3} 
                    placeholder="Provide explanatory steps..."
                  />
                </div>
                <div>
                  <label className="text-[10px] uppercase font-bold text-slate-400">Explanation (Hindi)</label>
                  <textarea 
                    value={explanationHi} 
                    onChange={e => setExplanationHi(e.target.value)}
                    className="w-full text-xs p-2.5 border dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-xl"
                    rows={3} 
                    placeholder="समाधान के चरण प्रदान करें..."
                  />
                </div>
              </div>
            </div>

            {/* AI Assistant Toolkit */}
            <div className="p-4 bg-indigo-50/40 dark:bg-indigo-950/10 border border-indigo-100 dark:border-slate-800 rounded-2xl">
              <h4 className="text-xs font-black text-indigo-700 dark:text-indigo-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 animate-spin-slow" /> AI Assistant Panel
              </h4>
              <p className="text-[10px] text-slate-400 font-bold mb-3">
                Leverage Gemini model logic to draft, translate, or audit your exam questions.
              </p>

              {aiNotification && (
                <div className="p-2 mb-3 bg-indigo-100 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-200 rounded-lg text-[10px] font-bold flex items-center gap-1.5 animate-bounce">
                  <Activity className="h-3.5 w-3.5 shrink-0" />
                  <span>{aiNotification}</span>
                </div>
              )}

              <div className="space-y-2">
                <button
                  disabled={aiGenerating}
                  onClick={() => callAIAssistant("generate-question")}
                  className="w-full p-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl text-xs font-black cursor-pointer flex items-center justify-center gap-2 shadow-xs"
                >
                  {aiGenerating ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                  Generate Question with AI
                </button>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    disabled={aiGenerating}
                    onClick={() => callAIAssistant("generate-explanation")}
                    className="p-2 border dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-indigo-50/50 rounded-xl text-[10px] font-black text-slate-700 dark:text-slate-300 cursor-pointer"
                  >
                    Draft Solution
                  </button>
                  <button
                    disabled={aiGenerating}
                    onClick={() => callAIAssistant("generate-hint")}
                    className="p-2 border dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-indigo-50/50 rounded-xl text-[10px] font-black text-slate-700 dark:text-slate-300 cursor-pointer"
                  >
                    Append Hints
                  </button>
                  <button
                    disabled={aiGenerating}
                    onClick={() => callAIAssistant("suggest-difficulty")}
                    className="p-2 border dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-indigo-50/50 rounded-xl text-[10px] font-black text-slate-700 dark:text-slate-300 cursor-pointer"
                  >
                    Suggest Difficulty
                  </button>
                  <button
                    disabled={aiGenerating}
                    onClick={() => callAIAssistant("detect-duplicate")}
                    className="p-2 border dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-indigo-50/50 rounded-xl text-[10px] font-black text-slate-700 dark:text-slate-300 cursor-pointer"
                  >
                    Detect Duplicates
                  </button>
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
