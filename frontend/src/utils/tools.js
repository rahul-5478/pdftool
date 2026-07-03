export const CATEGORIES = [
  { id: 'organize',        label: 'Organize PDF',      color: '#E8341C' },
  { id: 'convert-to-pdf', label: 'Convert to PDF',    color: '#0070F3' },
  { id: 'convert-from-pdf',label: 'Convert from PDF', color: '#7C3AED' },
  { id: 'security',       label: 'PDF Security',      color: '#059669' },
  { id: 'edit',           label: 'Edit PDF',           color: '#D97706' },
  { id: 'ai',             label: 'AI Tools',           color: '#DB2777' },
];

export const TOOLS = [

  // ── ORGANIZE ──────────────────────────────────────────────
  {
    id: 'merge', label: 'Merge PDF', desc: 'Combine multiple PDFs into one file',
    icon: '🔗', category: 'organize', endpoint: '/api/pdf/merge',
    multiple: true, accept: { 'application/pdf': ['.pdf'] }, phase: 1,
  },
  {
    id: 'split', label: 'Split PDF', desc: 'Split a PDF into individual pages',
    icon: '✂️', category: 'organize', endpoint: '/api/pdf/split',
    multiple: false, accept: { 'application/pdf': ['.pdf'] }, phase: 1,
  },
  {
    id: 'rotate', label: 'Rotate PDF', desc: 'Rotate pages 90°, 180° or 270°',
    icon: '🔄', category: 'organize', endpoint: '/api/pdf/rotate',
    multiple: false, accept: { 'application/pdf': ['.pdf'] }, phase: 1,
    options: [{ name: 'angle', type: 'select', label: 'Rotation angle', values: ['90','180','270'], default: '90' }],
  },
  {
    id: 'organize', label: 'Organize Pages', desc: 'Reorder or delete specific pages',
    icon: '📋', category: 'organize', endpoint: '/api/pdf/organize',
    multiple: false, accept: { 'application/pdf': ['.pdf'] }, phase: 1, requiresOrder: true,
  },
  {
    id: 'page-numbers', label: 'Page Numbers', desc: 'Add page numbers to your PDF',
    icon: '🔢', category: 'organize', endpoint: '/api/pdf/page-numbers',
    multiple: false, accept: { 'application/pdf': ['.pdf'] }, phase: 1,
  },
  {
    id: 'watermark', label: 'Watermark PDF', desc: 'Stamp text watermarks on every page',
    icon: '💧', category: 'organize', endpoint: '/api/pdf/watermark',
    multiple: false, accept: { 'application/pdf': ['.pdf'] }, phase: 1,
    options: [{ name: 'text', type: 'text', label: 'Watermark text', placeholder: 'e.g. CONFIDENTIAL', default: 'WATERMARK' }],
  },

  // ── CONVERT TO PDF ────────────────────────────────────────
  {
    id: 'jpg-to-pdf', label: 'JPG to PDF', desc: 'Convert images (JPG/PNG) to PDF',
    icon: '🖼️', category: 'convert-to-pdf', endpoint: '/api/pdf/jpg-to-pdf',
    multiple: true, accept: { 'image/*': ['.jpg','.jpeg','.png','.webp'] }, phase: 1,
  },
  {
    id: 'word-to-pdf', label: 'Word to PDF', desc: 'Convert .docx/.doc files to PDF',
    icon: '📝', category: 'convert-to-pdf', endpoint: '/api/convert/word-to-pdf',
    multiple: false,
    accept: { 'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx','.doc'] },
    phase: 1,
  },
  {
    id: 'excel-to-pdf', label: 'Excel to PDF', desc: 'Convert .xlsx/.xls files to PDF',
    icon: '📊', category: 'convert-to-pdf', endpoint: '/api/convert/excel-to-pdf',
    multiple: false,
    accept: { 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx','.xls'] },
    phase: 1,
  },
  {
    id: 'ppt-to-pdf', label: 'PPT to PDF', desc: 'Convert PowerPoint files to PDF',
    icon: '📑', category: 'convert-to-pdf', endpoint: '/api/convert/ppt-to-pdf',
    multiple: false,
    accept: { 'application/vnd.openxmlformats-officedocument.presentationml.presentation': ['.pptx','.ppt'] },
    phase: 1,
  },
  {
    id: 'html-to-pdf', label: 'HTML to PDF', desc: 'Convert a web page or HTML file to PDF',
    icon: '🌐', category: 'convert-to-pdf', endpoint: '/api/convert/html-to-pdf',
    multiple: false, accept: { 'text/html': ['.html','.htm'] }, phase: 1,
  },

  // ── CONVERT FROM PDF ──────────────────────────────────────
  {
    id: 'pdf-to-jpg', label: 'PDF to JPG', desc: 'Convert each PDF page to an image',
    icon: '🖼️', category: 'convert-from-pdf', endpoint: '/api/pdf/pdf-to-jpg',
    multiple: false, accept: { 'application/pdf': ['.pdf'] }, phase: 1,
  },
  {
    id: 'pdf-to-word', label: 'PDF to Word', desc: 'Convert PDF to editable .docx',
    icon: '📄', category: 'convert-from-pdf', endpoint: '/api/convert/pdf-to-word',
    multiple: false, accept: { 'application/pdf': ['.pdf'] }, phase: 1,
  },
  {
    id: 'pdf-to-excel', label: 'PDF to Excel', desc: 'Extract tables from PDF to .xlsx',
    icon: '📊', category: 'convert-from-pdf', endpoint: '/api/convert/pdf-to-excel',
    multiple: false, accept: { 'application/pdf': ['.pdf'] }, phase: 1,
  },
  {
    id: 'pdf-to-ppt', label: 'PDF to PPT', desc: 'Convert PDF pages to PowerPoint slides',
    icon: '📑', category: 'convert-from-pdf', endpoint: '/api/convert/pdf-to-ppt',
    multiple: false, accept: { 'application/pdf': ['.pdf'] }, phase: 1,
  },

  // ── SECURITY ──────────────────────────────────────────────
  {
    id: 'protect', label: 'Protect PDF', desc: 'Password-protect your PDF file',
    icon: '🔒', category: 'security', endpoint: '/api/pdf/protect',
    multiple: false, accept: { 'application/pdf': ['.pdf'] }, phase: 1,
    options: [{ name: 'password', type: 'password', label: 'Set password', placeholder: 'Enter password', default: '' }],
  },
  {
    id: 'unlock', label: 'Unlock PDF', desc: 'Remove password protection from PDF',
    icon: '🔓', category: 'security', endpoint: '/api/pdf/unlock',
    multiple: false, accept: { 'application/pdf': ['.pdf'] }, phase: 1,
    options: [{ name: 'password', type: 'password', label: 'Current password', placeholder: 'Enter current password', default: '' }],
  },
  {
    id: 'sign', label: 'Sign PDF', desc: 'Add your signature to a PDF',
    icon: '✍️', category: 'security', endpoint: '/api/pdf/sign',
    multiple: false, accept: { 'application/pdf': ['.pdf'] }, phase: 3,
  },
  {
    id: 'redact', label: 'Redact PDF', desc: 'Permanently black out sensitive text',
    icon: '⬛', category: 'security', endpoint: '/api/pdf/redact',
    multiple: false, accept: { 'application/pdf': ['.pdf'] }, phase: 3,
  },

  // ── EDIT ──────────────────────────────────────────────────
  {
    id: 'compress', label: 'Compress PDF', desc: 'Reduce PDF file size',
    icon: '📦', category: 'edit', endpoint: '/api/convert/compress',
    multiple: false, accept: { 'application/pdf': ['.pdf'] }, phase: 1,
    options: [{ name: 'quality', type: 'select', label: 'Compression level', values: ['screen','ebook','printer'], default: 'ebook' }],
  },
  {
    id: 'crop', label: 'Crop PDF', desc: 'Crop margins or specific areas',
    icon: '🔲', category: 'edit', endpoint: '/api/convert/crop',
    multiple: false, accept: { 'application/pdf': ['.pdf'] }, phase: 1,
    options: [
      { name: 'top',    type: 'text', label: 'Top margin (pts)',    placeholder: '0', default: '0' },
      { name: 'right',  type: 'text', label: 'Right margin (pts)',  placeholder: '0', default: '0' },
      { name: 'bottom', type: 'text', label: 'Bottom margin (pts)', placeholder: '0', default: '0' },
      { name: 'left',   type: 'text', label: 'Left margin (pts)',   placeholder: '0', default: '0' },
    ],
  },
  {
    id: 'repair', label: 'Repair PDF', desc: 'Fix corrupted or damaged PDF files',
    icon: '🔧', category: 'edit', endpoint: '/api/convert/repair',
    multiple: false, accept: { 'application/pdf': ['.pdf'] }, phase: 1,
  },
  {
    id: 'ocr', label: 'OCR PDF', desc: 'Make scanned PDFs searchable with OCR',
    icon: '🔍', category: 'edit', endpoint: '/api/convert/ocr',
    multiple: false, accept: { 'application/pdf': ['.pdf'] }, phase: 1,
  },
  {
    id: 'compare', label: 'Compare PDF', desc: 'Highlight differences between two PDFs',
    icon: '⚖️', category: 'edit', endpoint: '/api/convert/compare',
    multiple: true, accept: { 'application/pdf': ['.pdf'] }, phase: 1,
  },

  // ── AI ────────────────────────────────────────────────────
  {
    id: 'summarize', label: 'AI Summarize', desc: 'Get an AI-powered summary of your PDF',
    icon: '🤖', category: 'ai', endpoint: '/api/convert/ai/summarize',
    multiple: false, accept: { 'application/pdf': ['.pdf'] }, phase: 1,
  },
  {
    id: 'translate', label: 'AI Translate', desc: 'Translate your PDF into another language',
    icon: '🌍', category: 'ai', endpoint: '/api/convert/ai/translate',
    multiple: false, accept: { 'application/pdf': ['.pdf'] }, phase: 1,
    options: [
      { name: 'language', type: 'select', label: 'Target language',
        values: ['Hindi','Spanish','French','German','Arabic','Chinese','Japanese','Portuguese','Russian','Italian'],
        default: 'Hindi' },
    ],
  },
];

export const getCategoryColor = (catId) =>
  CATEGORIES.find((c) => c.id === catId)?.color ?? '#E8341C';
