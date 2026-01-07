import { BsCheckCircle, BsExclamationTriangle, BsLightning, BsArrowRepeat } from 'react-icons/bs';
import './QualityToolbar.css';

export default function QualityToolbar({
  isAnalyzing,
  analysisType,
  issueCount,
  autoCheckEnabled,
  onMECECheck,
  onCritique,
  onAlternatives,
  onToggleAutoCheck,
  onOpenPanel,
  onClearValidation
}) {
  return (
    <div className="quality-toolbar">
      <div className="toolbar-section toolbar-buttons">
        <button
          className={`toolbar-btn ${analysisType === 'mece' ? 'loading' : ''}`}
          onClick={onMECECheck}
          disabled={isAnalyzing}
          title="Check if branches are Mutually Exclusive and Collectively Exhaustive"
        >
          <BsCheckCircle className="btn-icon" />
          <span className="btn-label">MECE</span>
          {analysisType === 'mece' && <span className="spinner" />}
        </button>

        <button
          className={`toolbar-btn ${analysisType === 'critique' ? 'loading' : ''}`}
          onClick={onCritique}
          disabled={isAnalyzing}
          title="Get AI critique of your problem structure"
        >
          <BsExclamationTriangle className="btn-icon" />
          <span className="btn-label">Critique</span>
          {analysisType === 'critique' && <span className="spinner" />}
        </button>

        <button
          className={`toolbar-btn ${analysisType === 'alternatives' ? 'loading' : ''}`}
          onClick={onAlternatives}
          disabled={isAnalyzing}
          title="Generate alternative ways to frame the problem"
        >
          <BsLightning className="btn-icon" />
          <span className="btn-label">Reframe</span>
          {analysisType === 'alternatives' && <span className="spinner" />}
        </button>
      </div>

      <div className="toolbar-section toolbar-options">
        <label className="auto-check-toggle" title="Automatically run MECE check after tree changes">
          <input
            type="checkbox"
            checked={autoCheckEnabled}
            onChange={onToggleAutoCheck}
          />
          <span>Auto</span>
        </label>

        {issueCount > 0 && (
          <button
            className="toolbar-btn results-btn"
            onClick={onOpenPanel}
            title="View quality analysis results"
          >
            <span className="issue-badge">{issueCount}</span>
            <span className="btn-label">Issues</span>
          </button>
        )}

        {issueCount > 0 && (
          <button
            className="toolbar-btn clear-btn"
            onClick={onClearValidation}
            title="Clear all validation markers"
          >
            <BsArrowRepeat className="btn-icon" />
          </button>
        )}
      </div>
    </div>
  );
}
