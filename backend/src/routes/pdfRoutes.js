const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const ctrl = require('../controllers/pdfController');

router.post('/merge', upload.array('files', 20), ctrl.mergePdfs);
router.post('/split', upload.single('file'), ctrl.splitPdf);
router.post('/rotate', upload.single('file'), ctrl.rotatePdf);
router.post('/watermark', upload.single('file'), ctrl.watermarkPdf);
router.post('/page-numbers', upload.single('file'), ctrl.addPageNumbers);
router.post('/organize', upload.single('file'), ctrl.organizePdf);
router.post('/protect', upload.single('file'), ctrl.protectPdf);
router.post('/unlock', upload.single('file'), ctrl.unlockPdf);
router.post('/jpg-to-pdf', upload.array('files', 20), ctrl.jpgToPdf);
router.post('/pdf-to-jpg', upload.single('file'), ctrl.pdfToJpg);

module.exports = router;
