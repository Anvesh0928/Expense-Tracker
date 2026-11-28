// This file contains only the AI assistant code.
// Keeping it separate makes the main dashboard.js easier for beginners to understand.

document.addEventListener('DOMContentLoaded', () => {
    const userId = localStorage.getItem('userId');

    // The dashboard already checks login, but this keeps this file safe on its own too.
    if (!userId) {
        return;
    }

    const chatForm = document.getElementById('ai-chat-form');
    const chatInput = document.getElementById('ai-chat-input');
    const sendButton = document.getElementById('ai-send-button');
    const chatMessages = document.getElementById('ai-chat-messages');
    const insightsContent = document.getElementById('ai-insights-content');
    const refreshButton = document.getElementById('refresh-insights');

    // Add a message using textContent so AI text is displayed safely as plain text.
    function addMessage(message, className) {
        const messageElement = document.createElement('div');
        messageElement.className = 'ai-message ' + className;
        messageElement.textContent = message;
        chatMessages.appendChild(messageElement);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    // Send the question to our own backend. The OpenAI key never reaches this file.
    async function askAI(question) {
        addMessage(question, 'ai-question');
        sendButton.disabled = true;
        sendButton.textContent = 'Thinking...';

        try {
            const response = await fetch('/api/ai/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'user-id': userId
                },
                body: JSON.stringify({ message: question })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.msg || 'AI could not answer right now.');
            }

            addMessage(data.answer, 'ai-reply');
        } catch (error) {
            addMessage(error.message || 'Something went wrong. Please try again.', 'ai-reply');
        } finally {
            sendButton.disabled = false;
            sendButton.textContent = 'Ask AI';
            chatInput.focus();
        }
    }

    chatForm.addEventListener('submit', (event) => {
        event.preventDefault();

        const question = chatInput.value.trim();

        if (!question) {
            return;
        }

        chatInput.value = '';
        askAI(question);
    });

    // Example question buttons fill the chat input and send the question.
    document.querySelectorAll('.ai-suggestion').forEach((button) => {
        button.addEventListener('click', () => {
            const question = button.getAttribute('data-question');

            if (question && !sendButton.disabled) {
                askAI(question);
            }
        });
    });

    // Load the spending analysis separately from the chat.
    async function loadInsights() {
        refreshButton.disabled = true;
        refreshButton.textContent = 'Loading...';
        insightsContent.textContent = 'Analysing your expenses...';

        try {
            const response = await fetch('/api/ai/insights', {
                headers: { 'user-id': userId }
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.msg || 'Could not load insights.');
            }

            insightsContent.textContent = data.insight;
        } catch (error) {
            insightsContent.textContent = error.message || 'Could not load insights. Please try again.';
        } finally {
            refreshButton.disabled = false;
            refreshButton.textContent = 'Refresh';
        }
    }

    refreshButton.addEventListener('click', loadInsights);

    // Show insights when the dashboard opens.
    loadInsights();
});
