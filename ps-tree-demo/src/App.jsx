import { useState, useCallback, useEffect } from 'react';
import SplitPane from 'react-split-pane';
import Tree from './Tree';
import Chat from './Chat';
import './App.css';
import './splitPane.css';

// ---------- node helper ---------- //
let nextId = 100; // Start ID generation high enough

// Define the initial minimal tree state (FR-030)
const initialMinimalTree = {
  id: 1,
  type: 'PS',
  text: 'Problem (Synthesized)', // Placeholder text
  children: [], // Simplified initial state
};

export default function App() {
  // Remove modal state
  // const [showModal, setShowModal] = useState(true);
  // const [problemStatement, setProblemStatement] = useState('');
  
  // Initialize with the minimal synthesized tree
  const [tree, setTree] = useState(initialMinimalTree);

  // Start with the root node active
  const [activeNodeId, setActiveNodeId] = useState(initialMinimalTree.id);

  // New function to replace the entire tree
  const updateTree = useCallback((newTree, focusNodeId = null) => {
    setTree(newTree);
    
    // Update focus if provided
    if (focusNodeId) {
      setActiveNodeId(focusNodeId);
    }
    
    // Find the highest ID in the tree to update nextId
    const findHighestId = (node) => {
      let maxId = node.id;
      
      for (const child of node.children || []) {
        const childMaxId = findHighestId(child);
        maxId = Math.max(maxId, childMaxId);
      }
      
      return maxId;
    };
    
    if (newTree) {
      const highestId = findHighestId(newTree);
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

  // Add useEffect to handle initial nextId based on initial tree
  useEffect(() => {
    const findHighestId = (node) => {
      let maxId = node.id;
      for (const child of node.children || []) {
        const childMaxId = findHighestId(child);
        maxId = Math.max(maxId, childMaxId);
      }
      return maxId;
    };
    if (tree) {
      nextId = findHighestId(tree) + 1;
    }
  }, [tree]); // Run when tree initializes

  return (
    <div className="app-container">
      {/* Remove conditional rendering for the modal */}
      {/* {showModal ? ( ... ) : ( ... )} */}
      
      <SplitPane split="vertical" minSize={200} defaultSize="30%" className="split-pane-container">
        <div className="tree-pane">
          <Tree
            node={tree} // Pass the initialized tree
            activeId={activeNodeId}
            onSelect={setActiveNodeId}
          />
        </div>

        <div className="chat-pane">
          <Chat
            tree={tree} // Pass the initialized tree
            activeNodeId={activeNodeId}
            updateTree={updateTree}
            // Pass setActiveNodeId for potential future use in Chat
            setActiveNodeId={setActiveNodeId} 
          />
        </div>
      </SplitPane>
    </div>
  );
}
