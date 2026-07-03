import { useNavigate } from 'react-router-dom';
import { getCategoryColor } from '../utils/tools';

export default function ToolCard({ tool }) {
  const navigate = useNavigate();
  const color = getCategoryColor(tool.category);
  const isReady = tool.phase === 1;

  return (
    <button
      className={`tool-card ${!isReady ? 'coming-soon' : ''}`}
      onClick={() => isReady && navigate(`/tool/${tool.id}`)}
      title={!isReady ? `Coming in Phase ${tool.phase}` : tool.desc}
      style={{ '--accent': color }}
    >
      <span className="tc-icon">{tool.icon}</span>
      <span className="tc-label">{tool.label}</span>
      <span className="tc-desc">{tool.desc}</span>
      {!isReady && <span className="tc-badge">Soon</span>}

      <style>{`
        .tool-card {
          position: relative;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 6px;
          background: var(--white);
          border: 1.5px solid var(--gray-2);
          border-radius: var(--radius);
          padding: 20px 18px;
          text-align: left;
          transition: border-color .2s, box-shadow .2s, transform .15s;
          cursor: pointer;
          width: 100%;
        }
        .tool-card:hover {
          border-color: var(--accent);
          box-shadow: 0 4px 20px rgba(0,0,0,.10);
          transform: translateY(-2px);
        }
        .tool-card.coming-soon {
          opacity: .55;
          cursor: default;
        }
        .tool-card.coming-soon:hover {
          border-color: var(--gray-2);
          box-shadow: none;
          transform: none;
        }
        .tc-icon {
          font-size: 26px;
          margin-bottom: 2px;
        }
        .tc-label {
          font-size: 14px;
          font-weight: 700;
          color: var(--navy);
          line-height: 1.3;
        }
        .tc-desc {
          font-size: 12px;
          color: var(--text-muted);
          line-height: 1.4;
        }
        .tc-badge {
          position: absolute;
          top: 10px;
          right: 10px;
          background: var(--gray-1);
          color: var(--gray-4);
          font-size: 10px;
          font-weight: 600;
          padding: 2px 7px;
          border-radius: 20px;
          text-transform: uppercase;
          letter-spacing: .04em;
        }
      `}</style>
    </button>
  );
}
