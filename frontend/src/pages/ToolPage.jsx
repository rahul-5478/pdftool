import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import DropZone from '../components/DropZone';
import { TOOLS, getCategoryColor } from '../utils/tools';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// Tools that return HTML pages (open in new tab)
const HTML_RESULT_TOOLS = ['compare', 'summarize', 'translate'];

export default function ToolPage() {
  const { toolId } = useParams();
  const tool = TOOLS.find((t) => t.id === toolId);

  const [files, setFiles]     = useState([]);
  const [options, setOptions] = useState(
    () => Object.fromEntries((tool?.options || []).map((o) => [o.name, o.default]))
  );
  const [order, setOrder]     = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult]   = useState(null); // { url, isHtml }

  if (!tool) return (
    <div className="tp-not-found">
      <h2>Tool not found</h2>
      <Link to="/">← Back to all tools</Link>
    </div>
  );

  const color   = getCategoryColor(tool.category);
  const isHtmlResult = HTML_RESULT_TOOLS.includes(tool.id);

  const handleSubmit = async () => {
    if (!files.length) return toast.error('Please upload a file first');

    // Validate required option fields
    for (const opt of tool.options || []) {
      if (opt.type === 'password' && !options[opt.name])
        return toast.error(`${opt.label} is required`);
    }

    // Compare needs exactly 2 files
    if (tool.id === 'compare' && files.length < 2)
      return toast.error('Please upload 2 PDF files to compare');

    const form = new FormData();
    if (tool.multiple) {
      files.forEach((f) => form.append('files', f));
    } else {
      form.append('file', files[0]);
    }

    Object.entries(options).forEach(([k, v]) => form.append(k, v));

    if (tool.requiresOrder && order) {
      try {
        form.append('order', JSON.stringify(JSON.parse(order)));
      } catch {
        return toast.error('Page order must be JSON array e.g. [2,1,3]');
      }
    }

    setLoading(true);
    setResult(null);
    try {
      const { data } = await axios.post(`${API}${tool.endpoint}`, form, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 120000, // 2 min for heavy tools like OCR
      });
      if (data.success) {
        setResult({ url: data.url, isHtml: isHtmlResult });
        toast.success('Done! Your file is ready.');
      } else {
        toast.error(data.error || 'Something went wrong');
      }
    } catch (err) {
      toast.error(err?.response?.data?.error || 'Server error. Try again.');
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setFiles([]);
    setResult(null);
    setOrder('');
    setOptions(Object.fromEntries((tool.options || []).map((o) => [o.name, o.default])));
  };

  return (
    <div className="tp-page">
      <div className="tp-breadcrumb">
        <Link to="/">All tools</Link>
        <span>/</span>
        <span>{tool.label}</span>
      </div>

      <div className="tp-header" style={{ '--tool-color': color }}>
        <span className="tp-icon">{tool.icon}</span>
        <div>
          <h1 className="tp-title">{tool.label}</h1>
          <p className="tp-desc">{tool.desc}</p>
        </div>
      </div>

      <div className="tp-body">
        {!result ? (
          <>
            <section className="tp-card">
              <h2 className="tp-section-title">
                {tool.id === 'compare' ? 'Upload 2 PDF files to compare' : tool.multiple ? 'Upload files' : 'Upload file'}
              </h2>
              <DropZone
                accept={tool.accept}
                multiple={tool.multiple}
                onFiles={setFiles}
                files={files}
                color={color}
              />
              {tool.id === 'compare' && files.length > 0 && files.length < 2 && (
                <p className="tp-hint">⬆ Add one more PDF to compare</p>
              )}
            </section>

            {(tool.options?.length > 0 || tool.requiresOrder) && (
              <section className="tp-card">
                <h2 className="tp-section-title">Options</h2>
                <div className="tp-options">
                  {(tool.options || []).map((opt) => (
                    <div className="tp-option" key={opt.name}>
                      <label className="tp-opt-label">{opt.label}</label>
                      {opt.type === 'select' ? (
                        <select
                          className="tp-select"
                          value={options[opt.name]}
                          onChange={(e) => setOptions({ ...options, [opt.name]: e.target.value })}
                        >
                          {opt.values.map((v) => (
                            <option key={v} value={v}>{v}</option>
                          ))}
                        </select>
                      ) : (
                        <input
                          className="tp-input"
                          type={opt.type}
                          placeholder={opt.placeholder}
                          value={options[opt.name]}
                          onChange={(e) => setOptions({ ...options, [opt.name]: e.target.value })}
                        />
                      )}
                    </div>
                  ))}

                  {tool.requiresOrder && (
                    <div className="tp-option">
                      <label className="tp-opt-label">Page order (JSON array)</label>
                      <input
                        className="tp-input"
                        type="text"
                        placeholder='e.g. [2,1,3] — reorder or omit pages to delete them'
                        value={order}
                        onChange={(e) => setOrder(e.target.value)}
                      />
                      <p className="tp-opt-hint">Enter 1-indexed page numbers. Omit a page to delete it.</p>
                    </div>
                  )}
                </div>
              </section>
            )}

            <button
              className="tp-submit"
              style={{ '--tool-color': color }}
              onClick={handleSubmit}
              disabled={loading || !files.length}
            >
              {loading
                ? <><span className="tp-spinner" /> Processing…</>
                : <>{tool.icon} {tool.label}</>
              }
            </button>

            {loading && tool.id === 'ocr' && (
              <p className="tp-processing-note">⏳ OCR can take 1–2 minutes for large files. Please wait…</p>
            )}
          </>
        ) : (
          <section className="tp-result">
            <div className="tp-result-icon">{result.isHtml ? '📋' : '✅'}</div>
            <h2 className="tp-result-title">
              {result.isHtml ? 'Result ready!' : 'Your file is ready!'}
            </h2>
            <p className="tp-result-sub">
              {result.isHtml
                ? 'Your result will open in a new tab.'
                : 'File will be deleted from our servers after 1 hour.'}
            </p>
            <div className="tp-result-actions">
              {result.isHtml ? (
                <a
                  href={result.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="tp-download-btn"
                  style={{ background: color }}
                >
                  🔗 Open Result
                </a>
              ) : (
                <a
                  href={result.url}
                  download
                  className="tp-download-btn"
                  style={{ background: color }}
                >
                  ⬇️ Download File
                </a>
              )}
              <button className="tp-again-btn" onClick={reset}>
                Process another file
              </button>
            </div>
          </section>
        )}
      </div>

      <style>{`
        .tp-not-found { text-align:center; padding:80px 24px; }
        .tp-not-found a { color:var(--red); text-decoration:underline; }
        .tp-page { min-height: calc(100vh - 60px); }
        .tp-breadcrumb {
          max-width:800px; margin:0 auto; padding:16px 24px 0;
          display:flex; align-items:center; gap:8px;
          font-size:13px; color:var(--text-muted);
        }
        .tp-breadcrumb a { color:var(--red); }
        .tp-breadcrumb span:last-child { font-weight:600; color:var(--text); }
        .tp-header {
          max-width:800px; margin:0 auto; padding:24px 24px 0;
          display:flex; align-items:flex-start; gap:18px;
        }
        .tp-icon {
          font-size:44px;
          background: color-mix(in srgb, var(--tool-color) 10%, white);
          padding:12px; border-radius:14px; line-height:1; flex-shrink:0;
        }
        .tp-title { font-family:var(--font-display); font-size:28px; font-weight:800; color:var(--navy); margin-bottom:4px; }
        .tp-desc { font-size:15px; color:var(--text-muted); }
        .tp-body { max-width:800px; margin:0 auto; padding:28px 24px 80px; display:flex; flex-direction:column; gap:20px; }
        .tp-card { background:var(--white); border:1px solid var(--gray-2); border-radius:var(--radius); padding:24px; }
        .tp-section-title { font-size:13px; font-weight:700; color:var(--navy); margin-bottom:14px; text-transform:uppercase; letter-spacing:.05em; }
        .tp-hint { font-size:13px; color:var(--red); margin-top:10px; font-weight:500; }
        .tp-processing-note { text-align:center; font-size:14px; color:var(--text-muted); }
        .tp-options { display:flex; flex-direction:column; gap:16px; }
        .tp-option { display:flex; flex-direction:column; gap:6px; }
        .tp-opt-label { font-size:13px; font-weight:600; color:var(--navy); }
        .tp-opt-hint { font-size:12px; color:var(--text-muted); }
        .tp-input, .tp-select {
          padding:10px 14px; border:1.5px solid var(--gray-2); border-radius:8px;
          font-size:14px; font-family:var(--font-body); color:var(--text);
          outline:none; background:var(--white); transition:border-color .2s; max-width:360px;
        }
        .tp-input:focus, .tp-select:focus { border-color:var(--tool-color, var(--red)); }
        .tp-submit {
          display:flex; align-items:center; justify-content:center; gap:10px;
          width:100%; padding:16px;
          background:var(--tool-color); color:#fff;
          font-size:16px; font-weight:700; font-family:var(--font-body);
          border-radius:var(--radius); transition:opacity .2s, transform .15s;
        }
        .tp-submit:hover:not(:disabled) { opacity:.9; transform:translateY(-1px); }
        .tp-submit:disabled { opacity:.5; cursor:not-allowed; }
        .tp-spinner {
          width:18px; height:18px;
          border:3px solid rgba(255,255,255,.4); border-top-color:#fff;
          border-radius:50%; animation:spin .7s linear infinite;
        }
        @keyframes spin { to { transform:rotate(360deg); } }
        .tp-result {
          background:var(--white); border:1px solid var(--gray-2);
          border-radius:var(--radius); padding:48px 24px;
          display:flex; flex-direction:column; align-items:center; gap:10px; text-align:center;
        }
        .tp-result-icon { font-size:48px; }
        .tp-result-title { font-family:var(--font-display); font-size:24px; font-weight:700; color:var(--navy); }
        .tp-result-sub { font-size:14px; color:var(--text-muted); }
        .tp-result-actions { display:flex; flex-wrap:wrap; gap:12px; justify-content:center; margin-top:16px; }
        .tp-download-btn {
          padding:13px 28px; color:#fff; font-weight:700; font-size:15px;
          border-radius:var(--radius); text-decoration:none; transition:opacity .2s;
        }
        .tp-download-btn:hover { opacity:.9; }
        .tp-again-btn {
          padding:13px 28px; background:var(--gray-1); color:var(--navy);
          font-weight:600; font-size:15px; border-radius:var(--radius);
          border:1.5px solid var(--gray-2); font-family:var(--font-body); transition:background .2s;
        }
        .tp-again-btn:hover { background:var(--gray-2); }
      `}</style>
    </div>
  );
}
