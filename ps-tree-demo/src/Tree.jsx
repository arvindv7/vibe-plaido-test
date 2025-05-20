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

export default function Tree({ node, activeId, onSelect }) {
  // Return empty tree if node is null/undefined
  if (!node) {
    return <ul className="tree"></ul>;
  }
  
  return (
    <ul className="tree">
      <TreeNode node={node} activeId={activeId} onSelect={onSelect} />
    </ul>
  );
}

function TreeNode({ node, activeId, onSelect }) {
  const [collapsed, setCollapsed] = useState(false);
  const NodeIcon = ICONS[node.type] || BsQuestionCircle; // Default icon
  
  // Safeguard against null/undefined node
  if (!node || !node.children) {
    return null;
  }

  return (
    <li>
      <div
        className={cn(
          'node',
          COLORS[node.type],
          { active: node.id === activeId },
          node.status && STATUS_CLASSES[node.status],
        )}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(node.id);
        }}
      >
        {node.children.length > 0 && (
          <span
            className="twisty"
            onClick={(e) => {
              e.stopPropagation();
              setCollapsed((c) => !c);
            }}
          >
            {collapsed ? '▶' : '▼'}
          </span>
        )}
        <NodeIcon className="node-icon" />
        <strong>{node.type}</strong> – {node.text}
        
        {/* Priority Indicator (FR-008) */}
        {node.priority && (
          <span className={`priority-indicator ${node.priority.toLowerCase()}`}></span>
        )}
      </div>

      {!collapsed && node.children.length > 0 && (
        <ul>
          {node.children.map((c, index) => (
            <TreeNode
              key={`${c.id}-${index}-${c.type}`}
              node={c}
              activeId={activeId}
              onSelect={onSelect}
            />
          ))}
        </ul>
      )}
    </li>
  );
}
