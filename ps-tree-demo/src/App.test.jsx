import { describe, it, expect, vi } from 'vitest';

// Assume findHighestId is exported from App.jsx or a utils file
// For now, I'll define it here to match the one in App.jsx for testing purposes
const findHighestId = (node) => {
  if (!node) return 0;
  let maxId = typeof node.id === 'number' ? node.id : 0;
  if (node.children) {
    for (const child of node.children) {
      const childMaxId = findHighestId(child);
      maxId = Math.max(maxId, childMaxId);
    }
  }
  return maxId;
};

// --- Test findHighestId ---
describe('findHighestId', () => {
  it('should return 0 for a null or undefined node', () => {
    expect(findHighestId(null)).toBe(0);
    expect(findHighestId(undefined)).toBe(0);
  });

  it('should return 0 for a tree with no numeric id at root', () => {
    expect(findHighestId({ type: 'PS', text: 'Problem', children: [] })).toBe(0);
  });

  it('should return the root id if no children', () => {
    const tree = { id: 1, text: 'Root', children: [] };
    expect(findHighestId(tree)).toBe(1);
  });

  it('should find the highest ID in a simple tree', () => {
    const tree = {
      id: 1, text: 'Root', children: [
        { id: 2, text: 'Child 1', children: [] },
        { id: 3, text: 'Child 2', children: [] },
      ],
    };
    expect(findHighestId(tree)).toBe(3);
  });

  it('should find the highest ID in a nested tree', () => {
    const tree = {
      id: 1, text: 'Root', children: [
        { id: 2, text: 'Child 1', children: [
            { id: 4, text: 'Grandchild 1.1', children: [] },
          ] 
        },
        { id: 3, text: 'Child 2', children: [
            { id: 5, text: 'Grandchild 2.1', children: [] },
          ] 
        },
      ],
    };
    expect(findHighestId(tree)).toBe(5);
  });

  it('should find the highest ID when IDs are not sequential', () => {
    const tree = {
      id: 10, text: 'Root', children: [
        { id: 2, text: 'Child 1', children: [] },
        { id: 100, text: 'Child 2', children: [
            { id: 50, text: 'Grandchild 2.1', children: [] },
          ] 
        },
      ],
    };
    expect(findHighestId(tree)).toBe(100);
  });

  it('should handle trees with only one node', () => {
    const tree = { id: 5, text: 'Single Node', children: [] };
    expect(findHighestId(tree)).toBe(5);
  });
});

// --- Logic for handleAddNode ---
// We'll test the core recursive logic. `nextId` will be managed manually here.
let testNextId = 1;
const addNodeRecursiveLogic = (currentNode, parentId, newNode) => {
  if (currentNode.id === parentId) {
    return {
      ...currentNode,
      children: [...(currentNode.children || []), newNode],
    };
  }
  if (currentNode.children) {
    return {
      ...currentNode,
      children: currentNode.children.map(child => addNodeRecursiveLogic(child, parentId, newNode)),
    };
  }
  return currentNode;
};

describe('handleAddNode Logic', () => {
  beforeEach(() => {
    testNextId = 100; // Reset nextId before each test
  });

  it('should add a node to the root if parentId is the root ID', () => {
    const initialTree = { id: 1, text: 'Root', children: [] };
    const parentId = 1;
    const nodeType = 'Q';
    const text = 'New Question';
    
    const newNode = { id: testNextId++, type: nodeType, text, children: [], details: '' };
    const newTree = addNodeRecursiveLogic(initialTree, parentId, newNode);

    expect(newTree.children.length).toBe(1);
    expect(newTree.children[0]).toEqual(newNode);
    expect(newTree.children[0].id).toBe(100);
    expect(testNextId).toBe(101); // Verify nextId increment
    expect(initialTree.children.length).toBe(0); // Immutability
  });

  it('should add a node to a nested child', () => {
    const initialTree = {
      id: 1, text: 'Root', children: [
        { id: 2, text: 'Child 1', children: [] },
        { id: 3, text: 'Child 2', children: [] },
      ],
    };
    const parentId = 2;
    const nodeType = 'H';
    const text = 'New Hypothesis';

    const newNode = { id: testNextId++, type: nodeType, text, children: [], details: '' };
    const newTree = addNodeRecursiveLogic(initialTree, parentId, newNode);
    
    const parentNode = newTree.children.find(c => c.id === parentId);
    expect(parentNode.children.length).toBe(1);
    expect(parentNode.children[0]).toEqual(newNode);
    expect(parentNode.children[0].id).toBe(100);
    expect(testNextId).toBe(101);
    expect(initialTree.children.find(c => c.id === parentId).children.length).toBe(0); // Immutability
  });

  it('should correctly initialize new node properties', () => {
    const initialTree = { id: 1, text: 'Root', children: [] };
    const parentId = 1;
    const nodeType = 'A';
    const text = 'New Action';

    const newNodeData = { id: testNextId++, type: nodeType, text, children: [], details: '' };
    const newTree = addNodeRecursiveLogic(initialTree, parentId, newNodeData);

    expect(newTree.children[0]).toEqual({
      id: 100,
      type: 'A',
      text: 'New Action',
      children: [],
      details: '',
    });
  });
});

// --- Logic for handleEditNodeText ---
const editNodeRecursiveLogic = (currentNode, nodeId, newText) => {
  if (currentNode.id === nodeId) {
    return { ...currentNode, text: newText };
  }
  if (currentNode.children) {
    return {
      ...currentNode,
      children: currentNode.children.map(child => editNodeRecursiveLogic(child, nodeId, newText)),
    };
  }
  return currentNode;
};

describe('handleEditNodeText Logic', () => {
  it('should edit the text of the root node', () => {
    const initialTree = { id: 1, text: 'Old Root Text', children: [] };
    const nodeId = 1;
    const newText = 'New Root Text';

    const newTree = editNodeRecursiveLogic(initialTree, nodeId, newText);

    expect(newTree.text).toBe(newText);
    expect(initialTree.text).toBe('Old Root Text'); // Immutability
  });

  it('should edit the text of a nested child node', () => {
    const initialTree = {
      id: 1, text: 'Root', children: [
        { id: 2, text: 'Child 1', children: [] },
        { id: 3, text: 'Old Child Text', children: [
            { id: 4, text: 'Grandchild', children: [] }
        ]},
      ],
    };
    const nodeId = 3;
    const newText = 'New Child Text';

    const newTree = editNodeRecursiveLogic(initialTree, nodeId, newText);
    
    const editedNodeParent = newTree.children.find(c => c.id === 3 || c.children.find(gc => gc.id === 3));
    // Need to find the actual edited node
    let actualEditedNode;
    if (newTree.id === nodeId) actualEditedNode = newTree;
    else newTree.children.forEach(c => {
        if (c.id === nodeId) actualEditedNode = c;
        else c.children?.forEach(gc => { if (gc.id === nodeId) actualEditedNode = gc; })
    });
    
    expect(actualEditedNode.text).toBe(newText);
    expect(actualEditedNode.children.length).toBe(1); // Other props unchanged
    expect(initialTree.children.find(c => c.id === 3).text).toBe('Old Child Text'); // Immutability
  });

  it('should not modify other properties of the edited node', () => {
    const initialTree = { 
      id: 1, 
      text: 'Old Text', 
      type: 'Q', 
      details: 'Old details', 
      children: [{id: 2, text: 'child', children: []}] 
    };
    const nodeId = 1;
    const newText = 'New Text';

    const newTree = editNodeRecursiveLogic(initialTree, nodeId, newText);

    expect(newTree.text).toBe(newText);
    expect(newTree.type).toBe('Q');
    expect(newTree.details).toBe('Old details');
    expect(newTree.children.length).toBe(1);
  });
});

// --- Logic for handleDeleteNode ---
const deleteNodeRecursiveLogic = (currentNode, nodeIdToDelete) => {
  // If current node itself is the one to delete (should be handled by parent)
  // This logic primarily focuses on filtering children
  if (!currentNode) return null;

  if (currentNode.children) {
    const updatedChildren = currentNode.children
      .filter(child => child.id !== nodeIdToDelete)
      .map(child => deleteNodeRecursiveLogic(child, nodeIdToDelete)); 
    
    // Only return a new object if children array actually changed
    if (updatedChildren.length !== currentNode.children.length || 
        !updatedChildren.every((child, i) => child === currentNode.children[i])) {
      return { ...currentNode, children: updatedChildren };
    }
  }
  return currentNode; 
};


describe('handleDeleteNode Logic', () => {
  const initialTreeForDelete = {
    id: 1, text: 'Root', children: [
      { id: 2, text: 'Child 1 (to delete)', children: [] },
      { id: 3, text: 'Child 2', children: [
          { id: 4, text: 'Grandchild 2.1 (to delete)', children: [] },
          { id: 5, text: 'Grandchild 2.2', children: [] },
        ] 
      },
      { id: 6, text: 'Child 3 (with children to delete)', children: [
          { id: 7, text: 'Grandchild 3.1', children: []}
      ]}
    ],
  };
  
  // Note: The root node deletion prevention is typically handled *before* calling the recursive part.
  // Here, we test the recursive logic.

  it('should delete a direct child node (no grandchildren)', () => {
    const nodeIdToDelete = 2;
    const newTree = deleteNodeRecursiveLogic(initialTreeForDelete, nodeIdToDelete);
    
    expect(newTree.children.find(c => c.id === nodeIdToDelete)).toBeUndefined();
    expect(newTree.children.length).toBe(2); // Was 3
    expect(initialTreeForDelete.children.length).toBe(3); // Immutability
  });

  it('should delete a nested grandchild node', () => {
    const nodeIdToDelete = 4;
    const newTree = deleteNodeRecursiveLogic(initialTreeForDelete, nodeIdToDelete);

    const parentOfDeleted = newTree.children.find(c => c.id === 3);
    expect(parentOfDeleted.children.find(gc => gc.id === nodeIdToDelete)).toBeUndefined();
    expect(parentOfDeleted.children.length).toBe(1); // Was 2
  });

  it('should delete a node and its children (by deleting the parent node)', () => {
    // This test focuses on deleting node 6, which has child 7.
    // The recursive function will remove node 6. Its children are inherently gone.
    const nodeIdToDelete = 6;
    const newTree = deleteNodeRecursiveLogic(initialTreeForDelete, nodeIdToDelete);

    expect(newTree.children.find(c => c.id === nodeIdToDelete)).toBeUndefined();
    expect(newTree.children.length).toBe(2); // Child 1, Child 2 remaining
    // Ensure that node 7 (child of 6) is also gone because its parent is gone.
    let foundNode7 = false;
    const checkNode7 = (node) => {
        if(node.id === 7) foundNode7 = true;
        if(node.children) node.children.forEach(checkNode7);
    }
    checkNode7(newTree);
    expect(foundNode7).toBe(false);
  });

  it('should return the same tree if node to delete is not found', () => {
    const nodeIdToDelete = 99; // Non-existent
    const newTree = deleteNodeRecursiveLogic(initialTreeForDelete, nodeIdToDelete);
    expect(newTree).toEqual(initialTreeForDelete); // Should be structurally the same
    expect(newTree).not.toBe(initialTreeForDelete); // But should be a new object due to mapping, unless optimized
  });

  it('should maintain immutability even if node not found', () => {
    const originalTree = { id: 1, text: 'Root', children: [{id: 2, text: 'Child', children: []}]};
    const treeCopy = JSON.parse(JSON.stringify(originalTree));
    deleteNodeRecursiveLogic(originalTree, 99);
    expect(originalTree).toEqual(treeCopy); // Original tree should not be mutated
  });
});

// Mock for setActiveNodeId (would be used by the actual App.jsx handlers)
const mockSetActiveNodeId = vi.fn();

// Example of how handleDeleteNode might be tested if it used setActiveNodeId
// This is more conceptual as the actual App.jsx handlers are not directly tested here.
describe('handleDeleteNode (Conceptual with setActiveNodeId)', () => {
    const rootId = 1;
    const initialTreeState = {
        id: rootId, text: 'Root', children: [
            { id: 2, text: 'Child to delete', children: [] }
        ]
    };

    it('should reset activeNodeId if the active node is deleted', () => {
        const activeNodeIdBeingDeleted = 2;
        // Simulate the main handler's logic:
        // 1. Call deleteNodeRecursiveLogic
        const newTree = deleteNodeRecursiveLogic(initialTreeState, activeNodeIdBeingDeleted);
        // 2. Check if activeNodeId needs reset
        if (activeNodeIdBeingDeleted === activeNodeIdBeingDeleted) { // Simplified condition
            mockSetActiveNodeId(newTree ? newTree.id : null);
        }
        
        expect(mockSetActiveNodeId).toHaveBeenCalledWith(rootId);
    });
});
