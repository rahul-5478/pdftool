const { execFile } = require("child_process");
const util = require("util");
const execFileAsync = util.promisify(execFile);

// Full path to pdftotext.exe
const PDFTOTEXT_PATH =
  "C:\\Users\\DELL\\AppData\\Local\\Microsoft\\WinGet\\Packages\\oschwartz10612.Poppler_Microsoft.Winget.Source_8wekyb3d8bbwe\\poppler-25.07.0\\Library\\bin\\pdftotext.exe";

/**
 * Extract plain text from a PDF using pdftotext.
 */
async function extractPdfText(pdfPath) {
  const { stdout } = await execFileAsync(
    PDFTOTEXT_PATH,
    [pdfPath, "-"],
    {
      timeout: 30000,
      maxBuffer: 10 * 1024 * 1024,
    }
  );

  return stdout;
}

module.exports = { extractPdfText };