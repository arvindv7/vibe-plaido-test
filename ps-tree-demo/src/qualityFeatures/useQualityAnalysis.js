/**
 * Custom hook for quality analysis: MECE validation, critique, and alternative framings.
 */

import { useState, useCallback, useRef } from 'react';
import { chatCompletion } from '../openaiClient';
import {
  buildMECEValidationMessages,
  buildCritiqueMessages,
  buildAlternativeFramingsMessages
} from './qualityPrompts';
import {
  parseQualityResponse,
  mergeMECEIntoTree,
  mergeCritiqueIntoTree,
  clearValidation,
  countIssues
} from './qualityUtils';

export function useQualityAnalysis(tree, history, updateTree) {
  const [results, setResults] = useState({
    mece: null,
    critique: null,
    alternatives: null,
    isAnalyzing: false,
    analysisType: null,
    lastAnalyzed: null,
    error: null
  });

  const [autoCheckEnabled, setAutoCheckEnabled] = useState(false);
  const debounceRef = useRef(null);
  const abortControllerRef = useRef(null);

  /**
   * Run MECE validation check.
   */
  const runMECECheck = useCallback(async (options = {}) => {
    const { silent = false } = options;

    // Cancel any in-flight request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    abortControllerRef.current = new AbortController();

    if (!silent) {
      setResults(prev => ({
        ...prev,
        isAnalyzing: true,
        analysisType: 'mece',
        error: null
      }));
    }

    try {
      const messages = buildMECEValidationMessages(tree);
      const response = await chatCompletion(messages, 'mece');
      const parsed = parseQualityResponse(response.content, 'mece');

      // Merge validation into tree
      const treeWithValidation = mergeMECEIntoTree(tree, parsed);
      updateTree(treeWithValidation);

      setResults(prev => ({
        ...prev,
        mece: parsed,
        isAnalyzing: false,
        analysisType: null,
        lastAnalyzed: new Date(),
        error: null
      }));

      return parsed;
    } catch (error) {
      if (error.name === 'AbortError') return;

      console.error('MECE check failed:', error);
      setResults(prev => ({
        ...prev,
        isAnalyzing: false,
        analysisType: null,
        error: error.message
      }));
      return null;
    }
  }, [tree, updateTree]);

  /**
   * Run critique analysis.
   */
  const runCritique = useCallback(async () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    abortControllerRef.current = new AbortController();

    setResults(prev => ({
      ...prev,
      isAnalyzing: true,
      analysisType: 'critique',
      error: null
    }));

    try {
      const messages = buildCritiqueMessages(tree, history);
      const response = await chatCompletion(messages, 'critique');
      const parsed = parseQualityResponse(response.content, 'critique');

      // Merge validation into tree
      const treeWithValidation = mergeCritiqueIntoTree(tree, parsed);
      updateTree(treeWithValidation);

      setResults(prev => ({
        ...prev,
        critique: parsed,
        isAnalyzing: false,
        analysisType: null,
        lastAnalyzed: new Date(),
        error: null
      }));

      return parsed;
    } catch (error) {
      if (error.name === 'AbortError') return;

      console.error('Critique failed:', error);
      setResults(prev => ({
        ...prev,
        isAnalyzing: false,
        analysisType: null,
        error: error.message
      }));
      return null;
    }
  }, [tree, history, updateTree]);

  /**
   * Run alternative framings analysis.
   */
  const runAlternatives = useCallback(async () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    abortControllerRef.current = new AbortController();

    setResults(prev => ({
      ...prev,
      isAnalyzing: true,
      analysisType: 'alternatives',
      error: null
    }));

    try {
      const messages = buildAlternativeFramingsMessages(tree);
      const response = await chatCompletion(messages, 'alternatives');
      const parsed = parseQualityResponse(response.content, 'alternatives');

      setResults(prev => ({
        ...prev,
        alternatives: parsed,
        isAnalyzing: false,
        analysisType: null,
        lastAnalyzed: new Date(),
        error: null
      }));

      return parsed;
    } catch (error) {
      if (error.name === 'AbortError') return;

      console.error('Alternatives generation failed:', error);
      setResults(prev => ({
        ...prev,
        isAnalyzing: false,
        analysisType: null,
        error: error.message
      }));
      return null;
    }
  }, [tree]);

  /**
   * Adopt an alternative framing, replacing the current tree.
   */
  const adoptAlternative = useCallback((alternativeId) => {
    const alt = results.alternatives?.alternatives?.find(a => a.id === alternativeId);
    if (alt?.preview_tree) {
      // Clear validation from the new tree and update
      const cleanTree = clearValidation(alt.preview_tree);
      updateTree(cleanTree, cleanTree.id);

      // Clear results since we have a new tree
      setResults(prev => ({
        ...prev,
        mece: null,
        critique: null,
        alternatives: null,
        lastAnalyzed: null
      }));

      return true;
    }
    return false;
  }, [results.alternatives, updateTree]);

  /**
   * Schedule an automatic MECE check with debouncing.
   * Only runs if autoCheckEnabled is true.
   */
  const scheduleAutoCheck = useCallback(() => {
    if (!autoCheckEnabled) return;

    // Cancel previous scheduled check
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    // Schedule new check after 1.5 seconds
    debounceRef.current = setTimeout(() => {
      runMECECheck({ silent: true });
    }, 1500);
  }, [autoCheckEnabled, runMECECheck]);

  /**
   * Clear all validation markers from the tree.
   */
  const clearAllValidation = useCallback(() => {
    const cleanTree = clearValidation(tree);
    updateTree(cleanTree);

    setResults(prev => ({
      ...prev,
      mece: null,
      critique: null,
      error: null
    }));
  }, [tree, updateTree]);

  /**
   * Toggle auto-check feature.
   */
  const toggleAutoCheck = useCallback(() => {
    setAutoCheckEnabled(prev => !prev);
  }, []);

  /**
   * Get issue count for badge display.
   */
  const issueCount = countIssues(results);

  return {
    results,
    isAnalyzing: results.isAnalyzing,
    analysisType: results.analysisType,
    error: results.error,
    issueCount,
    autoCheckEnabled,

    // Actions
    runMECECheck,
    runCritique,
    runAlternatives,
    adoptAlternative,
    scheduleAutoCheck,
    clearAllValidation,
    toggleAutoCheck
  };
}
