const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');
const sendButton = form.querySelector('button');

let conversation = [];
let isLoading = false;

form.addEventListener('submit', async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage || isLoading) return;

  appendMessage('user', userMessage);
  conversation.push({ role: 'user', text: userMessage });
  input.value = '';
  input.disabled = true;
  sendButton.disabled = true;
  isLoading = true;

  try {
    appendMessage('bot', '⏳ Thinking...');
    
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ conversation }),
    });

    if (!response.ok) {
      throw new Error(`Server error: ${response.status}`);
    }

    const data = await response.json();
    const botMessage = data.result;
    
    // Remove the "thinking" message
    removeLastMessage();
    appendMessage('bot', botMessage);
    conversation.push({ role: 'model', text: botMessage });
  } catch (error) {
    removeLastMessage();
    appendMessage('bot', `❌ Error: ${error.message}`);
  } finally {
    input.disabled = false;
    sendButton.disabled = false;
    isLoading = false;
    input.focus();
  }
});

function appendMessage(sender, text) {
  const msg = document.createElement('div');
  msg.classList.add('message', sender);
  msg.textContent = text;
  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
}

function removeLastMessage() {
  const messages = chatBox.querySelectorAll('.message');
  if (messages.length > 0) {
    messages[messages.length - 1].remove();
  }
}

// Auto-focus input on load
window.addEventListener('load', () => input.focus());
