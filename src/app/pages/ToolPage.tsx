import { useState, useRef, useEffect } from "react";
import { GoogleGenAI } from "@google/genai";
import { PDFDocument, PDFName, rgb, StandardFonts, degrees } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
import JSZip from "jszip";
import { Document, Packer, Paragraph, TextRun, HeadingLevel, PageBreak, convertInchesToTwip, ImageRun, Table as DocxTable, TableRow, TableCell, BorderStyle, WidthType, FrameAnchorType, FrameWrap, TextWrappingType, HorizontalPositionRelativeFrom, VerticalPositionRelativeFrom } from "docx";
import { useParams, useOutletContext } from "react-router";
import { Link } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import {
  CloudUpload, Upload, Download, FileText, CheckCircle, Check, X,
  Merge, Scissors, Lock, Image, Type, RotateCw, Sparkles, Search,
  AlignLeft, Calendar, LayoutTemplate, Info, Layers, Layout, Video, Copy, FileJson,
  Monitor, Unlock, ChevronRight, ChevronDown, Zap, Shield, ShieldAlert, KeyRound, ArrowRight, Droplets,
  Hash, Images, Tag, Code, Table, PenTool, ClipboardCheck, Shrink, Wand2, User, Users
} from "lucide-react";
import { pdfjs } from "react-pdf";
import * as XLSX from "xlsx";
import html2pdf from "html2pdf.js";

pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

const ONLY_ME_IMG = "file:///C:/Users/sc/.gemini/antigravity/brain/0dcc62f5-f2d6-4418-b9a1-fb479496f989/only_me_sign_1777709428776.png";
const SEVERAL_IMG = "file:///C:/Users/sc/.gemini/antigravity/brain/0dcc62f5-f2d6-4418-b9a1-fb479496f989/several_people_sign_1777709461069.png";

const toolData: Record<string, {
  title: string; h1: string; desc: string; icon: any; color: string; bg: string;
  features: string[]; faqs: { q: string; a: string }[];
  premium?: boolean; requiredRole?: string;
}> = {
  "merge-pdf": {
    title: "Merge PDF", h1: "Merge PDF Files Online — Free PDF Combiner Tool",
    desc: "Combine multiple PDF files into a single document instantly. Drag and drop your files, reorder pages, and download your merged PDF in seconds. No watermarks, no registration required for basic use.",
    icon: Merge, color: "#4F46E5", bg: "#EEF2FF",
    features: ["Combine unlimited PDFs", "Drag to reorder files", "Preserve all formatting", "No watermarks added"],
    faqs: [
      { q: "How many PDFs can I merge at once?", a: "Free users can merge up to 5 PDFs at once. Pro users get unlimited file merging with batch processing support." },
      { q: "Will merging affect the quality?", a: "No. Our merger preserves 100% of original quality including fonts, images, vector graphics, and embedded content." },
      { q: "Can I reorder pages before merging?", a: "Yes! After uploading, you can drag and drop to reorder both files and individual pages before creating the final merged PDF." },
    ]
  },
  "split-pdf": {
    title: "Split PDF", h1: "Split PDF Online — Extract Pages from PDF Free",
    desc: "Easily extract specific pages, split by page ranges, or divide your PDF into individual pages. Our smart split tool gives you complete control over how you divide your documents.",
    icon: Scissors, color: "#7C3AED", bg: "#F5F3FF",
    features: ["Split by page range", "Extract specific pages", "Split into individual pages", "Maintain original quality"],
    faqs: [
      { q: "Can I split a specific page range?", a: "Yes. Enter custom page ranges like '1-5, 8, 10-15' to extract exactly the pages you need into a new PDF." },
    ]
  },
  "compress-pdf": {
    title: "Compress PDF", h1: "Compress PDF Online — Reduce PDF File Size Free",
    desc: "Reduce your PDF file size without sacrificing visual quality. Our intelligent compression engine removes redundant data and optimizes images while preserving text clarity and document integrity.",
    icon: Lock, color: "#06B6D4", bg: "#ECFEFF",
    features: ["Up to 90% size reduction", "Smart auto compression", "Preserve text quality", "Batch compression (Pro)"],
    faqs: [
      { q: "How much can compression reduce file size?", a: "Depending on content, we can reduce file sizes by 30–90%. Documents with many images see the highest reduction." },
    ]
  },
  "ai-summarizer": {
    title: "AI PDF Summarizer", h1: "AI PDF Summarizer — Instant Smart Summaries with GPT-4",
    desc: "Upload any PDF and receive a comprehensive AI-generated summary in under 10 seconds. Our GPT-4 powered summarizer understands context, extracts key insights, and presents them in a clear, readable format.",
    icon: Sparkles, color: "#8B5CF6", bg: "#F5F3FF",
    features: ["GPT-4 powered analysis", "Key points extraction", "Multi-language support", "Export as PDF/Word"],
    faqs: [
      { q: "Is the AI summarizer free?", a: "The AI Summarizer is a Pro feature. You can try one free summary per day. Pro users get unlimited summaries with longer document support." },
    ],
    premium: true,
    requiredRole: "teacher"
  },
  "pdf-to-image": {
    title: "PDF to Image", h1: "Convert PDF to Image Online — PNG, JPG Converter",
    desc: "Convert any PDF page into high-quality PNG or JPG images. Set custom resolution (up to 600 DPI), choose formats, and download all converted images as a ZIP file.",
    icon: Image, color: "#10B981", bg: "#ECFDF5",
    features: ["Up to 600 DPI resolution", "PNG and JPG output", "Bulk download as ZIP", "Transparent backgrounds"],
    faqs: [
      { q: "What resolution are the output images?", a: "You can choose from 72, 150, 300, or 600 DPI. For print-quality images, we recommend 300 DPI or higher." },
    ]
  },
  "pdf-to-word": {
    title: "PDF to Word", h1: "Convert PDF to Word Online — Editable DOCX Converter",
    desc: "Transform PDF documents into fully editable Microsoft Word files while maintaining layout, fonts, tables, and formatting. Our OCR technology handles even scanned PDFs.",
    icon: Type, color: "#F59E0B", bg: "#FFFBEB",
    features: ["Preserves formatting", "OCR for scanned PDFs", "Tables and images kept", "Instant download"],
    faqs: [
      { q: "Can it convert scanned PDFs?", a: "Yes! Our OCR engine can process scanned PDFs and convert them to editable Word documents with high accuracy (98%+ for clean scans)." },
    ]
  },
  "rotate-pdf": {
    title: "Rotate PDF", h1: "Rotate PDF Pages Online — Fix PDF Orientation Free",
    desc: "Quickly rotate individual pages or entire PDF documents by 90°, 180°, or 270°. Fix landscape pages, correct scanned documents, and save your perfectly oriented PDF instantly.",
    icon: RotateCw, color: "#EF4444", bg: "#FEF2F2",
    features: ["Rotate single pages", "Rotate all pages at once", "90°, 180°, 270° options", "Instant preview"],
    faqs: []
  },
  "ats-checker": {
    title: "ATS Resume Checker", h1: "Free ATS Resume Checker — AI-Powered Resume Analyzer",
    desc: "Upload your resume PDF and get an instant ATS (Applicant Tracking System) compatibility score. Our AI analyzes keyword density, formatting, and structure to maximize your job application success rate.",
    icon: Search, color: "#06B6D4", bg: "#ECFEFF",
    features: ["ATS compatibility score", "Keyword gap analysis", "Formatting feedback", "Job description matching"],
    faqs: [],
    premium: true,
  },
  "flashcard-gen": {
    title: "Flashcard Generator", h1: "AI Flashcard Generator from PDF — Auto Study Cards",
    desc: "Transform any PDF textbook, lecture notes, or research paper into interactive study flashcards powered by AI. Perfect for exam prep, revision, and knowledge retention.",
    icon: Sparkles, color: "#EC4899", bg: "#FDF2F8",
    features: ["AI content extraction", "Q&A format flashcards", "Export to Anki", "Spaced repetition ready"],
    faqs: [],
    premium: true,
    requiredRole: "student"
  },
  "notes-extractor": {
    title: "Notes Extractor", h1: "AI Notes Extractor — Extract Key Study Concepts",
    desc: "Automatically extract key terms, definitions, and important concepts from your textbook or lecture PDFs. Designed to streamline your study sessions.",
    icon: FileText, color: "#8B5CF6", bg: "#F5F3FF",
    features: ["Extract definitions", "Identify key topics", "Bullet-point summaries", "Export to Word/PDF"],
    faqs: [],
    premium: true,
    requiredRole: "student"
  },
  "pdf-summarizer": {
    title: "PDF Summariser", h1: "AI PDF Summariser — Instant Smart Summaries",
    desc: "Get instant smart summaries of long academic papers and study materials. Understand the core context without reading hundreds of pages.",
    icon: AlignLeft, color: "#10B981", bg: "#ECFDF5",
    features: ["Quick TL;DR generation", "Chapter-by-chapter summaries", "Identify main arguments", "Focus modes"],
    faqs: [],
    premium: true,
    requiredRole: "student"
  },
  "pdf-watermark": {
    title: "PDF Watermark", h1: "Add Watermark to PDF Online — Free PDF Watermark Tool",
    desc: "Professionally watermark your PDF documents with custom text. Protect your files, assert ownership, mark drafts, or brand your documents with diagonal text overlays across every page.",
    icon: Droplets, color: "#0EA5E9", bg: "#F0F9FF",
    features: ["Custom watermark text", "Applied to all pages", "Diagonal placement", "Semi-transparent overlay"],
    faqs: []
  },
  "pdf-locker": {
    title: "PDF Locker", h1: "Lock PDF with Password — Encrypt & Protect PDF Online",
    desc: "Password-protect your PDF documents with strong encryption. Prevent unauthorized access, copying, and printing of your sensitive files. Enter a password and get a secured PDF instantly.",
    icon: KeyRound, color: "#DC2626", bg: "#FEF2F2",
    features: ["Password encryption", "Owner permissions control", "Prevent copying & printing", "AES-256 level security"],
    faqs: []
  },
  "unlock-pdf": {
    title: "Unlock PDF", h1: "Unlock PDF Online — Remove PDF Password Free",
    desc: "Remove password security from your PDFs instantly. Enter the required password to decrypt the file permanently and download your unprotected PDF in seconds.",
    icon: Unlock, color: "#10B981", bg: "#ECFDF5",
    features: ["Remove passwords instantly", "Permanent decryption", "No quality loss", "Works on all OS"],
    faqs: []
  },
  "page-number": {
    title: "Page Number", h1: "Add Page Numbers to PDF Online",
    desc: "Insert page numbers into your PDF with custom position and styling.",
    icon: Hash, color: "#4F46E5", bg: "#EEF2FF",
    features: ["Top or bottom placement", "Left, Center, or Right alignment", "Clean formatting", "Instant processing"],
    faqs: []
  },
  "images-to-pdf": {
    title: "Images to PDF", h1: "Convert Images to PDF Online",
    desc: "Turn your JPG, PNG, or WEBP images into a single PDF document instantly.",
    icon: Images, color: "#10B981", bg: "#ECFDF5",
    features: ["Multi-image upload", "Drag and drop ordering", "Maintains high resolution", "Instant conversion"],
    faqs: []
  },
  "image-compression": {
    title: "Image Compression", h1: "Compress Images Online — Reduce File Size Free",
    desc: "Reduce image file size without sacrificing visual quality. Supports JPG, PNG, and WebP formats with adjustable compression levels.",
    icon: Shrink, color: "#0EA5E9", bg: "#F0F9FF",
    features: ["Accepts JPG, PNG, WebP", "Adjustable compression", "Before/after preview", "Instant download"],
    faqs: []
  },
  "image-enhancer": {
    title: "Image Enhancer", h1: "AI Image Enhancer — Improve Clarity Free",
    desc: "Improve image clarity, brightness, and sharpness instantly using AI-powered enhancements.",
    icon: Wand2, color: "#A855F7", bg: "#FAF5FF",
    features: ["Brightness & Contrast", "Sharpness improvement", "Before/After slider", "AI-powered processing"],
    faqs: []
  },
  "metadata-editor": {
    title: "Metadata Editor", h1: "Edit PDF Metadata — Title, Author, Subject",
    desc: "View and modify the hidden meta properties of your PDF files.",
    icon: Tag, color: "#F59E0B", bg: "#FFFBEB",
    features: ["Edit Title & Author", "Update Subject & Keywords", "Clean hidden info", "Download instantly"],
    faqs: []
  },
  "html-to-pdf": {
    title: "HTML to PDF", h1: "Convert HTML to PDF Online",
    desc: "Transform raw HTML code into a beautifully formatted PDF document instantly.",
    icon: Code, color: "#ec4899", bg: "#fdf2f8",
    features: ["Raw HTML input", "Table support", "Preserves CSS styling", "Instant download"],
    faqs: []
  },
  "excel-to-pdf": {
    title: "Excel to PDF", h1: "Convert Excel XLSX to PDF Online",
    desc: "Upload your spreadsheets and convert them into clearly formatted PDF tables.",
    icon: Table, color: "#06B6D4", bg: "#ECFEFF",
    features: ["Read XLSX & CSV", "Formatted table rendering", "Multi-sheet support", "Fast conversion"],
    faqs: []
  },
  "sign-pdf": {
    title: "Sign PDF", h1: "Sign PDF Online — Free Electronic Signatures",
    desc: "Upload a signature image and place it precisely on your PDF document.",
    icon: PenTool, color: "#8B5CF6", bg: "#F5F3FF",
    features: ["Image signature overlay", "Drag positioning", "Resize capability", "Permanent stamp"],
    faqs: []
  },
  "study-planner": {
    title: "AI Study Planner", h1: "AI Study Planner — Generate Smart Exam Timetables",
    desc: "Automatically generate an intelligent study timetable based on your exam dates, subjects, and schedule. Transform your exam preparation.",
    icon: Calendar, color: "#F59E0B", bg: "#FFFBEB",
    features: ["Dynamic session allocation", "Difficulty balancing", "Revision scheduling", "Export to PDF"],
    faqs: [
      { q: "Can I edit the plan?", a: "The plan is generated based on optimal study techniques, but you can always re-generate with adjusted inputs." }
    ],
    premium: true,
    requiredRole: "student"
  },
  "presentation-maker": {
    title: "AI Presentation Maker", h1: "AI Presentation Maker — Instant Slide Outlines",
    desc: "Automatically structure and generate slide deck contents for any topic. Save hours of formatting and structuring your presentations.",
    icon: LayoutTemplate, color: "#3B82F6", bg: "#EFF6FF",
    features: ["Instant outline generation", "AI bullet points", "Export to PPT", "Customizable slide count"],
    faqs: [
      { q: "Can I export to PowerPoint?", a: "Yes, once the outline is generated, you can directly download it as a .pptx file ready for your presentation software." }
    ],
    premium: true,
    requiredRole: "student"
  },

  // ── Teacher Tools ─────────────────────────────────────────────────────────
  "question-gen": {
    title: "Question Generator", h1: "Question Generator — AI Exam & Quiz Maker",
    desc: "Generate quizzes and exam questions directly from your textbooks or lecture notes. Our AI analyzes the document and creates a structured list of questions with answers.",
    icon: Sparkles, color: "#7C3AED", bg: "#F5F3FF",
    features: ["Multiple choice & open-ended", "Extracts key topics automatically", "Download as PDF or DOCX", "Answers key included"],
    faqs: [
      { q: "Can I choose the difficulty level?", a: "Yes, you can adjust the depth and difficulty of the generated questions before downloading." }
    ],
    requiredRole: "teacher"
  },
  "auto-grading": {
    title: "Auto Grading AI", h1: "Auto Grading AI — Standardized Instant Feedback",
    desc: "Speed up your feedback loop with AI-assisted grading and constructive feedback for student work. Upload assignments and rubrics to get automated scoring suggestions.",
    icon: ClipboardCheck, color: "#10B981", bg: "#ECFDF5",
    features: ["Rubric-based grading", "Constructive feedback generation", "Plagiarism & AI detection", "Export grades to CSV"],
    faqs: [
      { q: "Does the AI assign the final grade?", a: "No, the AI provides a suggested score and draft feedback. You always have full control to adjust or approve." }
    ],
    requiredRole: "teacher"
  },
  "pdf-annotation": {
    title: "PDF Annotation Pro", h1: "PDF Annotation Pro — Advanced grading marks",
    desc: "Review and annotate student submissions with ease using advanced digital ink and comment tools. Add stickers, highlights, and margin notes precisely where needed.",
    icon: PenTool, color: "#F59E0B", bg: "#FFFBEB",
    features: ["Digital ink & drawing", "Pre-made grading stamps", "Inline text comments", "Collaborative review"],
    faqs: [
      { q: "Can students see my annotations?", a: "Yes, when you download and share the annotated PDF, all your marks and comments are saved within the file." }
    ],
    requiredRole: "teacher"
  },
  "lesson-planner": {
    title: "AI Lesson Planner", h1: "AI Lesson Planner — Automated Curriculum Design",
    desc: "Create comprehensive lesson plans and curriculum outlines based on your subject matter. Input your topics and learning objectives to receive a full week's schedule.",
    icon: Layout, color: "#3B82F6", bg: "#EFF6FF",
    features: ["Weekly & monthly outlines", "Standard-aligned goals", "Activity suggestions", "Export to Calendar / PDF"],
    faqs: [
      { q: "Can I align the plans with specific state standards?", a: "The AI can be instructed to include learning objectives that map to common core or specific regional standard formats." }
    ],
    requiredRole: "teacher"
  },

  // ── Business Tools ─────────────────────────────────────────────────────────
  "invoice-gen": {
    title: "AI Invoice Extractor", h1: "AI Invoice Extractor — Auto-Generate PDF Invoices",
    desc: "Automatically extract client names, line items, quantities, and prices from structured data and generate a professional, download-ready PDF invoice in seconds.",
    icon: FileText, color: "#06B6D4", bg: "#ECFEFF",
    features: ["Structured data extraction", "Auto-calculated totals", "Professional PDF output", "Instant download"],
    faqs: [
      { q: "Can I add multiple items?", a: "Yes — add as many line items as needed. Totals are calculated automatically." },
      { q: "Is a Stripe API required?", a: "No. Basic invoice generation is fully client-side and free. Stripe integration is optional for payment links." }
    ],
    requiredRole: "business"
  },
  "contract-review": {
    title: "Contract AI Review", h1: "Contract AI Review — AI-Powered Legal Risk Analysis",
    desc: "Upload or paste any contract and let our GPT-4 powered engine identify high-risk clauses, flag missing protections, and suggest actionable improvements.",
    icon: ShieldAlert, color: "#8B5CF6", bg: "#F5F3FF",
    features: ["Risk classification (High/Med/Low)", "Clause-level analysis", "Improvement suggestions", "Downloadable report"],
    faqs: [
      { q: "What file formats are supported?", a: "You can paste plain text directly or upload .txt files. PDF parsing support is coming soon." },
      { q: "Is my contract data private?", a: "Yes. Text is sent only to the AI model and is never stored on our servers." }
    ],
    requiredRole: "business"
  },
  "branding-tools": {
    title: "Branding & Watermark", h1: "AI Branding Tools — Generate Brand Identity Instantly",
    desc: "Enter your business name, industry, and style preference — our AI generates a curated color palette, typography pairing, and a catchy tagline to kick-start your brand.",
    icon: Sparkles, color: "#F59E0B", bg: "#FFFBEB",
    features: ["5-color brand palette", "Font combination suggestions", "AI-generated tagline", "Downloadable brand kit"],
    faqs: [
      { q: "Can I regenerate if I don't like the result?", a: "Absolutely. Click 'Generate Another' to produce a fresh identity with the same or updated inputs." }
    ],
    requiredRole: "business"
  },
  "bulk-processing": {
    title: "Enterprise Bulk Processing", h1: "Enterprise Bulk PDF Processing — Process Thousands of PDFs",
    desc: "Upload multiple PDF files and apply batch operations — clean metadata, add watermarks, or re-save for compression — then download all results as a single ZIP archive.",
    icon: Layers, color: "#10B981", bg: "#ECFDF5",
    features: ["Multi-file upload", "Batch watermarking", "Metadata cleaning", "ZIP download"],
    faqs: [
      { q: "How many files can I process at once?", a: "There is no hard limit for client-side processing. For very large batches (100+ files), performance depends on your device memory." }
    ],
    requiredRole: "business"
  }
};

const relatedTools = [
  { label: "Merge PDF", id: "merge-pdf", icon: Merge },
  { label: "Split PDF", id: "split-pdf", icon: Scissors },
  { label: "Compress PDF", id: "compress-pdf", icon: Lock },
  { label: "AI Summarizer", id: "ai-summarizer", icon: Sparkles },
  { label: "PDF to Image", id: "pdf-to-image", icon: Image },
  { label: "PDF to Word", id: "pdf-to-word", icon: Type },
  { label: "PDF Watermark", id: "pdf-watermark", icon: Droplets },
  { label: "PDF Locker", id: "pdf-locker", icon: KeyRound },
  { label: "Unlock PDF", id: "unlock-pdf", icon: Unlock },
  { label: "Page Number", id: "page-number", icon: Hash },
  { label: "Images to PDF", id: "images-to-pdf", icon: Images },
  { label: "Image Compression", id: "image-compression", icon: Shrink },
  { label: "Image Enhancer", id: "image-enhancer", icon: Wand2 },
  { label: "Metadata Editor", id: "metadata-editor", icon: Tag },
  { label: "HTML to PDF", id: "html-to-pdf", icon: Code },
  { label: "Excel to PDF", id: "excel-to-pdf", icon: Table },
  { label: "Sign PDF", id: "sign-pdf", icon: PenTool },
];

const CUSTOM_FONTS: Record<string, string> = {
  "Inter": "https://fonts.gstatic.com/s/inter/v18/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuLyfAZ9hiA.ttf",
  "Roboto": "https://fonts.gstatic.com/s/roboto/v30/KFOmCnqEu92Fr1Mu4mxK.ttf",
  "Poppins": "https://fonts.gstatic.com/s/poppins/v20/pxiEyp8kv8JHgFVrJJfecg.ttf",
  "Montserrat": "https://fonts.gstatic.com/s/montserrat/v25/JTUHjIg1_i6t8kCHKm4MV9XDn5CL.ttf",
  "Outfit": "https://fonts.gstatic.com/s/outfit/v6/QGYvz_kZIn81H3RcfA.ttf",
  "Playfair Display": "https://fonts.gstatic.com/s/playfairdisplay/v30/nuFvD7K83om0HaPkStUXax6Onf3p.ttf",
  "Dancing Script": "https://fonts.gstatic.com/s/dancingscript/v24/If2cXTr6YS-zF4S-RwS_80LpW78y.ttf",
};

export function ToolPage() {
  let { toolId } = useParams();

  // If we are at a direct path like /compress-pdf, detect it from the URL
  if (!toolId) {
    const path = window.location.pathname.split("/").pop();
    if (path && toolData[path]) {
      toolId = path;
    }
  }

  // Default fallback
  const finalToolId = toolId || "merge-pdf";

  const toRoman = (num: number): string => {
    const lookup: [string, number][] = [
      ["M", 1000], ["CM", 900], ["D", 500], ["CD", 400],
      ["C", 100], ["XC", 90], ["L", 50], ["XL", 40],
      ["X", 10], ["IX", 9], ["V", 5], ["IV", 4], ["I", 1]
    ];
    let res = "";
    for (const [roman, val] of lookup) {
      while (num >= val) {
        res += roman;
        num -= val;
      }
    }
    return res || "0";
  };

  const { onLoginClick, darkMode, user } = useOutletContext<{ onLoginClick: () => void; darkMode: boolean; user: any }>();

  const tool = toolData[finalToolId] || toolData["merge-pdf"];
  const { h1, desc, icon: Icon, color, features, faqs, premium, requiredRole } = tool;

  const [dragOver, setDragOver] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [fileSizeBytes, setFileSizeBytes] = useState<number | null>(null);
  const [mergeFileSizes, setMergeFileSizes] = useState<number[]>([]);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);
  const [compressedSize, setCompressedSize] = useState<number | null>(null);
  const [compressLevel, setCompressLevel] = useState<"low" | "medium" | "high">("medium");
  const [imageCompressLevel, setImageCompressLevel] = useState<"low" | "medium" | "high">("medium");
  const [imageEnhanceBrightness, setImageEnhanceBrightness] = useState<number>(100);
  const [imageEnhanceContrast, setImageEnhanceContrast] = useState<number>(100);
  const [compressCurrentPage, setCompressCurrentPage] = useState(0);
  const [compressTotalPages, setCompressTotalPages] = useState(0);
  const [pdfToWordCurrentPage, setPdfToWordCurrentPage] = useState(0);
  const [pdfToWordTotalPages, setPdfToWordTotalPages] = useState(0);

  const [watermarkText, setWatermarkText] = useState("CONFIDENTIAL");
  const [watermarkColor, setWatermarkColor] = useState<"red" | "green" | "blue">("red");
  const [rotateDegrees, setRotateDegrees] = useState<90 | 180 | 270>(90);
  const [splitExtractAll, setSplitExtractAll] = useState(true);
  const [splitRanges, setSplitRanges] = useState("");
  const [pdfPassword, setPdfPassword] = useState("");
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [mergeFiles, setMergeFiles] = useState<File[]>([]);
  const [pdfToImageFormat, setPdfToImageFormat] = useState<"png" | "jpg">("png");
  const [pdfToImageDpi, setPdfToImageDpi] = useState<72 | 150 | 300 | 600>(150);
  const [pdfToImagePageCount, setPdfToImagePageCount] = useState<number>(0);
  const [pdfToImageCurrentPage, setPdfToImageCurrentPage] = useState<number>(0);
  const [pdfToImagePreviews, setPdfToImagePreviews] = useState<{ url: string; name: string }[]>([]);
  const [pdfPageCount, setPdfPageCount] = useState<number>(0);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [fileUploaded, setFileUploaded] = useState(false);

  // New Tool States
  const [pageNumberMode, setPageNumberMode] = useState<"single" | "facing">("single");
  const [pageNumberCover, setPageNumberCover] = useState(false);
  const [pageNumberPos, setPageNumberPos] = useState<"top-left" | "top-center" | "top-right" | "bottom-left" | "bottom-center" | "bottom-right">("bottom-center");
  const [pageNumberMargin, setPageNumberMargin] = useState<"Small" | "Recommended" | "Big">("Big");
  const [pageNumberStart, setPageNumberStart] = useState("1");
  const [pageNumberFrom, setPageNumberFrom] = useState("1");
  const [pageNumberTo, setPageNumberTo] = useState("");
  const [pageNumberFormat, setPageNumberFormat] = useState("Insert only page number (recommended)");
  const [pageNumberThumbnails, setPageNumberThumbnails] = useState<string[]>([]);
  const [pageNumberFontFamily, setPageNumberFontFamily] = useState("Helvetica");
  const [pageNumberFontSize, setPageNumberFontSize] = useState(12);
  const [pageNumberBold, setPageNumberBold] = useState(false);
  const [pageNumberItalic, setPageNumberItalic] = useState(false);
  const [pageNumberUnderline, setPageNumberUnderline] = useState(false);
  const [pageNumberColor, setPageNumberColor] = useState("#333333");
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [pdfToWordEngine, setPdfToWordEngine] = useState<"standard" | "ocr">("standard");
  const [pdfToWordLayout, setPdfToWordLayout] = useState<"exact" | "flowable">("flowable");
  const [metaTitle, setMetaTitle] = useState("");
  const [metaAuthor, setMetaAuthor] = useState("");
  const [metaSubject, setMetaSubject] = useState("");
  const [htmlContent, setHtmlContent] = useState("");
  const [signImage, setSignImage] = useState<File | null>(null);
  const [signX, setSignX] = useState(50);
  const [signY, setSignY] = useState(50);

  // Sign PDF enhanced workflow states
  const [signStep, setSignStep] = useState<"initial" | "configure" | "placement">("initial");
  const [signType, setSignType] = useState<"only-me" | "several">("only-me");
  const [signSubTab, setSignSubTab] = useState<"signature" | "initials" | "stamp">("signature");
  const [signName, setSignName] = useState("");
  const [signInitials, setSignInitials] = useState("");
  const [signFont, setSignFont] = useState("'Dancing Script', cursive");
  const [signColor, setSignColor] = useState("#333333");
  const [signMethod, setSignMethod] = useState<"type" | "draw" | "upload">("type");
  const signCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);

  // Handle drawing on canvas
  useEffect(() => {
    if (signStep === "configure" && signMethod === "draw" && signCanvasRef.current) {
      const canvas = signCanvasRef.current;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.strokeStyle = signColor;
        ctx.lineWidth = 3;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
      }
    }
  }, [signStep, signMethod, signColor]);

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    setIsDrawing(true);
    draw(e);
  };

  const stopDrawing = () => {
    setIsDrawing(false);
    if (signCanvasRef.current) {
      const canvas = signCanvasRef.current;
      const ctx = canvas.getContext("2d");
      ctx?.beginPath();
    }
  };

  const draw = (e: React.MouseEvent | React.TouchEvent | any) => {
    if (!isDrawing || !signCanvasRef.current) return;
    const canvas = signCanvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const clientX = ("touches" in e) ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
    const clientY = ("touches" in e) ? e.touches[0].clientY : (e as React.MouseEvent).clientY;

    const x = clientX - rect.left;
    const y = clientY - rect.top;

    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const clearCanvas = () => {
    if (signCanvasRef.current) {
      const canvas = signCanvasRef.current;
      const ctx = canvas.getContext("2d");
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
    }
  };

  // Metadata Editor UX states
  const [origMetaTitle, setOrigMetaTitle] = useState("");
  const [origMetaAuthor, setOrigMetaAuthor] = useState("");
  const [origMetaSubject, setOrigMetaSubject] = useState("");
  const [metaToastVisible, setMetaToastVisible] = useState(false);
  const [metaVerified, setMetaVerified] = useState(false);
  const [showMetaHelpModal, setShowMetaHelpModal] = useState(false);

  // Flashcards state
  const [flashcards, setFlashcards] = useState<{ q: string, a: string }[]>([]);
  const [currentCard, setCurrentCard] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [studyNotes, setStudyNotes] = useState<string>("");

  // Study Planner state
  const [spExamDate, setSpExamDate] = useState("");
  const [spSubjects, setSpSubjects] = useState("");
  const [spHours, setSpHours] = useState("");
  const [spDifficulty, setSpDifficulty] = useState("");
  const [generatedPlan, setGeneratedPlan] = useState<{ day: string, task: string }[] | null>(null);

  // Presentation Maker state
  const [pmTopic, setPmTopic] = useState("");
  const [pmSlides, setPmSlides] = useState("7");
  const [pmLevel, setPmLevel] = useState("College");
  const [generatedPresentation, setGeneratedPresentation] = useState<{
    slide: string,
    title: string,
    content: string[],
    visualSuggestion?: string,
    iconSuggestion?: string,
    chartIdea?: string
  }[] | null>(null);

  // ── Load custom fonts for browser preview ────────────────────────────────
  useEffect(() => {
    if (CUSTOM_FONTS[pageNumberFontFamily]) {
      const fontName = pageNumberFontFamily;
      const linkId = `font-preview-${fontName.replace(/\s+/g, " - ").toLowerCase()}`;
      if (!document.getElementById(linkId)) {
        const link = document.createElement("link");
        link.id = linkId;
        link.rel = "stylesheet";
        link.href = `https://fonts.googleapis.com/css2?family=${fontName.replace(/\s+/g, "+")}&display=swap`;
        document.head.appendChild(link);
      }
    }
  }, [pageNumberFontFamily]);

  const fileRef = useRef<HTMLInputElement>(null);

  // ── Render PDF thumbnails for page-number tool ──────────────────────────────
  useEffect(() => {
    if (finalToolId !== "page-number" || !file) { setPageNumberThumbnails([]); return; }
    let cancelled = false;
    (async () => {
      try {
        const ab = await file.arrayBuffer();
        const pdf = await pdfjs.getDocument({ data: ab }).promise;
        const thumbs: string[] = [];
        for (let i = 1; i <= pdf.numPages; i++) {
          if (cancelled) return;
          const page = await pdf.getPage(i);
          const vp = page.getViewport({ scale: 0.22 });
          const canvas = document.createElement("canvas");
          canvas.width = vp.width;
          canvas.height = vp.height;
          const ctx = canvas.getContext("2d")!;
          await page.render({ canvasContext: ctx, viewport: vp } as any).promise;
          thumbs.push(canvas.toDataURL("image/jpeg", 0.7));
        }
        if (!cancelled) setPageNumberThumbnails(thumbs);
      } catch { /* ignore */ }
    })();
    return () => { cancelled = true; };
  }, [file, finalToolId]);

  // ── Dynamic document.title + meta description sync ─────────────────────────
  useEffect(() => {
    const t = toolData[finalToolId] || toolData["merge-pdf"];
    // Page title
    document.title = `${t.title} | PDF NOVA — Free Online PDF Tools`;

    // Meta description
    let metaDesc = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement("meta");
      metaDesc.name = "description";
      document.head.appendChild(metaDesc);
    }
    metaDesc.content = t.desc;

    // OG title
    let ogTitle = document.querySelector<HTMLMetaElement>('meta[property="og:title"]');
    if (!ogTitle) {
      ogTitle = document.createElement("meta");
      ogTitle.setAttribute("property", "og:title");
      document.head.appendChild(ogTitle);
    }
    ogTitle.content = `${t.title} | PDF NOVA`;

    // Restore generic title when user navigates away
    return () => {
      document.title = "PDF NOVA — Free Online PDF Tools";
    };
  }, [finalToolId]);

  // Helper: get progress status label
  const getProgressStatus = () => {
    if (progress < 30) return "Uploading...";
    if (progress < 70) return "Processing...";
    if (progress < 95) return "Finishing up...";
    return "Almost done!";
  };

  const bg = darkMode ? "#0F172A" : "#F8FAFC";
  const cardBg = darkMode ? "#1E293B" : "#FFFFFF";
  const text = darkMode ? "#F1F5F9" : "#0F172A";
  const muted = darkMode ? "#94A3B8" : "#64748B";
  const border = darkMode ? "#334155" : "#E2E8F0";

  // Access check
  if (requiredRole || premium) {
    if (!user) {
      return (
        <div style={{ padding: "100px 24px", minHeight: "80vh", background: bg, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ background: cardBg, padding: "40px", borderRadius: "24px", textAlign: "center", border: ` 1px solid ${border}`, maxWidth: "400px" }}>
            <div style={{ width: "64px", height: "64px", borderRadius: "16px", background: "rgba(239, 68, 68, 0.1)", display: "flex", alignItems: "center", justifyItems: "center", margin: "0 auto 24px" }}>
              <Unlock size={32} color="#EF4444" style={{ margin: "auto" }} />
            </div>
            <h2 style={{ fontSize: "24px", fontWeight: "bold", color: text, marginBottom: "12px" }}>Login Required</h2>
            <p style={{ color: muted, marginBottom: "24px" }}>Please log in to access this feature.</p>
            <button onClick={() => {
              localStorage.setItem("redirectAfterLogin", `/tool/${finalToolId}`)
              onLoginClick();
            }} style={{
              background: "#4F46E5", color: "white", padding: "12px 24px", borderRadius: "12px", border: "none", cursor: "pointer", fontWeight: "bold"
            }}>Log In to Continue</button>
          </div>
        </div>
      );
    }

    if (requiredRole && user.role && user.role !== requiredRole) {
      return (
        <div style={{ padding: "100px 24px", minHeight: "80vh", background: bg, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ background: cardBg, padding: "40px", borderRadius: "24px", textAlign: "center", border: ` 1px solid ${border}`, maxWidth: "400px" }}>
            <div style={{ width: "64px", height: "64px", borderRadius: "16px", background: "rgba(245, 158, 11, 0.1)", display: "flex", alignItems: "center", justifyItems: "center", margin: "0 auto 24px" }}>
              <Unlock size={32} color="#F59E0B" style={{ margin: "auto" }} />
            </div>
            <h2 style={{ fontSize: "24px", fontWeight: "bold", color: text, marginBottom: "12px" }}>Access Denied</h2>
            <p style={{ color: muted, marginBottom: "24px" }}>
              This tool requires the <strong>{requiredRole}</strong> role. You are currently logged in as <strong>{user.role}</strong>.
            </p>
          </div>
        </div>
      );
    }
  }

  async function handleFiles(fList: FileList | null) {
    if (!fList || fList.length === 0) return;

    if (finalToolId === "merge-pdf" || finalToolId === "images-to-pdf") {
      const arr = Array.from(fList);

      // Validation for merge-pdf
      if (finalToolId === "merge-pdf" && arr.some(f => !/\.pdf$/i.test(f.name))) {
        alert("Invalid file type detected. Please ensure all files are PDFs.");
        return;
      }
      // Validation for images-to-pdf
      if (finalToolId === "images-to-pdf" && arr.some(f => !/\.(png|jpe?g)$/i.test(f.name))) {
        alert("Invalid file type detected. Please ensure all files are Images (PNG, JPG).");
        return;
      }

      // Capture sizes synchronously before any async work or re-renders
      const newSizes = arr.map(f => f.size);
      setMergeFiles(prev => [...prev, ...arr]);
      setMergeFileSizes(prev => [...prev, ...newSizes]);
      setDone(false);
      setProgress(0);
      setCompressedSize(null);
      setFileUploaded(true);
    } else {
      const f = fList[0];

      // Validate single file operations
      let expectedExt = /\.pdf$/i;
      if (finalToolId === "excel-to-pdf") expectedExt = /\.(xlsx|xls|csv)$/i;
      else if (finalToolId === "image-compression" || finalToolId === "image-enhancer") expectedExt = /\.(png|jpe?g|webp)$/i;

      if (!expectedExt.test(f.name)) {
        alert("Invalid file type. Please upload the correct format for this tool.");
        return;
      }

      // Capture size synchronously as a plain number before any async work
      const capturedSize = f.size;
      setFile(f);
      setFileSizeBytes(capturedSize);
      setDone(false);
      setProgress(0);
      setCompressedSize(null);
      setFileUploaded(true);
      setPdfPageCount(0);
      (window as any)._backendOriginalSize = null;
      setPdfPassword("");
      setWatermarkText("CONFIDENTIAL");
      setWatermarkColor("red");
      setRotateDegrees(90);
      setSplitExtractAll(true);
      setSplitRanges("");
      setPdfToImagePreviews([]);
      setPdfToImageCurrentPage(0);
      setCompressCurrentPage(0);
      setCompressTotalPages(0);
      (window as any).currentProcessedIsImageZip = false;

      // Try to read page count, and for metadata-editor also extract existing metadata
      try {
        const { PDFDocument: PD } = await import("pdf-lib");
        const ab = await f.arrayBuffer();
        const pd = await PD.load(ab, { ignoreEncryption: true });
        setPdfPageCount(pd.getPageCount());

        if (finalToolId === "metadata-editor") {
          const existingTitle = pd.getTitle() || "";
          const existingAuthor = pd.getAuthor() || "";
          const existingSubject = pd.getSubject() || "";
          setOrigMetaTitle(existingTitle);
          setOrigMetaAuthor(existingAuthor);
          setOrigMetaSubject(existingSubject);
          // Pre-fill fields with existing values so user can edit rather than retype
          setMetaTitle(existingTitle);
          setMetaAuthor(existingAuthor);
          setMetaSubject(existingSubject);
          setMetaVerified(false);
        }
      } catch { /* ignore */ }

      const waitForInput = ["image-compression", "image-enhancer", "compress-pdf", "pdf-watermark", "pdf-locker", "rotate-pdf", "split-pdf", "unlock-pdf", "pdf-to-image", "pdf-to-word", "flashcard-gen", "notes-extractor", "pdf-summarizer", "page-number", "metadata-editor", "html-to-pdf", "sign-pdf", "excel-to-pdf"];
      if (!waitForInput.includes(finalToolId)) {
        processDocument(f);
      }
    }
  }

  async function processStudyPlanner() {
    setProcessing(true);
    setProgress(10);
    try {
      // @ts-ignore
      const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
      if (!apiKey) throw new Error("Gemini API key is required.");

      const promptText = `Generate an intelligent study timetable.
Exam Date: ${spExamDate}
Subjects: ${spSubjects}
Study hours per day: ${spHours}
Difficulty level per subject: ${spDifficulty}

        Format the output strictly as a JSON array where each object has "day" (string) and "task" (string). For example: 
        [{"day": "Day 1", "task": "DAA (Algorithms basics)"}, ...]`;

      const ai = new GoogleGenAI({ apiKey });

      setProgress(40);
      const result = await ai.models.generateContent({
        model: "gemini-2.0-flash",
        contents: promptText
      });
      const outputText = result.text || "";
      const jsonStr = outputText.substring(outputText.indexOf('['), outputText.lastIndexOf(']') + 1);
      const parsedPlan = JSON.parse(jsonStr);

      setGeneratedPlan(parsedPlan);
      setProgress(100);
      setTimeout(() => {
        setProcessing(false);
        setDone(true);
      }, 400);
    } catch (e: any) {
      console.error("Study Planner Error", e);
      alert("Failed to generate plan: " + (e.message || e));
      setProcessing(false);
      setProgress(0);
    }
  }

  async function processPresentationMaker() {
    setProcessing(true);
    setProgress(10);
    try {
      // @ts-ignore
      const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
      if (!apiKey) throw new Error("Gemini API key is required.");

      let contextText = "";
      if (file) {
        const arrayBuffer = await file.arrayBuffer();
        const pdfJsDoc = await pdfjs.getDocument({ data: new Uint8Array(arrayBuffer) }).promise;
        setProgress(30);
        for (let i = 1; i <= Math.min(10, pdfJsDoc.numPages); i++) {
          const page = await pdfJsDoc.getPage(i);
          const textContent = await page.getTextContent();
          contextText += textContent.items.map((item: any) => item.str || "").join(" ") + " \n";
        }
      }
      const promptText = `Generate a structured presentation outline with professional visual guidance.
Topic title: ${pmTopic}
Number of slides: ${pmSlides}
Presentation level: ${pmLevel}
${contextText ? `Reference Context: ${contextText.substring(0, 10000)}` : ''}

Format the output strictly as a JSON array where each object has:
      - "slide"(string, e.g., "Slide 1")
        - "title"(string, e.g., "Introduction")
        - "content"(an array of 3 - 5 strings representing bullet points)
        - "visualSuggestion"(a short description of a diagram or illustration for this slide)
        - "iconSuggestion"(a brief mention of a matching icon)
          - "chartIdea"(optional, a suggestion for a data visualization if relevant)

            Example:
            [{ "slide": "Slide 1", "title": "Introduction to...", "content": ["Point 1", "Point 2"], "visualSuggestion": "Diagram of...", "iconSuggestion": "Network icon", "chartIdea": "Pie chart showing..." }]`;

      const ai = new GoogleGenAI({ apiKey });

      setProgress(40 + (file ? 10 : 0));
      const result = await ai.models.generateContent({
        model: "gemini-2.0-flash",
        contents: promptText
      });
      const outputText = result.text || "";
      const jsonStr = outputText.substring(outputText.indexOf('['), outputText.lastIndexOf(']') + 1);
      const parsedSlides = JSON.parse(jsonStr);

      setGeneratedPresentation(parsedSlides);
      setProgress(100);
      setTimeout(() => {
        setProcessing(false);
        setDone(true);
      }, 400);
    } catch (e: any) {
      console.error("Presentation Error", e);
      alert("Failed to generate presentation: " + (e.message || e));
      setProcessing(false);
      setProgress(0);
    }
  }

  async function processMerge(filesToMerge: File[]) {
    if (filesToMerge.length < 2) {
      alert("Please select at least 2 PDF files to merge.");
      return;
    }
    setProcessing(true);
    setProgress(10);
    try {
      const mergedPdf = await PDFDocument.create();
      for (let i = 0; i < filesToMerge.length; i++) {
        const arrayBuffer = await filesToMerge[i].arrayBuffer();
        const pdf = await PDFDocument.load(arrayBuffer);
        const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
        copiedPages.forEach((page) => mergedPdf.addPage(page));
        setProgress(10 + ((i + 1) / filesToMerge.length) * 70);
      }

      const modifiedPdfBytes = await mergedPdf.save();
      setCompressedSize(modifiedPdfBytes.byteLength);

      const blob = new Blob([modifiedPdfBytes as any], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      (window as any).currentProcessedBlobUrl = url;
      (window as any).currentProcessedFileName = "merged_document.pdf";

      setTimeout(() => {
        setProcessing(false);
        setDone(true);
      }, 400);
    } catch (error) {
      console.error("Merge error", error);
      alert("Error merging PDFs. Please ensure all files are valid and not heavily encrypted.");
      setProcessing(false);
    }
  }

  async function processDocument(f: File) {
    setProcessing(true);
    try {
      setProgress(20);
      await new Promise(r => setTimeout(r, 400));

      const arrayBuffer = await f.arrayBuffer();
      let modifiedPdfBytes: Uint8Array = new Uint8Array(0);
      let outputFileName = "output_" + f.name;

      // Clear any previous docx state
      (window as any)._docxDirectBlob = null;
      (window as any)._docxDirectName = null;

      // ─────────────────────────────────────────────────────────────────────
      //  MERGE PDF - handled in processMerge instead
      // ─────────────────────────────────────────────────────────────────────
      if (finalToolId === "merge-pdf") {
        // Handled via processMerge directly.

        // ─────────────────────────────────────────────────────────────────────
        //  SPLIT PDF
        // ─────────────────────────────────────────────────────────────────────
      } else if (finalToolId === "split-pdf") {
        setProgress(30);
        const pdfDoc = await PDFDocument.load(arrayBuffer);
        const pageCount = pdfDoc.getPageCount();

        const zip = new JSZip();
        let subDocs: { name: string; doc: PDFDocument }[] = [];

        if (splitExtractAll) {
          // 1. Extract all pages into individual PDFs
          for (let i = 0; i < pageCount; i++) {
            const subDoc = await PDFDocument.create();
            const [copiedPage] = await subDoc.copyPages(pdfDoc, [i]);
            subDoc.addPage(copiedPage);
            // subDocs.push({ name: `page_${i + 1}_${f.name}`, doc: subDoc });
          }
        } else {
          // 2. Custom ranges
          const ranges = splitRanges.split(",").map(r => r.trim()).filter(Boolean);
          if (ranges.length === 0) throw new Error("Please specify at least one valid range.");
          for (let range of ranges) {
            const subDoc = await PDFDocument.create();
            const pagesToCopy: number[] = [];
            const parts = range.split("-").map(p => parseInt(p.trim(), 10));

            if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
              let start = Math.max(1, parts[0]);
              let end = Math.min(pageCount, parts[1]);
              if (start > end) { const temp = start; start = end; end = temp; }
              for (let i = start; i <= end; i++) pagesToCopy.push(i - 1);
            } else if (parts.length === 1 && !isNaN(parts[0])) {
              const p = parts[0];
              if (p >= 1 && p <= pageCount) pagesToCopy.push(p - 1);
            }

            if (pagesToCopy.length > 0) {
              const copiedPages = await subDoc.copyPages(pdfDoc, pagesToCopy);
              copiedPages.forEach(p => subDoc.addPage(p));
              subDocs.push({ name: `custom_range_${range.replace('-', '_')}_${f.name}`, doc: subDoc });
            }
          }
          if (subDocs.length === 0) throw new Error("No valid pages found in the specified ranges.");
        }

        setProgress(70);

        if (subDocs.length === 1) {
          // Single PDF fallback
          modifiedPdfBytes = await subDocs[0].doc.save();
          outputFileName = subDocs[0].name;
        } else {
          // Create Zip
          for (const { name, doc } of subDocs) {
            const bytes = await doc.save();
            zip.file(name, bytes);
          }
          setProgress(85);
          modifiedPdfBytes = await zip.generateAsync({ type: "uint8array" });
          outputFileName = `split_${f.name}.zip`;
        }

        // ─────────────────────────────────────────────────────────────────────
        //  ROTATE PDF
        // ────────────────────────────────────────────────────────────────────
        outputFileName = `split_${f.name}.zip`;
      } else if (finalToolId === `rotate-pdf`) {
        setProgress(40);
        const pdfDoc = await PDFDocument.load(arrayBuffer);
        const pages = pdfDoc.getPages();
        pages.forEach((page) => {
          const currentRotation = page.getRotation().angle;
          page.setRotation(degrees(currentRotation + rotateDegrees));
        });
        setProgress(80);
        modifiedPdfBytes = await pdfDoc.save();
        outputFileName = `rotated_${f.name}`;

        // ─────────────────────────────────────────────────────────────────────
        //  COMPRESS PDF  →  Canvas-based real compression (pdfjs-dist + pdf-lib)
        //  Each page is rendered to a canvas then re-encoded as JPEG at 75%
        //  quality. Works 100% client-side, no backend needed.
        // ─────────────────────────────────────────────────────────────────────
      } else if (finalToolId === "compress-pdf") {
        let usedBackend = false;

        // Per-level client-side settings
        // scale: render scale (lower = smaller canvas = smaller JPEG)
        // jpegQ: JPEG quality 0–1 (lower = more compression)
        const levelConfig = {
          low: { scale: 0.6, jpegQ: 0.45 },
          medium: { scale: 0.8, jpegQ: 0.65 },
          high: { scale: 1.0, jpegQ: 0.82 },
        } as const;
        const { scale: renderScale, jpegQ } = levelConfig[compressLevel];

        // ── Try backend first (Ghostscript) with a generous timeout ──────────
        try {
          setProgress(5);
          const formData = new FormData();
          formData.append("pd", f);
          formData.append("level", compressLevel);

          const ctrl = new AbortController();
          // 30 s — enough for large scanned PDFs on a local server
          const timeoutId = setTimeout(() => ctrl.abort(), 30000);

          const res = await fetch("/api/tools/compress-pdf", {
            method: "POST",
            body: formData,
            signal: ctrl.signal,
          });
          clearTimeout(timeoutId);

          if (!res.ok) {
            const errJson = await res.json().catch(() => ({}));
            throw new Error(errJson?.error || `Server error (HTTP ${res.status})`);
          }

          const blob = await res.blob();
          if (blob.size === 0) throw new Error("Empty response from server.");

          const buf = await blob.arrayBuffer();
          modifiedPdfBytes = new Uint8Array(buf);

          const origSize = parseInt(res.headers.get("X-Original-Size") ?? "0", 10);
          const compSize = parseInt(res.headers.get("X-Compressed-Size") ?? "0", 10);
          setCompressedSize(compSize || modifiedPdfBytes.byteLength);
          if (origSize > 0) (window as any)._backendOriginalSize = origSize;

          usedBackend = true;
          setProgress(95);
        } catch (backendErr: any) {
          console.warn("[compress-pdf] Backend unavailable, using canvas compression.", backendErr?.message);
        }

        // ── Client-side canvas compression (fallback) ────────────────────────
        // Renders every PDF page to a canvas at the chosen scale, then re-encodes
        // it as JPEG at the chosen quality and assembles a new PDF via pdf-lib.
        // Achieves 30–80% reduction depending on level and PDF content.
        if (!usedBackend) {
          setProgress(5);
          setCompressCurrentPage(0);
          setCompressTotalPages(0);

          const pdfJsDoc = await pdfjs.getDocument({ data: new Uint8Array(arrayBuffer) }).promise;
          const pageCount = pdfJsDoc.numPages;
          setCompressTotalPages(pageCount);

          const newPdf = await PDFDocument.create();

          for (let i = 1; i <= pageCount; i++) {
            setCompressCurrentPage(i);
            setProgress(5 + Math.round((i / pageCount) * 83));

            const srcPage = await pdfJsDoc.getPage(i);

            // White background fill before rendering (prevents dark artifacts in JPEG)
            const viewport = srcPage.getViewport({ scale: renderScale });
            const canvas = document.createElement("canvas");
            canvas.width = Math.max(1, Math.floor(viewport.width));
            canvas.height = Math.max(1, Math.floor(viewport.height));

            const ctx = canvas.getContext("2d");
            if (!ctx) throw new Error(`Canvas 2D context unavailable on page ${i}. Try a different browser.`);
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            await srcPage.render({ canvasContext: ctx as any, canvas, viewport }).promise;

            // Re-encode as JPEG — lossy compression is where the size reduction happens
            const dataUrl = canvas.toDataURL("image/jpeg", jpegQ);
            const b64 = dataUrl.split(",")[1];
            const jpegBytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));

            const embeddedImg = await newPdf.embedJpg(jpegBytes);
            const outPage = newPdf.addPage([canvas.width, canvas.height]);
            outPage.drawImage(embeddedImg, { x: 0, y: 0, width: canvas.width, height: canvas.height });
          }

          setProgress(92);
          modifiedPdfBytes = await newPdf.save();
          setCompressedSize(modifiedPdfBytes.byteLength);
        }
        outputFileName = `compressed_${f.name}`;

        // ─────────────────────────────────────────────────────────────────────
        //  PDF WATERMARK — client-side using pdf-lib
        // ─────────────────────────────────────────────────────────────────────
      } else if (finalToolId === "image-compression") {
        setProgress(20);
        // Detect correct MIME type from the file so the browser can decode it
        const mimeType = f.type || (f.name.match(/\.png$/i) ? "image/png" : f.name.match(/\.webp$/i) ? "image/webp" : "image/jpeg");
        const objectUrl = URL.createObjectURL(new Blob([arrayBuffer], { type: mimeType }));
        const img = document.createElement("img") as HTMLImageElement;
        await new Promise<void>((resolve, reject) => {
          img.onload = () => resolve();
          img.onerror = () => reject(new Error("Failed to load image. Please ensure the file is a valid JPG, PNG, or WebP."));
          img.src = objectUrl;
        });
        URL.revokeObjectURL(objectUrl);

        const canvas = document.createElement("canvas");
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const ctx = canvas.getContext("2d");
        if (!ctx) throw new Error("Canvas 2D context unavailable.");
        ctx.fillStyle = "#fffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);

        setProgress(60);
        let q = 0.8;
        if (imageCompressLevel === "low") q = 0.35;
        else if (imageCompressLevel === "medium") q = 0.6;

        // Use PNG for PNG inputs to preserve transparency; JPEG for others
        const isInputPng = /\.png$/i.test(f.name);
        const outMime = isInputPng ? "image/png" : "image/jpeg";
        const outExt = isInputPng ? "png" : "jpg";
        const dataUrl = canvas.toDataURL(outMime, isInputPng ? undefined : q);
        const b64 = dataUrl.split(",")[1];
        modifiedPdfBytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
        outputFileName = `compressed_${f.name.replace(/\.[^/.]+$/, "")}.${outExt}`;
        setCompressedSize(modifiedPdfBytes.byteLength);

      } else if (finalToolId === "image-enhancer") {
        setProgress(20);
        const img = document.createElement("img") as HTMLImageElement;
        img.src = URL.createObjectURL(new Blob([arrayBuffer]));
        await new Promise((resolve) => { img.onload = resolve; });

        const canvas = document.createElement("canvas");
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext("2d");

        ctx!.filter = `brightness(${imageEnhanceBrightness}%) contrast(${imageEnhanceContrast}%) saturate(120%)`;
        ctx!.drawImage(img, 0, 0);

        setProgress(80);
        const dataUrl = canvas.toDataURL("image/png");
        const b64 = dataUrl.split(",")[1];
        modifiedPdfBytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
        outputFileName = `enhanced_${f.name.replace(/\.[^/.]+$/, "")}.png`;
        setCompressedSize(modifiedPdfBytes.byteLength);

      } else if (finalToolId === "pdf-watermark") {
        setProgress(40);
        const pdfDoc = await PDFDocument.load(arrayBuffer);
        const font = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
        const pages = pdfDoc.getPages();
        const text = watermarkText.trim() || "WATERMARK";

        pages.forEach((page) => {
          const { width, height } = page.getSize();
          const fontSize = Math.min(width, height) * 0.09;
          const textWidth = font.widthOfTextAtSize(text, fontSize);

          let colorVal = rgb(0.95, 0.2, 0.2); // Bright Red default
          if (watermarkColor === "green") colorVal = rgb(0.1, 0.85, 0.25); // Bright Green
          else if (watermarkColor === "blue") colorVal = rgb(0.15, 0.45, 0.95); // Bright Blue

          page.drawText(text, {
            x: (width - textWidth) / 2,
            y: height / 2 - fontSize / 2,
            size: fontSize,
            font,
            color: colorVal,
            opacity: 0.45, // Increased opacity so the bright colors are clearly visible
            rotate: degrees(45),
          });
        });

        setProgress(80);
        modifiedPdfBytes = await pdfDoc.save();
        outputFileName = `watermarked_${f.name}`;

        // ─────────────────────────────────────────────────────────────────────
        //  PDF LOCKER — password-protect via backend Ghostscript
        // ─────────────────────────────────────────────────────────────────────
      } else if (finalToolId === "pdf-locker") {
        setProgress(30);
        const pwd = pdfPassword.trim() || "password123";

        try {
          const res = await fetch("/local-api/lock-pdf", {
            method: "POST",
            headers: { "x-pdf-password": encodeURIComponent(pwd) },
            body: arrayBuffer,
          });
          if (!res.ok) {
            const errJson = await res.json().catch(() => ({}));
            throw new Error(errJson?.error || `Failed to lock PDF locally (HTTP ${res.status})`);
          }
          const buf = await res.arrayBuffer();
          modifiedPdfBytes = new Uint8Array(buf);
        } catch (localErr: any) {
          console.warn("[pdf-locker] Local backend failed, trying standard API...", localErr?.message);
          const formData = new FormData();
          formData.append("pd", f);
          formData.append("password", pwd);

          const res = await fetch("/api/tools/lock-pdf", {
            method: "POST",
            body: formData,
          });

          if (!res.ok) {
            const errJson = await res.json().catch(() => ({}));
            throw new Error(errJson?.error || `Failed to lock PDF (HTTP ${res.status})`);
          }
          const buf = await res.arrayBuffer();
          modifiedPdfBytes = new Uint8Array(buf);
        }

        setProgress(80);
        outputFileName = `locked_${f.name}`;


        // ─────────────────────────────────────────────────────────────────────
        //  UNLOCK PDF — remove password via backend Ghostscript
        // ─────────────────────────────────────────────────────────────────────
      } else if (finalToolId === "unlock-pdf") {
        setProgress(30);
        const pwd = pdfPassword; // Don't trim as passwords might have spaces

        if (!pwd) {
          throw new Error("Password is required to unlock this PDF.");
        }

        try {
          const res = await fetch("/local-api/unlock-pdf", {
            method: "POST",
            headers: { "x-pdf-password": encodeURIComponent(pwd) },
            body: arrayBuffer,
          });
          if (!res.ok) {
            const errJson = await res.json().catch(() => ({}));
            throw new Error(errJson?.error || `Failed to unlock PDF locally (HTTP ${res.status})`);
          }
          const buf = await res.arrayBuffer();
          if (buf.byteLength < 500) {
            throw new Error("The unlocked PDF is too small. It might be corrupted or failed to process.");
          }
          modifiedPdfBytes = new Uint8Array(buf);
        } catch (localErr: any) {
          console.warn("[unlock-pdf] Local backend failed, trying standard API...", localErr?.message);
          const formData = new FormData();
          formData.append("pd", f);
          formData.append("password", pwd);

          const res = await fetch("/api/tools/unlock-pdf", {
            method: "POST",
            body: formData,
          });

          if (!res.ok) {
            const errJson = await res.json().catch(() => ({}));
            throw new Error(errJson?.error || `Failed to unlock PDF (HTTP ${res.status})`);
          }
          const buf = await res.arrayBuffer();
          if (buf.byteLength < 500) {
            throw new Error("The unlocked PDF is too small. It might be corrupted or failed to process.");
          }
          modifiedPdfBytes = new Uint8Array(buf);
        }

        setProgress(80);
        outputFileName = `unlocked_${f.name}`;

        // ─────────────────────────────────────────────────────────────────────
        //  PDF TO IMAGE — pdfjs-dist renders pages to canvas, then ZIP download
        // ─────────────────────────────────────────────────────────────────────
      } else if (finalToolId === "pdf-to-image") {
        setProgress(5);

        const pdfJsDoc = await pdfjs.getDocument({ data: new Uint8Array(arrayBuffer) }).promise;
        const pageCount = pdfJsDoc.numPages;
        setPdfToImagePageCount(pageCount);
        setPdfToImageCurrentPage(0);

        const scale = pdfToImageDpi / 72;
        const zip = new JSZip();
        const mimeType = pdfToImageFormat === "png" ? "image/png" : "image/jpeg";
        const ext = pdfToImageFormat;
        const quality = pdfToImageFormat === "jpg" ? 0.92 : 1;
        const baseName = f.name.replace(/\.pdf$/i, "");

        const previewItems: { url: string; name: string }[] = [];

        for (let i = 1; i <= pageCount; i++) {
          setPdfToImageCurrentPage(i);
          setProgress(5 + Math.round((i / pageCount) * 88));

          const page = await pdfJsDoc.getPage(i);
          const viewport = page.getViewport({ scale });

          const canvas = document.createElement("canvas");
          canvas.width = Math.floor(viewport.width);
          canvas.height = Math.floor(viewport.height);

          const ctx = canvas.getContext("2d");
          if (!ctx) throw new Error(`Canvas 2D context unavailable on page ${i}.`);

          if (pdfToImageFormat === "jpg") {
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(0, 0, canvas.width, canvas.height);
          }

          await page.render({ canvas: canvas, canvasContext: ctx as any, viewport }).promise;

          const imgBlob: Blob = await new Promise((resolve, reject) => {
            canvas.toBlob(
              (b) => b ? resolve(b) : reject(new Error("toBlob failed")),
              mimeType,
              quality
            );
          });
          const pageLabel = String(i).padStart(String(pageCount).length, "0");
          const pageName = `${baseName}_page_${pageLabel}.${ext}`;

          previewItems.push({ url: URL.createObjectURL(imgBlob), name: pageName });

          const imgBytes = new Uint8Array(await imgBlob.arrayBuffer());
          zip.file(pageName, imgBytes);
        }

        setPdfToImagePreviews(previewItems);
        setProgress(96);
        modifiedPdfBytes = await zip.generateAsync({ type: "uint8array" });
        outputFileName = `${baseName}_images.zip`;

        (window as any).currentProcessedIsImageZip = true;

      } else if (finalToolId === "pdf-to-word") {
        setProgress(5);
        setPdfToWordCurrentPage(0);
        setPdfToWordTotalPages(0);

        const pdfJsDoc = await pdfjs.getDocument({ data: new Uint8Array(arrayBuffer) }).promise;
        const pageCount = pdfJsDoc.numPages;
        setPdfToWordTotalPages(pageCount);

        const docxSections: any[] = [];
        const RENDER_SCALE = pdfToWordEngine === "ocr" ? 2.5 : 150 / 72; // Higher scale for OCR

        for (let pageNum = 1; pageNum <= pageCount; pageNum++) {
          setPdfToWordCurrentPage(pageNum);
          setProgress(5 + Math.round((pageNum / pageCount) * 88));

          const page = await pdfJsDoc.getPage(pageNum);
          const vp1 = page.getViewport({ scale: 1 });
          const ptW = vp1.width;
          const ptH = vp1.height;

          const twipW = Math.round(ptW * 20);
          const twipH = Math.round(ptH * 20);

          const children: any[] = [];

          if (pdfToWordEngine === "ocr") {
            // --- AI OCR Strategy ---
            const viewport = page.getViewport({ scale: RENDER_SCALE });
            const canvas = document.createElement("canvas");
            canvas.width = Math.floor(viewport.width);
            canvas.height = Math.floor(viewport.height);
            const ctx = canvas.getContext("2d")!;
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            await page.render({ canvasContext: ctx as any, viewport } as any).promise;

            const base64Img = canvas.toDataURL("image/jpeg", 0.9).split(",")[1];

            // Call Gemini for OCR
            const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
            if (!apiKey) throw new Error("Gemini API key is required for AI-OCR conversion.");

            const ai = new GoogleGenAI({ apiKey });

            const prompt = "Please perform high-accuracy OCR on this document page. Extract all text content and return it as raw text. Preserve paragraphs and lists. Do not add any commentary or labels.";
            const result = await ai.models.generateContent({
              model: "gemini-2.0-flash",
              contents: [
                prompt,
                { inlineData: { data: base64Img, mimeType: "image/jpeg" } }
              ]
            });

            const ocrText = result.text || "";
            const paragraphs = ocrText.split(/\n\s*\n/);

            for (const p of paragraphs) {
              if (!p.trim()) continue;
              children.push(new Paragraph({
                children: [new TextRun({ text: p.trim(), size: 24, font: "Arial" })],
                spacing: { before: 200, after: 200 }
              }));
            }

          } else {
            // --- Standard Hybrid Strategy ---
            const viewport = page.getViewport({ scale: RENDER_SCALE });
            const canvas = document.createElement("canvas");
            canvas.width = Math.floor(viewport.width);
            canvas.height = Math.floor(viewport.height);
            const ctx = canvas.getContext("2d")!;
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            const origFillText = ctx.fillText;
            ctx.fillText = function () { };
            await page.render({ canvasContext: ctx as any, viewport } as any).promise;
            ctx.fillText = origFillText;

            const pngData = new Uint8Array(await (await new Promise<Blob>(r => canvas.toBlob(b => r(b!), "image/png"))).arrayBuffer());
            const imgW = Math.round(ptW * (96 / 72));
            const imgH = Math.round(ptH * (96 / 72));

            const bgImageRun = new ImageRun({
              data: pngData,
              transformation: { width: imgW, height: imgH },
              type: "png",
              floating: {
                horizontalPosition: { relative: HorizontalPositionRelativeFrom.PAGE, offset: 0 },
                verticalPosition: { relative: VerticalPositionRelativeFrom.PAGE, offset: 0 },
                wrap: { type: TextWrappingType.NONE },
                behindDocument: true,
              }
            } as any);

            let bgAdded = false;
            const textContent = await page.getTextContent();
            const items = textContent.items.filter((item: any) => item.str.trim() !== "");

            if (items.length > 0) {
              const mappedItems = items.map((item: any) => {
                const [vx, vy] = viewport.convertToViewportPoint(item.transform[4], item.transform[5]);
                const fontH = Math.abs(item.transform[0] || item.transform[3] || 12);
                const fontName = item.fontName || "";
                return { ...item, vx, vy, fontH, fontName };
              });

              mappedItems.sort((a, b) => a.vy - b.vy || a.vx - b.vx);
              const lines: any[][] = [];
              for (const item of mappedItems) {
                const lastLine = lines[lines.length - 1];
                if (lastLine && Math.abs(lastLine[0].vy - item.vy) < item.fontH * 0.3) lastLine.push(item);
                else lines.push([item]);
              }

              let lastLineBottomY = 0;
              for (const line of lines) {
                line.sort((a, b) => a.vx - b.vx);
                let lineText = "";
                let lastX = -1;
                let maxFontH = 0;
                let isBold = false;
                let isItalic = false;

                for (const item of line) {
                  if (item.fontH > maxFontH) maxFontH = item.fontH;
                  if (item.fontName.toLowerCase().includes("bold")) isBold = true;
                  if (item.fontName.toLowerCase().includes("italic") || item.fontName.toLowerCase().includes("oblique")) isItalic = true;

                  if (lastX !== -1) {
                    const gap = item.vx - lastX;
                    if (gap > item.fontH * 0.15) {
                      lineText += " ".repeat(Math.max(1, Math.round(gap / (item.fontH * 0.25))));
                    }
                  }
                  lineText += item.str;
                  lastX = item.vx + (item.width || item.str.length * item.fontH * 0.5);
                }

                if (!lineText.trim()) continue;

                const firstItem = line[0];
                const xTwip = pdfToWordLayout === "flowable" ? 0 : Math.max(0, Math.round(firstItem.vx * 20));
                const currentTop = firstItem.vy - maxFontH * 0.8;
                let spaceBeforeTwip = 0;

                if (lastLineBottomY === 0) {
                  spaceBeforeTwip = Math.max(0, Math.round(currentTop * 20));
                } else {
                  const gapY = currentTop - lastLineBottomY;
                  if (gapY > 2) spaceBeforeTwip = Math.round(gapY * 20);
                }

                lastLineBottomY = firstItem.vy + (maxFontH * 0.2);

                const paragraphChildren: any[] = [];
                if (!bgAdded && pdfToWordLayout === "exact") {
                  paragraphChildren.push(bgImageRun);
                  bgAdded = true;
                }

                paragraphChildren.push(new TextRun({
                  text: lineText,
                  size: Math.round(maxFontH * 2),
                  bold: isBold,
                  italics: isItalic,
                  font: "Arial",
                }));

                children.push(new Paragraph({
                  indent: pdfToWordLayout === "flowable" ? undefined : { left: xTwip },
                  spacing: {
                    before: pdfToWordLayout === "flowable" ? (spaceBeforeTwip > 200 ? 200 : spaceBeforeTwip) : spaceBeforeTwip,
                    after: 0,
                    line: Math.round(maxFontH * 20 * 1.1),
                    lineRule: "auto" as any
                  },
                  children: paragraphChildren,
                }));
              }
            }

            if (!bgAdded && pdfToWordLayout === "exact") {
              children.push(new Paragraph({ children: [bgImageRun], spacing: { before: 0, after: 0 } }));
            }
          }

          docxSections.push({
            properties: {
              page: {
                size: { width: twipW, height: twipH, orientation: ptW > ptH ? "landscape" : "portrait" },
                margin: pdfToWordLayout === "flowable" ? { top: 720, bottom: 720, left: 720, right: 720 } : { top: 0, bottom: 0, left: 0, right: 0 },
              },
            },
            children: children,
          });
        }

        const baseName = f.name.replace(/\.pdf$/i, "");
        setProgress(95);

        const doc = new Document({
          creator: "PDF NOVA",
          title: baseName,
          description: `Converted from {f.name} using ${pdfToWordEngine} engine`,
          sections: docxSections,
        });

        const docxBlob = await Packer.toBlob(doc);
        outputFileName = `${baseName}.docx`;
        (window as any)._docxDirectBlob = docxBlob;
        (window as any)._docxDirectName = outputFileName;
        modifiedPdfBytes = new Uint8Array(await docxBlob.arrayBuffer());
        setCompressedSize(modifiedPdfBytes.byteLength);
      } else if (finalToolId === "page-number") {
        setProgress(30);
        const pdfDoc = await PDFDocument.load(arrayBuffer);

        // Font Selection Logic
        let font: any;
        if (CUSTOM_FONTS[pageNumberFontFamily]) {
          const fontUrl = CUSTOM_FONTS[pageNumberFontFamily];
          try {
            const fontBytes = await fetch(fontUrl).then(res => res.arrayBuffer());
            pdfDoc.registerFontkit(fontkit);
            font = await pdfDoc.embedFont(fontBytes);
          } catch (err) {
            console.error("Failed to load custom font, falling back to Helvetica", err);
            font = await pdfDoc.embedFont(StandardFonts.Helvetica);
          }
        } else {
          let fontName: any = pageNumberFontFamily;
          if (pageNumberBold && pageNumberItalic) {
            if (fontName === "Helvetica") fontName = StandardFonts.HelveticaBoldOblique;
            else if (fontName === "Courier") fontName = StandardFonts.CourierBoldOblique;
            else if (fontName === "Times") fontName = StandardFonts.TimesRomanBoldItalic;
          } else if (pageNumberBold) {
            if (fontName === "Helvetica") fontName = StandardFonts.HelveticaBold;
            else if (fontName === "Courier") fontName = StandardFonts.CourierBold;
            else if (fontName === "Times") fontName = StandardFonts.TimesRomanBold;
          } else if (pageNumberItalic) {
            if (fontName === "Helvetica") fontName = StandardFonts.HelveticaOblique;
            else if (fontName === "Courier") fontName = StandardFonts.CourierOblique;
            else if (fontName === "Times") fontName = StandardFonts.TimesRomanItalic;
          } else {
            if (fontName === "Helvetica") fontName = StandardFonts.Helvetica;
            else if (fontName === "Courier") fontName = StandardFonts.Courier;
            else if (fontName === "Times") fontName = StandardFonts.TimesRoman;
          }
          font = await pdfDoc.embedFont(fontName as any);
        }
        const pages = pdfDoc.getPages();
        const totalPages = pages.length;
        const fontSize = pageNumberFontSize;
        const marginPx = pageNumberMargin === "Small" ? 14 : pageNumberMargin === "Big" ? 56 : 28;

        const startNum = Math.max(1, parseInt(pageNumberStart) || 1);
        const fromPage = Math.max(1, parseInt(pageNumberFrom) || 1);
        let toPage = parseInt(pageNumberTo);
        if (isNaN(toPage) || toPage > totalPages || toPage < 1) toPage = totalPages;

        let numCounter = startNum;

        // Convert HEX to RGB
        const hexToRgb = (hex: string) => {
          const r = parseInt(hex.substring(1, 3), 16) / 255;
          const g = parseInt(hex.substring(3, 5), 16) / 255;
          const b = parseInt(hex.substring(5, 7), 16) / 255;
          return rgb(r, g, b);
        };
        const activeColor = hexToRgb(pageNumberColor);

        pages.forEach((page, idx) => {
          const currentPage = idx + 1;

          if (pageNumberCover && currentPage === 1) return; // skip cover
          if (currentPage < fromPage || currentPage > toPage) return; // outside range

          const { width, height } = page.getSize();

          let label = `${numCounter}`;
          if (pageNumberFormat === "Page {n}") {
            label = `Page ${numCounter}`;
          } else if (pageNumberFormat === "Page {n} of {m}") {
            label = `Page ${numCounter} of ${totalPages}`;
          } else if (pageNumberFormat === "Roman Numerals (i, ii, iii)") {
            label = toRoman(numCounter).toLowerCase();
          } else if (pageNumberFormat === "Roman Numerals (I, II, III)") {
            label = toRoman(numCounter).toUpperCase();
          }

          const textWidth = font.widthOfTextAtSize(label, fontSize);

          // Position logic considering facing pages
          let pos = pageNumberPos;
          if (pageNumberMode === "facing") {
            if (currentPage % 2 !== 0 && pos.endsWith("left")) pos = pos.replace("left", "right") as any;
            else if (currentPage % 2 === 0 && pos.endsWith("right")) pos = pos.replace("right", "left") as any;
          }

          // Determine X position
          let x: number;
          if (pos.endsWith("left")) {
            x = marginPx;
          } else if (pos.endsWith("right")) {
            x = width - textWidth - marginPx;
          } else {
            x = (width - textWidth) / 2;
          }

          // Determine Y position
          let y: number;
          if (pos.startsWith("top")) {
            y = height - marginPx - fontSize;
          } else {
            y = marginPx;
          }

          page.drawText(label, {
            x,
            y,
            size: fontSize,
            font,
            color: activeColor,
          });

          // Draw underline if needed
          if (pageNumberUnderline) {
            const underlineHeight = fontSize / 12;
            page.drawLine({
              start: { x: x, y: y - underlineHeight * 2 },
              end: { x: x + textWidth, y: y - underlineHeight * 2 },
              thickness: underlineHeight,
              color: activeColor,
            });
          }

          numCounter++;
        });

        setProgress(80);
        modifiedPdfBytes = await pdfDoc.save();
        outputFileName = `numbered_${f.name}`;

      } else if (finalToolId === "excel-to-pdf") {
        setProgress(15);
        const wb = XLSX.read(arrayBuffer, { type: 'array' });
        setProgress(35);

        const htmlParts = [];
        htmlParts.push(`
    <style>
            body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; margin: 0; padding: 20px; color: #1e293b;
}
            table { border-collapse: collapse; width: 100%; margin-bottom: 0; page-break-inside: auto; }
            tr { page-break-inside: avoid; page-break-after: auto; }
th, td { border: 1px solid #cbd5e1; padding: 6px 10px; text-align: left; font-size: 11px; }
            th { background-color: #f1f5f9; font-weight: 700; color: #0f172a; }
            .sheet-container { margin-bottom: 30px; page-break-after: always; }
            .sheet-container:last-child { page-break-after: avoid; }
            .sheet-name {
  background: #0f172a; color: white; display: inline-block;
  padding: 6px 16px; border-radius: 6px 6px 0 0;
  font-size: 13px; font-weight: bold; margin-bottom: 0;
}
          </style>
  `);

        for (let i = 0; i < wb.SheetNames.length; i++) {
          const sheetName = wb.SheetNames[i];
          const sheet = wb.Sheets[sheetName];
          htmlParts.push("<div class='sheet-container'>");
          htmlParts.push(`<div class='sheet-name'>${sheetName}</div>`);
          htmlParts.push(XLSX.utils.sheet_to_html(sheet));
          htmlParts.push("</div>");
        }

        const fullHtml = htmlParts.join("\n");
        setProgress(60);

        const res = await fetch("/local-api/html-to-pdf", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ html: fullHtml, format: "A4", orientation: "landscape" }),
        });

        if (!res.ok) {
          const errJson = await res.json().catch(() => ({}));
          throw new Error(errJson?.error || `Failed to convert Excel to PDF (HTTP ${res.status})`);
        }

        const buf = await res.arrayBuffer();
        modifiedPdfBytes = new Uint8Array(buf);
        setProgress(90);
        outputFileName = `converted_${f.name.replace(/\.(xlsx|xls|csv)$/i, '')}.pdf`;

      } else if (finalToolId === "flashcard-gen") {
        setProgress(5);

        const pdfJsDoc = await pdfjs.getDocument({ data: new Uint8Array(arrayBuffer) }).promise;
        const pageCount = pdfJsDoc.numPages;

        setProgress(15);
        let fullText = "";

        // Extract text from each page
        for (let pageNum = 1; pageNum <= pageCount; pageNum++) {
          setProgress(15 + Math.round((pageNum / pageCount) * 45));
          const page = await pdfJsDoc.getPage(pageNum);
          const textContent = await page.getTextContent();
          const strings = textContent.items.map((item: any) => item.str || "");
          fullText += strings.join(" ") + " \n";
        }

        setProgress(65);

        // Analyze and extract using Google GenAI
        // @ts-ignore
        const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

        if (!apiKey) {
          console.error("Gemini API key is missing. Please configure VITE_GEMINI_API_KEY in the environment file.");
          throw new Error("Gemini API key is required to generate AI flashcards and notes.");
        }

        const systemInstruction = `You are an intelligent AI study assistant designed to help students prepare for university exams.

Your task is to analyze the provided document text and generate high-quality study materials including flashcards and short exam-style notes.

IMPORTANT RULES:

  1. Each flashcard must contain a clear and meaningful question and a precise answer.
2. The answer must be derived directly from the document content.
3. Do NOT generate generic answers such as:
  - "Based on the document context..."
    - "The text discusses..."
    - "It represents a concept..."
  4. Answers must clearly explain the concept in 1–3 sentences.
5. Questions should test understanding of definitions, concepts, examples, and key ideas.
6. Ensure every answer directly explains the question using information from the document.
  7. If the document contains technical or academic concepts, generate answers suitable for university exams.

EXAM STYLE REQUIREMENTS:

  - Answers should be clear, accurate, and exam-ready.
- Use concise explanations that a student can write in exams.
- Prefer definitions, key points, and simple explanations.
- Avoid vague or filler text.

OUTPUT FORMAT:

SECTION 1 — SHORT NOTES
  [Generate concise exam-style notes summarizing the key concepts here]

SECTION 2 — FLASHCARDS
Flashcard 1
  Q: [Question here]
  A: [Answer here]

Flashcard 2
  Q: [Question here]
  A: [Answer here]`;

        const promptText = `DOCUMENT TEXT: \n${fullText.substring(0, 40000)} `;

        const ai = new GoogleGenAI({ apiKey });

        const result = await ai.models.generateContent({
          model: "gemini-2.0-flash",
          contents: systemInstruction + "\n\n" + promptText
        });
        const outputText = result.text || "";

        setProgress(85);

        // Parse AI response into notes and flashcards
        const sections = outputText.split(/SECTION 2 — FLASHCARDS/i);
        const notesRaw = sections[0].replace(/SECTION 1 — SHORT NOTES/i, "").trim();
        const flashcardsRaw = sections[1] || "";

        setStudyNotes(notesRaw);

        const cardMatches = [...flashcardsRaw.matchAll(/Q:\s*(.+?)\n+A:\s*(.+?)(?=\n+Flashcard|$)/gs)];
        let generatedCards = cardMatches.map(m => ({ q: m[1].trim(), a: m[2].trim() }));

        // Fallback simple parsing if regex misses something due to formatting
        if (generatedCards.length === 0) {
          const rawCards = flashcardsRaw.split(/Flashcard \d+/i).filter(c => c.trim());
          for (const rc of rawCards) {
            const qMatch = rc.match(/Q:\s*(.+?)\n/i);
            const aMatch = rc.match(/A:\s*([\s\S]+?)(?=\n\n|$)/i);
            if (qMatch && aMatch) {
              generatedCards.push({ q: qMatch[1].trim(), a: aMatch[1].trim() });
            }
          }
        }

        if (generatedCards.length === 0) {
          throw new Error("AI failed to format the flashcards properly. Please try again.");
        }

        // Set UI State
        setFlashcards(generatedCards);
        setCurrentCard(0);
        setIsFlipped(false);

        setProgress(95);

        // Provide text file for download
        outputFileName = `study_materials_${f.name}.txt`;
        const fileContent = `STUDY NOTES: \n\n${notesRaw} \n\nFLASHCARDS: \n\n${generatedCards.map((c, i) => `Flashcard ${i + 1}\nQ: ${c.q}\nA: ${c.a}\n`).join("\n")}`;
        modifiedPdfBytes = new TextEncoder().encode(fileContent);
        setCompressedSize(modifiedPdfBytes.byteLength);

      } else if (finalToolId === "metadata-editor") {
        setProgress(30);
        const pdfDoc = await PDFDocument.load(arrayBuffer);

        // ── 1. Info Dictionary (traditional PDF metadata) ─────────────────────
        if (metaTitle.trim()) pdfDoc.setTitle(metaTitle.trim());
        if (metaAuthor.trim()) pdfDoc.setAuthor(metaAuthor.trim());
        if (metaSubject.trim()) pdfDoc.setSubject(metaSubject.trim());
        pdfDoc.setProducer("PDF NOVA Metadata Editor");
        pdfDoc.setCreationDate(new Date());
        pdfDoc.setModificationDate(new Date());

        setProgress(55);

        // ── 2. XMP Metadata (required for modern viewers: Chrome, Adobe, etc.) ─
        // Build a spec-compliant XMP packet with Dublin Core + PDF namespaces.
        const now = new Date().toISOString();
        const safeTitle = (metaTitle.trim() || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
        const safeAuthor = (metaAuthor.trim() || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
        const safeSubject = (metaSubject.trim() || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

        const xmpXml = `<?xpacket begin="\uFEFF" id="W5M0MpCehiHzreSzNTczkc9d"?>
<x:xmpmeta xmlns:x="adobe:ns:meta/">
  <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">
    <rdf:Description rdf:about=""
        xmlns:dc="http://purl.org/dc/elements/1.1/"
        xmlns:pdf="http://ns.adobe.com/pdf/1.3/"
        xmlns:xmp="http://ns.adobe.com/xap/1.0/">
      <dc:title>
        <rdf:Alt>
          <rdf:li xml:lang="x-default">${safeTitle}</rdf:li>
        </rdf:Alt>
      </dc:title>
      <dc:creator>
        <rdf:Seq>
          <rdf:li>${safeAuthor}</rdf:li>
        </rdf:Seq>
      </dc:creator>
      <dc:description>
        <rdf:Alt>
          <rdf:li xml:lang="x-default">${safeSubject}</rdf:li>
        </rdf:Alt>
      </dc:description>
      <dc:subject>
        <rdf:Bag>
          <rdf:li>${safeSubject}</rdf:li>
        </rdf:Bag>
      </dc:subject>
      <pdf:Producer>PDF NOVA Metadata Editor</pdf:Producer>
      <xmp:CreateDate>${now}</xmp:CreateDate>
      <xmp:ModifyDate>${now}</xmp:ModifyDate>
      <xmp:MetadataDate>${now}</xmp:MetadataDate>
    </rdf:Description>
  </rdf:RDF>
</x:xmpmeta>
<?xpacket end="w"?>`;

        // Inject XMP as a Metadata stream on the PDF Catalog
        // (the correct low-level pdf-lib approach — no setMetadata() method exists)
        const metaBytes = new TextEncoder().encode(xmpXml);
        const metaStream = pdfDoc.context.stream(metaBytes, {
          Type: PDFName.of("Metadata"),
          Subtype: PDFName.of("XML"),
        });
        const metaRef = pdfDoc.context.register(metaStream);
        pdfDoc.catalog.set(PDFName.of("Metadata"), metaRef);

        setProgress(80);
        modifiedPdfBytes = await pdfDoc.save();

        // Clean filename: invoice.pdf → invoice_updated.pdf
        const baseName = f.name.replace(/\.pdf$/i, "");
        outputFileName = `${baseName}_updated.pdf`;

      } else if (finalToolId === "sign-pdf") {
        setProgress(30);

        const pdfDoc = await PDFDocument.load(arrayBuffer);
        const page = pdfDoc.getPages()[0];

        let imageToEmbed;
        if (signMethod === "upload" && signImage) {
          const imgBuffer = await signImage.arrayBuffer();
          if (signImage.type === "image/png") {
            imageToEmbed = await pdfDoc.embedPng(imgBuffer);
          } else {
            imageToEmbed = await pdfDoc.embedJpg(imgBuffer);
          }
        } else if (signMethod === "draw" && signCanvasRef.current) {
          const blob: Blob = await new Promise(resolve => signCanvasRef.current!.toBlob(b => resolve(b!), "image/png"));
          const imgBuffer = await blob.arrayBuffer();
          imageToEmbed = await pdfDoc.embedPng(imgBuffer);
        } else if (signMethod === "type" && signName) {
          // ── Generate signature from text using Canvas ────────────────────
          const canvas = document.createElement("canvas");
          canvas.width = 1000;
          canvas.height = 300;
          const ctx = canvas.getContext("2d")!;
          // Use the selected font
          ctx.font = `italic 140px ${signFont}`;
          ctx.fillStyle = signColor;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(signName, 500, 150);

          const blob: Blob = await new Promise(resolve => canvas.toBlob(b => resolve(b!), "image/png"));
          const imgBuffer = await blob.arrayBuffer();
          imageToEmbed = await pdfDoc.embedPng(imgBuffer);
        } else if (signImage) {
          // Fallback for direct uploads if method not explicitly set
          const imgBuffer = await signImage.arrayBuffer();
          imageToEmbed = (signImage.type === "image/png") ? await pdfDoc.embedPng(imgBuffer) : await pdfDoc.embedJpg(imgBuffer);
        } else {
          throw new Error("Please set a signature or upload an image.");
        }

        setProgress(60);

        const { width, height } = page.getSize();

        // Constrain signature rendering dimensions
        const dims = imageToEmbed.scale(1);
        const maxWidth = 180;
        const maxHeight = 100;
        const scale = Math.min(maxWidth / dims.width, maxHeight / dims.height, 1);
        const drawWidth = dims.width * scale;
        const drawHeight = dims.height * scale;

        // Compute absolute coordinates from bottom-left origin
        const absX = (signX / 100) * (width - drawWidth);
        const absY = height - ((signY / 100) * (height - drawHeight)) - drawHeight;

        page.drawImage(imageToEmbed, {
          x: absX,
          y: absY,
          width: drawWidth,
          height: drawHeight,
        });

        setProgress(85);
        modifiedPdfBytes = await pdfDoc.save();
        outputFileName = `signed_${f.name}`;

      } else {
        let p = 20;
        const interval = setInterval(() => {
          p += Math.random() * 15;
          if (p >= 100) clearInterval(interval);
          setProgress(Math.min(p, 99));
        }, 200);

        await new Promise(r => setTimeout(r, 2000));
        clearInterval(interval);

        const pdfDoc = await PDFDocument.load(arrayBuffer);
        modifiedPdfBytes = await pdfDoc.save();
      }

      setProgress(100);

      // Record compressed size for non-compress tools too
      if (finalToolId !== "compress-pdf") {
        setCompressedSize(modifiedPdfBytes.byteLength);
      }

      // Create a downloadable blob — use correct MIME for .docx
      const isZip = outputFileName.endsWith(".zip");
      const isDocx = outputFileName.endsWith(".docx");
      const mimeType = isDocx
        ? "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        : isZip ? "application/zip" : "application/pd";
      const blob = new Blob([modifiedPdfBytes as any], { type: mimeType });
      const url = URL.createObjectURL(blob);

      (window as any).currentProcessedBlobUrl = url;
      (window as any).currentProcessedFileName = outputFileName;
      if (finalToolId !== "pdf-to-image") (window as any).currentProcessedIsImageZip = false;

      setTimeout(() => {
        setProcessing(false);
        setDone(true);
      }, 400);

    } catch (error: any) {
      console.error("PDF Processing Error", error);
      const msg = error?.message || "Unknown error";
      alert(`Error processing PDF: ${msg}\n\nPlease ensure the file is a valid PDF and try again.`);
      setProcessing(false);
      setProgress(0);
    }
  }


  function handleDownload() {
    // For DOCX files, use the direct blob to guarantee correct filename + extension
    const docxBlob = (window as any)._docxDirectBlob as Blob | undefined;
    const docxName = (window as any)._docxDirectName as string | undefined;
    if (finalToolId === "pdf-to-word" && docxBlob && docxName) {
      const docxUrl = URL.createObjectURL(
        new Blob([docxBlob], {
          type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        })
      );
      const a = document.createElement("a");
      a.href = docxUrl;
      a.download = docxName.endsWith(".docx") ? docxName : docxName + ".docx";
      a.style.display = "none";
      document.body.appendChild(a);
      a.click();
      setTimeout(() => {
        document.body.removeChild(a);
        URL.revokeObjectURL(docxUrl);
      }, 1000);
      return;
    }

    // Generic download for PDF / ZIP
    const url = (window as any).currentProcessedBlobUrl;
    const fileName = (window as any).currentProcessedFileName;
    if (url && fileName) {
      const a = document.createElement("a");
      a.href = url;
      a.download = fileName;
      a.style.display = "none";
      document.body.appendChild(a);
      a.click();
      setTimeout(() => document.body.removeChild(a), 1000);
    }
  }

  return (
    <div style={{ background: bg, minHeight: "100vh" }}>

      {/* ── Preview Modal ─────────────────────────────── */}
      <AnimatePresence>
        {showPreviewModal && file && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="modal-overlay"
            onClick={() => setShowPreviewModal(false)}
          >
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.85, opacity: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
              onClick={e => e.stopPropagation()}
              style={{
                background: cardBg, borderRadius: "24px", padding: "32px",
                maxWidth: "520px", width: "90vw",
                border: `1px solid ${border}`,
                boxShadow: "0 40px 100px rgba(0,0,0,0.4)"
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
                <h3 style={{ fontWeight: 700, fontSize: "18px", color: text }}>File Details</h3>
                <button onClick={() => setShowPreviewModal(false)}
                  style={{ background: "transparent", border: "none", cursor: "pointer", color: muted, padding: "4px" }}>
                  <X size={20} />
                </button>
              </div>
              <div style={{
                display: "flex", gap: "16px", padding: "20px", borderRadius: "16px",
                background: darkMode ? "#0F172A" : "#F8FAFC", border: `1px solid ${border}`,
                marginBottom: "20px"
              }}>
                <div style={{
                  width: "60px", height: "80px", borderRadius: "10px", flexShrink: 0,
                  background: `linear-gradient(135deg, ${color}20, ${color}10)`,
                  border: `2px solid ${color}30`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  flexDirection: "column", gap: "4px"
                }}>
                  <FileText size={22} color={color} />
                  <span style={{ fontSize: "9px", fontWeight: 700, color: color, textTransform: "uppercase" }}>PDF</span>
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontWeight: 700, fontSize: "15px", color: text, marginBottom: "8px", wordBreak: "break-all" }}>{file.name}</p>
                  <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                    {[
                      { label: "File size", value: `${(file.size / 1024 / 1024).toFixed(2)} MB` },
                      { label: "Pages", value: pdfPageCount > 0 ? `${pdfPageCount} pages` : "Loading..." },
                      { label: "Type", value: "PDF Document" },
                    ].map(({ label, value }) => (
                      <div key={label} style={{ display: "flex", justifyContent: "space-between" }}>
                        <span style={{ fontSize: "13px", color: muted }}>{label}</span>
                        <span style={{ fontSize: "13px", fontWeight: 600, color: text }}>{value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div style={{ display: "flex", gap: "10px" }}>
                <button
                  onClick={() => { setShowPreviewModal(false); setFile(null); setFileUploaded(false); setPdfPageCount(0); }}
                  style={{
                    flex: 1, padding: "12px", borderRadius: "12px",
                    border: `1.5px solid ${border}`, background: "transparent",
                    color: text, fontWeight: 600, fontSize: "14px", cursor: "pointer"
                  }}>
                  Remove File
                </button>
                <button
                  onClick={() => setShowPreviewModal(false)}
                  style={{
                    flex: 2, padding: "12px", borderRadius: "12px", border: "none",
                    background: `linear-gradient(135deg, ${color}, #7C3AED)`,
                    color: "white", fontWeight: 700, fontSize: "14px", cursor: "pointer"
                  }}>
                  Continue ✓
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Breadcrumb ─────────────────────────────── */}
      <div style={{
        background: darkMode ? "rgba(30,41,59,0.8)" : "rgba(255,255,255,0.9)",
        backdropFilter: "blur(12px)",
        borderBottom: `1px solid ${border}`, padding: "12px 24px"
      }}>
        <div style={{ maxWidth: "1280px", margin: "0 auto", display: "flex", alignItems: "center", gap: "8px", fontSize: "13px", color: muted }}>
          <Link to="/" style={{ color: muted, textDecoration: "none", transition: "color 0.2s" }}
            onMouseEnter={e => (e.currentTarget.style.color = "#4F46E5")}
            onMouseLeave={e => (e.currentTarget.style.color = muted)}>Home</Link>
          <ChevronRight size={13} />
          <Link to="/" style={{ color: muted, textDecoration: "none", transition: "color 0.2s" }}
            onMouseEnter={e => (e.currentTarget.style.color = "#4F46E5")}
            onMouseLeave={e => (e.currentTarget.style.color = muted)}>Tools</Link>
          <ChevronRight size={13} />
          <span style={{ color: "#4F46E5", fontWeight: 600 }}>{tool.title}</span>
        </div>
      </div>

      <div style={{ maxWidth: "1280px", margin: "0 auto", padding: "40px 24px" }}>
        <div style={{ display: "grid", gap: "28px", alignItems: "start" }}
          className="grid-cols-1 lg:grid-cols-tool">

          {/* ── Main Content ── */}
          <div>
            {/* Hero */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              style={{ marginBottom: "32px" }}
            >
              <div style={{ display: "flex", alignItems: "flex-start", gap: "16px" }}>
                <div style={{
                  width: "56px", height: "56px", borderRadius: "16px", flexShrink: 0,
                  background: `linear-gradient(135deg, ${color}25, ${color}10)`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  boxShadow: `0 8px 24px ${color}25`
                }}>
                  <Icon size={26} color={color} />
                </div>
                <div>
                  <h1 style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 800, fontSize: "clamp(20px, 3vw, 30px)", color: text, lineHeight: 1.25, marginBottom: "10px" }}>
                    {h1}
                  </h1>
                  <p style={{ fontSize: "15px", color: muted, lineHeight: 1.8, maxWidth: "640px" }}>{desc}</p>
                </div>
              </div>
            </motion.div>

            {/* ── Upload Card ─────────────────────────── */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.1 }}
              style={{
                borderRadius: "24px", overflow: "hidden",
                boxShadow: darkMode
                  ? "0 8px 40px rgba(0,0,0,0.4), 0 0 0 1px rgba(255,255,255,0.05)"
                  : "0 8px 40px rgba(0,0,0,0.08)",
                border: `1px solid ${border}`, marginBottom: "28px"
              }}
            >
              {/* ── AI Tools Forms ── */}
              {
                !done && finalToolId === "study-planner" && (
                  <div style={{ padding: "40px", background: cardBg }}>
                    <div style={{ display: "grid", gap: "20px" }}>
                      <div>
                        <label style={{ display: "block", marginBottom: "8px", fontWeight: 600, color: text }}>Subjects / Topics</label>
                        <input type="text" value={spSubjects} onChange={e => setSpSubjects(e.target.value)} placeholder="e.g. DAA, DBMS, Python"
                          style={{ width: "100%", padding: "14px", borderRadius: "10px", border: ` 1px solid ${border}`, background: bg, color: text, fontSize: "15px" }} />
                      </div>
                      <div>
                        <label style={{ display: "block", marginBottom: "8px", fontWeight: 600, color: text }}>Exam Date & Days Left</label>
                        <input type="text" value={spExamDate} onChange={e => setSpExamDate(e.target.value)} placeholder="e.g. 20 June (14 days remaining)"
                          style={{ width: "100%", padding: "14px", borderRadius: "10px", border: ` 1px solid ${border}`, background: bg, color: text, fontSize: "15px" }} />
                      </div>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
                        <div>
                          <label style={{ display: "block", marginBottom: "8px", fontWeight: 600, color: text }}>Study Hours/Day (Optional)</label>
                          <input type="text" value={spHours} onChange={e => setSpHours(e.target.value)} placeholder="e.g. 4 hours"
                            style={{ width: "100%", padding: "14px", borderRadius: "10px", border: ` 1px solid ${border}`, background: bg, color: text, fontSize: "15px" }} />
                        </div>
                        <div>
                          <label style={{ display: "block", marginBottom: "8px", fontWeight: 600, color: text }}>Difficulty (Optional)</label>
                          <input type="text" value={spDifficulty} onChange={e => setSpDifficulty(e.target.value)} placeholder="e.g. DAA is hard"
                            style={{ width: "100%", padding: "14px", borderRadius: "10px", border: ` 1px solid ${border}`, background: bg, color: text, fontSize: "15px" }} />
                        </div>
                      </div>
                      <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={processStudyPlanner} disabled={!spSubjects || !spExamDate}
                        style={{ width: "100%", padding: "16px", borderRadius: "12px", background: `linear-gradient(135deg, ${color}, ${color}CC)`, color: "white", fontSize: "15px", fontWeight: 700, border: "none", cursor: spSubjects && spExamDate ? "pointer" : "not-allowed", opacity: spSubjects && spExamDate ? 1 : 0.6, marginTop: "10px" }}
                      >
                        Generate Study Plan
                      </motion.button>
                    </div>
                  </div>
                )
              }

              {
                !done && finalToolId === "presentation-maker" && (
                  <div style={{ padding: "40px", background: cardBg }}>
                    <div style={{ display: "grid", gap: "24px" }}>
                      <div>
                        <label style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px", fontWeight: 700, color: text, fontSize: "15px" }}>
                          <Type size={18} color={color} /> Topic or Title
                        </label>
                        <input type="text" value={pmTopic} onChange={e => setPmTopic(e.target.value)} placeholder="e.g. Neural Networks and Deep Learning"
                          style={{ width: "100%", padding: "14px", borderRadius: "10px", border: ` 1px solid ${border}`, background: bg, color: text, fontSize: "15px", transition: "all 0.2s" }}
                          className="focus:border-primary" />
                        <p style={{ fontSize: "12px", color: muted, marginTop: "6px" }}>The central theme of your presentation</p>
                      </div>

                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px" }}>
                        <div>
                          <label style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px", fontWeight: 700, color: text, fontSize: "15px" }}>
                            <Layout size={18} color={color} /> Number of Slides
                          </label>
                          <input
                            type="number" min="3" max="50" value={pmSlides}
                            onChange={e => {
                              const val = parseInt(e.target.value);
                              if (isNaN(val)) setPmSlides("");
                              else setPmSlides(Math.min(50, Math.max(0, val)).toString());
                            }}
                            onBlur={() => {
                              const val = parseInt(pmSlides);
                              if (isNaN(val) || val < 3) setPmSlides("3");
                            }}
                            onWheel={(e) => (e.target as HTMLInputElement).blur()}
                            style={{ width: "100%", padding: "14px", borderRadius: "10px", border: ` 1px solid ${border}`, background: bg, color: text, fontSize: "15px" }} />
                          <p style={{ fontSize: "12px", color: muted, marginTop: "6px" }}>Recommended: 8–15 slides</p>
                        </div>
                        <div>
                          <label style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px", fontWeight: 700, color: text, fontSize: "15px" }}>
                            <Monitor size={18} color={color} /> Audience Level
                          </label>
                          <select value={pmLevel} onChange={e => setPmLevel(e.target.value)}
                            style={{ width: "100%", padding: "14px", borderRadius: "10px", border: ` 1px solid ${border}`, background: bg, color: text, fontSize: "15px" }}>
                            <option>School</option>
                            <option>College / Inter</option>
                            <option>Professional / Technical</option>
                          </select>
                          <p style={{ fontSize: "12px", color: muted, marginTop: "6px" }}>Adapts tone and complexity</p>
                        </div>
                      </div>

                      <div>
                        <label style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px", fontWeight: 700, color: text, fontSize: "15px" }}>
                          <FileText size={18} color={color} /> Reference Notes/Document (Optional)
                        </label>
                        {file ? (
                          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 18px", borderRadius: "12px", border: `1px solid ${color}50`, background: `${color}08` }}>
                            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                              <FileText size={20} color={color} />
                              <span style={{ fontSize: "14px", color: text, fontWeight: 600 }}>{file.name}</span>
                            </div>
                            <button onClick={() => setFile(null)} style={{ background: "transparent", border: "none", color: "#EF4444", cursor: "pointer", padding: "4px" }}><X size={18} /></button>
                          </div>
                        ) : (
                          <button onClick={() => fileRef.current?.click()} style={{
                            width: "100%", padding: "16px", borderRadius: "12px", border: `1.5px dashed ${border}`, background: "transparent", color: muted, fontWeight: 600, display: "flex", alignItems: "center", justifyContent: "center", gap: "10px", cursor: "pointer", transition: "all 0.2s"
                          }}
                            onMouseEnter={e => e.currentTarget.style.borderColor = color}
                            onMouseLeave={e => e.currentTarget.style.borderColor = border}>
                            <CloudUpload size={20} /> Upload PDF for Context
                          </button>
                        )}
                        <input ref={fileRef} type="file" accept=".pd" style={{ display: "none" }} onChange={e => { if (e.target.files?.length) setFile(e.target.files[0]); }} />
                        <p style={{ fontSize: "12px", color: muted, marginTop: "8px" }}>AI will use this document to generate more accurate slide content</p>
                      </div>

                      <motion.button
                        whileHover={{ scale: 1.01 }}
                        whileTap={{ scale: 0.99 }}
                        onClick={processPresentationMaker}
                        disabled={!pmTopic || processing}
                        style={{
                          width: "100%", padding: "18px", borderRadius: "14px",
                          background: processing ? (darkMode ? "#334155" : "#E2E8F0") : `linear-gradient(135deg, ${color}, ${color}DD)`,
                          color: processing ? muted : "white", fontSize: "16px", fontWeight: 800,
                          border: "none", cursor: (pmTopic && !processing) ? "pointer" : "not-allowed",
                          marginTop: "12px", display: "flex", alignItems: "center", justifyContent: "center", gap: "12px",
                          boxShadow: (pmTopic && !processing) ? `0 12px 32px ${color + '33'}` : "none",
                          transition: "all 0.3s"
                        }}
                      >
                        {processing ? (
                          <>
                            <div className="loading-spinner-small" style={{ width: "20px", height: "20px", border: `3px solid ${darkMode ? "#475569" : "#CBD5E1"}`, borderTopColor: color, borderRadius: "50%", animation: "spin 1s linear infinite" }} />
                            Generating Slides... ⏳
                          </>
                        ) : (
                          <>
                            <Sparkles size={20} /> Generate Presentation Outline
                          </>
                        )}
                      </motion.button>
                    </div>
                  </div>
                )}

              {/* ── HTML to PDF Tool ── */}
              {
                finalToolId === "html-to-pdf" && !done && (
                  <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4 }}
                    style={{
                      background: cardBg, borderRadius: "24px",
                      border: `1px solid ${border}`, overflow: "hidden",
                      boxShadow: "0 4px 24px rgba(0,0,0,0.06)"
                    }}
                  >
                    {/* Header */}
                    <div style={{
                      padding: "20px 28px",
                      borderBottom: `1px solid ${border}`,
                      background: `linear-gradient(135deg, ${color}12, ${color}06)`,
                      display: "flex", alignItems: "center", gap: "12px"
                    }}>
                      <div style={{
                        width: "42px", height: "42px", borderRadius: "12px",
                        background: `${color}20`,
                        display: "flex", alignItems: "center", justifyContent: "center"
                      }}>
                        <Code size={22} color={color} />
                      </div>
                      <div style={{ flex: 1 }}>
                        <p style={{ fontSize: "16px", fontWeight: 800, color: text }}>HTML to PDF Converter</p>
                        <p style={{ fontSize: "13px", color: muted }}>Paste your HTML code or upload a .html file to generate a PDF</p>
                      </div>
                      {/* Server status badge */}
                      <div id="html-pdf-server-badge" style={{
                        padding: "5px 10px", borderRadius: "20px", fontSize: "11px", fontWeight: 700,
                        background: "rgba(34,197,94,0.1)", color: "#22c55e",
                        border: "1px solid rgba(34,197,94,0.25)",
                        display: "flex", alignItems: "center", gap: "5px"
                      }}>
                        <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#22c55e", animation: "pulse 2s infinite" }} />
                        Puppeteer
                      </div>
                    </div >

                    <div style={{ padding: "28px", display: "flex", flexDirection: "column", gap: "20px" }}>

                      {/* .html File Upload */}
                      <div>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "10px" }}>
                          <Upload size={15} color={color} />
                          <p style={{ fontSize: "14px", fontWeight: 700, color: text }}>
                            Upload .html File <span style={{ fontSize: "12px", fontWeight: 400, color: muted }}>(optional)</span>
                          </p>
                        </div>
                        {(() => {
                          const [htmlFile, setHtmlFile] = (window as any).__htmlFileState ?? [null, null];
                          return htmlFile ? (
                            <div style={{
                              display: "flex", alignItems: "center", gap: "12px",
                              padding: "12px 16px", borderRadius: "12px",
                              background: `${color}08`, border: `1.5px solid ${color}35`
                            }}>
                              <div style={{
                                width: "36px", height: "36px", borderRadius: "8px",
                                background: `${color}18`,
                                display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0
                              }}>
                                <FileText size={18} color={color} />
                              </div>
                              <div style={{ flex: 1, minWidth: 0 }}>
                                <p style={{ fontSize: "13px", fontWeight: 600, color: text, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{htmlFile.name}</p>
                                <p style={{ fontSize: "11px", color: muted }}>{(htmlFile.size / 1024).toFixed(1)} KB · HTML File</p>
                              </div>
                              <button
                                onClick={() => {
                                  (window as any).__htmlFileState = [null, () => { }];
                                  setHtmlContent("");
                                  (window as any).__forceHtmlRefresh?.();
                                }}
                                style={{ background: "transparent", border: "none", cursor: "pointer", color: muted, padding: "4px" }}
                              ><X size={16} /></button>
                            </div>
                          ) : null;
                        })()}

                        {/* Drop zone for .html */}
                        <div
                          id="html-file-dropzone"
                          onClick={() => (document.getElementById("html-file-input") as HTMLInputElement)?.click()}
                          onDragOver={e => { e.preventDefault(); e.currentTarget.style.borderColor = color; e.currentTarget.style.background = `${color}08`; }}
                          onDragLeave={e => { e.currentTarget.style.borderColor = border; e.currentTarget.style.background = "transparent"; }}
                          onDrop={async e => {
                            e.preventDefault();
                            e.currentTarget.style.borderColor = border;
                            e.currentTarget.style.background = "transparent";
                            const f = e.dataTransfer.files[0];
                            if (!f) return;
                            if (!f.name.endsWith(".html") && !f.name.endsWith(".htm")) {
                              alert("Please upload a .html or .htm file only. PDF, Word, and image files are not supported.");
                              return;
                            }
                            const text = await f.text();
                            setHtmlContent(text);
                            (window as any).__htmlFileState = [f, () => { }];
                          }}
                          style={{
                            padding: "16px 20px", borderRadius: "12px", cursor: "pointer",
                            border: `1.5px dashed ${border}`,
                            background: "transparent",
                            display: "flex", alignItems: "center", gap: "12px",
                            transition: "all 0.2s", marginTop: "6px"
                          }}
                        >
                          <div style={{
                            width: "38px", height: "38px", borderRadius: "10px",
                            background: `${color}12`,
                            display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0
                          }}>
                            <Upload size={18} color={color} />
                          </div>
                          <div>
                            <p style={{ fontSize: "13px", fontWeight: 600, color: text }}>Click or drag a <span style={{ color }}>.html</span> file here</p>
                            <p style={{ fontSize: "11px", color: muted, marginTop: "2px" }}>Only .html / .htm files accepted — not PDF, Word, or images</p>
                          </div>
                        </div>
                        <input
                          id="html-file-input"
                          type="file"
                          accept=".html,.htm"
                          style={{ display: "none" }}
                          onChange={async e => {
                            const f = e.target.files?.[0];
                            if (!f) return;
                            const text = await f.text();
                            setHtmlContent(text);
                            (window as any).__htmlFileState = [f, () => { }];
                            e.target.value = "";
                          }}
                        />
                      </div>

                      {/* Divider */}
                      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                        <div style={{ flex: 1, height: "1px", background: border }} />
                        <span style={{ fontSize: "12px", color: muted, fontWeight: 600 }}>OR PASTE HTML BELOW</span>
                        <div style={{ flex: 1, height: "1px", background: border }} />
                      </div>

                      {/* HTML Code Editor */}
                      <div>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                            <Code size={15} color={color} />
                            <p style={{ fontSize: "14px", fontWeight: 700, color: text }}>HTML Code</p>
                          </div>
                          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                            {htmlContent && (
                              <button
                                onClick={() => { setHtmlContent(""); (window as any).__htmlFileState = [null, () => { }]; }}
                                style={{ fontSize: "11px", color: muted, background: "transparent", border: "none", cursor: "pointer", textDecoration: "underline" }}
                              >Clear</button>
                            )}
                            <span style={{ fontSize: "12px", color: muted }}>{htmlContent.length.toLocaleString()} chars</span>
                          </div>
                        </div>
                        <textarea
                          value={htmlContent}
                          onChange={e => setHtmlContent(e.target.value)}
                          placeholder={"<h1>Hello World</h1>\n<p>Your content here</p>\n\n<!-- Supports full CSS, tables, images, and custom fonts -->"}
                          spellCheck={false}
                          style={{
                            width: "100%", padding: "16px", borderRadius: "12px",
                            minHeight: "220px",
                            border: `1.5px solid {htmlContent ? color : border}`,
                            background: darkMode ? "#0a0f1e" : "#F8FAFC",
                            color: text, fontSize: "13px", fontFamily: "'Fira Code', 'Consolas', 'Monaco', monospace",
                            outline: "none", resize: "vertical", lineHeight: 1.7,
                            boxSizing: "border-box",
                            transition: "border-color 0.2s"
                          }}
                        />
                      </div>

                      {/* Live Preview */}
                      {htmlContent.trim() && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}
                          transition={{ duration: 0.3 }}
                        >
                          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "10px" }}>
                            <div style={{ width: "7px", height: "7px", borderRadius: "50%", background: "#22c55e", animation: "pulse 2s infinite" }} />
                            <p style={{ fontSize: "13px", fontWeight: 700, color: text }}>Live Preview</p>
                            <span style={{ fontSize: "11px", color: muted, marginLeft: "2px" }}>— what you'll see in the PDF</span>
                          </div>
                          <div style={{
                            borderRadius: "12px", overflow: "hidden",
                            border: `1.5px solid {border}`, background: "#fffff"
                          }}>
                            <div style={{
                              padding: "7px 12px",
                              background: darkMode ? "#1E293B" : "#F1F5F9",
                              borderBottom: `1px solid ${border}`,
                              display: "flex", alignItems: "center", gap: "6px"
                            }}>
                              {["#ff5f56", "#ffbd2e", "#27c93"].map(c => (
                                <div key={c} style={{ width: "10px", height: "10px", borderRadius: "50%", background: c }} />
                              ))}
                              <span style={{ fontSize: "11px", color: muted, marginLeft: "6px", fontFamily: "monospace" }}>preview.html</span>
                            </div>
                            <iframe
                              srcDoc={htmlContent}
                              sandbox="allow-same-origin"
                              title="HTML Preview"
                              style={{ width: "100%", height: "240px", border: "none", display: "block" }}
                            />
                          </div>
                        </motion.div>
                      )}

                      {/* Page Settings */}
                      <div style={{
                        display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px",
                        padding: "16px", borderRadius: "12px",
                        background: darkMode ? "rgba(255,255,255,0.03)" : "#F8FAFC",
                        border: `1px solid ${border}`
                      }}>
                        <div>
                          <p style={{ fontSize: "11px", fontWeight: 700, color: muted, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "8px" }}>Page Format</p>
                          <select id="htmlpdf-format" style={{
                            width: "100%", padding: "10px 12px", borderRadius: "8px",
                            border: `1.5px solid ${border}`, background: darkMode ? "#0F172A" : "#ffffff",
                            color: text, fontSize: "13px", outline: "none"
                          }}>
                            <option value="A4">A4 (standard)</option>
                            <option value="Letter">US Letter</option>
                            <option value="A3">A3 (large)</option>
                            <option value="Legal">Legal</option>
                          </select>
                        </div>
                        <div>
                          <p style={{ fontSize: "11px", fontWeight: 700, color: muted, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "8px" }}>Orientation</p>
                          <select id="htmlpdf-orientation" style={{
                            width: "100%", padding: "10px 12px", borderRadius: "8px",
                            border: `1.5px solid ${border}`, background: darkMode ? "#0F172A" : "#ff",
                            color: text, fontSize: "13px", outline: "none"
                          }}>
                            <option value="portrait">Portrait</option>
                            <option value="landscape">Landscape</option>
                          </select>
                        </div>
                      </div>

                      {/* Error message */}
                      {
                        (window as any).__htmlPdfError && (
                          <div style={{
                            padding: "14px 16px", borderRadius: "12px",
                            background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.25)",
                            display: "flex", alignItems: "center", gap: "10px"
                          }}>
                            <span style={{ fontSize: "18px" }}>⚠️</span>
                            <div>
                              <p style={{ fontSize: "13px", fontWeight: 700, color: "#EF4444", marginBottom: "2px" }}>Conversion Failed</p>
                              <p style={{ fontSize: "12px", color: muted }}>{(window as any).__htmlPdfError}</p>
                            </div>
                          </div>
                        )
                      }

                      {/* Convert Button */}
                      {
                        processing ? (
                          <div>
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
                              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: color, animation: "pulse 1.2s ease-in-out infinite" }} />
                                <span style={{ fontSize: "13px", fontWeight: 600, color: text }}>Generating PDF…</span>
                              </div>
                              <span style={{ fontSize: "13px", fontWeight: 800, color }}>{Math.round(progress)}%</span>
                            </div>
                            <div style={{ height: "10px", borderRadius: "100px", background: darkMode ? "#334155" : "#E2E8F0", overflow: "hidden" }}>
                              <motion.div
                                animate={{ width: `${progress}%` }}
                                transition={{ duration: 0.5, ease: "easeOut" }}
                                style={{
                                  height: "100%", borderRadius: "100px",
                                  background: `linear-gradient(90deg, ${color}, #7C3AED, #06B6D4)`,
                                  boxShadow: `0 0 16px ${color}60`
                                }}
                              />
                            </div>
                            <p style={{ fontSize: "12px", color: muted, marginTop: "10px", textAlign: "center" }}>
                              Browser-level rendering via Puppeteer — pixel-perfect output
                            </p>
                          </div>
                        ) : (
                          <motion.button
                            whileHover={htmlContent.trim() ? { scale: 1.02, boxShadow: `0 14px 36px ${color}44` } : {}}
                            whileTap={htmlContent.trim() ? { scale: 0.98 } : {}}
                            disabled={!htmlContent.trim()}
                            onClick={async () => {
                              if (!htmlContent.trim()) return;
                              (window as any).__htmlPdfError = null;
                              setProcessing(true);
                              setProgress(15);

                              const fakeProgress = setInterval(() => {
                                setProgress(prev => prev < 85 ? prev + Math.random() * 8 : prev);
                              }, 400);

                              try {
                                const format = (document.getElementById("htmlpdf-format") as HTMLSelectElement)?.value || "A4";
                                const orientation = (document.getElementById("htmlpdf-orientation") as HTMLSelectElement)?.value || "portrait";

                                const res = await fetch("/local-api/html-to-pdf", {
                                  method: "POST",
                                  headers: { "Content-Type": "application/json" },
                                  body: JSON.stringify({ html: htmlContent, format, orientation }),
                                });

                                clearInterval(fakeProgress);

                                if (!res.ok) {
                                  const errJson = await res.json().catch(() => ({ error: "Server error" }));
                                  throw new Error(errJson.error || `HTTP ${res.status}`);
                                }

                                setProgress(95);
                                const blob = await res.blob();
                                const url = URL.createObjectURL(blob);
                                (window as any).currentProcessedBlobUrl = url;
                                (window as any).currentProcessedFileName = `converted.pdf`;
                                setCompressedSize(blob.size);
                                setProgress(100);

                                setTimeout(() => {
                                  setProcessing(false);
                                  setDone(true);
                                }, 350);

                              } catch (err: any) {
                                clearInterval(fakeProgress);
                                (window as any).__htmlPdfError = err?.message || "Invalid HTML or conversion failed. Please check your markup.";
                                setProcessing(false);
                                setProgress(0);
                              }
                            }}
                            style={{
                              width: "100%", padding: "17px", borderRadius: "14px", border: "none",
                              background: htmlContent.trim()
                                ? `linear-gradient(135deg, ${color}, #7C3AED)`
                                : (darkMode ? "#334155" : "#E2E8F0"),
                              color: htmlContent.trim() ? "white" : muted,
                              fontSize: "15px", fontWeight: 800,
                              cursor: htmlContent.trim() ? "pointer" : "not-allowed",
                              display: "flex", alignItems: "center", justifyContent: "center", gap: "10px",
                              boxShadow: htmlContent.trim() ? `0 8px 28px ${color}35` : "none",
                              transition: "all 0.3s"
                            }}
                          >
                            <Download size={18} />
                            {htmlContent.trim() ? "Convert to PDF" : "Paste HTML to enable conversion"}
                          </motion.button>
                        )}

                      {/* Trust strip */}
                      <div style={{ display: "flex", gap: "20px", justifyContent: "center", flexWrap: "wrap", paddingTop: "4px" }}>
                        {[
                          { icon: "🧠", text: "Browser-level rendering" },
                          { icon: "🎨", text: "Full CSS support" },
                          { icon: "⚡", text: "Fast & accurate" },
                          { icon: "🔒", text: "100% Private — not saved" },
                        ].map(({ icon, text: bt }) => (
                          <span key={bt} style={{ fontSize: "12px", color: muted, display: "flex", alignItems: "center", gap: "5px", fontWeight: 500 }}>
                            {icon} {bt}
                          </span>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}

              {/* Done state for html-to-pdf */}
              {finalToolId === "html-to-pdf" && done && (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4 }}
                  style={{ background: cardBg, padding: "32px", borderRadius: "24px", border: `1px solid ${border}` }}
                >
                  {/* Success banner */}
                  <div style={{
                    textAlign: "center", marginBottom: "28px",
                    padding: "32px 24px", borderRadius: "20px",
                    background: "linear-gradient(135deg, rgba(34,197,94,0.08), rgba(16,185,129,0.04))",
                    border: "1px solid rgba(34,197,94,0.2)"
                  }}>
                    <motion.div
                      initial={{ scale: 0, rotate: -20 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ type: "spring", stiffness: 320, damping: 14 }}
                      style={{ display: "inline-block", marginBottom: "18px" }}
                    >
                      <div style={{
                        width: "82px", height: "82px", borderRadius: "50%",
                        background: "linear-gradient(135deg, rgba(34,197,94,0.2), rgba(16,185,129,0.08))",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        margin: "0 auto", boxShadow: "0 0 34px rgba(34,197,94,0.28)"
                      }}>
                        <CheckCircle size={42} color="#22C55E" />
                      </div>
                    </motion.div>
                    <h3 style={{ fontWeight: 800, fontSize: "22px", color: text, marginBottom: "8px" }}>PDF Ready ✅</h3>
                    <p style={{ color: muted, fontSize: "14px", lineHeight: 1.6 }}>
                      Your HTML has been rendered and converted using Puppeteer.<br />
                      Layout, fonts, and styling are pixel-perfect.
                    </p>
                  </div>

                  {/* Stats */}
                  {compressedSize && (
                    <div style={{
                      padding: "14px 20px", borderRadius: "12px", marginBottom: "20px",
                      background: `${color}08`, border: `1px solid ${color}28`,
                      display: "flex", alignItems: "center", justifyContent: "space-between"
                    }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <FileText size={16} color={color} />
                        <span style={{ fontSize: "13px", color: text, fontWeight: 600 }}>converted.pdf</span>
                      </div>
                      <span style={{ fontSize: "13px", fontWeight: 700, color }}>
                        {compressedSize > 1024 * 1024
                          ? `${(compressedSize / 1024 / 1024).toFixed(2)} MB`
                          : `${(compressedSize / 1024).toFixed(1)} KB`}
                      </span>
                    </div>
                  )
                  }

                  {/* Download CTA */}
                  <motion.button
                    onClick={handleDownload}
                    whileHover={{ scale: 1.02, boxShadow: `0 14px 36px {color}44` }}
                    whileTap={{ scale: 0.98 }}
                    style={{
                      width: "100%", padding: "17px", borderRadius: "12px", border: "none",
                      background: `linear-gradient(135deg, ${color}, #7C3AED)`,
                      color: "white", fontSize: "16px", fontWeight: 800,
                      cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "10px",
                      marginBottom: "12px", boxShadow: `0 8px 28px ${color}35`
                    }}
                  >
                    <Download size={20} /> Download PDF
                  </motion.button>

                  <button
                    onClick={() => {
                      setDone(false); setProgress(0); setCompressedSize(null);
                      (window as any).__htmlPdfError = null;
                    }}
                    style={{
                      width: "100%", padding: "13px", borderRadius: "12px",
                      border: `1px solid ${border}`, background: "transparent",
                      color: muted, fontSize: "14px", cursor: "pointer", fontWeight: 500
                    }}
                  >
                    Convert Another HTML
                  </button>
                </motion.div>
              )
              }

              {/* ── Upload Zone (no file yet) ── */}
              {
                !file && mergeFiles.length === 0 && finalToolId !== "study-planner" && finalToolId !== "presentation-maker" && finalToolId !== "html-to-pdf" && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    onDragOver={e => { e.preventDefault(); setDragOver(true); }}
                    onDragLeave={() => setDragOver(false)}
                    onDrop={e => { e.preventDefault(); setDragOver(false); handleFiles(e.dataTransfer.files); }}
                    onClick={() => fileRef.current?.click()}
                    className={`upload-zone${dragOver ? " drag-over" : ""}`}
                    style={{
                      padding: "80px 40px", textAlign: "center", cursor: "pointer",
                      background: dragOver
                        ? `linear-gradient(135deg, ${color}15, ${color}08)`
                        : (darkMode ? "rgba(30, 41, 59, 0.4)" : "rgba(255, 255, 255, 0.8)"),
                      backdropFilter: "blur(12px)",
                      border: `2px dashed ${dragOver ? color : (darkMode ? "#334155" : "#CBD5E1")}`,
                      borderRadius: "32px",
                      transition: "all 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
                      position: "relative",
                      overflow: "hidden",
                      boxShadow: dragOver
                        ? `0 20px 50px {color} 20, inset 0 0 60px ${color} 10`
                        : (darkMode ? "0 10px 30px rgba(0,0,0,0.2)" : "0 10px 30px rgba(0,0,0,0.05)")
                    }
                    }
                  >
                    {/* Decorative Mesh Gradient Background (Animated on drag over) */}
                    <AnimatePresence>
                      {
                        dragOver && (
                          <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            style={{
                              position: "absolute", inset: 0, zIndex: 0,
                              background: `radial-gradient(circle at 50% 50%, ${color}15 0%, transparent 70%)`,
                              pointerEvents: "none"
                            }}
                          />
                        )
                      }
                    </AnimatePresence >

                    <input ref={fileRef} type="file" multiple={finalToolId === "merge-pdf"} accept={finalToolId === "excel-to-pdf" ? ".xlsx,.xls,.csv" : (finalToolId === "image-compression" || finalToolId === "image-enhancer") ? "image/jpeg,image/png,image/webp" : ".pd"} style={{ display: "none" }}
                      onChange={e => { handleFiles(e.target.files); }} />

                    <motion.div
                      animate={{
                        y: dragOver ? -12 : 0,
                        scale: dragOver ? 1.05 : 1
                      }}
                      transition={{ type: "spring", stiffness: 350, damping: 22 }}
                    >
                      {/* Upload icon with double-ring pulsating glow */}
                      <div style={{ position: "relative", width: "100px", height: "100px", margin: "0 auto 32px" }}>
                        <motion.div
                          animate={{ scale: [1, 1.2, 1], opacity: [0.2, 0.1, 0.2] }}
                          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                          style={{
                            position: "absolute", inset: "-15px", borderRadius: "30%",
                            background: color, filter: "blur(25px)", zIndex: -1
                          }}
                        />
                        <div style={{
                          width: "100%", height: "100%", borderRadius: "28px",
                          background: dragOver
                            ? `linear-gradient(135deg, ${color}, #7C3AED)`
                            : `linear-gradient(135deg, ${color}25, ${color}15)`,
                          display: "flex", alignItems: "center", justifyContent: "center",
                          boxShadow: dragOver ? `0 20px 40px ${color}50` : `0 12px 24px ${color}15`,
                          transition: "all 0.4s ease",
                          border: dragOver ? "none" : `1px solid ${color}30`
                        }}>
                          <CloudUpload size={42} color={dragOver ? "white" : color} strokeWidth={1.5} />
                        </div >
                      </div >

                      <h3 style={{
                        fontWeight: 800, fontSize: "24px", color: text, marginBottom: "10px",
                        fontFamily: "'Outfit', 'Inter', sans-seriff", letterSpacing: "-0.02em"
                      }}>
                        {dragOver ? "📂 Drop it here!" : (finalToolId === "excel-to-pdf" ? "Drag & Drop Excel File" : (finalToolId === "image-compression" || finalToolId === "image-enhancer") ? "Drag & Drop Image" : "Drag & Drop PDF Here")}
                      </h3>
                      <p style={{ color: muted, fontSize: "15px", marginBottom: "32px", fontWeight: 500 }}>
                        or browse files from your device
                      </p>

                      {/* Primary CTA Button - High Premium Style */}
                      <motion.div
                        whileHover={{ scale: 1.05, y: -2 }}
                        whileTap={{ scale: 0.98 }}
                        style={{
                          display: "inline-flex", alignItems: "center", gap: "10px",
                          padding: "15px 36px", borderRadius: "16px",
                          background: `linear-gradient(135deg, ${color}, #7C3AED)`,
                          color: "white", fontSize: "15px", fontWeight: 700,
                          boxShadow: `0 15px 35px ${color}40`,
                          marginBottom: "36px",
                          cursor: "pointer",
                          border: "1px solid rgba(255,255,255,0.1)"
                        }}
                      >
                        <Upload size={19} strokeWidth={2.5} />
                        {finalToolId === "merge-pdf" ? "Upload PDF Files" : finalToolId === "excel-to-pdf" ? "Upload Excel File" : (finalToolId === "image-compression" || finalToolId === "image-enhancer") ? "Upload Image File" : "Upload PDF"}
                      </motion.div>

                      {/* Trust indicators with glass chips */}
                      <div style={{ display: "flex", justifyContent: "center", gap: "12px", flexWrap: "wrap" }}>
                        {[
                          { icon: <Shield size={14} />, text: "SSL Secure" },
                          { icon: <FileText size={14} />, text: "Up to 50MB" },
                          { icon: <RotateCw size={14} />, text: "Auto-Wipe" },
                        ].map((badge, i) => (
                          <motion.span
                            key={i}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 + i * 0.05 }}
                            className="trust-badge"
                            style={{
                              display: "inline-flex", alignItems: "center", gap: "6px",
                              padding: "6px 14px", borderRadius: "100px",
                              background: darkMode ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.03)",
                              border: `1px solid ${border} `,
                              fontSize: "12px", color: muted, fontWeight: 600
                            }}
                          >
                            <span style={{ color }}>{badge.icon}</span> {badge.text}
                          </motion.span>
                        ))}
                      </div>
                    </motion.div>
                  </motion.div >
                )}

              {/* ── PAGE NUMBER: Full-screen thumbnail grid layout ── */}
              {
                finalToolId === "page-number" && file && !done && (
                  <div style={{
                    background: darkMode ? "#0F172A" : "#F1F5F9",
                    borderRadius: "16px",
                    overflow: "hidden",
                    border: `1px solid ${border} `
                  }}>
                    {/* Top toolbar */}
                    <div style={{
                      display: "flex", alignItems: "center", justifyContent: "center",
                      gap: "10px", padding: "10px 16px",
                      background: darkMode ? "#1E293B" : "#fffff",
                      borderBottom: `1px solid ${border} `
                    }}>
                      <div style={{
                        display: "flex", alignItems: "center", gap: "8px",
                        padding: "6px 16px", borderRadius: "8px",
                        border: `1px solid ${border} `,
                        background: darkMode ? "#0F172A" : "#F8FAFC",
                        fontSize: "13px", color: text, fontWeight: 500,
                        maxWidth: "300px", overflow: "hidden"
                      }}>
                        <FileText size={13} color={color} />
                        <span style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{file?.name}</span>
                      </div>
                      <motion.button
                        onClick={() => file && processDocument(file)}
                        disabled={processing}
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.97 }}
                        style={{
                          padding: "7px 18px", borderRadius: "8px", border: "none",
                          background: processing ? "#94A3B8" : `linear-gradient(135deg, ${color}, #7C3AED)`,
                          color: "white", fontWeight: 700, fontSize: "13px",
                          cursor: processing ? "not-allowed" : "pointer",
                          display: "flex", alignItems: "center", gap: "6px"
                        }}
                      >
                        {
                          processing ? (
                            <> <motion.div animate={{ rotate: 360 }} transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
                              style={{ width: "13px", height: "13px", borderRadius: "50%", border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "white" }} />
                              Applying…</>
                          ) : (
                            <><Download size={13} /> Apply Page Numbers</>
                          )}
                      </motion.button >
                      <button
                        onClick={() => { setFile(null); setFileSizeBytes(null); setFileUploaded(false); setPdfPageCount(0); setPageNumberThumbnails([]); setProgress(0); }}
                        style={{ background: "transparent", border: "none", cursor: "pointer", color: muted, padding: "4px", display: "flex" }}
                      >
                        <X size={16} />
                      </button>
                    </div >

                    {/* Main content: thumbnails + options */}
                    < div style={{ display: "flex", height: "calc(100vh - 280px)", minHeight: "500px" }}>

                      {/* Thumbnails grid */}
                      < div style={{
                        flex: 1, overflowY: "auto", padding: "20px",
                        display: "flex", flexWrap: "wrap", gap: "12px",
                        alignContent: "flex-start", justifyContent: "center"
                      }}>
                        {
                          pageNumberThumbnails.length === 0 && (
                            <div style={{ margin: "auto", textAlign: "center", color: muted }}>
                              <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                                style={{
                                  width: "32px", height: "32px", borderRadius: "50%", border: `3px solid ${border}`, borderTopColor: color, margin: "0 auto 12px"
                                }} />
                              <p style={{ fontSize: "14px" }}
                              > Loading page previews…
                              </p>
                            </div>
                          )
                        }
                        {
                          pageNumberThumbnails.map((src, idx) => {
                            const pageNum = idx + 1;
                            const isNumbered = (() => {
                              const from = parseInt(pageNumberFrom) || 1;
                              const to = parseInt(pageNumberTo) || pdfPageCount || pageNumberThumbnails.length;
                              if (pageNumberCover && pageNum === 1) return false;
                              return pageNum >= from && pageNum <= to;
                            })();

                            // Dot position
                            const dotStyle: React.CSSProperties = {
                              position: "absolute", width: "9px", height: "9px",
                              borderRadius: "50%", background: "#EF4444",
                              boxShadow: "0 0 0 2px white"
                            };
                            const posTop = pageNumberPos.startsWith("top");
                            const posLeft = pageNumberPos.endsWith("left");
                            const posCenter = pageNumberPos.endsWith("center");
                            const posRight = pageNumberPos.endsWith("right");
                            Object.assign(dotStyle, {
                              top: posTop ? "6px" : undefined,
                              bottom: !posTop ? "6px" : undefined,
                              left: posLeft ? "6px" : posCenter ? "50%" : undefined,
                              right: posRight ? "6px" : undefined,
                              transform: posCenter ? "translateX(-50%)" : undefined,
                            });

                            return (
                              <motion.div
                                key={idx}
                                initial={{ opacity: 0, scale: 0.92 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: idx * 0.02, duration: 0.2 }}
                                style={{
                                  position: "relative", flexShrink: 0,
                                  borderRadius: "6px", overflow: "hidden",
                                  border: `2px solid ${border}`,
                                  background: "white",
                                  boxShadow: "0 2px 8px rgba(0,0,0,0.12)"
                                }}
                              >
                                <img
                                  src={src}
                                  alt={`Page ${pageNum}`}
                                  style={{ display: "block", width: "auto", height: "120px" }}
                                />
                                {isNumbered && <div style={dotStyle} />}
                              </motion.div>
                            );
                          })
                        }
                      </div >

                      {/* Right options panel */}
                      < div style={{
                        width: "260px", flexShrink: 0,
                        borderLeft: `1px solid ${border}`,
                        background: darkMode ? "#1E293B" : "#fffff",
                        overflowY: "auto",
                        display: "flex", flexDirection: "column"
                      }}>
                        {/* Scrollable content */}
                        < div style={{ flex: 1, overflowY: "auto", padding: "20px 18px 12px" }}>
                          {/* Title */}
                          < h3 style={{
                            fontSize: "17px", fontWeight: 800, color: text,
                            marginBottom: "16px", paddingBottom: "12px",
                            borderBottom: `1px solid ${border}`, textAlign: "center"
                          }}>Page Number options</h3>

                          {/* Page mode */}
                          <div style={{ marginBottom: "18px" }}>
                            <p style={{ fontSize: "13px", fontWeight: 600, color: text, marginBottom: "10px" }}>Page mode</p>
                            <div style={{ display: "flex", gap: "18px", marginBottom: "10px" }}>
                              {(["single", "facing"] as const).map(m => (
                                <label key={m} onClick={() => setPageNumberMode(m)}
                                  style={{ display: "flex", alignItems: "center", gap: "7px", cursor: "pointer", fontSize: "13px", color: text }}>
                                  <div style={{
                                    width: "16px", height: "16px", borderRadius: "50%",
                                    border: `2px solid ${pageNumberMode === m ? "#22C55E" : border}`,
                                    background: pageNumberMode === m ? "#22C55E" : "white",
                                    display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0
                                  }}>
                                    {pageNumberMode === m && <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: "white" }} />}
                                  </div>
                                  {m === "single" ? "Single page" : "Facing pages"}
                                </label>
                              ))}
                            </div>
                            <label onClick={() => setPageNumberCover(!pageNumberCover)}
                              style={{ display: "flex", alignItems: "center", gap: "7px", cursor: "pointer", fontSize: "12px", color: muted }}>
                              <div style={{
                                width: "14px", height: "14px", borderRadius: "3px",
                                border: `1.5px solid ${pageNumberCover ? "#22C55E" : border}`,
                                background: pageNumberCover ? "#22C55E" : "white",
                                display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0
                              }}>
                                {pageNumberCover && <CheckCircle size={9} color="white" />}
                              </div>
                              First page is cover page
                            </label>
                          </div>

                          {/* Position + Margin */}
                          <div style={{ display: "flex", gap: "12px", marginBottom: "18px", alignItems: "flex-start" }}>
                            <div>
                              <p style={{ fontSize: "13px", fontWeight: 600, color: text, marginBottom: "8px" }}>Position:</p>
                              <div style={{
                                display: "grid", gridTemplateColumns: "repeat(3,1fr)", gridTemplateRows: "repeat(3,1fr)",
                                width: "72px", height: "72px",
                                border: `1.5px solid ${border}`, borderRadius: "4px", overflow: "hidden",
                                background: darkMode ? "#0F172A" : "#F8FAFC"
                              }}>
                                {
                                  [
                                    "top-left", "top-center", "top-right",
                                    "mid-left", "mid-center", "mid-right",
                                    "bottom-left", "bottom-center", "bottom-right"
                                  ].map((pid, pi) => {
                                    // Map 9-cell grid to 6 actual positions (top row = top-*, bottom row = bottom-*, mid row = inactive)
                                    const posId = pi < 3 ? `top-${["left", "center", "right"][pi % 3]}`
                                      : pi >= 6 ? `bottom-${["left", "center", "right"][pi % 3]}`
                                        : null;
                                    const isSelected = posId && pageNumberPos === posId;
                                    const isActive = posId !== null;
                                    return (
                                      <div key={pid}
                                        onClick={() => isActive && setPageNumberPos(posId as any)}
                                        style={{
                                          borderRight: pi % 3 !== 2 ? `1px dashed ${border}` : "none",
                                          borderBottom: pi < 6 ? `1px dashed ${border}` : "none",
                                          display: "flex", alignItems: "center", justifyContent: "center",
                                          cursor: isActive ? "pointer" : "default",
                                          background: isSelected ? `${color}15` : "transparent",
                                          transition: "background 0.15s"
                                        }}>
                                        {isSelected && <div style={{ width: "9px", height: "9px", borderRadius: "50%", background: "#EF4444", boxShadow: "0 0 0 2px white, 0 0 0 3px #EF4444" }} />}
                                      </div >
                                    );
                                  })}
                              </div >
                            </div >
                            <div style={{ flex: 1 }}>
                              <p style={{ fontSize: "13px", fontWeight: 600, color: text, marginBottom: "8px" }}>Margin:</p>
                              <select value={pageNumberMargin} onChange={e => setPageNumberMargin(e.target.value as any)}
                                style={{
                                  width: "100%", padding: "8px 10px", borderRadius: "6px",
                                  border: `1.5px solid ${border}`,
                                  background: darkMode ? "#0F172A" : "white",
                                  color: text, fontSize: "13px", outline: "none", cursor: "pointer",
                                  fontWeight: 500
                                }}>
                                <option>Small</option>
                                <option>Recommended</option>
                                <option>Big</option>
                              </select>
                            </div>
                          </div >

                          {/* Pages */}
                          < div style={{ marginBottom: "16px" }
                          }>
                            <p style={{ fontSize: "13px", fontWeight: 600, color: text, marginBottom: "10px" }}>Pages</p>
                            {/* First number */}
                            <div style={{
                              display: "flex", alignItems: "center",
                              border: `1.5px solid ${border}`, borderRadius: "6px",
                              overflow: "hidden", marginBottom: "12px"
                            }}>
                              <span style={{
                                padding: "8px 10px", fontSize: "13px", color: text,
                                background: darkMode ? "#1E293B" : "#F8FAFC",
                                borderRight: `1px solid ${border}`, whiteSpace: "nowrap", fontWeight: 500
                              }}> First number:</span >
                              <input type="number" value={pageNumberStart} onChange={e => setPageNumberStart(e.target.value)} min="1"
                                style={{
                                  flex: 1, padding: "8px 8px", border: "none", outline: "none",
                                  background: "white", color: "#111", fontSize: "13px", fontWeight: 600,
                                  width: "50px"
                                }} />
                            </div >

                            {/* Which pages */}
                            < p style={{ fontSize: "13px", fontWeight: 700, color: text, marginBottom: "8px" }}> Which pages do you want to number ?</p >
                            <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                              <div style={{
                                border: `1.5px solid ${border}`, borderRadius: "6px",
                                display: "flex", overflow: "hidden", flex: 1
                              }}>
                                <span style={{
                                  padding: "7px 8px", background: darkMode ? "#1E293B" : "#F8FAFC",
                                  borderRight: `1px solid ${border}`, fontSize: "12px", color: muted,
                                  whiteSpace: "nowrap"
                                }}>from page</span>
                                <input type="number" value={pageNumberFrom} onChange={e => setPageNumberFrom(e.target.value)} min="1"
                                  style={{ width: "36px", padding: "7px 4px", border: "none", outline: "none", background: "white", color: "#111", textAlign: "center", fontSize: "13px", fontWeight: 600 }} />
                              </div >
                              <div style={{
                                border: `1.5px solid ${border}`, borderRadius: "6px",
                                display: "flex", overflow: "hidden", flex: 1
                              }}>
                                <span style={{
                                  padding: "7px 8px", background: darkMode ? "#1E293B" : "#F8FAFC",
                                  borderRight: `1px solid ${border}`, fontSize: "12px", color: muted
                                }}> to</span >
                                <input type="number" min="1"
                                  value={pageNumberTo === "" ? (pdfPageCount > 0 ? pdfPageCount : "") : pageNumberTo}
                                  onChange={e => setPageNumberTo(e.target.value)}
                                  style={{ flex: 1, width: "36px", padding: "7px 4px", border: "none", outline: "none", background: "white", color: "#111", textAlign: "center", fontSize: "13px", fontWeight: 600 }} />
                              </div >
                            </div >
                          </div >

                          {/* Text */}
                          < div style={{ marginBottom: "16px" }}>
                            <p style={{ fontSize: "13px", fontWeight: 600, color: text, marginBottom: "8px" }}>Text:</p>
                            <select value={pageNumberFormat} onChange={e => setPageNumberFormat(e.target.value)}
                              style={{
                                width: "100%", padding: "9px 10px", borderRadius: "6px",
                                border: "1.5px solid #3B82F6",
                                background: darkMode ? "#0F172A" : "white",
                                color: "#3B82F6", fontSize: "12px", outline: "none", cursor: "pointer",
                                fontWeight: 500
                              }}>
                              <option value="Insert only page number (recommended)">Insert only page number (recommended)</option>
                              <option value="Page {n}">Page {"{n}"}</option>
                              <option value="Page {n} of {m}">Page {"{n}"} of {"{m}"}</option>
                              <option value="Roman Numerals (i, ii, iii)">Roman Numerals (i, ii, iii)</option>
                              <option value="Roman Numerals (I, II, III)">Roman Numerals (I, II, III)</option>
                            </select >
                          </div >

                          {/* Text format */}
                          < div style={{ marginBottom: "8px", position: "relative" }}>
                            <p style={{ fontSize: "13px", fontWeight: 600, color: text, marginBottom: "8px" }}>Text format:</p>
                            <div style={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap", paddingLeft: "4px" }}>
                              {/* Font Family */}
                              <div style={{ position: "relative" }}>
                                <select
                                  value={pageNumberFontFamily}
                                  onChange={(e) => setPageNumberFontFamily(e.target.value)}
                                  style={{
                                    padding: "4px 24px 4px 8px", border: ` 1px solid ${border}`, borderRadius: "4px",
                                    background: darkMode ? "#0F172A" : "white", color: text, fontSize: "12px", cursor: "pointer",
                                    outline: "none", appearance: "none"
                                  }}
                                >
                                  <option value="Helvetica">Helvetica</option>
                                  <option value="Courier">Courier</option>
                                  <option value="Times">Times Roman</option>
                                  <optgroup label="Custom Fonts">
                                    {Object.keys(CUSTOM_FONTS).map(f => (
                                      <option key={f} value={f}>{f}</option>
                                    ))}
                                  </optgroup>
                                </select>
                                <ChevronDown size={9} style={{ position: "absolute", right: "8px", top: "50%", transform: "translateY(-50%)", pointerEvents: "none", opacity: 0.6 }} />
                              </div>

                              {/* Font Size (Fs) */}
                              <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                                <span style={{ fontSize: "11px", fontWeight: 700, color: muted }}>Fs</span>
                                <div style={{ position: "relative" }}>
                                  <select
                                    value={pageNumberFontSize}
                                    onChange={(e) => setPageNumberFontSize(parseInt(e.target.value))}
                                    style={{
                                      padding: "4px 20px 4px 6px", border: ` 1px solid ${border}`, borderRadius: "4px",
                                      background: darkMode ? "#0F172A" : "white", color: text, fontSize: "12px", cursor: "pointer",
                                      outline: "none", appearance: "none"
                                    }}
                                  >
                                    {[8, 9, 10, 11, 12, 14, 16, 18, 20, 24, 28, 32, 36].map(sz => (
                                      <option key={sz} value={sz}>{sz}</option>
                                    ))}
                                  </select>
                                  <ChevronDown size={9} style={{ position: "absolute", right: "6px", top: "50%", transform: "translateY(-50%)", pointerEvents: "none", opacity: 0.6 }} />
                                </div>
                              </div>

                              {/* B, I, U Buttons */}
                              <div style={{ display: "flex", background: darkMode ? "#0F172A" : "#F1F5F9", borderRadius: "5px", padding: "2px" }}>
                                <button
                                  onClick={() => setPageNumberBold(!pageNumberBold)}
                                  style={{
                                    width: "28px", height: "24px", border: "none", borderRadius: "4px",
                                    background: pageNumberBold ? (darkMode ? "#334155" : "white") : "transparent",
                                    color: text, fontSize: "13px", fontWeight: "bold", cursor: "pointer",
                                    boxShadow: pageNumberBold ? "0 1px 3px rgba(0,0,0,0.1)" : "none"
                                  }}
                                >B</button>
                                <button
                                  onClick={() => setPageNumberItalic(!pageNumberItalic)}
                                  style={{
                                    width: "28px", height: "24px", border: "none", borderRadius: "4px",
                                    background: pageNumberItalic ? (darkMode ? "#334155" : "white") : "transparent",
                                    color: text, fontSize: "13px", fontStyle: "italic", cursor: "pointer",
                                    boxShadow: pageNumberItalic ? "0 1px 3px rgba(0,0,0,0.1)" : "none"
                                  }}
                                >I</button>
                                <button
                                  onClick={() => setPageNumberUnderline(!pageNumberUnderline)}
                                  style={{
                                    width: "28px", height: "24px", border: "none", borderRadius: "4px",
                                    background: pageNumberUnderline ? (darkMode ? "#334155" : "white") : "transparent",
                                    color: text, fontSize: "13px", textDecoration: "underline", cursor: "pointer",
                                    boxShadow: pageNumberUnderline ? "0 1px 3px rgba(0,0,0,0.1)" : "none"
                                  }}
                                >U</button>
                              </div>

                              {/* Color Picker (Dotted A) */}
                              <div style={{ position: "relative" }}>
                                <button
                                  onClick={() => setShowColorPicker(!showColorPicker)}
                                  style={{
                                    padding: "4px 8px", border: ` 1px solid ${border}`, borderRadius: "4px",
                                    background: "transparent", color: pageNumberColor, fontSize: "14px",
                                    cursor: "pointer", display: "flex", alignItems: "center", gap: "2px"
                                  }}
                                >
                                  <span style={{ textDecoration: "underline", textDecorationStyle: "dotted", fontWeight: 700 }}>A</span>
                                  <ChevronDown size={10} />
                                </button>

                                {showColorPicker && (
                                  <div style={{
                                    position: "absolute", bottom: "100%", right: 0, marginBottom: "10px",
                                    background: "white", border: "1px solid #ccc",
                                    borderRadius: "4px", padding: "10px", boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
                                    zIndex: 1000, width: "190px"
                                  }}>
                                    <p style={{ fontSize: "12px", color: "#333", marginBottom: "8px", fontWeight: 500 }}>Font color:</p>
                                    <div style={{ display: "grid", gridTemplateColumns: "repeat(8, 1fr)", gap: "2px" }}>
                                      {[
                                        "#000000", "#444444", "#666666", "#999999", "#CCCCCC", "#EEEEEE", "#F3F3F3", "#FFFFFF",
                                        "#FF0000", "#FF9900", "#FFFF00", "#00FF00", "#00FFFF", "#0000FF", "#9900FF", "#FF00FF",
                                        "#F4CCCC", "#FCE5CD", "#FFF2CC", "#D9EAD3", "#D0E0E3", "#CFE2F3", "#D9D2E9", "#EAD1DC",
                                        "#EA9999", "#F9CB9C", "#FFE599", "#B6D7A8", "#A2C4C9", "#9FC5E8", "#B4A7D6", "#D5A6BD",
                                        "#E06666", "#F6B26B", "#FFD966", "#93C47D", "#76A5AF", "#6FA8DC", "#8E7CC3", "#C27BA0",
                                        "#CC0000", "#E69138", "#F1C232", "#6AA84F", "#45818E", "#3D85C6", "#674EA7", "#A64D79",
                                        "#990000", "#B45F06", "#BF9000", "#38761D", "#134F5C", "#0B5394", "#351C75", "#741B47",
                                        "#660000", "#783F04", "#7F6000", "#274E13", "#0C343D", "#073763", "#20124D", "#4C1130"
                                      ].map(c => (
                                        <div
                                          key={c}
                                          onClick={() => { setPageNumberColor(c); setShowColorPicker(false); }}
                                          style={{
                                            width: "18px", height: "18px", background: c,
                                            cursor: "pointer", border: "1px solid #ddd",
                                            boxShadow: c === pageNumberColor ? "0 0 0 1.5px #FF7A00" : "none"
                                          }}
                                        />
                                      ))}
                                    </div>
                                    <div style={{ marginTop: "8px", borderTop: "1px solid #eee", paddingTop: "5px" }}>
                                      <div style={{ width: "20px", height: "20px", border: "1px solid #FF7A00", display: "flex", alignItems: "center", justifyContent: "center" }}>
                                        <Check size={14} color="#000" />
                                      </div>
                                    </div>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div >
                        </div >

                        {/* Preview Box */}
                        < div style={{ padding: "0 16px 16px" }}>
                          <p style={{ fontSize: "11px", fontWeight: 700, color: muted, textTransform: "uppercase", marginBottom: "8px" }}>Preview</p>
                          <div style={{
                            height: "100px", background: darkMode ? "rgba(255,255,255,0.03)" : "#F8FAFC",
                            borderRadius: "8px", border: `1px dashed ${border}`,
                            display: "flex", alignItems: "center", justifyContent: "center", position: "relative",
                            overflow: "hidden"
                          }}>
                            {/* Mock Page */}
                            <div style={{ width: "60px", height: "80px", background: "white", boxShadow: "0 2px 8px rgba(0,0,0,0.1)", borderRadius: "2px", position: "relative" }}>
                              {/* Lines of text mock */}
                              <div style={{ position: "absolute", top: "10px", left: "10px", right: "10px", height: "2px", background: "#eee" }} />
                              <div style={{ position: "absolute", top: "16px", left: "10px", right: "20px", height: "2px", background: "#eee" }} />
                              <div style={{ position: "absolute", top: "22px", left: "10px", right: "10px", height: "2px", background: "#eee" }} />

                              {/* The dynamic page number */}
                              <div style={{
                                position: "absolute",
                                left: pageNumberPos.includes("left") ? "6px" : pageNumberPos.includes("right") ? "auto" : "50%",
                                right: pageNumberPos.includes("right") ? "6px" : "auto",
                                top: pageNumberPos.includes("top") ? "6px" : "auto",
                                bottom: pageNumberPos.includes("bottom") ? "6px" : "auto",
                                transform: pageNumberPos.includes("center") ? "translateX(-50%)" : "none",
                                fontSize: `${Math.max(6, pageNumberFontSize / 2)}px`,
                                fontFamily: pageNumberFontFamily === "Helvetica" ? "Arial, sans-seriff" :
                                  pageNumberFontFamily === "Times" ? "'Times New Roman', serif" :
                                    pageNumberFontFamily === "Courier" ? "'Courier New', monospace" : `'${pageNumberFontFamily}', sans-serif`,
                                fontWeight: pageNumberBold ? "bold" : "normal",
                                fontStyle: pageNumberItalic ? "italic" : "normal",
                                textDecoration: pageNumberUnderline ? "underline" : "none",
                                color: pageNumberColor,
                                whiteSpace: "nowrap"
                              }}>
                                {pageNumberFormat === "Page {n}" ? "Page 1" :
                                  pageNumberFormat === "Page {n} of {m}" ? "Page 1 of 5" :
                                    pageNumberFormat.includes("Roman") ? (pageNumberFormat.includes("i") ? "i" : "I") : "1"}
                              </div>
                            </div>
                          </div>
                        </div >

                        {/* Sticky CTA button */}
                        < div style={{ padding: "14px 16px", borderTop: ` 1px solid ${border}`, background: darkMode ? "#1E293B" : "#fffff" }}>
                          <motion.button
                            onClick={() => processDocument(file!)}
                            disabled={processing}
                            whileHover={{ scale: processing ? 1 : 1.02, boxShadow: processing ? "none" : "0 8px 24px rgba(239,68,68,0.4)" }}
                            whileTap={{ scale: processing ? 1 : 0.98 }}
                            style={{
                              width: "100%", padding: "14px 20px", borderRadius: "10px", border: "none",
                              background: processing ? "#94A3B8" : "linear-gradient(135deg, #EF4444, #DC2626)",
                              color: "white", fontWeight: 800, fontSize: "15px",
                              cursor: processing ? "not-allowed" : "pointer",
                              display: "flex", alignItems: "center", justifyContent: "center", gap: "10px",
                              boxShadow: processing ? "none" : "0 4px 16px rgba(239,68,68,0.35)"
                            }}
                          >
                            {processing ? (
                              <><motion.div animate={{ rotate: 360 }} transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
                                style={{ width: "16px", height: "16px", borderRadius: "50%", border: "2.5px solid rgba(255,255,255,0.3)", borderTopColor: "white" }} />
                                Applying…</>
                            ) : (
                              <>Add page numbers <ArrowRight size={18} /></>
                            )}
                          </motion.button>
                        </div >
                      </div >
                    </div >
                  </div >
                )
              }

              {/* ── File Preview Section (file uploaded, not yet processed) ── */}
              {
                file && finalToolId !== "merge-pdf" && finalToolId !== "page-number" && !done && (
                  <div style={{ background: cardBg, padding: "28px 32px" }} className="file-preview-card">
                    {/* File info row */}
                    <div style={{
                      display: "flex", alignItems: "center", gap: "14px",
                      padding: "16px 18px", borderRadius: "16px", marginBottom: "24px",
                      background: darkMode ? "#0F172A" : "#F8FAFC",
                      border: `1px solid ${border}`,
                    }}>
                      {/* PDF icon */}
                      <div style={{
                        width: "52px", height: "64px", borderRadius: "10px", flexShrink: 0,
                        background: `linear-gradient(160deg, ${color}30, ${color}10)`,
                        border: `2px solid ${color}25`,
                        display: "flex", flexDirection: "column",
                        alignItems: "center", justifyContent: "center", gap: "3px"
                      }}>
                        <FileText size={20} color={color} />
                        <span style={{ fontSize: "8px", fontWeight: 800, color: color, letterSpacing: "0.05em" }}>{finalToolId === "excel-to-pdf" ? "EXCEL" : "PDF"}</span>
                      </div>

                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={{
                          fontWeight: 700, fontSize: "14px", color: text, marginBottom: "4px",
                          whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis"
                        }}>
                          {file.name}
                        </p>
                        <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
                          <span style={{ fontSize: "12px", color: muted }}>
                            📦 {(fileSizeBytes ?? 0) >= 1024 * 1024
                              ? `${((fileSizeBytes ?? 0) / 1024 / 1024).toFixed(2)} MB`
                              : `${((fileSizeBytes ?? 0) / 1024).toFixed(1)} KB`}
                          </span>
                          {pdfPageCount > 0 && (
                            <span style={{ fontSize: `12px`, color: muted }}>
                              📖 ${pdfPageCount} page{pdfPageCount !== 1 ? "s" : ""}
                            </span>
                          )}
                          <span style={{ fontSize: "12px", color: muted }}>{finalToolId === "excel-to-pdf" ? "Excel Spreadsheet" : "PDF Document"}</span>
                        </div>
                      </div>

                      <div style={{ display: "flex", gap: "8px", flexShrink: 0 }}>
                        {/* Info button */}
                        <button
                          onClick={() => setShowPreviewModal(true)}
                          style={{
                            padding: "7px 12px", borderRadius: "8px",
                            border: `1.5px solid ${border}`, background: "transparent",
                            color: text, fontSize: "12px", fontWeight: 600, cursor: "pointer",
                            display: "flex", alignItems: "center", gap: "5px", transition: "all 0.2s"
                          }}
                          onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = color; (e.currentTarget as HTMLButtonElement).style.color = color; }}
                          onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = border; (e.currentTarget as HTMLButtonElement).style.color = text; }}
                        >
                          <Shield size={12} /> Info
                        </button>
                        {/* Remove button */}
                        <button
                          onClick={() => { setFile(null); setFileSizeBytes(null); setFileUploaded(false); setPdfPageCount(0); setDone(false); setProgress(0); setCompressedSize(null); (window as any)._backendOriginalSize = null; }}
                          style={{
                            padding: "7px 10px", borderRadius: "8px",
                            border: `1.5px solid ${border}`, background: "transparent",
                            color: muted, fontSize: "12px", cursor: "pointer",
                            display: "flex", alignItems: "center", gap: "5px", transition: "all 0.2s"
                          }}
                          onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = "#EF4444"; (e.currentTarget as HTMLButtonElement).style.color = "#EF4444"; }}
                          onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = border; (e.currentTarget as HTMLButtonElement).style.color = muted; }}
                        >
                          <X size={13} />
                        </button>
                      </div>
                    </div >
                  </div >
                )
              }

              {/* Processing State for Merge PDF */}
              {
                finalToolId === "merge-pdf" && mergeFiles.length > 0 && !done && (
                  <div style={{ background: cardBg, padding: "40px 32px" }}>
                    <div style={{ marginBottom: "24px" }}>
                      <p style={{ fontWeight: 600, fontSize: "16px", color: text, marginBottom: "16px" }}>Files to Merge</p>
                      {mergeFiles.map((mf, idx) => (
                        <div key={idx} style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "12px", background: darkMode ? "#0F172A" : "#F8FAFC", padding: "12px", borderRadius: "10px", border: `1px solid ${border}` }}>
                          <div style={{ width: "40px", height: "40px", borderRadius: "8px", background: "${color}15", display: "flex", alignItems: "center", justifyContent: "center" }}>
                            <FileText size={18} color={color} />
                          </div>
                          <div style={{ flex: 1 }}>
                            <p style={{ fontWeight: 500, fontSize: "14px", color: text, marginBottom: "2px", wordBreak: "break-all" }}>{mf.name}</p>
                            <p style={{ fontSize: "12px", color: muted }}>
                              {(mergeFileSizes[idx] ?? mf.size) >= 1024 * 1024
                                ? `${((mergeFileSizes[idx] ?? mf.size) / 1024 / 1024).toFixed(2)} MB`
                                : `${((mergeFileSizes[idx] ?? mf.size) / 1024).toFixed(1)} KB`}
                            </p>
                          </div>
                          {!processing && (
                            <button onClick={() => { setMergeFiles(prev => prev.filter((_, i) => i !== idx)); setMergeFileSizes(prev => prev.filter((_, i) => i !== idx)); }} style={{ background: "transparent", border: "none", cursor: "pointer", color: muted }}>
                              <X size={18} />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>

                    {!processing && (
                      <div style={{ display: "flex", gap: "12px", marginTop: "24px" }}>
                        <input ref={fileRef} type="file" multiple accept=".pdf" style={{ display: "none" }} onChange={e => { handleFiles(e.target.files); }} />
                        <button onClick={() => fileRef.current?.click()} style={{ flex: 1, padding: "14px", borderRadius: "10px", background: darkMode ? "#334155" : "#E2E8F0", color: text, border: "none", fontWeight: 600, cursor: "pointer", fontSize: "14px" }}>
                          Add More Files
                        </button>
                        <button
                          onClick={() => processMerge(mergeFiles)}
                          disabled={mergeFiles.length < 2}
                          style={{ flex: 2, padding: "14px", borderRadius: "10px", background: mergeFiles.length >= 2 ? color : (darkMode ? "#334155" : "#E2E8F0"), color: mergeFiles.length >= 2 ? "white" : muted, border: "none", fontWeight: 600, cursor: mergeFiles.length >= 2 ? "pointer" : "not-allowed", fontSize: "14px", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", transition: "all 0.2s ease" }}
                        >
                          <Merge size={18} /> Merge PDFs
                        </button>
                      </div>
                    )}

                    {processing && (
                      <div>
                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
                          <span style={{ fontSize: "13px", color: muted }}>Merging PDFs...</span>
                          <span style={{ fontSize: "13px", fontWeight: 600, color: color }}>{Math.round(progress)}%</span>
                        </div>
                        <div style={{ height: "8px", borderRadius: "8px", background: darkMode ? "#334155" : "#E2E8F0", overflow: "hidden" }}>
                          <motion.div
                            animate={{ width: `${progress}%` }}
                            transition={{ ease: "easeOut" }}
                            style={{
                              height: "100%", borderRadius: "8px", background: `linear-gradient(135deg, ${color}, #7C3AED)`
                            }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                )
              }

              {/* Processing State for single file tools */}
              {
                file && finalToolId !== "merge-pdf" && finalToolId !== "page-number" && !done && (
                  <div style={{ background: cardBg, padding: "32px" }}>
                    {/* Slim file header inside processing block */}
                    <div style={{
                      display: "flex", alignItems: "center", gap: "12px", marginBottom: "24px",
                      padding: "12px 14px", borderRadius: "12px",
                      background: darkMode ? "#0F172A" : "#F8FAFC",
                      border: `1px solid ${border}`
                    }}>
                      <div style={{
                        width: "36px", height: "36px", borderRadius: "8px",
                        background: `${color}15`,
                        display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0
                      }}>
                        <FileText size={16} color={color} />
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={{
                          fontWeight: 600, fontSize: "13px", color: text, marginBottom: "1px",
                          whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis"
                        }}>{file.name}</p>
                        <p style={{ fontSize: "11px", color: muted }}>{((fileSizeBytes ?? 0) / 1024 / 1024).toFixed(2)} MB{pdfPageCount > 0 ? " · ${pdfPageCount} pages" : ""}</p>
                      </div>
                      {!processing && (
                        <button onClick={() => { setFile(null); setFileSizeBytes(null); setFileUploaded(false); setPdfPageCount(0); setProcessing(false); setProgress(0); setCompressedSize(null); setDone(false); (window as any)._backendOriginalSize = null; }}
                          style={{ background: "transparent", border: "none", cursor: "pointer", color: muted, padding: "4px" }}>
                          <X size={16} />
                        </button>
                      )}
                    </div>

                    {/* Watermark text input — Only for pdf-watermark */}
                    {finalToolId === "pdf-watermark" && !processing && (
                      <div style={{ marginBottom: "24px" }}>
                        <p style={{ fontSize: "14px", fontWeight: 600, color: text, marginBottom: "10px" }}>
                          Watermark Text
                        </p>
                        <input
                          type="text"
                          value={watermarkText}
                          onChange={e => setWatermarkText(e.target.value)}
                          placeholder="e.g. CONFIDENTIAL, DRAFT, © YourName"
                          style={{
                            width: "100%", padding: "12px 14px", borderRadius: "10px",
                            border: `1.5px solid ${border}`, background: darkMode ? "#0F172A" : "#F8FAFC",
                            color: text, fontSize: "14px", outline: "none", boxSizing: "border-box",
                            marginBottom: "16px"
                          }}
                        />

                        <p style={{ fontSize: "14px", fontWeight: 600, color: text, marginBottom: "10px" }}>
                          Watermark Color
                        </p>
                        <div style={{ display: "flex", gap: "10px" }}>
                          {[
                            { id: "red", label: "Red", hex: "#EF4444" },
                            { id: "green", label: "Green", hex: "#10B981" },
                            { id: "blue", label: "Blue", hex: "#3B82F6" },
                          ].map((c) => (
                            <button
                              key={c.id}
                              onClick={() => setWatermarkColor(c.id as "red" | "green" | "blue")}
                              style={{
                                flex: 1, padding: "10px", borderRadius: "8px",
                                border: `1.5px solid ${watermarkColor === c.id ? c.hex : border}`,
                                background: watermarkColor === c.id ? `${c.hex}15` : "transparent",
                                color: text, fontSize: "14px", fontWeight: 600, cursor: "pointer",
                                display: "flex", alignItems: "center", justifyContent: "center", gap: "8px",
                                transition: "all 0.2s"
                              }}
                            >
                              <div style={{ width: "12px", height: "12px", borderRadius: "50%", background: c.hex }} />
                              {c.label}
                            </button>
                          ))}
                        </div>
                      </div >
                    )
                    }

                    {/* Rotate selection — Only for rotate-pdf */}
                    {
                      finalToolId === "rotate-pdf" && !processing && (
                        <div style={{ marginBottom: "24px", textAlign: "left" }}>
                          <p style={{ fontSize: "14px", fontWeight: 600, color: text, marginBottom: "12px" }}>
                            Select Rotation Angle
                          </p>
                          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "10px" }}>
                            {[
                              { id: 90, label: "90°", desc: "Clockwise" },
                              { id: 180, label: "180°", desc: "Upside Down" },
                              { id: 270, label: "270°", desc: "Counter-Clockwise" },
                            ].map((rot) => (
                              <button
                                key={rot.id}
                                onClick={() => setRotateDegrees(rot.id as 90 | 180 | 270)}
                                style={{
                                  padding: "12px 8px",
                                  borderRadius: "12px",
                                  border: `2px solid ${rotateDegrees === rot.id ? color : border}`,
                                  background: rotateDegrees === rot.id ? `${color}10` : "transparent",
                                  cursor: "pointer",
                                  transition: "all 0.2s ease",
                                  display: "flex",
                                  flexDirection: "column",
                                  alignItems: "center",
                                  gap: "4px"
                                }}
                              >
                                <span style={{ fontSize: "16px", fontWeight: 700, color: rotateDegrees === rot.id ? color : text }}>{rot.label}</span>
                                <span style={{ fontSize: "10px", color: muted }}>{rot.desc}</span>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                    {/* Split PDF selection */}
                    {finalToolId === "split-pdf" && !processing && (
                      <div style={{ marginBottom: "24px", textAlign: "left" }}>
                        <p style={{ fontSize: "14px", fontWeight: 600, color: text, marginBottom: "12px" }}>
                          Split Mode
                        </p>
                        <div style={{ display: "flex", gap: "10px", marginBottom: "16px" }}>
                          <button
                            onClick={() => setSplitExtractAll(true)}
                            style={{
                              flex: 1, padding: "12px", borderRadius: "10px",
                              border: `2px solid ${splitExtractAll ? color : border}`,
                              background: splitExtractAll ? `${color}10` : "transparent",
                              color: splitExtractAll ? color : text,
                              fontWeight: 600, fontSize: "14px", cursor: "pointer", transition: "all 0.2s"
                            }}
                          >
                            Extract all pages
                          </button>
                          <button
                            onClick={() => setSplitExtractAll(false)}
                            style={{
                              flex: 1, padding: "12px", borderRadius: "10px",
                              border: `2px solid ${!splitExtractAll ? color : border}`,
                              background: !splitExtractAll ? `${color}10` : "transparent",
                              color: !splitExtractAll ? color : text,
                              fontWeight: 600, fontSize: "14px", cursor: "pointer", transition: "all 0.2s"
                            }}
                          >
                            Custom ranges
                          </button>
                        </div>

                        {!splitExtractAll && (
                          <div>
                            <p style={{ fontSize: "14px", fontWeight: 600, color: text, marginBottom: "8px" }}>
                              Pages to extract
                            </p>
                            <input
                              type="text"
                              value={splitRanges}
                              onChange={(e) => setSplitRanges(e.target.value)}
                              placeholder="e.g. 1-3, 5, 8-10"
                              style={{
                                width: "100%", padding: "12px 14px", borderRadius: "10px",
                                border: `1.5px solid ${border}`, background: darkMode ? "#0F172A" : "#F8FAFC",
                                color: text, fontSize: "14px", outline: "none", boxSizing: "border-box"
                              }}
                            />
                          </div>
                        )
                        }
                      </div >
                    )}

                    {/* PDF to Image options */}
                    {
                      finalToolId === "pdf-to-image" && !processing && (
                        <div style={{ marginBottom: "24px" }}>
                          <p style={{ fontSize: "14px", fontWeight: 600, color: text, marginBottom: "12px" }}>
                            Output Format
                          </p>
                          <div style={{ display: "flex", gap: "10px", marginBottom: "20px" }}>
                            {(["png", "jpg"] as const).map((fmt) => (
                              <button
                                key={fmt}
                                onClick={() => setPdfToImageFormat(fmt)}
                                style={{
                                  flex: 1, padding: "12px", borderRadius: "10px",
                                  border: `2px solid {pdfToImageFormat === fmt ? color : border}`,
                                  background: pdfToImageFormat === fmt ? `${color}12` : "transparent",
                                  color: pdfToImageFormat === fmt ? color : text,
                                  fontWeight: 700, fontSize: "15px", cursor: "pointer", transition: "all 0.2s",
                                  display: "flex", alignItems: "center", justifyContent: "center", gap: "6px"
                                }}
                              >
                                <Image size={15} />
                                {fmt.toUpperCase()}
                              </button>
                            ))}
                          </div>

                          <p style={{ fontSize: "14px", fontWeight: 600, color: text, marginBottom: "12px" }}>
                            Resolution (DPI)
                          </p>
                          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: "8px" }}>
                            {([72, 150, 300, 600] as const).map((dpi) => (
                              <button
                                key={dpi}
                                onClick={() => setPdfToImageDpi(dpi)}
                                style={{
                                  padding: "10px 6px", borderRadius: "10px",
                                  border: `2px solid ${pdfToImageDpi === dpi ? color : border}`,
                                  background: pdfToImageDpi === dpi ? `${color}12` : "transparent",
                                  cursor: "pointer", transition: "all 0.2s",
                                  display: "flex", flexDirection: "column", alignItems: "center", gap: "2px"
                                }}
                              >
                                <span style={{ fontSize: "14px", fontWeight: 700, color: pdfToImageDpi === dpi ? color : text }}>{dpi}</span>
                                <span style={{ fontSize: "10px", color: muted }}>
                                  {dpi === 72 ? "Screen" : dpi === 150 ? "Good" : dpi === 300 ? "Print" : "HiRes"}
                                </span>
                              </button>
                            ))}
                          </div>
                          <p style={{ fontSize: "12px", color: muted, marginTop: "8px" }}>
                            💡 300 DPI recommended for printing. 150 DPI is great for sharing online.
                          </p>
                        </div >
                      )
                    }

                    {
                      finalToolId === "page-number" && !processing && (
                        <div style={{ padding: "0 8px" }}>
                          <div style={{
                            display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: `1px solid ${border}`, paddingBottom: "16px", marginBottom: "20px"
                          }}>
                            <h3 style={{ fontSize: "16px", fontWeight: 700, color: text }}>Page Number options</h3>
                          </div>

                          <div style={{ marginBottom: "24px" }}>
                            <p style={{ fontSize: "13px", fontWeight: 600, color: text, marginBottom: "12px" }}>Page mode</p>
                            <div style={{ display: "flex", gap: "24px", marginBottom: "12px" }}>
                              <label style={{ display: "flex", alignItems: "center", gap: "8px", cursor: "pointer", fontSize: "13px", color: text }}>
                                <div style={{ width: "16px", height: "16px", borderRadius: "50%", border: `1.5px solid ${pageNumberMode === "single" ? color : border}`, display: "flex", alignItems: "center", justifyContent: "center", background: pageNumberMode === "single" ? "white" : "transparent" }}>
                                  {pageNumberMode === "single" && <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: color }} />}
                                </div>
                                <input type="radio" checked={pageNumberMode === "single"} onChange={() => setPageNumberMode("single")} style={{ display: "none" }} />
                                Single page
                              </label>
                              <label style={{ display: "flex", alignItems: "center", gap: "8px", cursor: "pointer", fontSize: "13px", color: text }}>
                                <div style={{ width: "16px", height: "16px", borderRadius: "50%", border: `1.5px solid ${pageNumberMode === "facing" ? color : border}`, display: "flex", alignItems: "center", justifyContent: "center", background: pageNumberMode === "facing" ? "white" : "transparent" }}>
                                  {pageNumberMode === "facing" && <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: color }} />}
                                </div>
                                <input type="radio" checked={pageNumberMode === "facing"} onChange={() => setPageNumberMode("facing")} style={{ display: "none" }} />
                                Facing pages
                              </label >
                            </div >
                            <label style={{ display: "flex", alignItems: "center", gap: "8px", cursor: "pointer", fontSize: "13px", color: muted }}>
                              <div style={{
                                width: "16px", height: "16px", borderRadius: "3px", border: `1.5px solid ${pageNumberCover ? color : border}`, background: pageNumberCover ? color : "transparent", display: "flex", alignItems: "center", justifyContent: "center"
                              }}>
                                {pageNumberCover && <CheckCircle size={10} color="white" />
                                }
                              </div>
                              <input type="checkbox" checked={pageNumberCover} onChange={e => setPageNumberCover(e.target.checked)} style={{ display: "none" }} />
                              First page is cover page
                            </label >
                          </div >

                          <div style={{ display: "flex", gap: "24px", marginBottom: "24px" }}>
                            <div>
                              <p style={{ fontSize: "13px", fontWeight: 600, color: text, marginBottom: "12px" }}>Position:</p>
                              <div style={{
                                display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gridTemplateRows: "repeat(2, 1fr)",
                                width: "80px", height: "60px", border: ` 1px solid ${border}`, borderRadius: "4px", overflow: "hidden"
                              }}>
                                {[
                                  { id: "top-left", x: "left", y: "top" }, { id: "top-center", x: "center", y: "top" }, { id: "top-right", x: "right", y: "top" },
                                  { id: "bottom-left", x: "left", y: "bottom" }, { id: "bottom-center", x: "center", y: "bottom" }, { id: "bottom-right", x: "right", y: "bottom" }
                                ].map(pos => (
                                  <div
                                    key={pos.id}
                                    onClick={() => setPageNumberPos(pos.id as any)}
                                    style={{
                                      borderRight: pos.x !== "right" ? `1px dashed ${border}` : "none",
                                      borderBottom: pos.y === "top" ? `1px dashed ${border}` : "none",
                                      display: "flex", alignItems: "center", justifyContent: "center",
                                      cursor: "pointer", background: pageNumberPos === pos.id ? `${color}25` : "transparent",
                                      transition: "all 0.2s",
                                      position: "relative"
                                    }}
                                  >
                                    {pageNumberPos === pos.id && <motion.div layoutId="posDot" style={{ width: "6px", height: "6px", borderRadius: "50%", background: color }} />}
                                    <div style={{ position: "absolute", width: "4px", height: "4px", borderRadius: "1px", background: border, opacity: 0.3 }} />
                                  </div>
                                ))}
                              </div>
                            </div>

                            <div style={{ flex: 1 }}>
                              <p style={{ fontSize: "13px", fontWeight: 600, color: text, marginBottom: "12px" }}>Margin:</p>
                              <select
                                value={pageNumberMargin}
                                onChange={e => setPageNumberMargin(e.target.value as any)}
                                style={{
                                  width: "100%", padding: "10px", borderRadius: "6px",
                                  border: `1px solid ${border}`, background: darkMode ? "#0F172A" : "white",
                                  color: text, fontSize: "13px", outline: "none", cursor: "pointer"
                                }}
                              >
                                <option value="Small">Small</option>
                                <option value="Recommended">Recommended</option>
                                <option value="Big">Big</option>
                              </select>
                            </div >
                          </div >

                          <div style={{ marginBottom: "24px" }}>
                            <p style={{ fontSize: "13px", fontWeight: 600, color: text, marginBottom: "12px" }}>Pages</p>
                            <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "12px" }}>
                              <span style={{ fontSize: "13px", color: text, minWidth: "90px" }}>First number:</span>
                              <input type="number" value={pageNumberStart} onChange={e => setPageNumberStart(e.target.value)} min="1"
                                style={{ width: "80px", padding: "8px", borderRadius: "6px", border: ` 1px solid ${border}`, background: "white", color: "#111", outline: "none" }} />
                            </div>
                          </div>

                          <div style={{ marginBottom: "24px" }}>
                            <p style={{ fontSize: "13px", fontWeight: 600, color: text, marginBottom: "12px" }}>Which pages do you want to number?</p>
                            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                              <div style={{ border: `1px solid ${border}`, borderRadius: "6px", display: "flex", width: "fit-content", overflow: "hidden" }}>
                                <span style={{ padding: "8px 12px", background: darkMode ? "#1E293B" : "#F8FAFC", borderRight: ` 1px solid ${border}`, fontSize: "13px", color: muted }}>from page</span>
                                <input type="number" value={pageNumberFrom} onChange={e => setPageNumberFrom(e.target.value)} min="1"
                                  style={{ width: "60px", padding: "8px", border: "none", outline: "none", background: "white", color: "#111", textAlign: "center" }} />
                              </div>
                              <div style={{ border: `1px solid ${border}`, borderRadius: "6px", display: "flex", width: "fit-content", overflow: "hidden" }}>
                                <span style={{ padding: "8px 12px", background: darkMode ? "#1E293B" : "#F8FAFC", borderRight: ` 1px solid ${border}`, fontSize: "13px", color: muted }}>to</span>
                                <input type="number" min="1"
                                  value={pageNumberTo === "" ? (pdfPageCount > 0 ? pdfPageCount : "") : pageNumberTo}
                                  onChange={e => setPageNumberTo(e.target.value)}
                                  style={{ width: "60px", padding: "8px", border: "none", outline: "none", background: "white", color: "#111", textAlign: "center" }} />
                              </div>
                            </div>
                          </div >

                          <div style={{ marginBottom: "24px" }}>
                            <p style={{ fontSize: "13px", fontWeight: 600, color: text, marginBottom: "12px" }}>Live Preview:</p>
                            <div style={{
                              height: "120px", background: darkMode ? "rgba(255,255,255,0.03)" : "#F8FAFC",
                              borderRadius: "12px", border: `1px dashed ${border}`,
                              display: "flex", alignItems: "center", justifyContent: "center", position: "relative",
                              overflow: "hidden", marginBottom: "16px"
                            }}>
                              {/* Mock Page */}
                              <div style={{ width: "70px", height: "90px", background: "white", boxShadow: "0 4px 12px rgba(0,0,0,0.1)", borderRadius: "3px", position: "relative" }}>
                                <div style={{ position: "absolute", top: "12px", left: "10px", right: "10px", height: "2px", background: "#f1f1f1" }} />
                                <div style={{ position: "absolute", top: "18px", left: "10px", right: "25px", height: "2px", background: "#f1f1f1" }} />
                                <div style={{ position: "absolute", top: "24px", left: "10px", right: "10px", height: "2px", background: "#f1f1f1" }} />

                                <div style={{
                                  position: "absolute",
                                  left: pageNumberPos.includes("left") ? "8px" : pageNumberPos.includes("right") ? "auto" : "50%",
                                  right: pageNumberPos.includes("right") ? "8px" : "auto",
                                  top: pageNumberPos.includes("top") ? "8px" : "auto",
                                  bottom: pageNumberPos.includes("bottom") ? "8px" : "auto",
                                  transform: pageNumberPos.includes("center") ? "translateX(-50%)" : "none",
                                  fontSize: `${Math.max(7, pageNumberFontSize / 1.8)}px`,
                                  fontFamily: pageNumberFontFamily === "Helvetica" ? "Arial, sans-serif" :
                                    pageNumberFontFamily === "Times" ? "'Times New Roman', serif" :
                                      pageNumberFontFamily === "Courier" ? "'Courier New', monospace" : `'${pageNumberFontFamily}', sans-serif`,
                                  fontWeight: pageNumberBold ? "bold" : "normal",
                                  fontStyle: pageNumberItalic ? "italic" : "normal",
                                  textDecoration: pageNumberUnderline ? "underline" : "none",
                                  color: pageNumberColor,
                                  whiteSpace: "nowrap"
                                }}>
                                  {pageNumberFormat === "Page {n}" ? "Page 1" :
                                    pageNumberFormat === "Page {n} of {m}" ? "Page 1 of 5" :
                                      pageNumberFormat.includes("Roman") ? (pageNumberFormat.includes("i") ? "i" : "I") : "1"}
                                </div>
                              </div>
                            </div>

                            <p style={{ fontSize: "13px", fontWeight: 600, color: text, marginBottom: "12px" }}>Text:</p>
                            <select
                              value={pageNumberFormat}
                              onChange={e => setPageNumberFormat(e.target.value)}
                              style={{
                                width: "100%", padding: "10px", borderRadius: "6px",
                                border: `1px solid ${border}`, background: darkMode ? "#0F172A" : "white",
                                color: text, fontSize: "13px", outline: "none", cursor: "pointer"
                              }}
                            >
                              <option value="Insert only page number (recommended)">Insert only page number (recommended)</option>
                              <option value="Page {n}">Page {"{n}"}</option>
                              <option value="Page {n} of {m}">Page {"{n}"} of {"{m}"}</option>
                              <option value="Roman Numerals (i, ii, iii)">Roman Numerals (i, ii, iii)</option>
                              <option value="Roman Numerals (I, II, III)">Roman Numerals (I, II, III)</option>
                            </select >
                          </div >

                          <div>
                            <p style={{ fontSize: "13px", fontWeight: 600, color: text, marginBottom: "12px" }}>Text format:</p>
                            <div style={{ display: "flex", gap: "12px", alignItems: "center", flexWrap: "wrap" }}>
                              <select value={pageNumberFontFamily} onChange={e => setPageNumberFontFamily(e.target.value)}
                                style={{ padding: "6px 10px", borderRadius: "6px", border: ` 1px solid ${border}`, background: darkMode ? "#0F172A" : "white", color: text, fontSize: "12px" }}>
                                <option value="Helvetica">Helvetica</option>
                                <option value="Courier">Courier</option>
                                <option value="Times">Times Roman</option>
                                {Object.keys(CUSTOM_FONTS).map(f => (
                                  <option key={f} value={f}>{f}</option>
                                ))}
                              </select>
                              <select value={pageNumberFontSize} onChange={e => setPageNumberFontSize(parseInt(e.target.value))}
                                style={{ padding: "6px 10px", borderRadius: "6px", border: ` 1px solid ${border}`, background: darkMode ? "#0F172A" : "white", color: text, fontSize: "12px" }}>
                                {[8, 10, 12, 14, 16, 20, 24].map(sz => <option key={sz} value={sz}>{sz}px</option>)}
                              </select>
                              <div style={{ display: "flex", gap: "4px" }}>
                                <button onClick={() => setPageNumberBold(!pageNumberBold)} style={{ width: "30px", height: "30px", borderRadius: "4px", border: ` 1px solid ${pageNumberBold ? color : border}`, background: pageNumberBold ? color : "transparent", color: pageNumberBold ? "white" : text, fontWeight: "bold" }}>B</button>
                                <button onClick={() => setPageNumberItalic(!pageNumberItalic)} style={{ width: "30px", height: "30px", borderRadius: "4px", border: ` 1px solid ${pageNumberItalic ? color : border}`, background: pageNumberItalic ? color : "transparent", color: pageNumberItalic ? "white" : text, fontStyle: "italic" }}>I</button>
                                <button onClick={() => setPageNumberUnderline(!pageNumberUnderline)} style={{ width: "30px", height: "30px", borderRadius: "4px", border: ` 1px solid ${pageNumberUnderline ? color : border}`, background: pageNumberUnderline ? color : "transparent", color: pageNumberUnderline ? "white" : text, textDecoration: "underline" }}>U</button>
                              </div>
                              <input type="color" value={pageNumberColor} onChange={e => setPageNumberColor(e.target.value)} style={{ width: "30px", height: "30px", padding: "0", border: "none", background: "transparent", cursor: "pointer" }} />
                            </div>
                          </div>
                        </div >
                      )
                    }

                    {
                      finalToolId === "metadata-editor" && !processing && (
                        <div style={{ marginBottom: "24px" }}>

                          {/* ── Before / After live preview ─────────────────── */}
                          <div style={{
                            display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px",
                            marginBottom: "20px"
                          }}>
                            {/* BEFORE */}
                            <div style={{
                              padding: "14px 16px", borderRadius: "12px",
                              background: darkMode ? "rgba(255,255,255,0.03)" : "#F8FAFC",
                              border: `1px solid ${border}`
                            }}>
                              <p style={{
                                fontSize: "11px", fontWeight: 700, color: muted,
                                textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "10px"
                              }}>
                                📄 Current Metadata
                              </p>
                              {[
                                { label: "Title", val: origMetaTitle },
                                { label: "Author", val: origMetaAuthor },
                                { label: "Subject", val: origMetaSubject },
                              ].map(({ label, val }) => (
                                <div key={label} style={{ marginBottom: "8px" }}>
                                  <p style={{
                                    fontSize: "10px", color: muted, marginBottom: "2px",
                                    fontWeight: 600, textTransform: "uppercase"
                                  }}>{label}</p>
                                  <p style={{
                                    fontSize: "13px", color: val ? text : muted,
                                    fontStyle: val ? "normal" : "italic",
                                    wordBreak: "break-word", lineHeight: 1.4
                                  }}>{val || "(not set)"}</p>
                                </div>
                              ))}
                            </div>

                            {/* AFTER — live */}
                            <div style={{
                              padding: "14px 16px", borderRadius: "12px",
                              background: darkMode ? `${color}08` : `${color}06`,
                              border: `1px solid ${color}35`
                            }}>
                              <p style={{
                                fontSize: "11px", fontWeight: 700, color: color,
                                textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "10px"
                              }}>
                                ✏️ After Edit (Preview)
                              </p>
                              {[
                                { label: "Title", val: metaTitle },
                                { label: "Author", val: metaAuthor },
                                { label: "Subject", val: metaSubject },
                              ].map(({ label, val }) => (
                                <div key={label} style={{ marginBottom: "8px" }}>
                                  <p style={{
                                    fontSize: "10px", color: color, marginBottom: "2px",
                                    fontWeight: 600, textTransform: "uppercase", opacity: 0.8
                                  }}>{label}</p>
                                  <p style={{
                                    fontSize: "13px", color: val ? text : muted,
                                    fontStyle: val ? "normal" : "italic",
                                    fontWeight: val ? 600 : 400,
                                    wordBreak: "break-word", lineHeight: 1.4
                                  }}>{val || "(empty)"}</p>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* ── Edit Fields ─────────────────────────────────── */}
                          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                            {[
                              { placeholder: "Title", value: metaTitle, setter: setMetaTitle },
                              { placeholder: "Author", value: metaAuthor, setter: setMetaAuthor },
                              { placeholder: "Subject / Keywords", value: metaSubject, setter: setMetaSubject },
                            ].map(({ placeholder, value, setter }) => (
                              <div key={placeholder} style={{ position: "relative" }}>
                                <span style={{
                                  position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)",
                                  fontSize: "11px", fontWeight: 700, color: value ? color : muted,
                                  textTransform: "uppercase", pointerEvents: "none",
                                  transition: "color 0.2s"
                                }}>{placeholder[0]}</span>
                                <input
                                  type="text"
                                  placeholder={placeholder}
                                  value={value}
                                  onChange={e => setter(e.target.value)}
                                  style={{
                                    width: "100%", padding: "12px 14px 12px 28px", borderRadius: "10px",
                                    border: `1.5px solid ${value ? color : border}`,
                                    background: darkMode ? "#0F172A" : "#F8FAFC",
                                    color: text, fontSize: "14px", outline: "none",
                                    boxSizing: "border-box", transition: "border-color 0.2s"
                                  }}
                                />
                              </div>
                            ))}
                          </div>

                          {/* ── Tip ─────────────────────────────────────────── */}
                          <div style={{
                            marginTop: "14px", padding: "10px 14px", borderRadius: "10px",
                            background: darkMode ? "rgba(79,70,229,0.1)" : "#EEF2FF",
                            border: ` 1px solid ${darkMode ? "rgba(79,70,229,0.3)" : "#C7D2FE"}`,
                            display: "flex", alignItems: "center", gap: "8px"
                          }}>
                            <span style={{ fontSize: "16px" }}>💡</span>
                            <p style={{ fontSize: "12px", color: darkMode ? "#A5B4FC" : "#4338CA", lineHeight: 1.5 }}>
                              Both <strong>Info Dictionary</strong> and <strong>XMP metadata</strong> are updated for maximum compatibility across all viewers.
                            </p>
                          </div>
                        </div >
                      )
                    }

                    {
                      finalToolId === "html-to-pdf" && !processing && (
                        <div style={{ marginBottom: "24px" }}>
                          <p style={{ fontSize: "14px", fontWeight: 600, color: text, marginBottom: "10px" }}>
                            Paste Target HTML
                          </p>
                          <textarea
                            value={htmlContent}
                            onChange={e => setHtmlContent(e.target.value)}
                            placeholder="<h1>Hello World</h1><p>Convert me to a beautiful PDF</p>"
                            style={{
                              width: "100%", padding: "12px 14px", borderRadius: "10px", minHeight: "150px",
                              border: `1.5px solid ${border}`, background: darkMode ? "#0F172A" : "#F8FAFC",
                              color: text, fontSize: "14px", outline: "none", resize: "vertical"
                            }}
                          />
                        </div>
                      )
                    }

                    {
                      finalToolId === "sign-pdf" && !processing && (
                        <div style={{ padding: "0" }}>
                          <AnimatePresence mode="wait">
                            {signStep === "initial" && (
                              <motion.div
                                key="step1"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                style={{ textAlign: "center" }}
                              >
                                <h3 style={{ fontSize: "22px", fontWeight: 700, color: text, marginBottom: "32px", fontFamily: "'Poppins', sans-seriff" }}>Who will sign this document?</h3>

                                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px", marginBottom: "40px" }}>
                                  {/* Only Me */}
                                  <motion.div
                                    whileHover={{ scale: 1.02, borderColor: color }}
                                    onClick={() => { setSignType("only-me"); setSignStep("configure"); }}
                                    style={{
                                      background: darkMode ? "rgba(255,255,255,0.03)" : "#F8FAFC",
                                      borderRadius: "20px", border: `2px solid ${border}`,
                                      padding: "24px", cursor: "pointer", transition: "all 0.2s"
                                    }}
                                  >
                                    <div style={{ height: "160px", marginBottom: "20px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                                      <img src={ONLY_ME_IMG} style={{ maxHeight: "100%", borderRadius: "12px", objectFit: "contain" }} alt="Sign mysel" />
                                    </div>
                                    <button style={{
                                      width: "100%", padding: "12px", borderRadius: "10px",
                                      background: "#EF4444", color: "white", border: "none",
                                      fontWeight: 700, fontSize: "15px", marginBottom: "8px", cursor: "pointer"
                                    }}>Only me</button>
                                    <p style={{ fontSize: "13px", color: muted }}>Sign this document</p>
                                  </motion.div>

                                  {/* Several People */}
                                  <motion.div
                                    whileHover={{ scale: 1.02, borderColor: color }}
                                    onClick={() => { setSignType("several"); setSignStep("configure"); }}
                                    style={{
                                      background: darkMode ? "rgba(255,255,255,0.03)" : "#F8FAFC",
                                      borderRadius: "20px", border: `2px solid ${border}`,
                                      padding: "24px", cursor: "pointer", transition: "all 0.2s"
                                    }}
                                  >
                                    <div style={{ height: "160px", marginBottom: "20px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                                      <img src={SEVERAL_IMG} style={{ maxHeight: "100%", borderRadius: "12px", objectFit: "contain" }} alt="Invite others" />
                                    </div>
                                    <button style={{
                                      width: "100%", padding: "12px", borderRadius: "10px",
                                      background: "#EF4444", color: "white", border: "none",
                                      fontWeight: 700, fontSize: "15px", marginBottom: "8px", cursor: "pointer"
                                    }}>Several people</button>
                                    <p style={{ fontSize: "13px", color: muted }}>Invite others to sign</p>
                                  </motion.div>
                                </div>

                                <p style={{ fontSize: "13px", color: muted }}>
                                  Uploaded document: <span style={{ fontWeight: 600, color: text }}>{file?.name}</span>
                                </p>
                              </motion.div>
                            )}

                            {signStep === "configure" && (
                              <motion.div
                                key="step2"
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                style={{
                                  background: cardBg, borderRadius: "20px", border: ` 1px solid ${border}`,
                                  overflow: "hidden", boxShadow: "0 20px 50px rgba(0,0,0,0.15)"
                                }}
                              >
                                {/* Header */}
                                <div style={{ padding: "24px", borderBottom: ` 1px solid ${border}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                  <h3 style={{ fontSize: "20px", fontWeight: 700, color: text }}>Set your signature details</h3>
                                  <button style={{
                                    padding: "6px 16px", borderRadius: "8px", border: "1px solid #EF4444",
                                    color: "#EF4444", background: "transparent", fontSize: "13px", fontWeight: 600, cursor: "pointer"
                                  }}>Login</button>
                                </div>

                                <div style={{ padding: "32px" }}>
                                  {/* Top Inputs */}
                                  <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "24px", marginBottom: "32px" }}>
                                    <div>
                                      <label style={{ display: "block", fontSize: "13px", fontWeight: 700, color: text, marginBottom: "8px" }}>Full name:</label>
                                      <div style={{ position: "relative" }}>
                                        <div style={{
                                          position: "absolute", left: "-42px", top: "50%", transform: "translateY(-50%)", width: "32px", height: "32px", borderRadius: "50%", background: darkMode ? "#1E293B" : "#F1F5F9", display: "flex", alignItems: "center", justifyContent: "center", border: ` 1px solid ${border}`
                                        }}>
                                          < User size={16} color={muted} />
                                        </div>
                                        <input
                                          type="text" value={signName} onChange={e => setSignName(e.target.value)}
                                          placeholder="Your name"
                                          style={{
                                            width: "100%", padding: "12px 16px", borderRadius: "8px", border: `1.5px solid ${border}`, background: bg, color: text, fontSize: "15px", outline: "none"
                                          }}
                                        />
                                      </div>
                                    </div>
                                    <div>
                                      <label style={{ display: "block", fontSize: "13px", fontWeight: 700, color: text, marginBottom: "8px" }}>Initials:</label>
                                      <input
                                        type="text" value={signInitials} onChange={e => setSignInitials(e.target.value)}
                                        placeholder="Your initials"
                                        style={{
                                          width: "100%", padding: "12px 16px", borderRadius: "8px", border: `1.5px solid ${border}`, background: bg, color: text, fontSize: "15px", outline: "none"
                                        }}
                                      />
                                    </div>
                                  </div>

                                  {/* Tabs */}
                                  <div style={{
                                    display: "flex", borderBottom: ` 1px solid ${border}`, marginBottom: "20px"
                                  }}>
                                    {
                                      [
                                        { id: "signature", label: "Signature", icon: PenTool },
                                        { id: "initials", label: "Initials", icon: Type },
                                        { id: "stamp", label: "Company Stamp", icon: Shield }
                                      ].map(tab => (
                                        <button
                                          key={tab.id}
                                          onClick={() => setSignSubTab(tab.id as any)}
                                          style={{
                                            padding: "12px 20px", background: "transparent", border: "none",
                                            borderBottom: `2px solid ${signSubTab === tab.id ? "#EF4444" : "transparent"}`,
                                            color: signSubTab === tab.id ? text : muted, fontWeight: 600, fontSize: "14px",
                                            display: "flex", alignItems: "center", gap: "8px", cursor: "pointer", transition: "all 0.2s"
                                          }}
                                        >
                                          <tab.icon size={16} color={signSubTab === tab.id ? "#EF4444" : muted} />
                                          ${tab.label}
                                        </button>
                                      ))
                                    }
                                  </div>

                                  {/* Sidebar Methods & Main Content Area */}
                                  <div style={{ display: "flex", gap: "24px", minHeight: "350px" }}>
                                    {/* Method Icons Sidebar */}
                                    <div style={{
                                      display: "flex", flexDirection: "column", gap: "12px",
                                      padding: "12px", background: darkMode ? "rgba(255,255,255,0.02)" : "#F1F5F9",
                                      borderRadius: "16px", border: `1px solid ${border}`
                                    }}>
                                      {[
                                        { id: "type", icon: Type, label: "Type" },
                                        { id: "draw", icon: PenTool, label: "Draw" },
                                        { id: "upload", icon: Upload, label: "Upload" }
                                      ].map(m => (
                                        <button
                                          key={m.id}
                                          onClick={() => setSignMethod(m.id as any)}
                                          title={m.label}
                                          style={{
                                            width: "48px", height: "48px", borderRadius: "12px",
                                            display: "flex", alignItems: "center", justifyContent: "center",
                                            background: signMethod === m.id ? (darkMode ? color : "#ff") : "transparent",
                                            border: `1px solid ${signMethod === m.id ? color : "transparent"}`,
                                            color: signMethod === m.id ? (darkMode ? "#ff" : color) : muted,
                                            boxShadow: signMethod === m.id ? "0 4px 12px rgba(0,0,0,0.1)" : "none",
                                            cursor: "pointer", transition: "all 0.2s"
                                          }}
                                        >
                                          <m.icon size={20} />
                                        </button>
                                      ))}
                                    </div>

                                    {/* Content Area */}
                                    <div style={{ flex: 1 }}>
                                      {signMethod === "type" && (
                                        <div style={{
                                          height: "300px", border: `1px solid ${border}`, borderRadius: "12px",
                                          overflowY: "auto", background: darkMode ? "rgba(0,0,0,0.1)" : "#ff"
                                        }}>
                                          {[
                                            "'Dancing Script', cursive",
                                            "'Great Vibes', cursive",
                                            "'Pacifico', cursive",
                                            "'Satisfy', cursive",
                                            "Arial, sans-serif"
                                          ].map((f, i) => (
                                            <div
                                              key={i}
                                              onClick={() => setSignFont(f)}
                                              style={{
                                                padding: "16px 24px", display: "flex", alignItems: "center", gap: "16px",
                                                cursor: "pointer", borderBottom: ` 1px solid ${border}`,
                                                background: signFont === f ? (darkMode ? "rgba(239,68,68,0.1)" : "#fff5f5") : "transparent"
                                              }}
                                            >
                                              <div style={{
                                                width: "20px", height: "20px", borderRadius: "50%", border: `2px solid ${signFont === f ? "#EF4444" : border}`,
                                                display: "flex", alignItems: "center", justifyContent: "center"
                                              }}>
                                                {signFont === f && <div style={{ width: "10px", height: "10px", borderRadius: "50%", background: "#EF4444" }} />}
                                              </div>
                                              <span style={{
                                                fontFamily: f, fontSize: "24px", color: signFont === f ? "#EF4444" : text,
                                                whiteSpace: "nowrap", opacity: signName ? 1 : 0.4
                                              }}>
                                                {signName || "Signature"}
                                              </span>
                                            </div>
                                          ))}
                                        </div>
                                      )}

                                      {signMethod === "draw" && (
                                        <div style={{ height: "300px", position: "relative" }}>
                                          <canvas
                                            ref={signCanvasRef}
                                            width={600}
                                            height={300}
                                            onMouseDown={startDrawing}
                                            onMouseMove={draw}
                                            onMouseUp={stopDrawing}
                                            onMouseOut={stopDrawing}
                                            onTouchStart={startDrawing}
                                            onTouchMove={draw}
                                            onTouchEnd={stopDrawing}
                                            style={{
                                              width: "100%", height: "100%", background: darkMode ? "rgba(255,255,255,0.03)" : "#fcfcfc",
                                              borderRadius: "12px", border: `2px dashed ${border}`, cursor: "crosshair",
                                              touchAction: "none"
                                            }}
                                          />
                                          <button
                                            onClick={clearCanvas}
                                            style={{
                                              position: "absolute", top: "12px", right: "12px",
                                              padding: "6px 12px", borderRadius: "6px", background: darkMode ? "rgba(255,255,255,0.1)" : "#ff",
                                              border: `1px solid ${border}`, color: text, fontSize: "12px", fontWeight: 600, cursor: "pointer"
                                            }}
                                          >Clear</button>
                                          <p style={{ position: "absolute", bottom: "12px", left: "50%", transform: "translateX(-50%)", fontSize: "12px", color: muted }}>
                                            Draw your signature above
                                          </p>
                                        </div>
                                      )}

                                      {signMethod === "upload" && (
                                        <div style={{
                                          height: "300px", border: `2px dashed ${border}`, borderRadius: "12px",
                                          background: darkMode ? "rgba(255,255,255,0.03)" : "#fcfcfc",
                                          display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
                                          padding: "20px", textAlign: "center"
                                        }}>
                                          <div style={{
                                            width: "64px", height: "64px", borderRadius: "50%", background: `${color}15`,
                                            display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "16px"
                                          }}>
                                            <CloudUpload size={32} color={color} />
                                          </div>
                                          <p style={{ fontSize: "16px", fontWeight: 700, color: text, marginBottom: "8px" }}>
                                            Upload company stamp
                                          </p>
                                          <p style={{ fontSize: "14px", color: muted, marginBottom: "20px" }}>
                                            or drop file here
                                          </p>
                                          <input
                                            type="file"
                                            id="sign-upload"
                                            hidden
                                            onChange={(e) => {
                                              if (e.target.files?.[0]) {
                                                setSignImage(e.target.files[0]);
                                                setSignStep("placement");
                                              }
                                            }}
                                            accept="image/png,image/jpeg,image/svg+xml"
                                          />
                                          <label
                                            htmlFor="sign-upload"
                                            style={{
                                              padding: "10px 24px", borderRadius: "8px", border: "1px solid #EF4444",
                                              color: "#EF4444", fontWeight: 700, fontSize: "14px", cursor: "pointer",
                                              transition: "all 0.2s"
                                            }}
                                          >
                                            Upload company stamp
                                          </label>
                                          <p style={{ marginTop: "16px", fontSize: "12px", color: muted }}>
                                            Accepted formats: <strong>PNG, JPG</strong> and <strong>SVG</strong>
                                          </p>
                                          {signImage && (
                                            <div style={{ marginTop: "12px", fontSize: "13px", color: color, fontWeight: 600 }}>
                                              Selected: {signImage.name}
                                            </div>
                                          )}
                                        </div>
                                      )}
                                    </div>
                                  </div >

                                  {/* Color & Actions */}
                                  < div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }
                                  }>
                                    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                                      <span style={{ fontSize: "14px", color: muted }}>Color:</span>
                                      <div style={{ display: "flex", gap: "8px" }}>
                                        {["#333333", "#EF4444", "#3B82F6", "#22C55E"].map(c => (
                                          <div
                                            key={c}
                                            onClick={() => setSignColor(c)}
                                            style={{
                                              width: "20px", height: "20px", borderRadius: "50%", background: c,
                                              cursor: "pointer", border: `2px solid ${signColor === c ? (darkMode ? "white" : "black") : "transparent"}`,
                                              transform: signColor === c ? "scale(1.2)" : "scale(1)", transition: "all 0.2s"
                                            }}
                                          />
                                        ))}
                                      </div>
                                    </div>
                                  </div >
                                </div >
                              </motion.div >
                            )
                            }

                            {
                              signStep === "placement" && (
                                <motion.div
                                  key="step3"
                                  initial={{ opacity: 0, x: 20 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  exit={{ opacity: 0, x: -20 }}
                                >
                                  <div style={{ background: cardBg, padding: "28px", borderRadius: "20px", border: ` 1px solid ${border}`, marginBottom: "24px" }}>
                                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
                                      <h4 style={{ fontSize: "16px", fontWeight: 700, color: text }}>Position & Sign</h4>
                                      <button onClick={() => setSignStep("configure")} style={{ background: "transparent", border: "none", color: color, fontSize: "13px", fontWeight: 600, cursor: "pointer" }}>Edit Details</button>
                                    </div>

                                    <div style={{
                                      padding: "20px", background: darkMode ? "rgba(0,0,0,0.2)" : "#F8FAFC",
                                      borderRadius: "16px", border: `1px dashed ${border}`, marginBottom: "24px",
                                      display: "flex", alignItems: "center", justifyContent: "center", minHeight: "180px",
                                      position: "relative", overflow: "hidden"
                                    }}>
                                      <motion.div
                                        drag
                                        dragConstraints={{ left: -150, right: 150, top: -70, bottom: 70 }}
                                        style={{
                                          fontFamily: signFont, fontSize: "48px", color: signColor,
                                          cursor: "move", userSelect: "none",
                                          x: (signX - 50) * 3, y: (signY - 50) * 1.5
                                        }}
                                      >
                                        {signName || "Signature"}
                                      </motion.div>
                                      <p style={{ position: "absolute", bottom: "12px", fontSize: "11px", color: muted }}>Drag to preview or use sliders below</p>
                                    </div>

                                    <div style={{ display: "flex", flexDirection: "column", gap: "20px", marginBottom: "32px" }}>
                                      <div>
                                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
                                          <span style={{ fontSize: "13px", fontWeight: 600, color: text }}>Position X (horizontal)</span>
                                          <span style={{ fontSize: "13px", color: muted }}>{signX}%</span>
                                        </div>
                                        <input type="range" min="0" max="100" value={signX} onChange={e => setSignX(Number(e.target.value))} style={{ width: "100%", cursor: "pointer" }} />
                                      </div>
                                      <div>
                                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
                                          <span style={{ fontSize: "13px", fontWeight: 600, color: text }}>Position Y (vertical)</span>
                                          <span style={{ fontSize: "13px", color: muted }}>{signY}%</span>
                                        </div>
                                        <input type="range" min="0" max="100" value={signY} onChange={e => setSignY(Number(e.target.value))} style={{ width: "100%", cursor: "pointer" }} />
                                      </div>
                                    </div>

                                  </div>
                                </motion.div >
                              )
                            }
                          </AnimatePresence >
                        </div >
                      )}

                    {/* Password input — For pdf-locker and unlock-pdf */}
                    {
                      (finalToolId === "pdf-locker" || finalToolId === "unlock-pdf") && !processing && (
                        <div style={{ marginBottom: "24px" }}>
                          <p style={{ fontSize: "14px", fontWeight: 600, color: text, marginBottom: "10px" }}>
                            {finalToolId === "pdf-locker" ? "Set PDF Password" : "Enter PDF Password"}
                          </p>
                          <input
                            type="password"
                            value={pdfPassword}
                            onChange={e => setPdfPassword(e.target.value)}
                            placeholder={finalToolId === "pdf-locker" ? "Enter a strong password…" : "Enter current password..."}
                            style={{
                              width: "100%", padding: "12px 14px", borderRadius: "10px",
                              border: `1.5px solid ${border}`, background: darkMode ? "#0F172A" : "#F8FAFC",
                              color: text, fontSize: "14px", outline: "none", boxSizing: "border-box"
                            }}
                          />
                          {finalToolId === "pdf-locker" && (
                            <p style={{ fontSize: "12px", color: muted, marginTop: "6px" }}>
                              ⚠️ Remember your password — it cannot be recovered.
                            </p>
                          )}
                        </div>
                      )
                    }

                    {/* Enhanced Progress Bar */}
                    {
                      processing && (
                        <div style={{ marginBottom: "24px" }}>
                          {/* Status header */}
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                              <div style={{
                                width: "8px", height: "8px", borderRadius: "50%",
                                background: color, animation: "pulse 1.5s ease-in-out infinite"
                              }} />
                              <span style={{ fontSize: "13px", fontWeight: 600, color: text }}>
                                {getProgressStatus()}
                              </span>
                            </div>
                            <span style={{ fontSize: "13px", fontWeight: 700, color: color }}>
                              {Math.round(progress)}%
                            </span>
                          </div>

                          {/* Detail text */}
                          <p style={{ fontSize: "12px", color: muted, marginBottom: "10px" }}>
                            {finalToolId === "compress-pdf" && compressTotalPages > 0
                              ? `Compressing page ${compressCurrentPage} of ${compressTotalPages}...`
                              : finalToolId === "pdf-to-word" && pdfToWordTotalPages > 0
                                ? `Converting page {pdfToWordCurrentPage} of ${pdfToWordTotalPages} to Word...`
                                : finalToolId === "pdf-to-image" && pdfToImagePageCount > 0
                                  ? `Converting page {pdfToImageCurrentPage} of ${pdfToImagePageCount} to {pdfToImageFormat.toUpperCase()}...`
                                  : finalToolId === "flashcard-gen"
                                    ? "Analyzing document and generating flashcards..."
                                    : "Processing your PDF..."}
                          </p>

                          {/* Animated gradient progress bar */}
                          <div style={{
                            height: "10px", borderRadius: "100px",
                            background: darkMode ? "#334155" : "#E2E8F0",
                            overflow: "hidden", position: "relative"
                          }}>
                            <motion.div
                              animate={{ width: `${progress}%` }}
                              transition={{ duration: 0.4, ease: "easeOut" }}
                              style={{
                                height: "100%", borderRadius: "100px",
                                background: `linear-gradient(90deg, ${color}, #7C3AED, #06B6D4)`,
                                backgroundSize: "200% 100%",
                                animation: "gradientShift 2s ease infinite",
                                boxShadow: `0 0 12px ${color}60`,
                                position: "relative", overflow: "hidden"
                              }}
                            >
                              <div style={{
                                position: "absolute", inset: 0,
                                background: "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.3) 50%, transparent 100%)",
                                backgroundSize: "200% 100%",
                                animation: "shimmer 1.5s infinite"
                              }} />
                            </motion.div>
                          </div>


                          {/* Skeleton Preview */}
                          {
                            finalToolId === "pdf-to-image" ? (
                              <div style={{ marginTop: "20px", display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "10px" }}>
                                {Array.from({ length: 4 }).map((_, i) => (
                                  <div key={i} style={{
                                    borderRadius: "10px", overflow: "hidden",
                                    border: `1px solid ${border}`
                                  }}>
                                    <div className={darkMode ? "skeleton" : "skeleton-light"} style={{ height: "90px" }} />
                                    <div style={{ padding: "8px" }}>
                                      <div className={darkMode ? "skeleton" : "skeleton-light"} style={{ height: "10px", width: "60%" }} />
                                    </div>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <div style={{ marginTop: "20px", borderRadius: "12px", overflow: "hidden", border: ` 1px solid ${border}`, padding: "20px" }}>
                                {[80, 60, 70, 40, 90].map((w, i) => (
                                  <div key={i} className={darkMode ? "skeleton" : "skeleton-light"}
                                    style={{ height: "12px", marginBottom: "10px", width: `${w}%` }} />
                                ))}
                              </div>
                            )
                          }
                        </div >
                      )
                    }

                    {/* --- COMPRESS PDF OPTIONS --- */}
                    {
                      !processing && finalToolId === "compress-pdf" && file && (
                        <div style={{ background: cardBg, padding: "28px", borderRadius: "20px", border: ` 1px solid ${border}`, marginBottom: "24px" }}>
                          <p style={{ fontSize: "14px", fontWeight: 600, color: text, marginBottom: "12px" }}>
                            Compression Level
                          </p>
                          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "10px", marginBottom: "20px" }}>
                            {([
                              { id: "low", label: "Low", sub: "Max Size Reduction", hint: "Smaller file\nLower quality" },
                              { id: "medium", label: "Medium", sub: "Recommended", hint: "Balanced" },
                              { id: "high", label: "High", sub: "Best Quality", hint: "Larger file\nCrisp quality" },
                            ] as const).map((lvl) => (
                              <button
                                key={lvl.id}
                                onClick={() => setCompressLevel(lvl.id)}
                                style={{
                                  padding: "12px 8px", borderRadius: "12px",
                                  border: `2px solid ${compressLevel === lvl.id ? color : border}`,
                                  background: compressLevel === lvl.id ? `${color}10` : "transparent",
                                  cursor: "pointer", transition: "all 0.2s ease",
                                  display: "flex", flexDirection: "column", alignItems: "center", gap: "3px"
                                }}
                              >
                                <span style={{ fontSize: "14px", fontWeight: 700, color: compressLevel === lvl.id ? color : text }}>{lvl.label}</span>
                                <span style={{ fontSize: "10px", color: compressLevel === lvl.id ? color : muted, textAlign: "center", lineHeight: 1.4 }}>{lvl.sub}</span>
                              </button>
                            ))}
                          </div>
                          <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => processDocument(file)}
                            style={{
                              width: "100%", padding: "16px", borderRadius: "12px",
                              background: color, color: "white", border: "none",
                              fontWeight: 700, fontSize: "15px", cursor: "pointer",
                              display: "flex", alignItems: "center", justifyContent: "center", gap: "10px",
                              boxShadow: `0 4px 12px ${color + '33'}`
                            }}
                          >
                            <Zap size={18} fill="white" />
                            Compress PDF
                          </motion.button>
                        </div>
                      )
                    }

                    {/* --- PDF TO WORD PREMIUM OPTIONS --- */}
                    {
                      !processing && finalToolId === "pdf-to-word" && file && (
                        <motion.div
                          initial={{ opacity: 0, y: 15 }}
                          animate={{ opacity: 1, y: 0 }}
                          style={{ width: "100%" }}
                        >
                          <div style={{
                            padding: "24px", borderRadius: "20px", marginBottom: "24px",
                            background: darkMode ? "rgba(255,255,255,0.03)" : "#F8FAFC",
                            border: `1px solid ${border}`,
                            display: "flex", flexDirection: "column", gap: "20px"
                          }}>
                            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                              <div style={{ width: "32px", height: "32px", borderRadius: "8px", background: `${color}15`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                                <Sparkles size={16} color={color} />
                              </div>
                              <h3 style={{ fontSize: "16px", fontWeight: 800, color: text }}>Advanced Conversion</h3>
                            </div>

                            {/* Engine Selection */}
                            <div style={{ display: "grid", gap: "12px" }}>
                              <p style={{ fontSize: "12px", fontWeight: 700, color: muted, textTransform: "uppercase", letterSpacing: "0.05em" }}>Conversion Engine</p>
                              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                                <button
                                  onClick={() => setPdfToWordEngine("standard")}
                                  style={{
                                    padding: "12px", borderRadius: "12px", border: `2px solid ${pdfToWordEngine === "standard" ? color : border}`,
                                    background: pdfToWordEngine === "standard" ? "${color}10" : (darkMode ? "#0F172A" : "white"),
                                    color: pdfToWordEngine === "standard" ? color : text,
                                    fontSize: "13px", fontWeight: 700, cursor: "pointer", transition: "all 0.2s"
                                  }}
                                >
                                  Standard (Fidelity)
                                </button>
                                <button
                                  onClick={() => setPdfToWordEngine("ocr")}
                                  style={{
                                    padding: "12px", borderRadius: "12px", border: `2px solid ${pdfToWordEngine === "ocr" ? color : border}`,
                                    background: pdfToWordEngine === "ocr" ? "${color}10" : (darkMode ? "#0F172A" : "white"),
                                    color: pdfToWordEngine === "ocr" ? color : text,
                                    fontSize: "13px", fontWeight: 700, cursor: "pointer", transition: "all 0.2s",
                                    display: "flex", alignItems: "center", justifyContent: "center", gap: "6px"
                                  }}
                                >
                                  AI-OCR (Scanned) <Zap size={13} fill={color} />
                                </button>
                              </div >
                              <p style={{ fontSize: "11px", color: muted, lineHeight: 1.5 }}>
                                {pdfToWordEngine === "standard"
                                  ? "✅ Best for digital PDFs. Maintains original formatting and embedded fonts."
                                  : "✨ Powered by Gemini. Best for scanned images and low-quality documents."}
                              </p>
                            </div >

                            {/* Layout Selection */}
                            < div style={{ display: "grid", gap: "12px" }
                            }>
                              <p style={{ fontSize: "12px", fontWeight: 700, color: muted, textTransform: "uppercase", letterSpacing: "0.05em" }}>Layout Preservation</p>
                              <div style={{ position: "relative" }}>
                                <select
                                  value={pdfToWordLayout}
                                  onChange={(e) => setPdfToWordLayout(e.target.value as any)}
                                  style={{
                                    width: "100%", padding: "12px 14px", borderRadius: "10px",
                                    border: `1.5px solid ${border}`, background: darkMode ? "#0F172A" : "white",
                                    color: text, fontSize: "14px", outline: "none", cursor: "pointer", appearance: "none"
                                  }}
                                >
                                  <option value="exact">Exact (Pixel-Perfect Absolute Position)</option>
                                  <option value="flowable">Flowable (Standard Paragraphs - Editable)</option>
                                </select>
                                <ChevronDown size={16} style={{ position: "absolute", right: "12px", top: "50%", transform: "translateY(-50%)", pointerEvents: "none", opacity: 0.6 }} />
                              </div>
                            </div >
                          </div >

                          <motion.button
                            whileHover={{ scale: 1.02, boxShadow: `0 12px 30px ${color}44` }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => processDocument(file)}
                            style={{
                              width: "100%", padding: "18px", borderRadius: "16px",
                              background: `linear-gradient(135deg, ${color}, #F59E0B)`,
                              color: "white", border: "none",
                              fontWeight: 800, fontSize: "16px", cursor: "pointer",
                              display: "flex", alignItems: "center", justifyContent: "center", gap: "12px",
                              boxShadow: `0 8px 24px ${color}33`,
                              transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)"
                            }}
                          >
                            <Type size={20} />
                            Convert to Word (.docx)
                          </motion.button>
                        </motion.div >
                      )
                    }
                    {
                      !processing && finalToolId === "rotate-pdf" && file && (
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => processDocument(file)}
                          style={{
                            width: "100%", padding: "16px", borderRadius: "12px",
                            background: color, color: "white", border: "none",
                            fontWeight: 700, fontSize: "15px", cursor: "pointer",
                            display: "flex", alignItems: "center", justifyContent: "center", gap: "10px",
                            boxShadow: `0 4px 12px ${color + '33'}`
                          }}
                        >
                          <RotateCw size={18} />
                          Rotate PDF
                        </motion.button>
                      )
                    }

                    {
                      !processing && finalToolId === "split-pdf" && file && (
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          disabled={!splitExtractAll && splitRanges.trim() === ""}
                          onClick={() => processDocument(file)}
                          style={{
                            width: "100%", padding: "16px", borderRadius: "12px",
                            background: (!splitExtractAll && splitRanges.trim() === "") ? (darkMode ? "#334155" : "#E2E8F0") : color,
                            color: (!splitExtractAll && splitRanges.trim() === "") ? muted : "white",
                            border: "none",
                            fontWeight: 700, fontSize: "15px", cursor: (!splitExtractAll && splitRanges.trim() === "") ? "not-allowed" : "pointer",
                            display: "flex", alignItems: "center", justifyContent: "center", gap: "10px",
                            boxShadow: (!splitExtractAll && splitRanges.trim() === "") ? "none" : `0 4px 12px ${color}33`,
                            transition: "all 0.2s ease"
                          }}
                        >
                          <Scissors size={18} fill={(!splitExtractAll && splitRanges.trim() === "") ? "none" : "white"} />
                          Split PDF
                        </motion.button>
                      )
                    }

                    {
                      !processing && finalToolId === "flashcard-gen" && file && (
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => processDocument(file)}
                          style={{
                            width: "100%", padding: "16px", borderRadius: "12px",
                            background: color, color: "white", border: "none",
                            fontWeight: 700, fontSize: "15px", cursor: "pointer",
                            display: "flex", alignItems: "center", justifyContent: "center", gap: "10px",
                            boxShadow: `0 4px 12px ${color + '33'}`
                          }}
                        >
                          <Sparkles size={18} fill="white" />
                          Generate Flashcards
                        </motion.button>
                      )
                    }

                    {
                      !processing && finalToolId === "pdf-locker" && file && (
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => processDocument(file)}
                          disabled={!pdfPassword.trim()}
                          style={{
                            width: "100%", padding: "16px", borderRadius: "12px",
                            background: pdfPassword.trim() ? color : (darkMode ? "#334155" : "#E2E8F0"),
                            color: pdfPassword.trim() ? "white" : muted,
                            border: "none", fontWeight: 700, fontSize: "15px",
                            cursor: pdfPassword.trim() ? "pointer" : "not-allowed",
                            display: "flex", alignItems: "center", justifyContent: "center", gap: "10px",
                            boxShadow: pdfPassword.trim() ? `0 4px 12px ${color}33` : "none",
                            transition: "all 0.2s ease"
                          }}
                        >
                          <KeyRound size={18} />
                          Lock PDF
                        </motion.button >
                      )}

                    {
                      !processing && finalToolId === "pdf-to-image" && file && (
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => processDocument(file)}
                          style={{
                            width: "100%", padding: "16px", borderRadius: "12px",
                            background: color, color: "white", border: "none",
                            fontWeight: 700, fontSize: "15px", cursor: "pointer",
                            display: "flex", alignItems: "center", justifyContent: "center", gap: "10px",
                            boxShadow: `0 4px 12px ${color}33`
                          }}
                        >
                          <Image size={18} />
                          Convert to {pdfToImageFormat.toUpperCase()} Images
                        </motion.button >
                      )
                    }

                    {
                      !processing && [
                        "page-number", "metadata-editor", "html-to-pdf",
                        "excel-to-pdf", "sign-pdf", "question-gen",
                        "auto-grading", "pdf-annotation", "lesson-planner",
                        "pdf-watermark"
                      ].includes(finalToolId) && file && (
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => {
                            if (finalToolId === "sign-pdf" && signStep === "configure") {
                              setSignStep("placement");
                            } else {
                              processDocument(file!);
                            }
                          }}
                          style={{
                            width: "100%", padding: "16px", borderRadius: "12px",
                            background: color, color: "white", border: "none",
                            fontWeight: 700, fontSize: "15px", cursor: "pointer",
                            display: "flex", alignItems: "center", justifyContent: "center", gap: "10px",
                            boxShadow: `0 4px 12px ${color}33`
                          }}
                        >
                          <Sparkles size={18} fill="white" />
                          {finalToolId === "page-number" && "Add Page Numbers"}
                          {finalToolId === "metadata-editor" && "Update Metadata"}
                          {finalToolId === "html-to-pdf" && "Convert HTML to PDF"}
                          {finalToolId === "excel-to-pdf" && "Convert Excel to PDF"}
                          {finalToolId === "pdf-watermark" && "Add Watermark"}
                          {finalToolId === "sign-pdf" && (signStep === "configure" ? "Apply Signature Settings" : "Sign & Finish PDF")}
                          {finalToolId === "question-gen" && "Generate Questions"}
                          {finalToolId === "auto-grading" && "Auto Grade Assignment"}
                          {finalToolId === "pdf-annotation" && "Annotate PDF"}
                          {finalToolId === "lesson-planner" && "Generate Lesson Plan"}
                        </motion.button>
                      )
                    }

                    {
                      !processing && finalToolId === "unlock-pdf" && file && (
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => processDocument(file)}
                          disabled={!pdfPassword.trim()}
                          style={{
                            width: "100%", padding: "16px", borderRadius: "12px",
                            background: pdfPassword.trim() ? color : (darkMode ? "#334155" : "#E2E8F0"),
                            color: pdfPassword.trim() ? "white" : muted,
                            border: "none", fontWeight: 700, fontSize: "15px",
                            cursor: pdfPassword.trim() ? "pointer" : "not-allowed",
                            display: "flex", alignItems: "center", justifyContent: "center", gap: "10px",
                            boxShadow: pdfPassword.trim() ? "0 4px 12px {color}33" : "none",
                            transition: "all 0.2s ease"
                          }}
                        >
                          <Unlock size={18} />
                          Unlock PDF
                        </motion.button>
                      )
                    }
                  </div >
                )}


              {/* Done State */}
              {
                done && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4 }}
                    style={{ background: cardBg, padding: "32px" }}
                  >
                    {/* Success header */}
                    <div style={{
                      textAlign: "center", marginBottom: "28px",
                      padding: "28px 24px", borderRadius: "20px",
                      background: "linear-gradient(135deg, rgba(34,197,94,0.08), rgba(16,185,129,0.05))",
                      border: "1px solid rgba(34,197,94,0.2)"
                    }}>
                      <motion.div
                        initial={{ scale: 0, rotate: -15 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ type: "spring", stiffness: 300, damping: 15, delay: 0.1 }}
                        className="success-icon"
                        style={{ display: "inline-block", marginBottom: "16px" }}
                      >
                        <div style={{
                          width: "80px", height: "80px", borderRadius: "50%",
                          background: "linear-gradient(135deg, rgba(34,197,94,0.2), rgba(16,185,129,0.1))",
                          display: "flex", alignItems: "center", justifyContent: "center",
                          margin: "0 auto",
                          boxShadow: "0 0 30px rgba(34,197,94,0.25)"
                        }}>
                          <CheckCircle size={40} color="#22C55E" />
                        </div>
                      </motion.div>
                      <h3 style={{ fontFamily: "'Poppins', sans-seriff", fontWeight: 800, fontSize: "22px", color: text, marginBottom: "8px" }}>
                        {finalToolId === "pdf-to-image" ? "🎉 Conversion Complete!" :
                          finalToolId === "flashcard-gen" ? "🧠 Flashcards Ready!" :
                            finalToolId === "metadata-editor" ? "✅ Metadata Updated!" :
                              "✅ Processing Complete!"}
                      </h3>
                      <p style={{ color: muted, fontSize: "14px" }}>
                        {finalToolId === "pdf-to-image"
                          ? `${pdfToImagePageCount} page${pdfToImagePageCount !== 1 ? "s" : ""} converted to ${pdfToImageFormat.toUpperCase()} — ready to download as ZIP`
                          : finalToolId === "flashcard-gen"
                            ? "Review your AI-generated flashcards below or export them as a text file."
                            : finalToolId === "metadata-editor"
                              ? "Info Dictionary + XMP metadata written. Your PDF is ready to download."
                              : "Your file is ready. Click download to save it."}
                      </p>
                    </div>

                    {/* PDF to Image: thumbnail grid with per-page download */}
                    {finalToolId === "pdf-to-image" && pdfToImagePreviews.length > 0 ? (
                      <>
                        {/* Stats bar */}
                        <div style={{
                          display: "flex", alignItems: "center", justifyContent: "space-between",
                          padding: "12px 14px", borderRadius: "12px", marginBottom: "16px",
                          background: `${color}10`, border: `1px solid ${color}30`
                        }}>
                          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                            <Image size={16} color={color} />
                            <span style={{ fontSize: "13px", fontWeight: 600, color: text }}>
                              {pdfToImagePreviews.length} page{pdfToImagePreviews.length !== 1 ? "s" : ""} converted
                            </span>
                          </div>
                          <span style={{ fontSize: "12px", color: muted, fontWeight: 500 }}>
                            {pdfToImageFormat.toUpperCase()} · {pdfToImageDpi} DPI
                          </span>
                        </div>

                        {/* Thumbnail grid */}
                        <div style={{
                          display: "grid",
                          gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))",
                          gap: "14px",
                          marginBottom: "20px",
                          maxHeight: "480px",
                          overflowY: "auto",
                          padding: "6px"
                        }}>
                          {pdfToImagePreviews.map(({ url, name }, idx) => (
                            <motion.div
                              key={idx}
                              initial={{ opacity: 0, scale: 0.9 }}
                              animate={{ opacity: 1, scale: 1 }}
                              whileHover={{
                                scale: 1.03,
                                boxShadow: "0 12px 32px rgba(0,0,0,0.18)",
                                zIndex: 2
                              }}
                              transition={{ delay: idx * 0.04, duration: 0.25 }}
                              style={{
                                borderRadius: "12px", overflow: "hidden",
                                border: `1px solid ${border} `,
                                background: darkMode ? "#0F172A" : "#F8FAFC",
                                boxShadow: "0 2px 10px rgba(0,0,0,0.08)",
                                cursor: "default",
                                position: "relative"
                              }}
                            >
                              {/* Thumbnail image */}
                              <div style={{
                                background: darkMode ? "#1E293B" : "#F1F5F9",
                                overflow: "hidden",
                                display: "flex", alignItems: "center", justifyContent: "center",
                                minHeight: "140px"
                              }}>
                                <img
                                  src={url}
                                  alt={`Page ${idx + 1}`}
                                  style={{
                                    width: "100%",
                                    display: "block",
                                    objectFit: "cover",
                                    transition: "transform 0.3s ease",
                                  }}
                                  onMouseEnter={e => (e.currentTarget.style.transform = "scale(1.06)")}
                                  onMouseLeave={e => (e.currentTarget.style.transform = "scale(1)")}
                                />
                              </div >

                              {/* Card footer */}
                              < div style={{ padding: "8px" }}>
                                <p style={{
                                  fontSize: "11px", color: muted,
                                  marginBottom: "6px", textAlign: "center", fontWeight: 500
                                }}>
                                  Page {idx + 1}
                                </p>
                                <motion.button
                                  whileHover={{ scale: 1.04, background: `${color} 20` }}
                                  whileTap={{ scale: 0.96 }}
                                  onClick={() => {
                                    const a = document.createElement("a");
                                    a.href = url;
                                    a.download = name;
                                    document.body.appendChild(a);
                                    a.click();
                                    document.body.removeChild(a);
                                  }}
                                  style={{
                                    width: "100%", padding: "6px 0", borderRadius: "6px",
                                    background: `${color} 12`,
                                    border: `1px solid ${color}35`,
                                    color: color, fontSize: "11px", fontWeight: 600,
                                    cursor: "pointer",
                                    display: "flex", alignItems: "center", justifyContent: "center", gap: "4px",
                                    transition: "all 0.15s"
                                  }}
                                >
                                  <Download size={11} />
                                  Download
                                </motion.button >
                              </div >
                            </motion.div >
                          ))}
                        </div >

                        {/* Download All ZIP */}
                        < motion.button
                          onClick={handleDownload}
                          whileHover={{ scale: 1.02, boxShadow: `0 12px 32px ${color}44` }}
                          whileTap={{ scale: 0.98 }}
                          style={{
                            width: "100%", padding: "14px", borderRadius: "12px", border: "none",
                            background: `linear-gradient(135deg, ${color}, #7C3AED)`,
                            color: "white", fontSize: "15px", fontWeight: 700,
                            cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px",
                            marginBottom: "10px"
                          }}
                        >
                          <Download size={18} />
                          Download All Images (ZIP)
                        </motion.button>

                        <button
                          onClick={() => {
                            // Revoke object URLs to free memory
                            pdfToImagePreviews.forEach(p => URL.revokeObjectURL(p.url));
                            setPdfToImagePreviews([]);
                            setFile(null); setDone(false); setProgress(0); setCompressedSize(null);
                            (window as any).currentProcessedIsImageZip = false;
                          }}
                          style={{
                            width: "100%", padding: "11px", borderRadius: "12px",
                            border: `1px solid ${border} `, background: "transparent",
                            color: muted, fontSize: "14px", cursor: "pointer"
                          }}
                        >
                          Convert Another File
                        </button >
                      </>
                    ) : finalToolId === "study-planner" && generatedPlan ? (
                      <div style={{ marginTop: "12px", display: "flex", flexDirection: "column", gap: "16px" }}>
                        <div style={{ display: "grid", gap: "12px" }}>
                          {generatedPlan.map((item, idx) => (
                            <div key={idx} style={{ padding: "16px", borderRadius: "12px", background: darkMode ? "#0F172A" : "#F8FAFC", border: ` 1px solid ${border} `, display: "flex", alignItems: "flex-start", gap: "12px" }}>
                              <div style={{ background: color, color: "white", padding: "6px 12px", borderRadius: "8px", fontWeight: "bold", fontSize: "14px", flexShrink: 0 }}>
                                {item.day}
                              </div>
                              <div style={{ color: text, fontSize: "15px", lineHeight: 1.5 }}>
                                {item.task}
                              </div>
                            </div>
                          ))}
                        </div>
                        <button onClick={() => { setGeneratedPlan(null); setDone(false); setProgress(0); }} style={{ width: "100%", padding: "16px", marginTop: "16px", borderRadius: "12px", background: "transparent", color: color, border: ` 1px solid ${color} `, fontWeight: 700, fontSize: "15px", cursor: "pointer", transition: "all 0.2s" }} onMouseEnter={e => (e.currentTarget.style.background = "${color}10")} onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>Generate Another Plan</button>
                      </div>
                    ) : finalToolId === "presentation-maker" && generatedPresentation ? (
                      <div style={{ marginTop: "12px", display: "flex", flexDirection: "column", gap: "32px" }}>
                        <div id="presentation-render-area" style={{ display: "grid", gap: "24px" }}>
                          {generatedPresentation.map((slide, idx) => (
                            <div key={idx} style={{
                              padding: "40px", borderRadius: "24px",
                              background: darkMode ? "#0F172A" : "#FFFFFF",
                              border: `1px solid ${border} `,
                              boxShadow: "0 10px 40px rgba(0,0,0,0.04)",
                              position: "relative",
                              overflow: "hidden"
                            }}>
                              {/* Slide Badge */}
                              <div style={{
                                position: "absolute", top: 0, left: 0, padding: "8px 20px",
                                background: color, color: "white", borderRadius: "0 0 16px 0",
                                fontSize: "12px", fontWeight: 800, textTransform: "uppercase"
                              }}>
                                {slide.slide}
                              </div>

                              <div style={{ marginTop: "20px", marginBottom: "32px" }}>
                                <h3 style={{ fontSize: "28px", fontWeight: 800, color: text, lineHeight: 1.2 }}>{slide.title}</h3>
                              </div>

                              <div style={{ display: "grid", gridTemplateColumns: "1fr 300px", gap: "40px" }} className="grid-cols-1 md:grid-cols-presentation">
                                <div>
                                  <ul style={{ paddingLeft: "24px", margin: 0, color: text, fontSize: "17px", lineHeight: 1.8 }}>
                                    {slide.content.map((pt, i) => <li key={i} style={{ marginBottom: "12px" }}>{pt}</li>)}
                                  </ul>
                                </div>

                                {/* Visual Suggestion Section */}
                                {(slide.visualSuggestion || slide.iconSuggestion || slide.chartIdea) && (
                                  <div style={{
                                    padding: "20px", borderRadius: "20px",
                                    background: darkMode ? "#1E293B" : "#F8FAFC",
                                    border: `1px dashed ${color} 40`,
                                    height: "fit-content"
                                  }}>
                                    <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "12px", color: color }}>
                                      <Video size={16} />
                                      <span style={{ fontSize: "13px", fontWeight: 700, textTransform: "uppercase" }}>Visual Design</span>
                                    </div>

                                    {slide.visualSuggestion && (
                                      <div style={{ marginBottom: "16px" }}>
                                        <p style={{ fontSize: "11px", fontWeight: 700, color: muted, textTransform: "uppercase", marginBottom: "4px" }}>Suggested Graphic</p>
                                        <p style={{ fontSize: "13px", color: text, lineHeight: 1.5 }}>{slide.visualSuggestion}</p>
                                      </div>
                                    )}

                                    {slide.iconSuggestion && (
                                      <div style={{ marginBottom: "16px" }}>
                                        <p style={{ fontSize: "11px", fontWeight: 700, color: muted, textTransform: "uppercase", marginBottom: "4px" }}>Icons</p>
                                        <p style={{ fontSize: "13px", color: text }}>✨ {slide.iconSuggestion}</p>
                                      </div>
                                    )}

                                    {slide.chartIdea && (
                                      <div>
                                        <p style={{ fontSize: "11px", fontWeight: 700, color: muted, textTransform: "uppercase", marginBottom: "4px" }}>Data Visualization</p>
                                        <p style={{ fontSize: "13px", color: text }}>📊 {slide.chartIdea}</p>
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>

                        <div style={{
                          display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "16px",
                          background: darkMode ? "#1E293B50" : "#F1F5F950", padding: "24px", borderRadius: "20px",
                          border: `1px solid ${border} `
                        }}>
                          <button onClick={async () => {
                            // Export to PPT logic using pptxgenjs
                            const pptxgen = (await import("pptxgenjs")).default;
                            const pres = new pptxgen();
                            generatedPresentation.forEach(slide => {
                              const pptSlide = pres.addSlide();
                              pptSlide.addText(slide.title, { x: 0.5, y: 0.5, w: "90%", fontSize: 32, bold: true, color: "363636" });
                              pptSlide.addText(slide.content.map(pt => ({ text: pt, options: { bullet: true } })), { x: 0.5, y: 1.5, w: "90%", fontSize: 18, color: "666666" });
                              if (slide.visualSuggestion) {
                                pptSlide.addText(`Visual Idea: ${slide.visualSuggestion} `, { x: 0.5, y: 5.0, w: "90%", fontSize: 11, color: "999999", italic: true });
                              }
                            });
                            pres.writeFile({ fileName: `presentation_${pmTopic.replace(/[^a-zA-Z0-9]/g, "_")}.pptx` });
                          }} style={{
                            padding: "16px", borderRadius: "12px", background: `linear-gradient(135deg, ${color}, #4F46E5)`, color: "white", border: "none", fontWeight: 700, fontSize: "14px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", boxShadow: `0 8px 24px ${color} 33`
                          }
                          } >
                            <FileJson size={18} /> Download PPTX
                          </button>

                          <button onClick={async () => {
                            // Export to PDF using jspdf and html2canvas
                            const { default: jsPDF } = await import("jspdf");
                            const html2canvas = (await import("html2canvas")).default;
                            const element = document.getElementById("presentation-render-area");
                            if (!element) return;

                            setProcessing(true);
                            const canvas = await html2canvas(element, { scale: 2, useCORS: true });
                            const imgData = canvas.toDataURL("image/png");
                            const pdf = new jsPDF("p", "mm", "a4");
                            const imgProps = pdf.getImageProperties(imgData);
                            const pdfWidth = pdf.internal.pageSize.getWidth();
                            const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
                            pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
                            pdf.save(`presentation_${pmTopic.replace(/[^a-zA-Z0-9]/g, "_")}.pdf`);
                            setProcessing(false);
                          }} style={{ padding: "16px", borderRadius: "12px", background: "#EF4444", color: "white", border: "none", fontWeight: 700, fontSize: "14px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", boxShadow: "0 8px 24px rgba(239, 68, 68, 0.25)" }}>
                            <FileText size={18} /> Download PDF
                          </button>

                          <button onClick={() => {
                            const text = generatedPresentation.map(s => `${s.slide}: ${s.title} \n${s.content.map(c => `- ${c}`).join('\n')} \nDesign: ${s.visualSuggestion || 'N/A'} `).join('\n\n---\n\n');
                            navigator.clipboard.writeText(text);
                            alert("Presentation content copied to clipboard! ✔");
                          }} style={{
                            padding: "16px", borderRadius: "12px", background: darkMode ? "#334155" : "#FFFFFF", color: text, border: `1px solid ${border} `, fontWeight: 700, fontSize: "14px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px"
                          }}>
                            <Copy size={18} /> Copy Content
                          </button>

                          <button onClick={() => { setGeneratedPresentation(null); setDone(false); setProgress(0); }} style={{ padding: "16px", borderRadius: "12px", background: "transparent", color: muted, border: ` 1px solid ${border} `, fontWeight: 700, fontSize: "14px", cursor: "pointer" }}>
                            New Presentation
                          </button>
                        </div>
                      </div >
                    ) : finalToolId === "flashcard-gen" && flashcards.length > 0 ? (
                      <div style={{ marginTop: "12px", display: "flex", flexDirection: "column", alignItems: "center" }}>

                        {/* Short Notes Section */}
                        {studyNotes && (
                          <div style={{
                            width: "100%", maxWidth: "800px", padding: "32px", borderRadius: "20px",
                            background: darkMode ? "#0F172A" : "#F8FAFC", border: `1px solid ${border} `,
                            marginBottom: "36px", textAlign: "left", boxShadow: "0 4px 20px rgba(0,0,0,0.03)"
                          }}>
                            <h4 style={{ fontWeight: 800, fontSize: "18px", color: color, marginBottom: "16px", textTransform: "uppercase", letterSpacing: "0.5px" }}>📝 Exam-Style Notes</h4>
                            <div style={{
                              fontSize: "15px", color: text, lineHeight: 1.8,
                              whiteSpace: "pre-wrap", fontFamily: "'Inter', sans-seriff"
                            }}>
                              ${studyNotes}
                            </div>
                          </div>
                        )}

                        <h4 style={{ fontWeight: 800, fontSize: "18px", color: color, marginBottom: "24px", textTransform: "uppercase", letterSpacing: "0.5px" }}>📇 Flashcards Deck</h4>

                        <div
                          onClick={() => setIsFlipped(!isFlipped)}
                          style={{
                            width: "100%", maxWidth: "600px", height: "340px", perspective: "1200px", cursor: "pointer",
                            position: "relative", marginBottom: "32px", zIndex: 10
                          }}
                        >
                          <motion.div
                            animate={{ rotateY: isFlipped ? 180 : 0 }}
                            transition={{ duration: 0.6, type: "spring", stiffness: 260, damping: 20 }}
                            style={{
                              width: "100%", height: "100%", position: "relative", transformStyle: "preserve-3d"
                            }}
                          >
                            {/* Front (Question) */}
                            <div style={{
                              position: "absolute", width: "100%", height: "100%", backfaceVisibility: "hidden",
                              background: darkMode ? "#0F172A" : "#EFF6FF",
                              borderRadius: "24px",
                              border: `2px solid ${darkMode ? "#1E3A8A" : "#BFDBFE"} `,
                              display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
                              padding: "40px",
                              boxShadow: darkMode ? "0 10px 40px rgba(0,0,0,0.3)" : "0 12px 40px rgba(59, 130, 246, 0.15)",
                              textAlign: "center"
                            }}>
                              <span style={{
                                fontSize: "14px", color: darkMode ? "#60A5FA" : "#2563EB",
                                fontWeight: 700, position: "absolute", top: "24px", left: "24px",
                                textTransform: "uppercase", letterSpacing: "0.5px"
                              }}>
                                Flashcard {currentCard + 1} of {flashcards.length}
                              </span>
                              <h2 style={{ fontSize: "28px", fontWeight: 700, color: darkMode ? "#F8FAFC" : "#1E293B", lineHeight: 1.4 }}>
                                {flashcards[currentCard].q}
                              </h2>

                              <div style={{ position: "absolute", bottom: "32px" }}>
                                <button
                                  onClick={(e) => { e.stopPropagation(); setIsFlipped(true); }}
                                  style={{
                                    padding: "12px 28px", borderRadius: "100px",
                                    background: darkMode ? "#1E3A8A" : "#3B82F6", color: "white",
                                    border: "none", fontWeight: 700, fontSize: "15px", cursor: "pointer",
                                    display: "flex", alignItems: "center", gap: "8px",
                                    boxShadow: "0 4px 14px rgba(59, 130, 246, 0.4)",
                                    transition: "transform 0.2s"
                                  }}
                                >
                                  Show Answer <RotateCw size={16} />
                                </button>
                              </div>
                            </div>

                            {/* Back (Answer) */}
                            <div style={{
                              position: "absolute", width: "100%", height: "100%", backfaceVisibility: "hidden",
                              background: darkMode ? "#022C22" : "#F0FDF4",
                              borderRadius: "24px",
                              border: `2px solid ${darkMode ? "#064E3B" : "#BBF7D0"} `,
                              display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
                              padding: "40px",
                              boxShadow: darkMode ? "0 10px 40px rgba(0,0,0,0.3)" : "0 12px 40px rgba(34, 197, 94, 0.15)",
                              transform: "rotateY(180deg)", textAlign: "center"
                            }}>
                              <span style={{
                                fontSize: "14px", color: darkMode ? "#34D399" : "#16A34A",
                                fontWeight: 700, position: "absolute", top: "24px", left: "24px",
                                textTransform: "uppercase", letterSpacing: "0.5px"
                              }}>
                                Answer
                              </span>
                              <p style={{ fontSize: "22px", fontWeight: 500, color: darkMode ? "#F8FAFC" : "#0F172A", lineHeight: 1.6 }}>
                                {flashcards[currentCard].a}
                              </p>

                              <div style={{ position: "absolute", bottom: "32px" }}>
                                <button
                                  onClick={(e) => { e.stopPropagation(); setIsFlipped(false); }}
                                  style={{
                                    padding: "12px 28px", borderRadius: "100px",
                                    background: darkMode ? "#064E3B" : "#22C55E", color: "white",
                                    border: "none", fontWeight: 700, fontSize: "15px", cursor: "pointer",
                                    display: "flex", alignItems: "center", gap: "8px",
                                    boxShadow: "0 4px 14px rgba(34, 197, 94, 0.4)",
                                    transition: "transform 0.2s"
                                  }}
                                >
                                  <RotateCw size={16} /> Show Question
                                </button>
                              </div>
                            </div>
                          </motion.div >
                        </div >

                        {/* Flashcard Navigation */}
                        < div style={{ display: "flex", gap: "16px", alignItems: "center", marginBottom: "32px", width: "100%", maxWidth: "600px" }
                        }>
                          <button
                            onClick={(e) => { e.stopPropagation(); setIsFlipped(false); setTimeout(() => setCurrentCard(Math.max(0, currentCard - 1)), 150); }}
                            disabled={currentCard === 0}
                            style={{ flex: 1, padding: "16px", borderRadius: "16px", border: `2px solid ${border} `, background: cardBg, color: currentCard === 0 ? muted : text, cursor: currentCard === 0 ? "not-allowed" : "pointer", fontWeight: 700, fontSize: "15px", transition: "all 0.2s" }}
                          >
                            Previous
                          </button >
                          <div style={{ flex: 1, textAlign: "center", fontSize: "16px", fontWeight: 700, color: text }}>
                            {currentCard + 1} / {flashcards.length}
                          </div>
                          <button
                            onClick={(e) => { e.stopPropagation(); setIsFlipped(false); setTimeout(() => setCurrentCard(Math.min(flashcards.length - 1, currentCard + 1)), 150); }}
                            disabled={currentCard === flashcards.length - 1}
                            style={{ flex: 1, padding: "16px", borderRadius: "16px", border: "none", background: currentCard === flashcards.length - 1 ? (darkMode ? "#334155" : "#E2E8F0") : color, color: currentCard === flashcards.length - 1 ? muted : "white", cursor: currentCard === flashcards.length - 1 ? "not-allowed" : "pointer", fontWeight: 700, fontSize: "15px", transition: "all 0.2s" }}
                          >
                            Next
                          </button>
                        </div >

                        <div style={{ display: "flex", gap: "12px", width: "100%" }}>
                          <button
                            onClick={handleDownload}
                            style={{
                              flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", padding: "14px", borderRadius: "12px",
                              background: `linear-gradient(135deg, ${color}, #7C3AED)`, color: "white", border: "none", fontWeight: 700, fontSize: "15px", cursor: "pointer", transition: "all 0.2s",
                              boxShadow: `0 8px 24px ${color} 40`
                            }}
                          >
                            <Download size={18} /> Export Notes & Flashcards
                          </button>
                          <button
                            onClick={() => {
                              setFlashcards([]);
                              setStudyNotes("");
                              setFile(null); setDone(false); setProgress(0); setCompressedSize(null);
                            }}
                            style={{
                              flex: 1, padding: "14px", borderRadius: "12px",
                              border: `1.5px solid ${border} `, background: "transparent",
                              color: text, fontSize: "15px", fontWeight: 600, cursor: "pointer", transition: "all 0.2s"
                            }}
                            onMouseEnter={e => (e.currentTarget.style.background = darkMode ? "#334155" : "#F1F5F9")}
                            onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
                          >
                            Process Another Document
                          </button>
                        </div >
                      </div >
                    ) : finalToolId !== "pdf-to-image" ? (
                      <>
                        {/* Generic File Preview row */}
                        <div style={{
                          borderRadius: "12px", border: ` 1px solid ${border} `, padding: "16px",
                          display: "flex", alignItems: "center", gap: "14px", marginBottom: "20px"
                        }}>
                          <div style={{ width: "44px", height: "44px", borderRadius: "10px", background: `${color} 15`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                            <FileText size={20} color={color} />
                          </div>
                          <div style={{ flex: 1 }}>
                            <p style={{ fontWeight: 600, fontSize: "14px", color: text }}>{(window as any).currentProcessedFileName || `output_${file?.name} `}</p>
                            <p style={{ fontSize: "12px", color: muted }}>Ready · You can download it now!</p>
                          </div>
                          <CheckCircle size={18} color="#22C55E" />
                        </div >

                        {/* ── Metadata Premium Done Block ─────────────────── */}
                        {
                          finalToolId === "metadata-editor" && (
                            <>
                              {/* ① Premium Verification card with 3-point checklist */}
                              <motion.div
                                initial={{ opacity: 0, y: -6 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.1, type: "spring", stiffness: 280, damping: 22 }}
                                style={{
                                  padding: "20px 20px 16px", borderRadius: "16px", marginBottom: "16px",
                                  background: "linear-gradient(135deg, rgba(34,197,94,0.08), rgba(16,185,129,0.04))",
                                  border: "1.5px solid rgba(34,197,94,0.3)"
                                }}
                              >
                                <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "14px" }}>
                                  <div style={{
                                    width: "40px", height: "40px", borderRadius: "12px",
                                    background: "rgba(34,197,94,0.15)",
                                    display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0
                                  }}>
                                    <CheckCircle size={22} color="#22C55E" />
                                  </div>
                                  <div>
                                    <p style={{ fontSize: "16px", fontWeight: 800, color: "#16A34A", letterSpacing: "-0.2px" }}>
                                      Metadata Verified ✅
                                    </p>
                                    <p style={{ fontSize: "12px", color: muted, marginTop: "1px" }}>
                                      Successfully written to the PDF file
                                    </p>
                                  </div>
                                </div>
                                {/* 3-point checklist */}
                                {[
                                  "Info Dictionary updated",
                                  "XMP metadata synced",
                                  "Compatible with Adobe Reader"
                                ].map(item => (
                                  <div key={item} style={{
                                    display: "flex", alignItems: "center", gap: "8px",
                                    marginBottom: "6px"
                                  }}>
                                    <div style={{
                                      width: "18px", height: "18px", borderRadius: "50%",
                                      background: "rgba(34,197,94,0.15)",
                                      display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0
                                    }}>
                                      <CheckCircle size={11} color="#22C55E" />
                                    </div>
                                    <span style={{ fontSize: "12px", color: text, fontWeight: 500 }}>{item}</span>
                                  </div>
                                ))}
                              </motion.div>

                              {/* ② Before vs After comparison table */}
                              <motion.div
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.2, duration: 0.25, ease: "easeOut" }}
                                style={{
                                  borderRadius: "12px", border: ` 1px solid ${border} `,
                                  overflow: "hidden", marginBottom: "16px"
                                }}
                              >
                                {/* Table header */}
                                <div style={{
                                  display: "grid", gridTemplateColumns: "68px 1fr 1fr",
                                  background: darkMode ? "rgba(255,255,255,0.04)" : "#F1F5F9",
                                  padding: "8px 14px", borderBottom: ` 1px solid ${border} `
                                }}>
                                  <span style={{ fontSize: "10px", fontWeight: 700, color: muted, textTransform: "uppercase" }}>Field</span>
                                  <span style={{ fontSize: "10px", fontWeight: 700, color: muted, textTransform: "uppercase" }}>Before</span>
                                  <span style={{ fontSize: "10px", fontWeight: 700, color: "#16A34A", textTransform: "uppercase" }}>After ✓</span>
                                </div>
                                {[
                                  { label: "Title", before: origMetaTitle, after: metaTitle },
                                  { label: "Author", before: origMetaAuthor, after: metaAuthor },
                                  { label: "Subject", before: origMetaSubject, after: metaSubject },
                                ].map(({ label, before, after }, i) => {
                                  const changed = before !== after;
                                  return (
                                    <div key={label} style={{
                                      display: "grid", gridTemplateColumns: "68px 1fr 1fr",
                                      padding: "9px 14px", alignItems: "center",
                                      background: i % 2 === 0
                                        ? (darkMode ? "rgba(255,255,255,0.02)" : "#FAFAFA")
                                        : (darkMode ? "transparent" : "#FFFFFF"),
                                      borderBottom: i < 2 ? `1px solid ${border} ` : "none"
                                    }}>
                                      <span style={{ fontSize: "11px", fontWeight: 700, color: muted, textTransform: "uppercase" }}>{label}</span>

                                      {/* Before value */}
                                      <span style={{
                                        fontSize: "12px", color: muted,
                                        fontStyle: before ? "normal" : "italic",
                                        paddingRight: "8px", wordBreak: "break-all"
                                      }}>{before || "Not set"}</span>

                                      {/* After value — green pill when changed */}
                                      {changed ? (
                                        <span style={{
                                          display: "inline-flex", alignItems: "center",
                                          fontSize: "12px", fontWeight: 700, color: "#16A34A",
                                          background: "rgba(34,197,94,0.1)",
                                          border: "1px solid rgba(34,197,94,0.25)",
                                          borderRadius: "6px", padding: "2px 8px",
                                          wordBreak: "break-all", maxWidth: "100%"
                                        }}>{after || "Not set"}</span>
                                      ) : (
                                        <span style={{
                                          fontSize: "12px", color: muted,
                                          fontStyle: after ? "normal" : "italic",
                                          wordBreak: "break-all"
                                        }}>{after || "Not set"}</span>
                                      )}
                                    </div>
                                  );
                                })}
                              </motion.div>

                              {/* ③ Optimised microcopy guidance banner */}
                              <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.3 }}
                                style={{
                                  padding: "11px 14px", borderRadius: "12px", marginBottom: "16px",
                                  background: darkMode ? "rgba(245,158,11,0.07)" : "#FFFBEB",
                                  border: ` 1px solid ${darkMode ? "rgba(245,158,11,0.22)" : "#FDE68A"} `,
                                  display: "flex", alignItems: "flex-start", gap: "10px"
                                }}
                              >
                                <span style={{ fontSize: "16px", lineHeight: 1.2, flexShrink: 0 }}>ℹ️</span>
                                <p style={{ fontSize: "12px", color: darkMode ? "#D1FAE5" : "#78350F", lineHeight: 1.55 }}>
                                  Some browsers may not display updated metadata.{" "}
                                  Open in <strong style={{ color: darkMode ? "#FCD34D" : "#92400E" }}>Adobe Reader</strong> and press{" "}
                                  <kbd style={{
                                    padding: "1px 5px", borderRadius: "4px", fontSize: "11px",
                                    background: darkMode ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.08)",
                                    border: `1px solid ${border} `, fontFamily: "monospace"
                                  }}>Ctrl + D</kbd>{" "}
                                  to confirm changes.
                                </p >
                              </motion.div >
                            </>
                          )
                        }

                        {/* Compression stats — only shown for compress-pdf and image-compression */}
                        {
                          (finalToolId === "compress-pdf" || finalToolId === "image-compression") && file && compressedSize !== null && (
                            <div style={{
                              borderRadius: "12px", padding: "14px 16px", marginBottom: "20px",
                              background: "rgba(34,197,94,0.08)", border: "1px solid rgba(34,197,94,0.25)",
                              display: "grid", gridTemplateColumns: "1fr auto 1fr", alignItems: "center", gap: "12px"
                            }}>
                              <div style={{ textAlign: "center" }}>
                                <p style={{ fontSize: "11px", color: muted, marginBottom: "2px" }}>Original size</p>
                                <p style={{ fontSize: "15px", fontWeight: 700, color: text }}>
                                  {(((window as any)._backendOriginalSize ?? file.size) / 1024).toFixed(1)} KB
                                </p>
                              </div>
                              <div style={{ textAlign: "center" }}>
                                <span style={{ fontSize: "20px", color: "#22C55E" }}>→</span>
                                <p style={{ fontSize: "11px", fontWeight: 700, color: "#22C55E", marginTop: "2px" }}>
                                  {((window as any)._backendOriginalSize ?? file.size) > compressedSize
                                    ? `- ${((((window as any)._backendOriginalSize ?? file.size) - compressedSize) / ((window as any)._backendOriginalSize ?? file.size) * 100).toFixed(1)}% `
                                    : "Optimal"}
                                </p>
                              </div>
                              <div style={{ textAlign: "center" }}>
                                <p style={{ fontSize: "11px", color: muted, marginBottom: "2px" }}>Compressed size</p>
                                <p style={{ fontSize: "15px", fontWeight: 700, color: "#22C55E" }}>
                                  {(compressedSize / 1024).toFixed(1)} KB
                                </p>
                              </div>
                            </div>
                          )
                        }

                        {/* How to verify — upgraded chip button */}
                        {
                          finalToolId === "metadata-editor" && (
                            <motion.div
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              transition={{ delay: 0.38, duration: 0.22, ease: "easeOut" }}
                              style={{ marginBottom: "12px" }}
                            >
                              <button
                                onClick={() => setShowMetaHelpModal(true)}
                                style={{
                                  width: "100%", padding: "10px 16px",
                                  borderRadius: "10px", cursor: "pointer",
                                  border: `1.5px solid ${color} 40`,
                                  background: darkMode ? `${color} 0A` : `${color}07`,
                                  display: "flex", alignItems: "center", justifyContent: "center", gap: "8px",
                                  transition: "all 0.18s ease"
                                }}
                                onMouseEnter={e => {
                                  e.currentTarget.style.background = darkMode ? `${color} 18` : `${color} 12`;
                                  e.currentTarget.style.borderColor = `${color} 70`;
                                }}
                                onMouseLeave={e => {
                                  e.currentTarget.style.background = darkMode ? `${color} 0A` : `${color}07`;
                                  e.currentTarget.style.borderColor = `${color} 40`;
                                }}
                              >
                                <span style={{ fontSize: "14px" }}>🔍</span>
                                <span style={{ fontSize: "13px", fontWeight: 600, color: color }}>
                                  How to verify metadata (3 steps)
                                </span>
                                <span style={{ fontSize: "12px", color: color, opacity: 0.7, marginLeft: "2px" }}>→</span>
                              </button>
                            </motion.div>
                          )
                        }

                        <motion.button
                          onClick={() => {
                            handleDownload();
                            if (finalToolId === "metadata-editor") {
                              setMetaToastVisible(true);
                              setTimeout(() => setMetaToastVisible(false), 4000);
                            }
                          }}
                          whileHover={{ scale: 1.02, boxShadow: `0 12px 32px ${color} 44` }}
                          whileTap={{ scale: 0.98 }}
                          style={{
                            width: "100%", padding: "16px", borderRadius: "12px", border: "none",
                            background: `linear-gradient(135deg, ${color}, #7C3AED)`,
                            color: "white", fontSize: "15px", fontWeight: 700,
                            cursor: "pointer", display: "flex", flexDirection: "column",
                            alignItems: "center", justifyContent: "center", gap: "2px"
                          }}
                        >
                          <span style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                            <Download size={18} />
                            {finalToolId === "metadata-editor" ? "Download Updated PDF" :
                              finalToolId === "pdf-to-word" ? "Download Word File" :
                                "Download PDF"}
                          </span>
                          {finalToolId === "metadata-editor" && (
                            <span style={{ fontSize: "11px", fontWeight: 400, opacity: 0.78 }}>
                              Includes updated Title, Author &amp; Subject
                            </span>
                          )}
                        </motion.button>

                        {/* Trust booster */}
                        {finalToolId === "metadata-editor" && (
                          <p style={{
                            textAlign: "center", fontSize: "11px", color: muted,
                            marginTop: "8px", lineHeight: 1.5
                          }}>
                            🔒 No file content changed. Only metadata updated safely.
                          </p>
                        )}

                        <button onClick={() => {
                          setFile(null); setDone(false); setProgress(0); setCompressedSize(null);
                          setMetaTitle(""); setMetaAuthor(""); setMetaSubject("");
                          setOrigMetaTitle(""); setOrigMetaAuthor(""); setOrigMetaSubject("");
                          setMetaVerified(false); setShowMetaHelpModal(false);
                        }}
                          style={{
                            width: "100%", marginTop: "10px", padding: "11px", borderRadius: "12px",
                            border: `1px solid ${border} `, background: "transparent",
                            color: muted, fontSize: "14px", cursor: "pointer"
                          }}>
                          Process Another File
                        </button >
                      </>
                    ) : null}
                  </motion.div >
                )}
            </motion.div >

            {/* Features */}
            < div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "40px" }}>
              {
                features.map(f => (
                  <div key={f} style={{
                    display: "flex", gap: "10px", alignItems: "flex-start", padding: "14px", borderRadius: "12px", background: cardBg, border: ` 1px solid ${border} `
                  }}>
                    < CheckCircle size={16} color="#22C55E" style={{ flexShrink: 0, marginTop: "2px" }} />
                    < span style={{ fontSize: "14px", fontWeight: 500, color: text }}> {f}</span >
                  </div >
                ))
              }
            </div >

            {/* FAQ */}
            < div >
              <h2 style={{ fontFamily: "'Poppins', sans-seriff", fontWeight: 700, fontSize: "22px", color: text, marginBottom: "20px" }}>
                Frequently Asked Questions
              </h2>
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                {faqs.map(({ q, a }, i) => (
                  <div key={i} style={{
                    background: cardBg, borderRadius: "14px",
                    border: `1px solid ${openFaq === i ? color : border} `,
                    overflow: "hidden", transition: "border-color 0.2s"
                  }}>
                    <button
                      onClick={() => setOpenFaq(openFaq === i ? null : i)}
                      style={{
                        width: "100%", padding: "18px 20px", display: "flex", justifyContent: "space-between",
                        alignItems: "center", background: "transparent", border: "none",
                        cursor: "pointer", textAlign: "left"
                      }}
                    >
                      <span style={{ fontWeight: 600, fontSize: "14px", color: text, paddingRight: "16px" }}>{q}</span>
                      <motion.div animate={{ rotate: openFaq === i ? 180 : 0 }} transition={{ duration: 0.2 }}>
                        <ChevronDown size={16} color={openFaq === i ? color : muted} />
                      </motion.div>
                    </button>
                    <AnimatePresence>
                      {openFaq === i && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                        >
                          <div style={{ padding: "0 20px 18px", color: muted, fontSize: "14px", lineHeight: 1.7 }}>${a}</div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ))}
              </div>
            </div >
          </div >

          {/* Sidebar */}
          < div style={{ position: "sticky", top: "88px" }}>
            {/* Trust Card */}
            < div style={{ background: cardBg, borderRadius: "16px", padding: "24px", border: ` 1px solid ${border} `, marginBottom: "16px" }}>
              <h3 style={{ fontWeight: 700, fontSize: "15px", color: text, marginBottom: "16px" }}>Why Choose PDF NOVA?</h3>
              {
                [
                  { icon: Shield, label: "SSL Encrypted Processing" },
                  { icon: Zap, label: "Results in Under 5 Seconds" },
                  { icon: CheckCircle, label: "No Watermarks Added" },
                  { icon: X, label: "Files Deleted After 2 Hours" },
                ].map(({ icon: I, label }) => (
                  <div key={label} style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "12px" }}>
                    <I size={15} color="#22C55E" />
                    <span style={{ fontSize: "13px", color: muted }}>{label}</span>
                  </div>
                ))
              }
            </div >

            {/* AI Promo */}
            < div style={{
              borderRadius: "16px", padding: "24px", marginBottom: "16px",
              background: "linear-gradient(135deg, rgba(79,70,229,0.12), rgba(124,58,237,0.12))",
              border: "1px solid rgba(79,70,229,0.25)"
            }}>
              <div style={{ display: "flex", gap: "8px", alignItems: "center", marginBottom: "12px" }}>
                <Sparkles size={16} color="#4F46E5" />
                <span style={{ fontSize: "13px", fontWeight: 700, color: "#4F46E5" }}>AI Pro Feature</span>
              </div>
              <p style={{ fontSize: "13px", color: muted, marginBottom: "16px", lineHeight: 1.6 }}>
                Unlock AI summarization, ATS checking, bulk processing, and 30-day file history with Pro.
              </p>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={onLoginClick}
                style={{
                  width: "100%", padding: "11px", borderRadius: "10px", border: "none",
                  background: "linear-gradient(135deg, #4F46E5, #7C3AED)",
                  color: "white", fontSize: "13px", fontWeight: 600, cursor: "pointer"
                }}
              >
                Unlock AI Tools →
              </motion.button>
            </div >

            {/* Related Tools */}
            < div style={{
              background: cardBg, borderRadius: "16px", padding: "24px", border: ` 1px solid ${border} `
            }}>
              < h3 style={{ fontWeight: 700, fontSize: "15px", color: text, marginBottom: "16px" }
              }> Related Tools</h3 >
              {
                relatedTools.filter(t => t.id !== finalToolId).slice(0, 4).map(({ label, id, icon: I }) => (
                  <Link key={id} to={`/ tool / ${id} `} style={{ textDecoration: "none" }}>
                    <div style={{
                      display: "flex", alignItems: "center", justifyContent: "space-between",
                      padding: "10px 0", borderBottom: ` 1px solid ${border} `,
                      cursor: "pointer", transition: "all 0.15s"
                    }}
                      onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.paddingLeft = "8px"; }}
                      onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.paddingLeft = "0"; }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <I size={14} color="#4F46E5" />
                        <span style={{ fontSize: "13px", fontWeight: 500, color: text }}>{label}</span>
                      </div>
                      <ArrowRight size={13} color={muted} />
                    </div >
                  </Link >
                ))
              }
            </div >
          </div >
        </div >
      </div >

      {/* ── Metadata Download Toast ─────────────────────────────────────────── */}
      <AnimatePresence>
        {
          metaToastVisible && (
            <motion.div
              key="meta-toast"
              initial={{ opacity: 0, y: 24, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 320, damping: 22 }}
              style={{
                position: "fixed", bottom: "28px", right: "24px", zIndex: 9999,
                maxWidth: "340px", padding: "14px 18px", borderRadius: "16px",
                background: darkMode
                  ? "linear-gradient(135deg, #1E293B, #0F172A)"
                  : "linear-gradient(135deg, #FFFFFF, #F8FAFC)",
                border: "1.5px solid rgba(34,197,94,0.45)",
                boxShadow: darkMode
                  ? "0 16px 48px rgba(0,0,0,0.5), 0 0 0 1px rgba(34,197,94,0.1)"
                  : "0 16px 48px rgba(0,0,0,0.12), 0 0 0 1px rgba(34,197,94,0.08)",
                display: "flex", alignItems: "flex-start", gap: "12px"
              }}
            >
              <div style={{
                width: "36px", height: "36px", borderRadius: "10px", flexShrink: 0,
                background: "rgba(34,197,94,0.12)",
                display: "flex", alignItems: "center", justifyContent: "center"
              }}>
                <CheckCircle size={20} color="#22C55E" />
              </div>
              <div style={{ flex: 1 }}>
                <p style={{ fontSize: "13px", fontWeight: 700, color: text, marginBottom: "3px" }}>
                  Downloaded successfully ✅
                </p>
                <p style={{ fontSize: "12px", color: muted, lineHeight: 1.5 }}>
                  Open in <strong style={{ color: text }}>Adobe Reader</strong> and press{" "}
                  <kbd style={{
                    padding: "1px 5px", borderRadius: "4px", fontSize: "11px",
                    background: darkMode ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.07)",
                    border: `1px solid ${border} `, fontFamily: "monospace"
                  }}> Ctrl + D</kbd > {" "}
                  to verify metadata.
                </p >
              </div >
              <button
                onClick={() => setMetaToastVisible(false)}
                style={{
                  background: "transparent", border: "none", cursor: "pointer",
                  color: muted, padding: "2px", flexShrink: 0, lineHeight: 1
                }}
              >
                <X size={14} />
              </button>
            </motion.div >
          )}
      </AnimatePresence >

      {/* ── How to Verify? Help Modal ────────────────────────────────────────── */}
      <AnimatePresence>
        {
          showMetaHelpModal && (
            <motion.div
              key="meta-help-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowMetaHelpModal(false)}
              style={{
                position: "fixed", inset: 0, zIndex: 10000,
                background: "rgba(0,0,0,0.55)",
                display: "flex", alignItems: "center", justifyContent: "center",
                padding: "24px"
              }}
            >
              <motion.div
                key="meta-help-card"
                initial={{ opacity: 0, scale: 0.92, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.94, y: 10 }}
                transition={{ type: "spring", stiffness: 300, damping: 24 }}
                onClick={e => e.stopPropagation()}
                style={{
                  background: darkMode ? "#1E293B" : "#FFFFFF",
                  borderRadius: "20px", padding: "32px",
                  maxWidth: "420px", width: "100%",
                  boxShadow: "0 32px 80px rgba(0,0,0,0.3)",
                  border: `1px solid ${border} `
                }}
              >
                {/* Header */}
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <div style={{
                      width: "36px", height: "36px", borderRadius: "10px",
                      background: `${color} 18`,
                      display: "flex", alignItems: "center", justifyContent: "center"
                    }}>
                      <span style={{ fontSize: "18px" }}>🔍</span>
                    </div>
                    <div>
                      <p style={{ fontWeight: 800, fontSize: "15px", color: text }}>How to Verify Metadata</p>
                      <p style={{ fontSize: "11px", color: muted }}>Using Adobe Acrobat Reader</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowMetaHelpModal(false)}
                    style={{
                      background: darkMode ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.05)",
                      border: "none", cursor: "pointer", borderRadius: "8px",
                      width: "32px", height: "32px",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      color: muted
                    }}
                  >
                    <X size={16} />
                  </button>
                </div>

                {/* Steps */}
                {[
                  { step: "1", icon: "📂", title: "Open the downloaded PDF", desc: "Launch the file in Adobe Acrobat Reader (free)." },
                  { step: "2", icon: "⌨️", title: "Press Ctrl + D", desc: 'Or go to File → Properties in the top menu bar.' },
                  { step: "3", icon: "✅", title: "Check Title, Author & Subject", desc: "Switch to the 'Description' tab to see your updated metadata fields." },
                ].map(({ step, icon, title, desc }) => (
                  <div key={step} style={{
                    display: "flex", gap: "14px", alignItems: "flex-start",
                    padding: "14px 0",
                    borderBottom: step !== "3" ? ` 1px solid ${border} ` : "none"
                  }}>
                    <div style={{
                      width: "28px", height: "28px", borderRadius: "50%", flexShrink: 0,
                      background: `${color} 18`,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: "12px", fontWeight: 800, color: color
                    }}>{step}</div>
                    <div>
                      <p style={{ fontWeight: 700, fontSize: "13px", color: text, marginBottom: "3px" }}>
                        <span style={{ marginRight: "6px" }}>{icon}</span>{title}
                      </p>
                      <p style={{ fontSize: "12px", color: muted, lineHeight: 1.5 }}>{desc}</p>
                    </div>
                  </div>
                ))}

                {/* Note */}
                <div style={{
                  marginTop: "18px", padding: "10px 14px", borderRadius: "10px",
                  background: darkMode ? "rgba(79,70,229,0.08)" : "#EEF2FF",
                  border: ` 1px solid ${darkMode ? "rgba(79, 70, 229, 0.25)" : "#C7D2FE"} `
                }}>
                  <p style={{ fontSize: "12px", color: darkMode ? "#A5B4FC" : "#4338CA", lineHeight: 1.5 }}>
                    💡 Chrome's built-in PDF viewer may show outdated cached values. Adobe Reader always reads the current file data.
                  </p>
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setShowMetaHelpModal(false)}
                  style={{
                    marginTop: "20px", width: "100%", padding: "12px",
                    borderRadius: "10px", border: "none",
                    background: `linear-gradient(135deg, ${color}, #7C3AED)`,
                    color: "white", fontWeight: 700, fontSize: "14px", cursor: "pointer"
                  }}
                >
                  Got it!
                </motion.button>
              </motion.div>
            </motion.div>
          )
        }
      </AnimatePresence >
    </div >
  );
}

export default ToolPage;

