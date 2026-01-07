import { useState } from 'react';
import { BsX, BsExclamationCircle, BsExclamationTriangle, BsInfoCircle, BsArrowRight } from 'react-icons/bs';
import './QualityPanel.css';

export default function QualityPanel({
  isOpen,
  onClose,
  results,
  onNodeClick,
  onAdoptAlternative
}) {
  const [activeTab, setActiveTab] = useState('mece');

  if (!isOpen) return null;

  const meceIssueCount = results?.mece?.issues?.length || 0;
  const critiqueIssueCount = (
    (results?.critique?.weak_hypotheses?.length || 0) +
    (results?.critique?.logical_gaps?.length || 0) +
    (results?.critique?.missing_analyses?.length || 0) +
    (results?.critique?.structural_issues?.length || 0)
  );
  const alternativesCount = results?.alternatives?.alternatives?.length || 0;

  return (
    <div className="quality-panel-overlay" onClick={onClose}>
      <div className="quality-panel" onClick={e => e.stopPropagation()}>
        <div className="panel-header">
          <h2>Quality Analysis</h2>
          <button className="close-btn" onClick={onClose}>
            <BsX />
          </button>
        </div>

        <div className="panel-tabs">
          <button
            className={`tab-btn ${activeTab === 'mece' ? 'active' : ''}`}
            onClick={() => setActiveTab('mece')}
          >
            MECE
            {meceIssueCount > 0 && <span className="tab-badge">{meceIssueCount}</span>}
          </button>
          <button
            className={`tab-btn ${activeTab === 'critique' ? 'active' : ''}`}
            onClick={() => setActiveTab('critique')}
          >
            Critique
            {critiqueIssueCount > 0 && <span className="tab-badge">{critiqueIssueCount}</span>}
          </button>
          <button
            className={`tab-btn ${activeTab === 'alternatives' ? 'active' : ''}`}
            onClick={() => setActiveTab('alternatives')}
          >
            Alternatives
            {alternativesCount > 0 && <span className="tab-badge alt">{alternativesCount}</span>}
          </button>
        </div>

        <div className="panel-content">
          {activeTab === 'mece' && (
            <MECEResults results={results?.mece} onNodeClick={onNodeClick} />
          )}
          {activeTab === 'critique' && (
            <CritiqueResults results={results?.critique} onNodeClick={onNodeClick} />
          )}
          {activeTab === 'alternatives' && (
            <AlternativesResults
              results={results?.alternatives}
              onAdopt={onAdoptAlternative}
            />
          )}
        </div>
      </div>
    </div>
  );
}

function MECEResults({ results, onNodeClick }) {
  if (!results) {
    return <div className="empty-state">Run a MECE check to see results</div>;
  }

  const { analysis_summary, issues, is_mece_compliant, overall_score } = results;

  return (
    <div className="results-section">
      <div className="results-summary">
        <div className={`compliance-badge ${is_mece_compliant ? 'compliant' : 'non-compliant'}`}>
          {is_mece_compliant ? 'MECE Compliant' : 'Issues Found'}
        </div>
        {overall_score > 0 && (
          <div className="score">Score: {overall_score}/10</div>
        )}
      </div>

      {analysis_summary && (
        <p className="summary-text">{analysis_summary}</p>
      )}

      {issues && issues.length > 0 ? (
        <div className="issues-list">
          {issues.map((issue, idx) => (
            <IssueCard
              key={idx}
              issue={issue}
              onNodeClick={onNodeClick}
            />
          ))}
        </div>
      ) : (
        <div className="no-issues">No MECE violations detected</div>
      )}
    </div>
  );
}

function CritiqueResults({ results, onNodeClick }) {
  if (!results) {
    return <div className="empty-state">Run a critique to see results</div>;
  }

  const {
    overall_assessment,
    overall_score,
    strengths,
    weak_hypotheses,
    logical_gaps,
    missing_analyses,
    structural_issues
  } = results;

  return (
    <div className="results-section">
      <div className="results-summary">
        {overall_score > 0 && (
          <div className="score">Score: {overall_score}/10</div>
        )}
      </div>

      {overall_assessment && (
        <p className="summary-text">{overall_assessment}</p>
      )}

      {strengths && strengths.length > 0 && (
        <div className="subsection">
          <h4>Strengths</h4>
          <ul className="strengths-list">
            {strengths.map((s, idx) => (
              <li key={idx}>{s}</li>
            ))}
          </ul>
        </div>
      )}

      {weak_hypotheses && weak_hypotheses.length > 0 && (
        <div className="subsection">
          <h4>Weak Hypotheses</h4>
          <div className="issues-list">
            {weak_hypotheses.map((item, idx) => (
              <div key={idx} className="issue-card warning">
                <div className="issue-header">
                  <BsExclamationTriangle className="issue-icon" />
                  <span className="issue-type">Weak Hypothesis</span>
                  {item.node_id && (
                    <button
                      className="node-link"
                      onClick={() => onNodeClick(item.node_id)}
                    >
                      Go to node <BsArrowRight />
                    </button>
                  )}
                </div>
                <p className="issue-text">{item.node_text}</p>
                <p className="issue-reason">{item.reason}</p>
                {item.improved_version && (
                  <div className="issue-fix">
                    <strong>Better:</strong> {item.improved_version}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {logical_gaps && logical_gaps.length > 0 && (
        <div className="subsection">
          <h4>Logical Gaps</h4>
          <div className="issues-list">
            {logical_gaps.map((item, idx) => (
              <div key={idx} className="issue-card warning">
                <div className="issue-header">
                  <BsExclamationTriangle className="issue-icon" />
                  <span className="issue-type">Gap</span>
                  {item.location_node_id && (
                    <button
                      className="node-link"
                      onClick={() => onNodeClick(item.location_node_id)}
                    >
                      Go to node <BsArrowRight />
                    </button>
                  )}
                </div>
                <p className="issue-reason">{item.description}</p>
                {item.suggested_addition && (
                  <div className="issue-fix">
                    <strong>Add {item.suggested_addition.type}:</strong> {item.suggested_addition.text}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {missing_analyses && missing_analyses.length > 0 && (
        <div className="subsection">
          <h4>Missing Analyses</h4>
          <div className="issues-list">
            {missing_analyses.map((item, idx) => (
              <div key={idx} className="issue-card info">
                <div className="issue-header">
                  <BsInfoCircle className="issue-icon" />
                  <span className="issue-type">Missing Analysis</span>
                  {item.hypothesis_node_id && (
                    <button
                      className="node-link"
                      onClick={() => onNodeClick(item.hypothesis_node_id)}
                    >
                      Go to node <BsArrowRight />
                    </button>
                  )}
                </div>
                <p className="issue-text">{item.hypothesis_text}</p>
                <div className="issue-fix">
                  <strong>Suggested:</strong> {item.suggested_analysis}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {structural_issues && structural_issues.length > 0 && (
        <div className="subsection">
          <h4>Structural Issues</h4>
          <div className="issues-list">
            {structural_issues.map((item, idx) => (
              <div key={idx} className="issue-card warning">
                <div className="issue-header">
                  <BsExclamationTriangle className="issue-icon" />
                  <span className="issue-type">Structure</span>
                </div>
                <p className="issue-reason">{item.description}</p>
                {item.recommendation && (
                  <div className="issue-fix">
                    <strong>Recommendation:</strong> {item.recommendation}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function AlternativesResults({ results, onAdopt }) {
  if (!results) {
    return <div className="empty-state">Generate alternative framings to see results</div>;
  }

  const { original_framing_summary, alternatives, recommendation } = results;

  return (
    <div className="results-section">
      {original_framing_summary && (
        <div className="subsection">
          <h4>Current Approach</h4>
          <p className="summary-text">{original_framing_summary}</p>
        </div>
      )}

      {alternatives && alternatives.length > 0 ? (
        <div className="alternatives-list">
          {alternatives.map((alt) => (
            <AlternativeCard key={alt.id} alternative={alt} onAdopt={onAdopt} />
          ))}
        </div>
      ) : (
        <div className="no-issues">No alternatives generated</div>
      )}

      {recommendation && (
        <div className="subsection recommendation">
          <h4>Recommendation</h4>
          <p className="summary-text">{recommendation}</p>
        </div>
      )}
    </div>
  );
}

function IssueCard({ issue, onNodeClick }) {
  const severityIcon = issue.severity === 'error' ? BsExclamationCircle : BsExclamationTriangle;
  const SeverityIcon = severityIcon;

  return (
    <div className={`issue-card ${issue.severity}`}>
      <div className="issue-header">
        <SeverityIcon className="issue-icon" />
        <span className="issue-type">
          {issue.type === 'overlap' ? 'Overlap' : 'Gap'}
        </span>
        {issue.parent_node_id && (
          <button
            className="node-link"
            onClick={() => onNodeClick(issue.parent_node_id)}
          >
            Go to node <BsArrowRight />
          </button>
        )}
      </div>
      <p className="issue-description">{issue.description}</p>
      {issue.suggested_fix && (
        <div className="issue-fix">
          <strong>Fix:</strong> {issue.suggested_fix}
        </div>
      )}
    </div>
  );
}

function AlternativeCard({ alternative, onAdopt }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="alternative-card">
      <div className="alt-header" onClick={() => setExpanded(!expanded)}>
        <div className="alt-name">{alternative.name}</div>
        <div className="alt-approach">{alternative.approach}</div>
        <span className="expand-icon">{expanded ? '−' : '+'}</span>
      </div>

      {expanded && (
        <div className="alt-details">
          <p className="alt-description">{alternative.description}</p>

          {alternative.preview_tree && (
            <div className="preview-tree">
              <h5>Preview Structure</h5>
              <TreePreview node={alternative.preview_tree} />
            </div>
          )}

          {alternative.advantages && alternative.advantages.length > 0 && (
            <div className="alt-pros">
              <h5>Advantages</h5>
              <ul>
                {alternative.advantages.map((a, idx) => (
                  <li key={idx}>{a}</li>
                ))}
              </ul>
            </div>
          )}

          {alternative.tradeoffs && alternative.tradeoffs.length > 0 && (
            <div className="alt-cons">
              <h5>Tradeoffs</h5>
              <ul>
                {alternative.tradeoffs.map((t, idx) => (
                  <li key={idx}>{t}</li>
                ))}
              </ul>
            </div>
          )}

          <button
            className="adopt-btn"
            onClick={() => {
              if (window.confirm('This will replace your current tree. Continue?')) {
                onAdopt(alternative.id);
              }
            }}
          >
            Adopt This Framing
          </button>
        </div>
      )}
    </div>
  );
}

function TreePreview({ node, depth = 0 }) {
  if (!node) return null;

  return (
    <div className="preview-node" style={{ marginLeft: depth * 16 }}>
      <span className={`preview-type type-${node.type?.toLowerCase()}`}>
        {node.type}
      </span>
      <span className="preview-text">{node.text}</span>
      {node.children && node.children.map((child, idx) => (
        <TreePreview key={idx} node={child} depth={depth + 1} />
      ))}
    </div>
  );
}
