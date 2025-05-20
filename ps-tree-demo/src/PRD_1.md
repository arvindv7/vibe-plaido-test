Okay, here is a high-quality Product Requirements Document (PRD) tailored for an AI model to implement a Version 1 (v1) *frontend prototype* of the GenAI Problem-Solving Exchange. This PRD focuses on the user interface, user experience, and simulated interactions, as requested for a frontend-only v1.

---

**Product Requirements Document: GenAI Problem-Solving Exchange (v1 Frontend Prototype)**

* **Version:** 1.0
* **Date:** 2025-04-26
* **Status:** Proposed
* **Author:** AI Assistant (based on user input)
* **Goal for v1:** To create a functional frontend prototype demonstrating the core user interface, interaction patterns, and illustrative flow of the GenAI Problem-Solving Exchange. This version will simulate AI responses and state changes; no live AI integration or backend logic is required.

**1. Introduction & Purpose**

This document outlines the requirements for Version 1 (v1) of the GenAI Problem-Solving Exchange frontend prototype. The purpose of this prototype is to define, visualize, and stress-test a novel product concept that aims to deliver a live, structured, McKinsey-style problem-solving (PS) session via a unique two-pane user interface (UI). This v1 will focus specifically on implementing the UI/UX, simulating the core workflow, and allowing for initial usability testing of the interface concepts, interaction model, and the synthesis mechanic.

**2. Goals for v1 Frontend Prototype**

* Implement the core two-pane UI layout (Logic Tree + Chat).
* Visually represent all defined node types within the Logic Tree.
* Simulate the AI-led chat interaction on the Right-Hand Side (RHS).
* Demonstrate the step-by-step "Illustrative Flow" provided.
* Implement the visual representation of "Synthesis Checkpoints," including tree transformation simulation.
* Implement the visual display for metrics, timer, and cost meter (using static or dynamically changing dummy data).
* Implement the "Advanced Interaction" (right-click context menu) for node breakdown simulation.
* Provide a visual representation of the decision log and simulate the "Undo" functionality at a basic level.
* Visually represent session continuity concepts (loading state, history drawer).
* Allow for basic usability testing of the core interface and flow concepts.

**3. Target Audience (for the final product, simulated in v1)**

Professionals (e.g., consultants, business analysts, strategists, product managers) who need to structure complex problems, generate hypotheses, and define actions, benefiting from guided, rigorous methodology.

**4. Product Overview & Core Concepts (v1 Simulation)**

The v1 prototype will present a web-based application with two main vertical panes:

* **Left-Hand Side (LHS): Logic Tree Pane:** Displays the evolving problem-solving structure as a hierarchical tree. This is the visual source-of-truth.
* **Right-Hand Side (RHS): Chat & Interaction Pane:** Displays the simulated AI-driven chat, user input elements, timer, cost meter, and potentially other contextual information or controls.

Interaction primarily occurs through the RHS chat, with user responses driving simulated changes and updates to the LHS logic tree. Periodic "Synthesis Checkpoints" simulate the AI restructuring the tree for clarity. Advanced interactions are available via right-clicking nodes on the LHS.

**5. Functional Requirements (v1 Frontend Implementation)**

**5.1. Two-Pane Layout**
    * **FR-001:** The UI shall consist of two primary vertical panes, LHS and RHS.
    * **FR-002:** A draggable vertical splitter shall allow the user to resize the panes.
    * **FR-003:** Panes should behave responsively to browser window resizing.

**5.2. Left-Hand Side (LHS) - Logic Tree**
    * **FR-004:** The LHS shall display a hierarchical tree structure. Use a standard library for tree rendering (e.g., D3.js, React Flow, or similar).
    * **FR-005:** The tree shall render nodes with distinct visual identifiers (e.g., icons AND/OR consistent color-coding) for each type:
        * `Problem-Statement (PS)`
        * `Question (Q)`
        * `Hypothesis (H)`
        * `Insight (I)`
        * `Action/Task (A)`
        * `Unknown Hypothesis (UH)` - Added based on "Unsure" answers.
    * **FR-006:** Display node text clearly within or next to each node representation.
    * **FR-007:** Implement visual representation for "Ghost Nodes" (e.g., nodes with dashed borders or lower opacity) appearing under the currently active node, suggesting potential next steps (display static placeholder text like "+ Add Question" or "+ Add Hypothesis").
    * **FR-008:** Implement visual indicators on nodes for priority levels (e.g., small colored dots: 🟢 High, 🟡 Medium, 🔴 Low). These will be updated visually during simulated Synthesis.
    * **FR-009:** The currently "active" branch or node being discussed in the chat should be visually highlighted (e.g., thicker border, different background color).
    * **FR-010:** Implement node collapsing/expanding functionality (e.g., clicking a +/- icon on parent nodes).
    * **FR-011:** Ensure the tree visually adheres to schema rules (e.g., PS node is always the root, Q nodes typically follow PS or other Qs).

**5.3. Right-Hand Side (RHS) - Chat & Interaction**
    * **FR-012:** The RHS shall display a chat interface resembling common messaging applications (e.g., messages from "AI" and "User").
    * **FR-013:** Simulate AI messages appearing in the chat pane. Use predefined text based on the illustrative flow.
    * **FR-014:** Implement input mechanisms for user responses:
        * Multiple-choice options (display as clickable buttons).
        * Free-text input field with a "Send" button.
    * **FR-015:** Clicking a multiple-choice button or sending free text shall:
        * Display the user's response in the chat history.
        * Trigger the next simulated AI message.
        * Trigger simulated updates on the LHS logic tree (e.g., adding a node, changing node type, marking a node as answered). Use the Illustrative Flow (Section 6) as the script.
    * **FR-016:** Display a persistent Timer (e.g., MM:SS format). The timer should start upon session initiation and increment realistically.
    * **FR-017:** Display a persistent Cost Meter (e.g., $X.XX format). Simulate the cost increasing based on elapsed time and a predefined dummy rate (e.g., $2.00/minute).
    * **FR-018:** Implement a visual display area for Metrics & Gamification elements (can be static placeholders in v1):
        * "Value-Added Score": Display placeholder text/number.
        * "Discarded Branches": Display placeholder count.
        * "Move Counter": Increment this counter each time the user provides a response.
        * "Persona 2x2 Map": Display a static image of a 2x2 matrix.

**5.4. Synthesis Checkpoints (Simulation)**
    * **FR-019:** After a predefined number of user moves in the simulation (e.g., 5 moves), trigger a simulated Synthesis Checkpoint.
    * **FR-020:** During simulated Synthesis:
        * Display a visual indicator in the chat (e.g., "AI: Synthesizing...").
        * Apply a smooth, animated transition on the LHS tree (as suggested by Don Norman review - e.g., animated collapse/redraw).
        * Visually update the LHS tree structure to a simplified state (e.g., collapse branches to ≤ 3 levels deep, based on the Illustrative Flow).
        * Visually change node types (e.g., a `Q` node becomes an `I` node if answered).
        * Visually update priority indicators (🟢🟡🔴) on relevant nodes.
        * Visually indicate archived branches (e.g., move to a faded state or a separate "Archived" section, perhaps linked from the synthesis point).
        * Display temporary "Why this changed" badges or tooltips on affected nodes immediately after synthesis animation completes.

**5.5. Advanced Interaction (Right-Click)**
    * **FR-021:** Implement right-click functionality on nodes in the LHS logic tree.
    * **FR-022:** Right-clicking a node shall open a context menu.
    * **FR-023:** The context menu shall contain options like "Break down..." -> "Using Framework A", "Using Framework B", "Custom Breakdown". (Use placeholder framework names).
    * **FR-024:** Selecting a breakdown option shall simulate the AI generating child nodes:
        * Add predefined child nodes (based on the selected dummy template) under the right-clicked node on the LHS tree.
        * Visually simulate validation (e.g., brief animation/check mark).
        * Simulate opening a "mini-chat" (this could be a modal dialog or a temporary state change in the RHS chat) with a prompt like "AI: Reviewing generated nodes. Any refinements needed?". For v1, this mini-chat can be closed manually without further interaction.

**5.6. Handling "Unsure" Answers (Simulation)**
    * **FR-025:** If the user simulation includes an "Unsure" response (e.g., via a dedicated button or typing "Unsure"):
        * Simulate the creation of an `Unknown Hypothesis (UH)` node on the LHS tree, linked appropriately.
        * Simulate the creation of a linked `Action/Task (A)` node (e.g., "Gather data on X").
        * Simulate the AI chat responding appropriately (e.g., "Okay, I've noted that as an unknown and created a task to investigate.").

**5.7. Decision Log & Undo (Simulation)**
    * **FR-026:** Implement a visually distinct area (perhaps a collapsible panel or separate tab/view) displaying a time-stamped event ledger.
    * **FR-027:** Log key simulated events here (e.g., "User selected 'Protect Market Share'", "AI created Hypothesis node H1", "Synthesis #1 triggered").
    * **FR-028:** Implement an "Undo" button.
    * **FR-029:** Clicking "Undo" shall visually revert the *last user action* and its immediate simulated consequences on both the LHS and RHS. For v1, this can be a simple one-step undo. Synthesis checkpoints act as conceptual "save points" beyond which undo might be disabled or more complex (for v1, disable undo across synthesis points).

**5.8. Session Continuity & History (Simulation)**
    * **FR-030:** On initial prototype load, display a pre-defined, simplified tree representing the state after a hypothetical previous synthesis (e.g., ≤ 3 levels deep).
    * **FR-031:** Implement a collapsible "Session History" drawer or panel.
    * **FR-032:** Populate this drawer with static representations (e.g., text labels or small static tree images) of previous synthesis checkpoints (e.g., "Synthesis #1 - 2025-04-26 10:15", "Synthesis #2 - 2025-04-26 10:30"). Clicking these might show a static image or do nothing in v1.

**6. Illustrative Flow (v1 Simulation Script)**

This flow *must* be demonstrable in the v1 frontend prototype. Simulate AI prompts and user choices triggering the corresponding UI updates as per the functional requirements.

1.  **Launch:** Prototype loads, showing a minimal synthesized tree (FR-030). RHS shows an initial input field. User types "Air Canada vs Porter price cuts" and hits Send (FR-014).
    * *UI Update:* LHS root node `PS: Air Canada vs Porter price cuts` created. RHS shows user message and simulates AI response: "Okay, let's break that down. What is the primary objective?" followed by multiple-choice buttons (FR-014).
2.  **Goal Clarification:** User clicks button: "Protect market share."
    * *UI Update:* LHS adds `Q: Primary Objective?` under PS, then `I: Protect Market Share` under Q. RHS shows user selection, simulates AI response: "Got it. Which customer segment is most critical?" + multiple choice buttons.
3.  **Segment Selection:** User clicks button: "Business frequent-flyer."
    * *UI Update:* LHS adds `Q: Critical Segment?` -> `I: Business Frequent-Flyer`. RHS shows selection, simulates AI: "How should we respond?" + buttons.
4.  **Response Options:** User clicks "Match fares," then clicks "Enhance loyalty."
    * *UI Update:* LHS adds `Q: Response Options?` -> `H: Match Fares` and `H: Enhance Loyalty`. RHS shows selections, simulates AI: "How will we measure success for protecting share in this segment?" + buttons/free text.
5.  **Success Metric:** User clicks button: "Yield delta vs 2024."
    * *UI Update:* LHS adds `Q: Success Metric?` -> `I: Yield delta vs 2024`. RHS shows selection, simulates AI: "Okay. To track that, we'll need data. I'll create a task."
6.  **Task Creation:** AI simulation.
    * *UI Update:* LHS adds `A: Pull yield data (Biz FF, vs 2024)` linked appropriately. RHS shows AI confirmation message. Move Counter = 5 (or threshold).
7.  **SYNTHESIS #1:** Triggered automatically (FR-019).
    * *UI Update:* RHS shows "Synthesizing..." (FR-020). LHS performs animated collapse/redraw (FR-020). Final tree might look like: `PS -> I: Protect Biz FF Share -> H: Match Fares (🟢)`, `H: Enhance Loyalty (🟡)`, `A: Pull Yield Data (🔴)`. Node types may change (Q->I), priorities assigned visually (FR-008), previous detailed steps visually collapsed/archived (FR-020). "Why this changed" badges appear temporarily (FR-020). RHS simulates AI: "Synthesis complete. Let's deep dive on 'Match fares'. What are the key constraints?" + input.
8.  **Deep Dive:** Simulate 2-3 more user interactions (e.g., user provides constraint, AI asks follow-up).
    * *UI Update:* LHS adds new Q/H nodes under `H: Match Fares`. RHS chat progresses.
9.  **SYNTHESIS #2:** Triggered automatically.
    * *UI Update:* Similar to Synthesis #1. RHS simulates AI: "Okay, I've prepared a summary." (Simulate generation - maybe display a static "Thought-sheet" image or text block). Previous tree state visually archived (FR-020).

**7. User Interface (UI) / User Experience (UX) Design**

* **UX-001:** **Clarity & Intuitiveness:** The two-pane relationship must be clear. User actions on RHS should have obvious, immediate visual consequences on LHS.
* **UX-002:** **Progressive Disclosure:** Keep the interface clean. Reveal complexity contextually (e.g., right-click menu, node details on hover/click).
* **UX-003:** **Low Cognitive Load:** Synthesis should simplify, not confuse. Animations (FR-020) and explanations ("Why this changed" - FR-020) are crucial.
* **UX-004:** **Visual Style:** Clean, professional, minimalist aesthetic ("McKinsey-style"). Use clear typography, sufficient white space, and a limited, purposeful color palette. Define specific icons/colors for node types and priorities.
* **UX-005:** **Feedback:** Provide immediate visual feedback for all interactions (button clicks, node selection, drag events, simulated AI processing).
* **UX-006:** **Consistency:** UI elements and interaction patterns should be consistent throughout the application.

**8. Non-Functional Requirements (v1 Frontend)**

* **NFR-001:** **Responsiveness:** The UI must remain responsive during all simulated operations and animations. No frozen interface.
* **NFR-002:** **Usability:** The prototype should be usable enough for basic hallway testing to gather feedback on the core concepts.
* **NFR-003:** **Browser Compatibility:** Must function correctly on the latest versions of major browsers (Chrome, Firefox, Safari, Edge).

**9. Out of Scope for v1 Frontend Prototype**

* Real GenAI model integration or API calls.
* Actual natural language processing or understanding.
* Real-time collaborative features.
* User accounts, authentication, or persistent storage (state is lost on refresh, except for the initial simulated load state).
* Backend implementation for billing, scoring logic, data analysis, or task management.
* Complex state management beyond supporting the visual simulation.
* Implementation of the actual logic behind question generation funnels or MECE validation (simulate the results only).
* Full accessibility compliance (consider basics like contrast).

**10. Success Metrics for v1 Prototype**

* Successful implementation and demonstration of all functional requirements (FR) listed.
* Ability to smoothly execute the full "Illustrative Flow" (Section 6) within the prototype.
* Positive qualitative feedback from internal reviews or initial hallway usability tests regarding the clarity of the UI, the intuitiveness of the interaction model, and the perceived value of the synthesis mechanic.
* Demonstration of the core UI components (tree, chat, meters, menus) visually representing the required states.

**11. Release Criteria for v1 Frontend Prototype**

* All Functional Requirements (Section 5) related to UI implementation and simulation are met.
* The Illustrative Flow (Section 6) is fully demonstrable without errors or significant visual glitches.
* Basic Non-Functional Requirements (Section 8) are met (UI is responsive, basic usability).
* Code is reviewable and adheres to basic frontend best practices.

---