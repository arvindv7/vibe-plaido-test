export function applyDiff(tree, diffArr) {
    for (const d of diffArr) {
      if (d.op === 'add')              add(tree, d.targetId, d.node);
      else if (d.op === 'update')      update(tree, d.nodeId, d.fields);
      else if (d.op === 'delete')      remove(tree, d.nodeId);
    }
  }
  
  /* ---------- tiny recursive helpers ---------- */
  function find(node, id, parent = null) {
    if (node.id === id) return { node, parent };
    for (const c of node.children) {
      const res = find(c, id, node);
      if (res) return res;
    }
    return null;
  }
  
  function add(root, targetId, newNode) {
    const spot = find(root, targetId);
    if (spot) spot.node.children.push(newNode);
  }
  
  function update(root, nodeId, fields) {
    const spot = find(root, nodeId);
    if (spot) Object.assign(spot.node, fields);
  }
  
  function remove(root, nodeId) {
    const spot = find(root, nodeId);
    if (spot && spot.parent) {
      spot.parent.children = spot.parent.children.filter((c) => c.id !== nodeId);
    }
  }
  