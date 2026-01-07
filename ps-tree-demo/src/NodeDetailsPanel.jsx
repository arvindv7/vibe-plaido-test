import React, { useState, useEffect } from 'react';
import './NodeDetailsPanel.css';

const NodeDetailsPanel = ({ details, activeNodeId, onSaveDetails }) => {
  const [editableDetails, setEditableDetails] = useState(details);
  const [hasChanged, setHasChanged] = useState(false);

  useEffect(() => {
    setEditableDetails(details);
    setHasChanged(false); // Reset change status when details prop changes
  }, [details]);

  const handleChange = (event) => {
    setEditableDetails(event.target.value);
    setHasChanged(event.target.value !== details);
  };

  const handleSave = () => {
    if (activeNodeId && onSaveDetails && hasChanged) {
      onSaveDetails(activeNodeId, editableDetails);
      setHasChanged(false); // Reset change status after save
    }
  };

  if (activeNodeId === null || activeNodeId === undefined) {
    return (
      <div className="node-details-panel">
        <h3>Node Details</h3>
        <p>No node selected.</p>
      </div>
    );
  }

  return (
    <div className="node-details-panel">
      <h3>Node Details</h3>
      <textarea
        value={editableDetails || ''} // Ensure value is not null/undefined
        onChange={handleChange}
        placeholder="Enter details for this node..."
        rows={10}
      />
      <button onClick={handleSave} disabled={!hasChanged}>
        Save Details
      </button>
      {(!details && !editableDetails) && <p>No details for this node. Start typing to add some!</p>}
    </div>
  );
};

export default NodeDetailsPanel;
