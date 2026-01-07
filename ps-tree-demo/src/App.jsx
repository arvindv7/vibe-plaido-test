import { useState, useCallback, useEffect } from 'react';
import SplitPane from 'react-split-pane';
import Tree from './Tree';
import Chat from './Chat';
import NodeDetailsPanel from './NodeDetailsPanel';
import QualityToolbar from './QualityToolbar';
import QualityPanel from './QualityPanel';
import { useQualityAnalysis } from './qualityFeatures/useQualityAnalysis';
import './App.css';
import './splitPane.css';

// ---------- node helper ---------- //
let nextId = 100; // Start ID generation high enough

// Standalone function to find the highest ID in a tree
const findHighestId = (node) => {
  if (!node) return 0;
  let maxId = typeof node.id === 'number' ? node.id : 0; // Ensure node.id is a number
  if (node.children) {
    for (const child of node.children) {
      const childMaxId = findHighestId(child);
      maxId = Math.max(maxId, childMaxId);
    }
  }
  return maxId;
};

// Define the initial minimal tree state (FR-030)
const initialMinimalTree = {
  id: 1,
  type: 'PS',
  text: 'Problem (Synthesized)',
  details: 'This is the root problem statement. We need to break this down further.', // Example details
  children: [
    {
      id: 2,
      type: 'Q',
      text: 'What are the key aspects of this problem?',
      details: 'This question aims to explore the different facets of the main problem.', // Example details
      children: []
    }
  ],
};

export default function App() {
  // Remove modal state
  // const [showModal, setShowModal] = useState(true);
  // const [problemStatement, setProblemStatement] = useState('');
  
  // Initialize with the minimal synthesized tree
  const [tree, setTree] = useState(initialMinimalTree);

  // Start with the root node active
  const [activeNodeId, setActiveNodeId] = useState(initialMinimalTree.id);
  const [selectedNodeDetailsContent, setSelectedNodeDetailsContent] = useState('');

  // Quality analysis state
  const [qualityPanelOpen, setQualityPanelOpen] = useState(false);
  const [chatHistory, setChatHistory] = useState([]);

  // New function to replace the entire tree
  const updateTree = useCallback((newTree, focusNodeId = null) => {
    setTree(newTree);
    
    // Update focus if provided
    if (focusNodeId) {
      setActiveNodeId(focusNodeId);
    }
    
    if (newTree) {
      const highestId = findHighestId(newTree); // Use standalone function
      nextId = highestId + 1;
    }
    
    // Schedule cleanup of status flags after timeout
    setTimeout(() => {
      setTree(currentTree => {
        if (!currentTree) return null;
        
        // Deep clone tree and remove status flags
        const cleanTree = (node) => {
          const nodeCopy = { ...node };
          
          // Remove status properties
          delete nodeCopy.status;
          delete nodeCopy.focus;
          
          // Process children recursively
          if (nodeCopy.children && nodeCopy.children.length > 0) {
            nodeCopy.children = nodeCopy.children.map(child => cleanTree(child));
          }
          
          return nodeCopy;
        };
        
        return cleanTree(currentTree);
      });
    }, 3000); // Clean up status flags after 3 seconds
  }, []);

  // Remove appendChild as tree updates will come from Chat/LLM simulation
  // const appendChild = useCallback((parentId, childData) => { ... }, []);

  // Remove modal-related handler
  // const handleStartSession = () => { ... };

  // Function to find a node by its ID
  const findNode = (nodeId, currentNode) => {
    if (!currentNode) return null;
    if (currentNode.id === nodeId) {
      return currentNode;
    }
    if (currentNode.children) {
      for (const child of currentNode.children) {
        const found = findNode(nodeId, child);
        if (found) {
          return found;
        }
      }
    }
    return null;
  };

  // Effect to update selected node details when activeNodeId changes
  useEffect(() => {
    if (activeNodeId) {
      const node = findNode(activeNodeId, tree);
      if (node) {
        setSelectedNodeDetailsContent(node.details || '');
      } else {
        setSelectedNodeDetailsContent('');
      }
    } else {
      setSelectedNodeDetailsContent('');
    }
  }, [activeNodeId, tree]);

  // Add useEffect to handle initial nextId based on initial tree
  useEffect(() => {
    if (tree) {
      nextId = findHighestId(tree) + 1; // Use standalone function
    }
  }, [tree]); // Run when tree initializes

  // --- Tree Manipulation Handlers ---

  const handleAddNode = useCallback((parentId, nodeType, text) => {
    const newNodeId = nextId;
    nextId++; // Increment nextId for the next node

    const newNode = {
      id: newNodeId,
      type: nodeType,
      text: text,
      children: [],
      details: '', // Initialize with empty details
    };

    const addNodeRecursive = (currentNode) => {
      if (currentNode.id === parentId) {
        return {
          ...currentNode,
          children: [...(currentNode.children || []), newNode],
        };
      }
      if (currentNode.children) {
        return {
          ...currentNode,
          children: currentNode.children.map(child => addNodeRecursive(child)),
        };
      }
      return currentNode;
    };

    setTree(prevTree => addNodeRecursive(prevTree));
    // Optionally, set the new node as active
    // setActiveNodeId(newNodeId); 
  }, []); // Removed 'nextId' from dependencies, managed manually

  const handleEditNodeText = useCallback((nodeId, newText) => {
    const editNodeRecursive = (currentNode) => {
      if (currentNode.id === nodeId) {
        return { ...currentNode, text: newText };
      }
      if (currentNode.children) {
        return {
          ...currentNode,
          children: currentNode.children.map(child => editNodeRecursive(child)),
        };
      }
      return currentNode;
    };
    setTree(prevTree => editNodeRecursive(prevTree));
  }, []);

  const handleEditNodeDetails = useCallback((nodeId, newDetails) => {
    const editDetailsRecursive = (currentNode) => {
      if (currentNode.id === nodeId) {
        return { ...currentNode, details: newDetails };
      }
      if (currentNode.children) {
        return {
          ...currentNode,
          children: currentNode.children.map(child => editDetailsRecursive(child)),
        };
      }
      return currentNode;
    };
    setTree(prevTree => editDetailsRecursive(prevTree));
  }, []);

  const handleDeleteNode = useCallback((nodeId) => {
    if (tree && nodeId === tree.id) {
      console.warn("Root node deletion is not allowed.");
      return; // Prevent root node deletion
    }

    const deleteNodeRecursive = (currentNode) => {
      if (currentNode.children) {
        const updatedChildren = currentNode.children
          .filter(child => child.id !== nodeId)
          .map(child => deleteNodeRecursive(child)); // Continue recursion for grandchildren

        if (updatedChildren.length !== currentNode.children.length) {
          return { ...currentNode, children: updatedChildren };
        }
      }
      return currentNode; // Return node if no direct child was deleted (or if it's a leaf)
    };
    
    // Special handling if the node to delete is a direct child of the root
    // or if the tree itself is the node to delete (though guarded above)
    setTree(prevTree => {
        if (!prevTree) return null; // Should not happen if root deletion is guarded
        // If the root itself is not being deleted, apply recursive deletion
        return deleteNodeRecursive(prevTree);
    });

    // If active node was deleted, reset it (e.g., to root or null)
    if (activeNodeId === nodeId) {
        setActiveNodeId(tree ? tree.id : null); // Fallback to root or null
    }
  }, [tree, activeNodeId]);

  // Quality analysis hook
  const {
    results: qualityResults,
    isAnalyzing,
    analysisType,
    issueCount,
    autoCheckEnabled,
    runMECECheck,
    runCritique,
    runAlternatives,
    adoptAlternative,
    scheduleAutoCheck,
    clearAllValidation,
    toggleAutoCheck
  } = useQualityAnalysis(tree, chatHistory, updateTree);

  // Handler for clicking on a validation indicator in the tree
  const handleValidationClick = useCallback((nodeId) => {
    setActiveNodeId(nodeId);
    setQualityPanelOpen(true);
  }, []);

  // Handler for clicking on a node link in the quality panel
  const handleQualityNodeClick = useCallback((nodeId) => {
    setActiveNodeId(nodeId);
  }, []);

  return (
    <div className="app-container">
      {/* Remove conditional rendering for the modal */}
      {/* {showModal ? ( ... ) : ( ... )} */}
      
      <SplitPane split="vertical" minSize={200} defaultSize="30%" className="split-pane-container">
        <div className="tree-pane">
          <QualityToolbar
            isAnalyzing={isAnalyzing}
            analysisType={analysisType}
            issueCount={issueCount}
            autoCheckEnabled={autoCheckEnabled}
            onMECECheck={runMECECheck}
            onCritique={runCritique}
            onAlternatives={runAlternatives}
            onToggleAutoCheck={toggleAutoCheck}
            onOpenPanel={() => setQualityPanelOpen(true)}
            onClearValidation={clearAllValidation}
          />
          <Tree
            node={tree}
            activeId={activeNodeId}
            onSelect={setActiveNodeId}
            onAddNode={handleAddNode}
            onEditNode={handleEditNodeText}
            onDeleteNode={handleDeleteNode}
            onValidationClick={handleValidationClick}
          />
        </div>

        <div className="chat-pane">
          <Chat
            tree={tree}
            updateTree={updateTree}
            setActiveNodeId={setActiveNodeId}
            onHistoryChange={setChatHistory}
            scheduleAutoCheck={scheduleAutoCheck}
          />
          <NodeDetailsPanel
            details={selectedNodeDetailsContent}
            activeNodeId={activeNodeId}
            onSaveDetails={handleEditNodeDetails}
          />
        </div>
      </SplitPane>

      <QualityPanel
        isOpen={qualityPanelOpen}
        onClose={() => setQualityPanelOpen(false)}
        results={qualityResults}
        onNodeClick={handleQualityNodeClick}
        onAdoptAlternative={adoptAlternative}
      />
    </div>
  );
}
