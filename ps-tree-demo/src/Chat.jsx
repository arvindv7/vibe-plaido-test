import { useState, useEffect, useCallback } from 'react';
import { chatCompletion } from './openaiClient';
import { buildChatMessages, buildTreeMessages } from './prompts';
import SpeechRecognition, { useSpeechRecognition } from 'react-speech-recognition';
import Fuse from 'fuse.js';
import './ChatStyles.css'; // Import CSS

// Simple SVG Icon Components
const MicIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24"><path fill="none" d="M0 0h24v24H0z" /><path d="M12 14c1.66 0 2.99-1.34 2.99-3L15 5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.3-3c0 3-2.54 5.1-5.3 5.1S6.7 14 6.7 11H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c3.28-.48 6-3.3 6-6.72h-1.7z" /></svg>
);

const ListeningIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24"><path fill="none" d="M0 0h24v24H0z" /><path d="M12 14c1.66 0 2.99-1.34 2.99-3L15 5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.3-3c0 3-2.54 5.1-5.3 5.1S6.7 14 6.7 11H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c3.28-.48 6-3.3 6-6.72h-1.7z" /><path d="M19.1 11h-1.4c0 2.6-1.9 4.7-4.3 5.1V18h-2v-1.9c-2.4-.4-4.3-2.5-4.3-5.1H5.7c0 3.1 2.3 5.6 5.3 6v2h2v-2c3-.4 5.3-2.9 5.3-6z" opacity=".6" /></svg>
);

// Helper function to clean markdown code blocks
function stripCodeBlocks(text) {
  // Case 1: Text wrapped in ```json ... ``` blocks
  let cleaned = text.replace(/^```json\s*\n|\n```$/g, '');

  // Case 2: Text wrapped in ``` ... ``` blocks
  cleaned = cleaned.replace(/^```\s*\n|\n```$/g, '');

  // Case 3: JSON with a prefix like "```json" but no closing fence
  if (cleaned.startsWith('```json')) {
    cleaned = cleaned.substring(7).trim();
  }

  // Case 4: JSON with a prefix like "```" but no closing fence
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.substring(3).trim();
  }

  return cleaned;
}

export default function Chat({ tree, updateTree, setActiveNodeId, onHistoryChange, scheduleAutoCheck }) {
  const [history, setHistory] = useState([]);   // [{role:'assistant',content:'…'}, …]
  const [messages, setMessages] = useState([]);   // bubbles for UI
  const [pending, setPending] = useState(null); // current bot question JSON
  const [error, setError] = useState(null);     // track error state
  const [currentInput, setCurrentInput] = useState('');

  const {
    transcript,
    listening,
    resetTranscript,
    browserSupportsSpeechRecognition,
    isMicrophoneAvailable
  } = useSpeechRecognition();

  const fuse = new Fuse([], {
    includeScore: true,
    keys: ['label'],
    threshold: 0.3,
  });

  // Added: Handler for the unified input bar's send action
  // Moved this definition *before* the useEffect that uses it
  const handleSend = useCallback(async (inputText) => {
    const textToSend = (inputText || currentInput).trim();
    if (textToSend) {
      await onUserSend(textToSend); // Assuming onUserSend is defined or passed correctly
      setCurrentInput('');
      resetTranscript(); // Clear transcript after sending via text too
    }
  }, [currentInput, onUserSend, resetTranscript]); // Make sure onUserSend is stable or included if needed

  // Effect to add initial bot message on component mount
  useEffect(() => {
    // Only add initial message if messages array is empty
    if (messages.length === 0) {
      const initialBotMessage = {
        sender: 'bot',
        text: 'What problem would you like to solve?',
        options: [] // Initially allow free text input
      };
      setMessages([initialBotMessage]);
      setHistory([{ role: 'assistant', content: initialBotMessage.text }]);
    }
    // We only want this effect to run once on mount, hence the empty dependency array
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Notify parent when history changes (for quality analysis)
  useEffect(() => {
    if (onHistoryChange && history.length > 0) {
      onHistoryChange(history);
    }
  }, [history, onHistoryChange]);

  // Added: Effect to update input field with transcript (FR-093)
  useEffect(() => {
    if (transcript) {
      setCurrentInput(transcript); // Update input as user speaks
    }
  }, [transcript]);

  // Added: Effect to handle final transcript and option matching (FR-015-REV, FR-094)
  useEffect(() => {
    // Only act when listening stops and there is a final transcript
    if (!listening && transcript) {
      const finalTranscript = transcript.trim();
      resetTranscript(); // Clear transcript state for next use

      // Find the latest bot message with options
      const lastMessage = messages[messages.length - 1];
      const options = (lastMessage?.sender === 'bot' && Array.isArray(lastMessage.options) && lastMessage.options.length > 0) ? lastMessage.options : null;
      const isMultiSelect = lastMessage?.allow_multiple === true;

      let matchFound = false;
      if (options && !isMultiSelect && options.length <= 6) { // Only match for single-select, <= 6 options (FR-094)
        // Update Fuse.js options list
        fuse.setCollection(options.map(opt => ({ label: opt }))); // Assuming options are strings

        // Perform fuzzy search
        const results = fuse.search(finalTranscript);
        console.log('Fuse results:', results);

        // Check for a single, high-confidence match (FR-094)
        // Fuse.js score is 0 for perfect match, 1 for worst. Threshold 0.3 is quite permissive.
        // The PRD asks for Jaro-Winkler >= 0.85. This might need tuning or a different library.
        if (results.length === 1 && results[0].score <= 0.3) { // Use score, lower is better
          const matchedOption = results[0].item.label;
          console.log('Matched option via voice:', matchedOption);
          onUserSend(matchedOption); // Simulate clicking the button
          setCurrentInput(''); // Clear input
          matchFound = true;
        }
      }

      // If no suitable option match, send the transcript as text
      if (!matchFound && finalTranscript) {
        handleSend(finalTranscript); // Use handleSend to also clear input
      } else if (!finalTranscript) {
        // If listening stops with no transcript (e.g., quick click), just clear input
        setCurrentInput('');
      }
    }
    // Dependencies: listening changes trigger this check. Include others needed inside.
  }, [listening, transcript, messages, fuse, onUserSend, handleSend, resetTranscript]);

  /* -------- handlers -------- */

  // Added: Microphone interaction handlers (FR-092, FR-097)
  const handleMicDown = useCallback(() => {
    if (!isMicrophoneAvailable) {
      // Maybe show a more persistent message?
      console.warn('Microphone permission not granted or mic not available.');
      // Request permission if needed (browser handles this on startListening)
      // We could add a specific permission request button if desired.
      return;
    }
    resetTranscript(); // Clear previous transcript
    setCurrentInput(''); // Clear text input
    SpeechRecognition.startListening({
      continuous: false, // Stop automatically on pause/silence (adjust timeout via browser settings or API if possible)
      // language: 'en-US', // Optional: specify language
    });
  }, [resetTranscript, isMicrophoneAvailable]);

  const handleMicUp = useCallback(() => {
    SpeechRecognition.stopListening();
    // The useEffect listening hook will handle the result
  }, []);

  // Added: Toggle microphone listening on click
  const handleMicClick = useCallback(() => {
    if (listening) {
      handleMicUp(); // Already listening, so stop
    } else {
      handleMicDown(); // Not listening, so start
    }
  }, [listening, handleMicDown, handleMicUp]);

  async function askLLM(userReply) {
    setPending('loading');
    setError(null);

    try {
      // Existing tree check
      if (!tree || !tree.id || !tree.type) { // Removed children check as initial tree might be empty
        throw new Error("Invalid tree structure");
      }

      // --- Handling the VERY FIRST user message (Problem Statement) --- 
      let isFirstUserMessage = history.length === 1 && history[0].role === 'assistant';
      let currentTree = tree;
      let currentHistory = [...history];

      // --- Format User Reply --- 
      let userReplyString = '';
      if (Array.isArray(userReply)) {
        userReplyString = userReply.join(', ');
      } else {
        userReplyString = userReply;
      }

      // Add user message to history and UI (use the formatted string for history)
      currentHistory.push({ role: 'user', content: userReplyString });
      setHistory(currentHistory);
      // Show user message in UI (keep original format for display if needed, or use string)
      // Using the string version for simplicity here 
      setMessages((m) => [...m, { sender: 'user', text: userReplyString }]);

      if (isFirstUserMessage) {
        // If it's the first message, update the root node text directly
        const newRootNode = { ...currentTree, text: userReplyString, id: 1 }; // Use string
        currentTree = newRootNode;
        // Update the tree in the UI immediately
        updateTree(currentTree, currentTree.id);
        setActiveNodeId(currentTree.id); // Ensure root is active
      }
      // --- End First Message Handling --- 

      // STEP 1: Update the tree structure (This will be skipped for the first message)
      let treeData = { tree: currentTree }; // Start with the potentially updated tree
      if (!isFirstUserMessage) {
        // Pass the formatted string to prompt builders
        const treeMessages = buildTreeMessages(currentTree, currentHistory, userReplyString);
        const treeResponse = await chatCompletion(treeMessages, 'tree');

        try {
          // Clean the response before parsing
          const cleanedTreeContent = stripCodeBlocks(treeResponse.content);
          console.log("Original tree response:", treeResponse.content);
          console.log("Cleaned tree response:", cleanedTreeContent);

          try {
            treeData = JSON.parse(cleanedTreeContent);
          } catch (parseError) {
            console.error("Tree JSON parse error:", parseError);
            // If the first cleaning attempt failed, try more aggressive cleaning
            const jsonMatch = cleanedTreeContent.match(/(\{[\s\S]*\})/);
            if (jsonMatch) {
              const extractedJson = jsonMatch[0];
              console.log("Extracted tree JSON:", extractedJson);
              treeData = JSON.parse(extractedJson);
            } else {
              throw parseError;
            }
          }

          if (!treeData || typeof treeData !== 'object') {
            throw new Error("Invalid tree JSON response from API");
          }
        } catch (e) {
          console.error("Failed to parse tree response:", e, treeResponse.content);
          // Use current tree as fallback if parsing fails
          treeData = { tree: currentTree };
        }
      }

      // Update the tree state (potentially with focus)
      let focusNodeId = null;
      if (treeData.tree) {
        // Find the node with focus property set to true
        const findFocusNode = (node) => {
          if (node.focus) {
            return node.id;
          }

          for (const child of node.children || []) {
            const focusId = findFocusNode(child);
            if (focusId) return focusId;
          }

          return null;
        };

        // Get focus ID, if any
        focusNodeId = findFocusNode(treeData.tree);

        // Update the tree
        updateTree(treeData.tree, focusNodeId);
        // Keep track of the updated tree for the chat step
        currentTree = treeData.tree;

        // Schedule auto quality check if enabled
        if (scheduleAutoCheck) {
          scheduleAutoCheck();
        }
      } else {
        console.warn("Received invalid tree format:", treeData);
        // If tree update failed, ensure currentTree reflects the tree before the failed update
        // This might already be correct due to the fallback in the catch block above
        // but double-checking can prevent issues.
        currentTree = tree;
      }

      // STEP 2: Generate chat response based on the (potentially updated) tree
      // Pass the formatted string to prompt builders
      const chatMessages = buildChatMessages(currentTree, currentHistory, userReplyString);
      const chatResponse = await chatCompletion(chatMessages, 'chat');

      let chatData;
      try {
        if (typeof chatResponse.content !== 'string') {
          throw new Error("Invalid chat response format from API");
        }

        // Clean the response before parsing
        const cleanedChatContent = stripCodeBlocks(chatResponse.content);
        console.log("Original chat response:", chatResponse.content);
        console.log("Cleaned chat response:", cleanedChatContent);

        try {
          chatData = JSON.parse(cleanedChatContent);
        } catch (parseError) {
          console.error("Chat JSON parse error:", parseError);
          // If the first cleaning attempt failed, try more aggressive cleaning
          const jsonMatch = cleanedChatContent.match(/(\{[\s\S]*\})/);
          if (jsonMatch) {
            const extractedJson = jsonMatch[0];
            console.log("Extracted chat JSON:", extractedJson);
            chatData = JSON.parse(extractedJson);
          } else {
            throw parseError;
          }
        }

        if (!chatData || typeof chatData !== 'object') {
          throw new Error("Invalid chat JSON response from API");
        }
      } catch (e) {
        console.error("Failed to parse chat response:", e, chatResponse.content);
        chatData = {
          assistant_message: "I received an invalid response format. Let's try again.",
          options: []
        };
      }

      const { assistant_message, options = [] } = chatData;
      const assistantMessage = assistant_message || "No message received";

      // Add assistant message to chat history
      setHistory((h) => [...h, { role: 'assistant', content: assistantMessage }]);

      // Add to chat UI
      setMessages((m) => [...m, {
        sender: 'bot',
        text: assistantMessage,
        options: Array.isArray(options) ? options : [],
        allow_multiple: chatData.allow_multiple === true
      }]);

    } catch (error) {
      console.error("Error in chat completion:", error);
      setError(error.message);
      setMessages((m) => [...m, {
        sender: 'bot',
        text: `Error: ${error.message}. Please try again or refresh the page.`,
        options: []
      }]);
    } finally {
      setPending(null);
    }
  }

  async function onUserSend(text) {
    await askLLM(text);
  }

  /* -------- render -------- */
  return (
    <div className="chat-container">
      {/* Metrics Header */}
      <div className="chat-header">
        <div className="metrics-left">
          <span>Timer: 00:00</span>
          <span>Cost: $0.00</span>
        </div>
        <div className="metrics-right">
          {/* Static placeholders for v1 */}
          <span>Value-Added: N/A</span>
          <span>Discards: 0</span>
          <span>Moves: 0</span>
          {/* Placeholder for 2x2 Map */}
          <div className="metric-placeholder">2x2</div>
        </div>
      </div>

      {/* Chat Content Area */}
      <div className="chat-content">
        {error && <p className="error-message">Error: {error}</p>}

        {messages.map((m, i) =>
          m.sender === 'bot' ? (
            <BotBubble key={i} {...m} onPick={onUserSend} />
          ) : (
            <UserBubble key={i} text={m.text} />
          ),
        )}
        {pending === 'loading' && <p className="bot">…thinking…</p>}
      </div>

      {/* Unified Chat Input Bar */}
      <div className="chat-input-bar">
        {/* Fallback for unsupported browsers */}
        {!browserSupportsSpeechRecognition && (
          <p className="mic-fallback">Voice input not supported by this browser.</p>
        )}

        {/* Input field */}
        <form className="chat-input-form" onSubmit={(e) => { e.preventDefault(); handleSend(); }}>
          <input
            type="text"
            value={currentInput}
            onChange={(e) => setCurrentInput(e.target.value)}
            placeholder={listening ? "Listening..." : "Type or hold mic to talk…"}
            disabled={pending === 'loading' || (listening && !transcript)}
          />
          {/* Send Button */}
          <button type="submit" disabled={pending === 'loading' || !currentInput.trim()}>
            Send
          </button>
        </form>

        {/* Microphone Button (only if supported) */}
        {browserSupportsSpeechRecognition && (
          <button
            className={`mic-button ${listening ? 'listening' : ''}`}
            aria-label={listening ? "Stop listening" : "Start voice input"}
            aria-pressed={listening}
            tabIndex="0"
            onClick={handleMicClick}
            title={listening ? "Click to stop recording" : "Click to start recording"}
          >
            {/* Basic Mic Icon (replace with actual SVG/Icon component later) */}
            {listening ? <ListeningIcon /> : <MicIcon />} {/* Use SVG Icons */}
          </button>
        )}
      </div>
    </div>
  );
}

/* ------------ UI components ---------- */
function BotBubble({ text, options = [], onPick, allow_multiple = false }) {
  const [selectedOptions, setSelectedOptions] = useState({});

  const handleCheckboxChange = (option) => {
    setSelectedOptions(prev => ({
      ...prev,
      [option]: !prev[option]
    }));
  };

  const handleConfirm = () => {
    const picked = Object.keys(selectedOptions).filter(option => selectedOptions[option]);
    if (picked.length > 0) {
      onPick(picked);
    }
  };

  const hasOptions = Array.isArray(options) && options.length > 0;
  const allowFreeText = !hasOptions;

  return (
    <div className="bot">
      <p>{text}</p>

      {hasOptions && allow_multiple && (
        <div className="choices multi-select">
          {options.map((option, index) => (
            <div key={`option-${index}`} className="checkbox-option">
              <input
                type="checkbox"
                id={`option-${index}-${text.substring(0, 10)}`}
                name={option}
                value={option}
                checked={!!selectedOptions[option]}
                onChange={() => handleCheckboxChange(option)}
              />
              <label htmlFor={`option-${index}-${text.substring(0, 10)}`}>{option}</label>
            </div>
          ))}
          <button
            className="confirm-button"
            onClick={handleConfirm}
            disabled={Object.values(selectedOptions).every(v => !v)}
          >
            Confirm Selections
          </button>
        </div>
      )}

      {hasOptions && !allow_multiple && (
        <div className="choices single-select">
          {options.map((o, index) => (
            <button key={`option-${index}`} onClick={() => onPick(o)}>{o}</button>
          ))}
        </div>
      )}
    </div>
  );
}

const UserBubble = ({ text }) => <p className="user">{text}</p>;
