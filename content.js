console.log('Prompt Enhancer content script loaded');

if (!window.promptEnhancerLoaded) {
  window.promptEnhancerLoaded = true;

  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'insertPrompt') {
      try {
        insertPromptToChat(request.prompt);
        sendResponse({ success: true });
      } catch (error) {
        console.error('Error in content script:', error);
        sendResponse({ success: false, error: error.message });
      }
    }
    return true;
  });
}

function insertPromptToChat(promptText) {
  let inputElement = null;
  let platform = '';

  const chatGPTInput = document.querySelector('#prompt-textarea');
  if (chatGPTInput && chatGPTInput.getAttribute('contenteditable') === 'true') {
    inputElement = chatGPTInput;
    platform = 'ChatGPT';
  }

  if (!inputElement && chatGPTInput && chatGPTInput.tagName === 'TEXTAREA') {
    inputElement = chatGPTInput;
    platform = 'ChatGPT_Old';
  }

  if (!inputElement) {
    const claudeInput = document.querySelector('div[contenteditable="true"]:not(#prompt-textarea)');
    if (claudeInput) {
      inputElement = claudeInput;
      platform = 'Claude';
    }
  }

  if (!inputElement) {
    const geminiInput = document.querySelector('div[contenteditable="true"][role="textbox"]') ||
      document.querySelector('rich-textarea > div > p');
    if (geminiInput) {
      inputElement = geminiInput;
      platform = 'Gemini';
    }
  }

  if (!inputElement) {
    const grokInput = document.querySelector('textarea[placeholder*="Grok"]') ||
      document.querySelector('div[data-testid="tweetTextarea_0"]'); // X.com post area often used for Grok
    if (grokInput) {
      inputElement = grokInput;
      platform = 'Grok';
    }
  }

  if (!inputElement) {
    inputElement = document.querySelector('textarea');
    platform = 'Fallback';
  }

  if (inputElement) {
    insertTextIntoElement(inputElement, promptText, platform);
    showNotification('Prompt applied successfully!');
  } else {
    console.error('Could not find chat input element');
    alert('Could not find the chat input. Please make sure you are on the chat page and try again.');
  }
}

function insertTextIntoElement(element, text, platform) {
  element.focus();

  const isContentEditable = element.getAttribute('contenteditable') === 'true';
  const currentText = isContentEditable ? (element.textContent || element.innerText || '') : (element.value || '');
  const newText = currentText ? `${text}\n\n${currentText}` : text;

  if (isContentEditable) {
    if (platform === 'ChatGPT') {
      const paragraph = element.querySelector('p');
      if (paragraph) {
        paragraph.textContent = newText;
      } else {
        element.innerHTML = `<p>${newText.replace(/\n/g, '</p><p>')}</p>`;
      }
    } else {
      element.textContent = newText;
    }

    element.dispatchEvent(new Event('input', { bubbles: true }));

    // Move cursor to end
    const range = document.createRange();
    const sel = window.getSelection();
    range.selectNodeContents(element);
    range.collapse(false);
    sel.removeAllRanges();
    sel.addRange(range);

  } else {
    const nativeInputValueSetter = Object.getOwnPropertyDescriptor(
      window.HTMLTextAreaElement.prototype,
      'value'
    ).set;
    nativeInputValueSetter.call(element, newText);

    element.dispatchEvent(new Event('input', { bubbles: true }));
    element.dispatchEvent(new Event('change', { bubbles: true }));
    element.selectionStart = element.selectionEnd = newText.length;
  }

  console.log(`Prompt inserted into ${platform}`);
}

function showNotification(message) {
  const toast = document.createElement('div');
  toast.className = 'prompt-enhancer-toast';
  toast.textContent = message;

  toast.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background-color: #10b981;
    color: white;
    padding: 12px 24px;
    border-radius: 8px;
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
    font-family: system-ui, -apple-system, sans-serif;
    font-size: 14px;
    font-weight: 500;
    z-index: 2147483647;
    opacity: 0;
    transform: translateY(-20px);
    transition: all 0.3s ease;
    pointer-events: none;
  `;

  document.body.appendChild(toast);

  // Trigger animation
  requestAnimationFrame(() => {
    toast.style.opacity = '1';
    toast.style.transform = 'translateY(0)';
  });

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(-20px)';
    setTimeout(() => {
      document.body.removeChild(toast);
    }, 300);
  }, 3000);
}