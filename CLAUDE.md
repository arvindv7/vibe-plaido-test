# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

GenAI Problem-Solving Exchange - A two-pane web application for McKinsey-style structured problem solving. The left pane displays an interactive logic tree, while the right pane provides an AI-powered chat interface that guides users through problem decomposition.

## Development Commands

All commands run from `ps-tree-demo/`:

```bash
cd ps-tree-demo
npm install           # Install dependencies
npm run dev           # Start Vite dev server (hot reload)
npm run build         # Production build
npm run lint          # ESLint
npm run preview       # Preview production build
npx vitest            # Run tests
npx vitest --ui       # Run tests with UI
```

## Environment Setup

Create `ps-tree-demo/.env` with:
```
VITE_OPENAI_API_KEY=your-api-key-here
```

## Architecture

### Core Components

**App.jsx** - Main container managing:
- Tree state (hierarchical node structure)
- Active node selection
- Split-pane layout using `react-split-pane`
- Node CRUD operations passed down to children

**Tree.jsx** - Recursive tree renderer:
- Node types: PS (Problem Statement), Q (Question), H (Hypothesis), I (Insight), A (Action/Task), UH (Unknown Hypothesis)
- Visual indicators via `react-icons/bs`
- Inline editing, collapse/expand, context actions
- Status highlighting for new/modified nodes

**Chat.jsx** - AI chat interface:
- Dual LLM calls per user message: one for tree updates, one for chat response
- Voice input via `react-speech-recognition` (Web Speech API)
- Fuzzy option matching with `fuse.js` for voice commands
- Handles multi-select and single-select option formats

**NodeDetailsPanel.jsx** - Details editor for selected tree node

### Quality Analysis Features

**QualityToolbar.jsx** - Manual triggers for AI quality checks:
- MECE Check - Validates Mutually Exclusive, Collectively Exhaustive structure
- Critique - AI challenges hypotheses and finds logical gaps
- Reframe - Generates alternative problem framings
- Auto-check toggle - Enables automatic MECE validation after tree changes

**QualityPanel.jsx** - Slide-in panel showing analysis results:
- Tabbed interface (MECE / Critique / Alternatives)
- Clickable links to jump to affected nodes
- Alternative framings with preview and "Adopt" option

**qualityFeatures/** - Quality analysis logic:
- `qualityPrompts.js` - System prompts for MECE, Critique, Alternatives
- `qualityUtils.js` - JSON parsing, tree validation merging
- `useQualityAnalysis.js` - Custom hook managing quality state and LLM calls

Tree nodes gain a `validation` property when issues are found:
```javascript
validation: {
  severity: 'error' | 'warning' | 'info',
  issues: [{ type, description, fix }]
}
```

### LLM Integration

**openaiClient.js** - OpenAI API wrapper:
- Uses `gpt-4.1-mini` by default (toggle `USE_THINKING_MODEL` for `o4-mini`)
- API key from `VITE_OPENAI_API_KEY` env var
- Runs client-side with `dangerouslyAllowBrowser: true`

**prompts.js** - System prompts and message builders:
- `buildTreeMessages()` - Generates prompt for tree structure updates (JSON output)
- `buildChatMessages()` - Generates prompt for conversational responses (JSON with `assistant_message`, `options`, `allow_multiple`)

### Data Flow

1. User sends message (text or voice) in Chat
2. `askLLM()` makes two sequential API calls:
   - Tree update call → parses JSON → calls `updateTree()`
   - Chat response call → parses JSON → updates message history
3. Tree component re-renders with new structure
4. Status flags (`new`, `modified`) auto-clear after 3 seconds

### Tree Node Schema

```javascript
{
  id: number,
  type: 'PS' | 'Q' | 'H' | 'I' | 'A' | 'UH',
  text: string,
  details: string,          // optional extended content
  children: TreeNode[],
  priority: 'high' | 'medium' | 'low',  // optional
  status: 'new' | 'modified',           // temporary, auto-cleared
  focus: boolean                        // temporary, for auto-focus
}
```

### Key Dependencies

- `react` 19, `vite` 6 - Core framework
- `react-split-pane` - Resizable two-pane layout
- `openai` - LLM API client
- `react-speech-recognition` - Voice input (Chrome/Edge only)
- `fuse.js` - Fuzzy search for voice command matching
- `classnames` - Conditional CSS classes
- `vitest` + `jsdom` - Testing

## PRD Reference

Detailed requirements in `ps-tree-demo/src/PRD_1.md` and `PRD_1.1.md` covering:
- Two-pane UI requirements
- Node types and visual indicators
- Synthesis checkpoint behavior
- Voice input specifications
- Illustrative flow for simulation
