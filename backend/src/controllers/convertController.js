const path = require('path');
const fs   = require('fs-extra');
const { v4: uuidv4 } = require('uuid');
const { exec, execFile } = require('child_process');
const util = require('util');
const execAsync     = util.promisify(exec);
const execFileAsync = util.promisify(execFile);
const { extractPdfText } = require('../utils/extractText');

const OUTPUT_DIR = path.join(__dirname, '../../output');
const fileUrl = (req, f) => `${req.protocol}://${req.get('host')}/files/${f}`;

// ── LibreOffice: office files → PDF ────────────────────────────
// ── LibreOffice: office files → PDF ────────────────────────────
const libreOfficeToPdf = async (inputPath) => {
  const sofficePath = '"C:\\Program Files\\LibreOffice\\program\\soffice.exe"';

  const tmp = path.join(
    OUTPUT_DIR,
    `${uuidv4()}${path.extname(inputPath)}`
  );

  await fs.copy(inputPath, tmp);

  try {
    await execAsync(
      `${sofficePath} --headless --convert-to pdf --outdir "${OUTPUT_DIR}" "${tmp}"`,
      { timeout: 90000 }
    );

    const base = path.basename(tmp, path.extname(tmp));
    const built = path.join(OUTPUT_DIR, `${base}.pdf`);

    if (!(await fs.pathExists(built))) {
      throw new Error("LibreOffice conversion failed");
    }

    const final = `${uuidv4()}.pdf`;
    await fs.move(built, path.join(OUTPUT_DIR, final));

    return final;
  } finally {
    await fs.remove(tmp).catch(() => {});
  }
};

// ─────────────── OFFICE → PDF ──────────────────────────────────
exports.wordToPdf  = async (req, res, next) => { try { if (!req.file) return res.status(400).json({ error: 'No file uploaded' }); const out = await libreOfficeToPdf(req.file.path); await fs.remove(req.file.path); res.json({ success: true, url: fileUrl(req, out) }); } catch (e) { next(e); } };
exports.excelToPdf = async (req, res, next) => { try { if (!req.file) return res.status(400).json({ error: 'No file uploaded' }); const out = await libreOfficeToPdf(req.file.path); await fs.remove(req.file.path); res.json({ success: true, url: fileUrl(req, out) }); } catch (e) { next(e); } };
exports.pptToPdf   = async (req, res, next) => { try { if (!req.file) return res.status(400).json({ error: 'No file uploaded' }); const out = await libreOfficeToPdf(req.file.path); await fs.remove(req.file.path); res.json({ success: true, url: fileUrl(req, out) }); } catch (e) { next(e); } };

exports.htmlToPdf = async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    const puppeteer = require('puppeteer');
    const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-setuid-sandbox'] });
    const page    = await browser.newPage();
    await page.setContent(await fs.readFile(req.file.path, 'utf-8'), { waitUntil: 'networkidle0' });
    const out = `${uuidv4()}.pdf`;
    await page.pdf({ path: path.join(OUTPUT_DIR, out), format: 'A4', printBackground: true });
    await browser.close();
    await fs.remove(req.file.path);
    res.json({ success: true, url: fileUrl(req, out) });
  } catch (e) { next(e); }
};

// ─────────────── PDF → OFFICE ──────────────────────────────────

exports.pdfToWord = async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    const { Document, Packer, Paragraph, TextRun, HeadingLevel } = require('docx');
    const text  = await extractPdfText(req.file.path);
    const lines = text.split('\n');
    const children = lines.map(line => {
      const t = line.trim();
      if (!t) return new Paragraph({});
      const isHeading = t.length < 80 && t === t.toUpperCase() && t.length > 3;
      return new Paragraph({
        ...(isHeading ? { heading: HeadingLevel.HEADING_2 } : {}),
        children: [new TextRun({ text: t, ...(isHeading ? { bold: true } : {}) })],
      });
    });
    const doc = new Document({ creator: 'PDFForge', sections: [{ children }] });
    const out = `${uuidv4()}.docx`;
    await fs.writeFile(path.join(OUTPUT_DIR, out), await Packer.toBuffer(doc));
    await fs.remove(req.file.path);
    res.json({ success: true, url: fileUrl(req, out) });
  } catch (e) { next(e); }
};

exports.pdfToExcel = async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    const ExcelJS = require('exceljs');
    const text    = await extractPdfText(req.file.path);
    const lines   = text.split('\n').filter(l => l.trim());
    const wb = new ExcelJS.Workbook();
    wb.creator = 'PDFForge';
    const ws = wb.addWorksheet('PDF Content');
    ws.getRow(1).values = ['#', 'Extracted Text'];
    ws.getRow(1).font   = { bold: true };
    ws.getColumn(1).width = 5;
    ws.getColumn(2).width = 120;
    lines.forEach((line, i) => ws.addRow([i + 1, line.trim()]));
    const out = `${uuidv4()}.xlsx`;
    await wb.xlsx.writeFile(path.join(OUTPUT_DIR, out));
    await fs.remove(req.file.path);
    res.json({ success: true, url: fileUrl(req, out) });
  } catch (e) { next(e); }
};

exports.pdfToPpt = async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    const PptxGenJS = require('pptxgenjs');
    const text  = await extractPdfText(req.file.path);
    const lines = text.split('\n').filter(l => l.trim());
    const pptx  = new PptxGenJS();
    pptx.layout = 'LAYOUT_WIDE';
    const chunkSize = 20;
    for (let i = 0; i < lines.length; i += chunkSize) {
      const chunk = lines.slice(i, i + chunkSize).join('\n');
      const slide = pptx.addSlide();
      slide.background = { color: 'F8F7F5' };
      slide.addText(`Slide ${Math.floor(i / chunkSize) + 1}`, { x: 0.3, y: 0.1, w: 2, h: 0.4, fontSize: 10, color: '888888' });
      slide.addText(chunk, { x: 0.5, y: 0.6, w: 9, h: 4.8, fontSize: 13, color: '131B2E', wrap: true, valign: 'top' });
    }
    if (pptx.slides && pptx.slides.length === 0) {
      const slide = pptx.addSlide();
      slide.addText('No text content found in PDF', { x: 1, y: 2, w: 8, h: 1, fontSize: 18 });
    }
    const out = `${uuidv4()}.pptx`;
    await pptx.writeFile({ fileName: path.join(OUTPUT_DIR, out) });
    await fs.remove(req.file.path);
    res.json({ success: true, url: fileUrl(req, out) });
  } catch (e) { next(e); }
};

// ─────────────── EDIT TOOLS ────────────────────────────────────

exports.compressPdf = async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    const q   = ['screen', 'ebook', 'printer'].includes(req.body.quality) ? req.body.quality : 'ebook';
    const out = `${uuidv4()}.pdf`;
    await execAsync(
      `gs -sDEVICE=pdfwrite -dCompatibilityLevel=1.4 -dPDFSETTINGS=/${q} -dNOPAUSE -dQUIET -dBATCH -sOutputFile="${path.join(OUTPUT_DIR, out)}" "${req.file.path}"`,
      { timeout: 60000 }
    );
    await fs.remove(req.file.path);
    res.json({ success: true, url: fileUrl(req, out) });
  } catch (e) { next(e); }
};

exports.repairPdf = async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    const { PDFDocument } = require('pdf-lib');
    const bytes = await fs.readFile(req.file.path);
    const pdf   = await PDFDocument.load(bytes, { ignoreEncryption: true, throwOnInvalidObject: false });
    const out   = `${uuidv4()}.pdf`;
    await fs.writeFile(path.join(OUTPUT_DIR, out), await pdf.save());
    await fs.remove(req.file.path);
    res.json({ success: true, url: fileUrl(req, out) });
  } catch (e) { next(e); }
};

exports.cropPdf = async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    const { PDFDocument } = require('pdf-lib');
    const top    = parseFloat(req.body.top    || 0);
    const right  = parseFloat(req.body.right  || 0);
    const bottom = parseFloat(req.body.bottom || 0);
    const left   = parseFloat(req.body.left   || 0);
    const pdf    = await PDFDocument.load(await fs.readFile(req.file.path));
    pdf.getPages().forEach(page => {
      const { width, height } = page.getSize();
      page.setCropBox(left, bottom, width - left - right, height - top - bottom);
    });
    const out = `${uuidv4()}.pdf`;
    await fs.writeFile(path.join(OUTPUT_DIR, out), await pdf.save());
    await fs.remove(req.file.path);
    res.json({ success: true, url: fileUrl(req, out) });
  } catch (e) { next(e); }
};

exports.ocrPdf = async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    const { PDFDocument, StandardFonts, rgb } = require('pdf-lib');
    const tmpDir    = path.join(OUTPUT_DIR, uuidv4());
    await fs.ensureDir(tmpDir);
    const imgPrefix = path.join(tmpDir, 'page');
    await execAsync(`pdftoppm -r 200 -png "${req.file.path}" "${imgPrefix}"`, { timeout: 120000 });
    const images = (await fs.readdir(tmpDir)).filter(f => f.endsWith('.png')).sort();
    if (!images.length) throw new Error('No pages found in PDF');
    let fullText = '';
    for (const img of images) {
      const imgPath = path.join(tmpDir, img);
      const txtBase = imgPath.replace('.png', '');
      await execAsync(`tesseract "${imgPath}" "${txtBase}" -l eng`, { timeout: 60000 });
      fullText += (await fs.readFile(`${txtBase}.txt`, 'utf-8').catch(() => '')) + '\n\n';
    }
    const newPdf = await PDFDocument.create();
    const font   = await newPdf.embedFont(StandardFonts.Helvetica);
    const PW = 595.28, PH = 841.89, M = 40, LH = 13, FS = 9;
    let page = newPdf.addPage([PW, PH]);
    let y    = PH - M;
    for (const line of fullText.split('\n')) {
      if (y < M + LH) { page = newPdf.addPage([PW, PH]); y = PH - M; }
      if (line.trim()) page.drawText(line.replace(/[^\x20-\x7E]/g, ' ').slice(0, 130), { x: M, y, size: FS, font, color: rgb(0, 0, 0) });
      y -= LH;
    }
    const out = `${uuidv4()}_ocr.pdf`;
    await fs.writeFile(path.join(OUTPUT_DIR, out), await newPdf.save());
    await fs.remove(req.file.path);
    await fs.remove(tmpDir);
    res.json({ success: true, url: fileUrl(req, out) });
  } catch (e) { next(e); }
};

exports.comparePdfs = async (req, res, next) => {
  try {
    const files = req.files;
    if (!files || files.length < 2) return res.status(400).json({ error: 'Upload exactly 2 PDFs' });
    const Diff = require('diff');
    const [t1, t2] = await Promise.all([extractPdfText(files[0].path), extractPdfText(files[1].path)]);
    const diffs    = Diff.diffWords(t1, t2);
    const added    = diffs.filter(d => d.added).length;
    const removed  = diffs.filter(d => d.removed).length;
    let body = '';
    diffs.forEach(part => {
      const esc = part.value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      if (part.added)        body += `<span class="added">${esc}</span>`;
      else if (part.removed) body += `<span class="removed">${esc}</span>`;
      else body += esc;
    });
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Compare</title>
<style>*{box-sizing:border-box;margin:0;padding:0}body{font-family:Arial,sans-serif;background:#f8f7f5;padding:32px;color:#1a1a1a}.hd{background:#131B2E;color:#fff;padding:24px 32px;border-radius:14px;margin-bottom:24px}h1{font-size:22px;margin-bottom:6px}.meta{font-size:13px;opacity:.7}.stats{display:flex;gap:16px;margin-bottom:20px}.stat{background:#fff;border-radius:10px;padding:14px 20px;flex:1;border:1px solid #e4e2df}.n{font-size:24px;font-weight:700}.g{color:#059669}.r{color:#DC2626}.l{font-size:12px;color:#888;margin-top:2px}.leg{display:flex;gap:12px;margin-bottom:16px;font-size:13px}.leg span{padding:3px 12px;border-radius:6px;font-weight:600}.box{background:#fff;border-radius:14px;padding:28px;border:1px solid #e4e2df;font-size:13px;line-height:1.9;white-space:pre-wrap;word-break:break-word}.added{background:#d4edda;color:#155724;border-radius:3px;padding:0 2px}.removed{background:#f8d7da;color:#721c24;text-decoration:line-through;border-radius:3px;padding:0 2px}</style>
</head><body>
<div class="hd"><h1>📄 PDF Comparison</h1><div class="meta">${files[0].originalname} vs ${files[1].originalname}</div></div>
<div class="stats">
  <div class="stat"><div class="n g">+${added}</div><div class="l">Words added</div></div>
  <div class="stat"><div class="n r">-${removed}</div><div class="l">Words removed</div></div>
  <div class="stat"><div class="n">${diffs.length}</div><div class="l">Total segments</div></div>
</div>
<div class="leg"><span style="background:#d4edda;color:#155724">+ Added</span><span style="background:#f8d7da;color:#721c24">− Removed</span></div>
<div class="box">${body}</div></body></html>`;
    const out = `${uuidv4()}_compare.html`;
    await fs.writeFile(path.join(OUTPUT_DIR, out), html);
    for (const f of files) await fs.remove(f.path);
    res.json({ success: true, url: fileUrl(req, out) });
  } catch (e) { next(e); }
};

// ─────────────── AI TOOLS ──────────────────────────────────────
const groqCall = async (system, user) => {
  const axios = require('axios');
  const { data } = await axios.post(
    'https://api.groq.com/openai/v1/chat/completions',
    { model: 'llama-3.3-70b-versatile', messages: [{ role: 'system', content: system }, { role: 'user', content: user }], max_tokens: 2048 },
    { headers: { Authorization: `Bearer ${process.env.GROQ_API_KEY}`, 'Content-Type': 'application/json' } }
  );
  return data.choices[0].message.content;
};

const htmlWrap = (title, icon, badge, color, filename, content) => `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${title}</title>
<style>*{box-sizing:border-box;margin:0;padding:0}body{font-family:Arial,sans-serif;background:#f8f7f5;padding:40px;color:#1a1a1a}.hd{background:#131B2E;color:#fff;padding:24px 32px;border-radius:14px;margin-bottom:24px}h1{font-size:22px;margin-bottom:6px}.badge{background:${color};color:#fff;padding:3px 12px;border-radius:20px;font-size:11px;font-weight:700;margin-left:8px}.meta{font-size:13px;opacity:.7;margin-top:6px}.box{background:#fff;border-radius:14px;padding:28px;border:1px solid #e4e2df;font-size:15px;line-height:1.8;white-space:pre-wrap;word-break:break-word}</style>
</head><body><div class="hd"><h1>${icon} ${title}<span class="badge">${badge}</span></h1><div class="meta">Source: ${filename}</div></div>
<div class="box">${content.replace(/</g,'&lt;').replace(/>/g,'&gt;')}</div></body></html>`;

exports.aiSummarize = async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    const text = await extractPdfText(req.file.path);
    if (!text.trim()) return res.status(400).json({ error: 'No text found in PDF' });
    const summary = await groqCall(
      'You are a professional document summarizer. Return a structured summary with: 1) Overview 2) Key Points (bullet list) 3) Main Topics 4) Conclusions.',
      `Summarize:\n\n${text.trim().slice(0, 12000)}`
    );
    const out = `${uuidv4()}_summary.html`;
    await fs.writeFile(path.join(OUTPUT_DIR, out), htmlWrap('AI Summary', '🤖', 'Powered by Groq', '#E8341C', req.file.originalname, summary));
    await fs.remove(req.file.path);
    res.json({ success: true, url: fileUrl(req, out), summary });
  } catch (e) { next(e); }
};

exports.aiTranslate = async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    const lang = req.body.language || 'Hindi';
    const text = await extractPdfText(req.file.path);
    if (!text.trim()) return res.status(400).json({ error: 'No text found in PDF' });
    const translated = await groqCall(
      `You are a professional translator. Translate accurately to ${lang}. Preserve structure and meaning.`,
      `Translate to ${lang}:\n\n${text.trim().slice(0, 8000)}`
    );
    const out = `${uuidv4()}_translated.html`;
    await fs.writeFile(path.join(OUTPUT_DIR, out), htmlWrap(`Translation → ${lang}`, '🌍', 'Powered by Groq', '#7C3AED', req.file.originalname, translated));
    await fs.remove(req.file.path);
    res.json({ success: true, url: fileUrl(req, out), translated });
  } catch (e) { next(e); }
};
