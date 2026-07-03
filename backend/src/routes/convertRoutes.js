const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const ctrl = require('../controllers/convertController');

// TO PDF
router.post('/word-to-pdf',  upload.single('file'),        ctrl.wordToPdf);
router.post('/excel-to-pdf', upload.single('file'),        ctrl.excelToPdf);
router.post('/ppt-to-pdf',   upload.single('file'),        ctrl.pptToPdf);
router.post('/html-to-pdf',  upload.single('file'),        ctrl.htmlToPdf);

// FROM PDF
router.post('/pdf-to-word',  upload.single('file'),        ctrl.pdfToWord);
router.post('/pdf-to-excel', upload.single('file'),        ctrl.pdfToExcel);
router.post('/pdf-to-ppt',   upload.single('file'),        ctrl.pdfToPpt);

// EDIT
router.post('/compress',     upload.single('file'),        ctrl.compressPdf);
router.post('/repair',       upload.single('file'),        ctrl.repairPdf);
router.post('/crop',         upload.single('file'),        ctrl.cropPdf);
router.post('/ocr',          upload.single('file'),        ctrl.ocrPdf);
router.post('/compare',      upload.array('files', 2),     ctrl.comparePdfs);

// AI
router.post('/ai/summarize', upload.single('file'),        ctrl.aiSummarize);
router.post('/ai/translate', upload.single('file'),        ctrl.aiTranslate);

module.exports = router;
