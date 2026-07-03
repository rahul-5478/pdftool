import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';

export default function DropZone({ accept, multiple, onFiles, files, color = '#E8341C' }) {
  const onDrop = useCallback((accepted) => {
    if (accepted.length) onFiles(accepted);
  }, [onFiles]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept,
    multiple,
  });

  const ext = Object.values(accept).flat().join(', ');

  return (
    <div className={`dropzone ${isDragActive ? 'active' : ''}`} {...getRootProps()} style={{ '--dz-color': color }}>
      <input {...getInputProps()} />

      {files && files.length > 0 ? (
        <div className="dz-files">
          {files.map((f, i) => (
            <div className="dz-file-chip" key={i}>
              <span className="dz-file-icon">📄</span>
              <span className="dz-file-name">{f.name}</span>
              <span className="dz-file-size">{(f.size / 1024).toFixed(0)} KB</span>
            </div>
          ))}
          <p className="dz-hint-small">Drop more files or click to change</p>
        </div>
      ) : (
        <div className="dz-empty">
          <div className="dz-upload-icon">⬆️</div>
          <p className="dz-primary">
            {isDragActive ? 'Drop files here' : `Click or drag ${multiple ? 'files' : 'a file'} here`}
          </p>
          <p className="dz-secondary">Supports {ext} &bull; Max 50 MB per file</p>
        </div>
      )}

      <style>{`
        .dropzone {
          border: 2.5px dashed var(--gray-2);
          border-radius: var(--radius);
          padding: 40px 24px;
          text-align: center;
          cursor: pointer;
          transition: border-color .2s, background .2s;
          background: var(--white);
        }
        .dropzone.active,
        .dropzone:hover {
          border-color: var(--dz-color);
          background: color-mix(in srgb, var(--dz-color) 4%, white);
        }
        .dz-empty { display: flex; flex-direction: column; align-items: center; gap: 8px; }
        .dz-upload-icon { font-size: 36px; }
        .dz-primary { font-size: 15px; font-weight: 600; color: var(--navy); }
        .dz-secondary { font-size: 13px; color: var(--text-muted); }
        .dz-files { display: flex; flex-direction: column; gap: 8px; }
        .dz-file-chip {
          display: flex;
          align-items: center;
          gap: 10px;
          background: var(--gray-1);
          border-radius: 8px;
          padding: 10px 14px;
          text-align: left;
        }
        .dz-file-icon { font-size: 18px; }
        .dz-file-name { font-size: 13px; font-weight: 600; flex: 1; color: var(--navy); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .dz-file-size { font-size: 12px; color: var(--text-muted); white-space: nowrap; }
        .dz-hint-small { font-size: 12px; color: var(--text-muted); margin-top: 4px; }
      `}</style>
    </div>
  );
}
