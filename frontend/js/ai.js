// This file contains only the AI assistant code.
// Keeping it separate makes the main dashboard scripts easier for beginners to understand.

document.addEventListener('DOMContentLoaded', () => {
    const chatForm = document.getElementById('ai-chat-form');
    const chatInput = document.getElementById('ai-chat-input');
    const sendButton = document.getElementById('ai-send-button');
    const chatMessages = document.getElementById('ai-chat-messages');
    const insightsContent = document.getElementById('ai-insights-content');
    const refreshButton = document.getElementById('refresh-insights');

    // Stop safely if the AI elements are not present on the current page.
    if (!chatForm || !chatInput || !sendButton || !chatMessages || !insightsContent || !refreshButton) {
        return;
    }

    const defaultGreeting = chatMessages.textContent.trim() ||
        'Hi! Main aapke pichhle 6 months ke expenses ko samajhkar questions ka answer de sakta hoon. Kya jaan-na chahenge?';
    const defaultInsightsText = 'Add expenses and select Refresh to get your first insights.';

    // Read the current user ID each time so login/logout in SPA mode works without a reload.
    function getUserId() {
        return localStorage.getItem('userId');
    }

    // Parse JSON safely even if a server error returns plain text or HTML.
    async function parseResponseJson(response) {
        const text = await response.text();
        try {
            return text ? JSON.parse(text) : {};
        } catch {
            return { msg: 'Unexpected server response. Please try again.' };
        }
    }

    // Add a message using textContent so AI text is displayed safely as plain text.
    function addMessage(message, className) {
        const messageElement = document.createElement('div');
        messageElement.className = 'ai-message ' + className;
        messageElement.textContent = message;
        chatMessages.appendChild(messageElement);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    // Clear previous user's chat and insights when someone logs out.
    function resetAIView() {
        chatMessages.innerHTML = '';
        addMessage(defaultGreeting, 'ai-reply');
        insightsContent.textContent = defaultInsightsText;
        chatInput.value = '';
    }

    // Send the question to our own backend. The OpenAI key never reaches this file.
    async function askAI(question) {
        const userId = getUserId();
        if (!userId) {
            addMessage('Please sign in first to ask Smart Finance AI.', 'ai-reply');
            return;
        }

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

            const data = await parseResponseJson(response);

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

    // Example question buttons send the preset question directly.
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
        const userId = getUserId();
        if (!userId) {
            insightsContent.textContent = defaultInsightsText;
            return;
        }

        refreshButton.disabled = true;
        refreshButton.textContent = 'Loading...';
        insightsContent.textContent = 'Analysing your expenses...';

        try {
            const response = await fetch('/api/ai/insights', {
                headers: { 'user-id': userId }
            });

            const data = await parseResponseJson(response);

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

    // Expose simple hooks so app.js can reset/load AI after SPA login or logout.
    window.SmartFinanceAI = {
        initForUser: () => {
            resetAIView();
            loadInsights();
        },
        reset: resetAIView,
        loadInsights
    };

    // Show insights immediately if a user is already signed in (e.g. dashboard.html).
    if (getUserId()) {
        loadInsights();
    }
});
