
import { describe, it, expect } from 'vitest';
import { buildTreeMessages, buildChatMessages } from './prompts';

describe('prompts.js Logic', () => {
    const mockTree = {
        id: 1,
        type: 'PS',
        text: 'Existing Problem',
        children: []
    };
    const mockHistory = [
        { role: 'user', content: 'Help me solve this.' },
        { role: 'assistant', content: 'Sure.', options: [] }
    ];
    const userReply = 'I want to improve profitability.';

    describe('buildTreeMessages', () => {
        it('should return an array of messages', () => {
            const messages = buildTreeMessages(mockTree, mockHistory, userReply);
            expect(Array.isArray(messages)).toBe(true);
            expect(messages.length).toBeGreaterThan(0);
        });

        it('should include the system prompt with "McKinsey Engagement Manager"', () => {
            const messages = buildTreeMessages(mockTree, mockHistory, userReply);
            const systemMsg = messages.find(m => m.role === 'system');
            expect(systemMsg.content).toContain('McKinsey Engagement Manager');
            expect(systemMsg.content).toContain('Output JSON ONLY');
        });

        it('should include the current tree structure in the user message', () => {
            const messages = buildTreeMessages(mockTree, mockHistory, userReply);
            const lastUserMsg = messages[messages.length - 1];
            expect(lastUserMsg.role).toBe('user');
            expect(lastUserMsg.content).toContain('Current Tree Structure:');
            expect(lastUserMsg.content).toContain('Existing Problem');
        });

        it('should explicitly forbid operational nodes', () => {
            const messages = buildTreeMessages(mockTree, mockHistory, userReply);
            const systemMsg = messages.find(m => m.role === 'system');
            expect(systemMsg.content).toContain('NO Operational Nodes');
        });
    });

    describe('buildChatMessages', () => {
        it('should return an array of messages', () => {
            const messages = buildChatMessages(mockTree, mockHistory, userReply);
            expect(Array.isArray(messages)).toBe(true);
        });

        it('should include the system prompt with "McKinsey-style Problem Solving Partner"', () => {
            const messages = buildChatMessages(mockTree, mockHistory, userReply);
            const systemMsg = messages.find(m => m.role === 'system');
            expect(systemMsg.content).toContain('McKinsey-style Problem Solving Partner');
        });

        it('should request JSON output with options', () => {
            const messages = buildChatMessages(mockTree, mockHistory, userReply);
            const systemMsg = messages.find(m => m.role === 'system');
            expect(systemMsg.content).toContain('"options":');
            expect(systemMsg.content).toContain('"assistant_message":');
        });
    });
});
