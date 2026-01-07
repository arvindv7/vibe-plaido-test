/**
 * Utility functions for quality analysis: JSON parsing and tree merging.
 */

/**
 * Strip markdown code blocks from LLM response.
 */
export function stripCodeBlocks(text) {
  if (!text || typeof text !== 'string') return text;

  let cleaned = text.trim();

  // Remove ```json ... ``` blocks
  cleaned = cleaned.replace(/^```json\s*\n?/i, '').replace(/\n?```$/i, '');

  // Remove ``` ... ``` blocks
  cleaned = cleaned.replace(/^```\s*\n?/, '').replace(/\n?```$/, '');

  return cleaned.trim();
}

/**
 * Parse quality response JSON with fallbacks.
 * @param {string} content - Raw LLM response content
 * @param {string} type - 'mece' | 'critique' | 'alternatives'
 * @returns {object} Parsed response or fallback
 */
export function parseQualityResponse(content, type) {
  const fallbacks = {
    mece: {
      analysis_summary: 'Unable to analyze',
      issues: [],
      is_mece_compliant: true,
      overall_score: 0
    },
    critique: {
      overall_assessment: 'Unable to critique',
      overall_score: 0,
      strengths: [],
      weak_hypotheses: [],
      logical_gaps: [],
      missing_analyses: [],
      structural_issues: []
    },
    alternatives: {
      original_framing_summary: 'Current approach',
      alternatives: [],
      recommendation: 'Unable to generate alternatives'
    }
  };

  try {
    const cleaned = stripCodeBlocks(content);

    try {
      return JSON.parse(cleaned);
    } catch (parseError) {
      // Try to extract JSON object with regex
      const jsonMatch = cleaned.match(/(\{[\s\S]*\})/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      throw parseError;
    }
  } catch (error) {
    console.error(`Failed to parse ${type} response:`, error, content);
    return fallbacks[type] || {};
  }
}

/**
 * Merge MECE validation results into tree nodes.
 * Adds validation property to affected nodes.
 * @param {object} tree - Current tree structure
 * @param {object} meceResults - Parsed MECE validation results
 * @returns {object} Tree with validation data merged in
 */
export function mergeMECEIntoTree(tree, meceResults) {
  if (!tree || !meceResults?.issues) return tree;

  // Build a map of node ID -> validation issues
  const issueMap = new Map();

  for (const issue of meceResults.issues) {
    // Add issue to parent node
    if (issue.parent_node_id) {
      if (!issueMap.has(issue.parent_node_id)) {
        issueMap.set(issue.parent_node_id, []);
      }
      issueMap.get(issue.parent_node_id).push({
        type: issue.type,
        description: issue.description,
        fix: issue.suggested_fix,
        severity: issue.severity
      });
    }

    // Also mark affected child nodes
    if (issue.affected_node_ids) {
      for (const nodeId of issue.affected_node_ids) {
        if (!issueMap.has(nodeId)) {
          issueMap.set(nodeId, []);
        }
        issueMap.get(nodeId).push({
          type: issue.type,
          description: issue.description,
          fix: issue.suggested_fix,
          severity: issue.severity,
          isAffected: true
        });
      }
    }
  }

  // Recursively apply validation to tree
  const applyValidation = (node) => {
    const nodeCopy = { ...node };

    if (issueMap.has(node.id)) {
      const issues = issueMap.get(node.id);
      const maxSeverity = issues.some(i => i.severity === 'error') ? 'error' : 'warning';
      nodeCopy.validation = {
        severity: maxSeverity,
        issues: issues
      };
    } else {
      // Clear previous validation
      delete nodeCopy.validation;
    }

    if (nodeCopy.children && nodeCopy.children.length > 0) {
      nodeCopy.children = nodeCopy.children.map(child => applyValidation(child));
    }

    return nodeCopy;
  };

  return applyValidation(tree);
}

/**
 * Merge critique results into tree nodes.
 * Marks nodes with weak hypotheses, logical gaps, etc.
 * @param {object} tree - Current tree structure
 * @param {object} critiqueResults - Parsed critique results
 * @returns {object} Tree with validation data merged in
 */
export function mergeCritiqueIntoTree(tree, critiqueResults) {
  if (!tree || !critiqueResults) return tree;

  const issueMap = new Map();

  // Process weak hypotheses
  if (critiqueResults.weak_hypotheses) {
    for (const item of critiqueResults.weak_hypotheses) {
      if (item.node_id) {
        if (!issueMap.has(item.node_id)) {
          issueMap.set(item.node_id, []);
        }
        issueMap.get(item.node_id).push({
          type: 'weak_hypothesis',
          description: item.reason,
          fix: item.improved_version,
          severity: 'warning'
        });
      }
    }
  }

  // Process logical gaps (mark the location node)
  if (critiqueResults.logical_gaps) {
    for (const item of critiqueResults.logical_gaps) {
      if (item.location_node_id) {
        if (!issueMap.has(item.location_node_id)) {
          issueMap.set(item.location_node_id, []);
        }
        issueMap.get(item.location_node_id).push({
          type: 'logical_gap',
          description: item.description,
          fix: item.suggested_addition ? `Add ${item.suggested_addition.type}: "${item.suggested_addition.text}"` : null,
          severity: 'warning'
        });
      }
    }
  }

  // Process missing analyses
  if (critiqueResults.missing_analyses) {
    for (const item of critiqueResults.missing_analyses) {
      if (item.hypothesis_node_id) {
        if (!issueMap.has(item.hypothesis_node_id)) {
          issueMap.set(item.hypothesis_node_id, []);
        }
        issueMap.get(item.hypothesis_node_id).push({
          type: 'missing_analysis',
          description: `Missing analysis for this hypothesis`,
          fix: item.suggested_analysis,
          severity: 'info'
        });
      }
    }
  }

  // Recursively apply validation
  const applyValidation = (node) => {
    const nodeCopy = { ...node };

    if (issueMap.has(node.id)) {
      const issues = issueMap.get(node.id);
      const maxSeverity = issues.some(i => i.severity === 'error')
        ? 'error'
        : issues.some(i => i.severity === 'warning')
          ? 'warning'
          : 'info';
      nodeCopy.validation = {
        severity: maxSeverity,
        issues: issues
      };
    } else {
      delete nodeCopy.validation;
    }

    if (nodeCopy.children && nodeCopy.children.length > 0) {
      nodeCopy.children = nodeCopy.children.map(child => applyValidation(child));
    }

    return nodeCopy;
  };

  return applyValidation(tree);
}

/**
 * Clear all validation data from tree nodes.
 * @param {object} tree - Tree with validation data
 * @returns {object} Tree without validation data
 */
export function clearValidation(tree) {
  if (!tree) return tree;

  const clearNode = (node) => {
    const nodeCopy = { ...node };
    delete nodeCopy.validation;

    if (nodeCopy.children && nodeCopy.children.length > 0) {
      nodeCopy.children = nodeCopy.children.map(child => clearNode(child));
    }

    return nodeCopy;
  };

  return clearNode(tree);
}

/**
 * Count total issues in quality results.
 * @param {object} results - Quality results object
 * @returns {number} Total issue count
 */
export function countIssues(results) {
  let count = 0;

  if (results?.mece?.issues) {
    count += results.mece.issues.length;
  }

  if (results?.critique) {
    count += (results.critique.weak_hypotheses?.length || 0);
    count += (results.critique.logical_gaps?.length || 0);
    count += (results.critique.missing_analyses?.length || 0);
    count += (results.critique.structural_issues?.length || 0);
  }

  return count;
}

/**
 * Find a node by ID in the tree.
 * @param {object} tree - Tree structure
 * @param {number} nodeId - Node ID to find
 * @returns {object|null} Found node or null
 */
export function findNodeById(tree, nodeId) {
  if (!tree) return null;
  if (tree.id === nodeId) return tree;

  if (tree.children) {
    for (const child of tree.children) {
      const found = findNodeById(child, nodeId);
      if (found) return found;
    }
  }

  return null;
}
