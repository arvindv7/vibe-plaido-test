import { useState } from 'react';
import cn from 'classnames';
// Import icons (FR-005 enhancement)
import {
  BsSignpostSplit, // PS (Problem Statement)
  BsQuestionCircle, // Q (Question)
  BsLightbulb, // H (Hypothesis)
  BsCheckCircle, // I (Insight)
  BsClipboardCheck, // A (Action/Task)
  BsQuestionDiamond // UH (Unknown Hypothesis)
} from 'react-icons/bs';

// Icon map for node types
const ICONS = {
  PS: BsSignpostSplit,
  Q: BsQuestionCircle,
  H: BsLightbulb,
  I: BsCheckCircle,
  A: BsClipboardCheck,
  UH: BsQuestionDiamond,
};

// colour map for node types
const COLORS = {
  PS: 'ps',
  Q: 'q',
  H: 'h',
  I: 'i',
  A: 'a',
  UH: 'uh'
};

// status map for node highlighting
const STATUS_CLASSES = {
  new: 'new-node',
  modified: 'modified-node',
};

// validation severity classes
const VALIDATION_CLASSES = {
  error: 'validation-error',
  warning: 'validation-warning',
  info: 'validation-info',
};

export default function Tree({ node, activeId, onSelect, onAddNode, onEditNode, onDeleteNode, onValidationClick }) {
  // Return empty tree if node is null/undefined
  if (!node) {
    return <ul className="tree"></ul>;
  }

  return (
    <ul className="tree">
      <TreeNode
        node={node}
        activeId={activeId}
        onSelect={onSelect}
        onAddNode={onAddNode}
        onEditNode={onEditNode}
        onDeleteNode={onDeleteNode}
        onValidationClick={onValidationClick}
      />
    </ul>
  );
}

function TreeNode({ node, activeId, onSelect, onAddNode, onEditNode, onDeleteNode, onValidationClick }) {
  const [collapsed, setCollapsed] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(node.text);
  const NodeIcon = ICONS[node.type] || BsQuestionCircle; // Default icon

  // Safeguard against null/undefined node
  if (!node) { // Removed !node.children check as children might be empty array
    return null;
  }

  // Get validation info
  const hasValidation = node.validation && node.validation.severity;
  const validationSeverity = node.validation?.severity;
  const validationTooltip = node.validation?.issues?.[0]?.description || 'Has issues';

  const handleEditConfirm = () => {
    // Check if editText is different from node.text before calling onEditNode
    if (editText !== node.text) {
      onEditNode(node.id, editText);
    }
    setIsEditing(false);
  };

  const handleAddClick = (e) => {
    e.stopPropagation(); // Prevent node selection or other parent handlers
    const text = window.prompt("Enter text for new child node (type Q):");
    if (text) { // Only proceed if user entered text and didn't cancel
      onAddNode(node.id, "Q", text);
    }
  };

  const handleDeleteClick = (e) => {
    e.stopPropagation(); // Prevent node selection
    if (window.confirm(`Are you sure you want to delete node "${node.text}" and its children?`)) {
      onDeleteNode(node.id);
    }
  };

  const handleEditClick = (e) => {
    e.stopPropagation(); // Prevent node selection
    setEditText(node.text); // Initialize editText with current node text
    setIsEditing(true);
  };
  
  const handleInputKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleEditConfirm();
    } else if (e.key === 'Escape') {
      setEditText(node.text); // Revert to original text
      setIsEditing(false);
    }
  };
  
  const handleNodeContentClick = (e) => {
    e.stopPropagation();
    onSelect(node.id);
  };

  return (
    <li>
      <div
        className={cn(
          'node',
          COLORS[node.type],
          { active: node.id === activeId },
          node.status && STATUS_CLASSES[node.status],
          hasValidation && VALIDATION_CLASSES[validationSeverity],
        )}
        // Removed direct onClick here to allow more granular control
      >
        <span className="node-main-content" onClick={handleNodeContentClick}>
          {(node.children && node.children.length > 0) && ( // Check if children exist and has items
            <span
              className="twisty"
              onClick={(e) => {
                e.stopPropagation(); // Prevent node selection when clicking twisty
                setCollapsed((c) => !c);
              }}
            >
              {collapsed ? '▶' : '▼'}
            </span>
          )}
          <NodeIcon className="node-icon" />
          <strong>{node.type}</strong> – {' '}
          {isEditing ? (
            <input
              type="text"
              value={editText}
              onChange={(e) => setEditText(e.target.value)}
              onBlur={handleEditConfirm} // Confirm on blur
              onKeyDown={handleInputKeyDown} // Confirm on Enter, cancel on Esc
              onClick={(e) => e.stopPropagation()} // Prevent node selection when clicking input
              autoFocus // Focus the input field when it appears
            />
          ) : (
            <span className="node-text">{node.text}</span>
          )}
        </span>
        
        {/* Priority Indicator (FR-008) */}
        {node.priority && (
          <span className={`priority-indicator ${node.priority.toLowerCase()}`}></span>
        )}

        {/* Validation Indicator */}
        {hasValidation && (
          <span
            className={`validation-indicator ${validationSeverity}`}
            title={validationTooltip}
            onClick={(e) => {
              e.stopPropagation();
              if (onValidationClick) onValidationClick(node.id);
            }}
          >
            {validationSeverity === 'error' ? '!' : validationSeverity === 'warning' ? '?' : 'i'}
          </span>
        )}

        <div className="node-actions">
          <button onClick={handleEditClick} title="Edit text">✏️</button>
          <button onClick={handleAddClick} title="Add child node (Q)">➕</button>
          <button onClick={handleDeleteClick} title="Delete node">🗑️</button>
        </div>
      </div>

      {!collapsed && node.children && node.children.length > 0 && ( // Check if children exist
        <ul>
          {node.children.map((c, index) => (
            <TreeNode
              key={`${c.id}-${index}-${c.type}`} // Improved key
              node={c}
              activeId={activeId}
              onSelect={onSelect}
              onAddNode={onAddNode}
              onEditNode={onEditNode}
              onDeleteNode={onDeleteNode}
              onValidationClick={onValidationClick}
            />
          ))}
        </ul>
      )}
    </li>
  );
}
