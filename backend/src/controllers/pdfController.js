const { PDFDocument, rgb, degrees, StandardFonts } = require('pdf-lib');
const fs = require('fs-extra');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const sharp = require('sharp');
const archiver = require('archiver');

const OUTPUT_DIR = path.join(__dirname, '../../output');

const saveOutput = async (bytes, ext = 'pdf') => {
  const filename = `${uuidv4()}.${ext}`;
  const filepath = path.join(OUTPUT_DIR, filename);
  await fs.writeFile(filepath, bytes);
  return filename;
};

const fileUrl = (req, filename) => `${req.protocol}://${req.get('host')}/files/${filename}`;

// ---------- MERGE ----------
exports.mergePdfs = async (req, res, next) => {
  try {
    const files = req.files;
    if (!files || files.length < 2) {
      return res.status(400).json({ error: 'Upload at least 2 PDF files to merge' });
    }

    const mergedPdf = await PDFDocument.create();

    for (const file of files) {
      const bytes = await fs.readFile(file.path);
      const pdf = await PDFDocument.load(bytes);
      const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
      copiedPages.forEach((page) => mergedPdf.addPage(page));
      await fs.remove(file.path); // cleanup upload
    }

    const mergedBytes = await mergedPdf.save();
    const filename = await saveOutput(mergedBytes);
    res.json({ success: true, url: fileUrl(req, filename) });
  } catch (err) {
    next(err);
  }
};

// ---------- SPLIT ----------
// Splits into individual single-page PDFs, returned as a zip
exports.splitPdf = async (req, res, next) => {
  try {
    const file = req.file;
    if (!file) return res.status(400).json({ error: 'No file uploaded' });

    const bytes = await fs.readFile(file.path);
    const srcPdf = await PDFDocument.load(bytes);
    const totalPages = srcPdf.getPageCount();

    const zipName = `${uuidv4()}.zip`;
    const zipPath = path.join(OUTPUT_DIR, zipName);
    const output = fs.createWriteStream(zipPath);
    const archive = archiver('zip');

    archive.pipe(output);

    for (let i = 0; i < totalPages; i++) {
      const newPdf = await PDFDocument.create();
      const [copiedPage] = await newPdf.copyPages(srcPdf, [i]);
      newPdf.addPage(copiedPage);
      const pageBytes = await newPdf.save();
      archive.append(Buffer.from(pageBytes), { name: `page-${i + 1}.pdf` });
    }

    await fs.remove(file.path);

    const closed = new Promise((resolve, reject) => {
      output.on('close', resolve);
      output.on('error', reject);
      archive.on('error', reject);
    });

    await archive.finalize();
    await closed;

    res.json({ success: true, url: fileUrl(req, zipName) });
  } catch (err) {
    next(err);
  }
};

// ---------- ROTATE ----------
// body: { angle: 90 | 180 | 270 }
exports.rotatePdf = async (req, res, next) => {
  try {
    const file = req.file;
    const angle = parseInt(req.body.angle || '90', 10);
    if (!file) return res.status(400).json({ error: 'No file uploaded' });

    const bytes = await fs.readFile(file.path);
    const pdf = await PDFDocument.load(bytes);

    pdf.getPages().forEach((page) => {
      const current = page.getRotation().angle;
      page.setRotation(degrees((current + angle) % 360));
    });

    const outBytes = await pdf.save();
    await fs.remove(file.path);
    const filename = await saveOutput(outBytes);
    res.json({ success: true, url: fileUrl(req, filename) });
  } catch (err) {
    next(err);
  }
};

// ---------- WATERMARK ----------
// body: { text: "Confidential" }
exports.watermarkPdf = async (req, res, next) => {
  try {
    const file = req.file;
    const text = req.body.text || 'WATERMARK';
    if (!file) return res.status(400).json({ error: 'No file uploaded' });

    const bytes = await fs.readFile(file.path);
    const pdf = await PDFDocument.load(bytes);
    const font = await pdf.embedFont(StandardFonts.HelveticaBold);

    pdf.getPages().forEach((page) => {
      const { width, height } = page.getSize();
      page.drawText(text, {
        x: width / 2 - (text.length * 7),
        y: height / 2,
        size: 40,
        font,
        color: rgb(0.75, 0.75, 0.75),
        rotate: degrees(45),
        opacity: 0.4,
      });
    });

    const outBytes = await pdf.save();
    await fs.remove(file.path);
    const filename = await saveOutput(outBytes);
    res.json({ success: true, url: fileUrl(req, filename) });
  } catch (err) {
    next(err);
  }
};

// ---------- PAGE NUMBERS ----------
exports.addPageNumbers = async (req, res, next) => {
  try {
    const file = req.file;
    if (!file) return res.status(400).json({ error: 'No file uploaded' });

    const bytes = await fs.readFile(file.path);
    const pdf = await PDFDocument.load(bytes);
    const font = await pdf.embedFont(StandardFonts.Helvetica);
    const pages = pdf.getPages();

    pages.forEach((page, idx) => {
      const { width } = page.getSize();
      page.drawText(`${idx + 1} / ${pages.length}`, {
        x: width / 2 - 20,
        y: 20,
        size: 10,
        font,
        color: rgb(0, 0, 0),
      });
    });

    const outBytes = await pdf.save();
    await fs.remove(file.path);
    const filename = await saveOutput(outBytes);
    res.json({ success: true, url: fileUrl(req, filename) });
  } catch (err) {
    next(err);
  }
};

// ---------- ORGANIZE (reorder/delete pages) ----------
// body: { order: [2,1,3] } -- 1-indexed new page order, omit pages to delete them
exports.organizePdf = async (req, res, next) => {
  try {
    const file = req.file;
    let order = req.body.order;
    if (typeof order === 'string') order = JSON.parse(order);
    if (!file) return res.status(400).json({ error: 'No file uploaded' });
    if (!Array.isArray(order)) return res.status(400).json({ error: 'order must be an array of page numbers' });

    const bytes = await fs.readFile(file.path);
    const srcPdf = await PDFDocument.load(bytes);
    const newPdf = await PDFDocument.create();

    const indices = order.map((n) => n - 1);
    const copiedPages = await newPdf.copyPages(srcPdf, indices);
    copiedPages.forEach((page) => newPdf.addPage(page));

    const outBytes = await newPdf.save();
    await fs.remove(file.path);
    const filename = await saveOutput(outBytes);
    res.json({ success: true, url: fileUrl(req, filename) });
  } catch (err) {
    next(err);
  }
};

// ---------- PROTECT PDF (password) ----------
// Note: pdf-lib does not support encryption natively.
// We use qpdf as a subprocess for this (must be installed on server).
exports.protectPdf = async (req, res, next) => {
  try {
    const { execFile } = require('child_process');
    const file = req.file;
    const password = req.body.password;
    if (!file) return res.status(400).json({ error: 'No file uploaded' });
    if (!password) return res.status(400).json({ error: 'Password required' });

    const outName = `${uuidv4()}.pdf`;
    const outPath = path.join(OUTPUT_DIR, outName);

   const qpdfPath = "C:\\Program Files\\qpdf 12.3.2\\bin\\qpdf.exe";

execFile(qpdfPath, [
      '--encrypt', password, password, '256',
      '--', file.path, outPath,
    ], async (error) => {
      if (error) {
        return next(new Error('qpdf not installed or failed: ' + error.message));
      }
      await fs.remove(file.path);
      res.json({ success: true, url: fileUrl(req, outName) });
    });
  } catch (err) {
    next(err);
  }
};

// ---------- UNLOCK PDF (remove password) ----------
exports.unlockPdf = async (req, res, next) => {
  try {
    const { execFile } = require('child_process');
    const file = req.file;
    const password = req.body.password || '';
    if (!file) return res.status(400).json({ error: 'No file uploaded' });

    const outName = `${uuidv4()}.pdf`;
    const outPath = path.join(OUTPUT_DIR, outName);

  const qpdfPath = "C:\\Program Files\\qpdf 12.3.2\\bin\\qpdf.exe";

execFile(qpdfPath, [
      `--password=${password}`, '--decrypt',
      file.path, outPath,
    ], async (error) => {
      if (error) {
        return next(new Error('Incorrect password or qpdf failed: ' + error.message));
      }
      await fs.remove(file.path);
      res.json({ success: true, url: fileUrl(req, outName) });
    });
  } catch (err) {
    next(err);
  }
};

// ---------- JPG TO PDF ----------
exports.jpgToPdf = async (req, res, next) => {
  try {
    const files = req.files;
    if (!files || files.length === 0) return res.status(400).json({ error: 'No images uploaded' });

    const pdf = await PDFDocument.create();

    for (const file of files) {
      const imgBytes = await fs.readFile(file.path);
      // normalize to png via sharp to avoid jpg embedding edge cases
      const pngBuffer = await sharp(imgBytes).png().toBuffer();
      const img = await pdf.embedPng(pngBuffer);
      const page = pdf.addPage([img.width, img.height]);
      page.drawImage(img, { x: 0, y: 0, width: img.width, height: img.height });
      await fs.remove(file.path);
    }

    const outBytes = await pdf.save();
    const filename = await saveOutput(outBytes);
    res.json({ success: true, url: fileUrl(req, filename) });
  } catch (err) {
    next(err);
  }
};

// ---------- PDF TO JPG ----------
// Requires poppler-utils (pdftoppm) installed on the server - Phase 2 dependency
// but listing here since it's a natural pair with jpgToPdf above
exports.pdfToJpg = async (req, res, next) => {
  try {
    const { execFile } = require('child_process');
    const file = req.file;
    if (!file) return res.status(400).json({ error: 'No file uploaded' });

    const outPrefix = path.join(OUTPUT_DIR, uuidv4());

    execFile('pdftoppm', ['-jpeg', '-r', '150', file.path, outPrefix], async (error) => {
      if (error) {
        return next(new Error('poppler-utils (pdftoppm) not installed or failed: ' + error.message));
      }

      const dir = path.dirname(outPrefix);
      const prefixName = path.basename(outPrefix);
      const generated = (await fs.readdir(dir)).filter((f) => f.startsWith(prefixName));

      if (generated.length === 1) {
        await fs.remove(file.path);
        return res.json({ success: true, url: fileUrl(req, generated[0]) });
      }

      // multiple pages -> zip them
      const zipName = `${uuidv4()}.zip`;
      const zipPath = path.join(OUTPUT_DIR, zipName);
      const output = fs.createWriteStream(zipPath);
      const archive = archiver('zip');
      archive.pipe(output);

      for (const g of generated) {
        archive.file(path.join(dir, g), { name: g });
      }

      const closed = new Promise((resolve, reject) => {
        output.on('close', resolve);
        output.on('error', reject);
        archive.on('error', reject);
      });

      await archive.finalize();
      await closed;

      for (const g of generated) await fs.remove(path.join(dir, g));
      await fs.remove(file.path);
      res.json({ success: true, url: fileUrl(req, zipName) });
    });
  } catch (err) {
    next(err);
  }
};
