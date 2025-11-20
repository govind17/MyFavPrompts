// Default prompts
const defaultData = {
  categories: [
    {
      id: 'cat1',
      name: 'Conversational Tone',
      promptChatGPT: 'Please respond in a natural, conversational tone as if we\'re having a friendly chat. Use casual language and feel free to express personality.',
      promptClaude: 'Please respond in a natural, conversational tone as if we\'re having a friendly chat. Use casual language and feel free to express personality.',
      promptDeepSeek: 'Please respond in a natural, conversational tone as if we\'re having a friendly chat. Use casual language and feel free to express personality.',
      promptGemini: 'Please respond in a natural, conversational tone as if we\'re having a friendly chat. Use casual language and feel free to express personality.',
      promptXAI: 'Please respond in a natural, conversational tone as if we\'re having a friendly chat. Use casual language and feel free to express personality.'
    },
    {
      id: 'cat2',
      name: 'Empathetic Response',
      promptChatGPT: 'Please respond with empathy and understanding. Acknowledge emotions and provide supportive, compassionate guidance.',
      promptClaude: 'Please respond with empathy and understanding. Acknowledge emotions and provide supportive, compassionate guidance.',
      promptDeepSeek: '',
      promptGemini: '',
      promptXAI: ''
    },
    {
      id: 'cat3',
      name: 'Business Email',
      promptChatGPT: 'Please help me write this in a professional business email format. Use formal language, proper structure, and maintain a respectful tone.',
      promptClaude: 'Please help me write this in a professional business email format. Use formal language, proper structure, and maintain a respectful tone.',
      promptDeepSeek: '',
      promptGemini: '',
      promptXAI: ''
    }
  ]
};

let data = null;
let editingCategory = null;
let searchQuery = '';


document.addEventListener('DOMContentLoaded', async () => {
  await loadData();
  renderCategories();
  setupEventListeners();
});

// Load data from storage
async function loadData() {
  const result = await chrome.storage.local.get('promptEnhancerData');
  if (result.promptEnhancerData) {
    data = result.promptEnhancerData;
  } else {
    data = defaultData;
    await saveData();
  }
}

async function saveData() {
  await chrome.storage.local.set({ promptEnhancerData: data });
}

function setupEventListeners() {
  document.getElementById('searchInput').addEventListener('input', (e) => {
    searchQuery = e.target.value.toLowerCase();
    renderCategories();
  });

  document.getElementById('clearSearchBtn').addEventListener('click', () => {
    document.getElementById('searchInput').value = '';
    searchQuery = '';
    renderCategories();
  });

  document.getElementById('addCategoryBtn').addEventListener('click', () => {
    editingCategory = null;
    document.getElementById('categoryModalTitle').textContent = 'Add New Category';
    document.getElementById('categoryNameInput').value = '';
    document.getElementById('categoryPromptChatGPTInput').value = '';
    document.getElementById('categoryPromptClaudeInput').value = '';
    document.getElementById('categoryPromptDeepSeekInput').value = '';
    document.getElementById('categoryPromptGeminiInput').value = '';
    document.getElementById('categoryPromptXAIInput').value = '';
    document.getElementById('modalSearchInput').value = '';
    filterModalFields('');
    document.getElementById('categoryModal').classList.add('is-active');
  });

  document.getElementById('closeCategoryModal').addEventListener('click', closeCategoryModal);
  document.getElementById('cancelCategoryBtn').addEventListener('click', closeCategoryModal);
  document.querySelector('#categoryModal .modal-background').addEventListener('click', closeCategoryModal);

  document.getElementById('saveCategoryBtn').addEventListener('click', saveCategory);

  document.getElementById('modalSearchInput').addEventListener('input', (e) => {
    filterModalFields(e.target.value.toLowerCase());
  });
}

function filterModalFields(query) {
  const fields = document.querySelectorAll('.platform-field');
  fields.forEach(field => {
    const platform = field.getAttribute('data-platform');
    if (platform.includes(query) || query === '') {
      field.style.display = 'block';
    } else {
      field.style.display = 'none';
    }
  });
}

function renderCategories() {
  const container = document.getElementById('categoriesContainer');
  container.innerHTML = '';
  const filteredCategories = data.categories.filter(cat =>
    cat.name.toLowerCase().includes(searchQuery)
  );

  if (filteredCategories.length === 0) {
    const emptyDiv = document.createElement('div');
    emptyDiv.className = 'empty-state';
    emptyDiv.textContent = searchQuery ? 'No categories found' : 'No categories yet';
    container.appendChild(emptyDiv);
    return;
  }

  filteredCategories.forEach(category => {
    const categoryEl = createCategoryElement(category);
    container.appendChild(categoryEl);
  });
}

function createCategoryElement(category) {
  const div = document.createElement('div');
  div.className = 'category-item';

  const headerDiv = document.createElement('div');
  headerDiv.className = 'category-header';

  const leftSection = document.createElement('div');
  leftSection.className = 'category-left';

  const nameDiv = document.createElement('div');
  nameDiv.className = 'category-name';

  // Create tags for prompt types
  const supportedPlatforms = [];
  if (category.promptChatGPT) supportedPlatforms.push({ name: 'GPT', class: 'gpt' });
  if (category.promptClaude) supportedPlatforms.push({ name: 'Claude', class: 'claude' });
  if (category.promptDeepSeek) supportedPlatforms.push({ name: 'DeepSeek', class: 'deepseek' });
  if (category.promptGemini) supportedPlatforms.push({ name: 'Gemini', class: 'gemini' });
  if (category.promptXAI) supportedPlatforms.push({ name: 'Grok', class: 'xai' });

  let tags = '';
  if (supportedPlatforms.length > 0) {
    tags = supportedPlatforms.map(p => `<span class="prompt-tag ${p.class}">${p.name}</span>`).join('');
  }

  nameDiv.innerHTML = `
    <span class="category-title">${category.name}</span>
    <div class="tags-container">${tags}</div>
  `;

  leftSection.appendChild(nameDiv);

  const rightSection = document.createElement('div');
  rightSection.className = 'category-actions';

  const applyBtn = document.createElement('button');
  applyBtn.className = 'button is-small is-primary';
  applyBtn.textContent = 'Apply';
  applyBtn.title = 'Apply Prompt';
  applyBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    applyPrompt(category);
  });

  const editBtn = document.createElement('button');
  editBtn.className = 'button is-small';
  editBtn.textContent = 'Edit';
  editBtn.title = 'Edit Category';
  editBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    openEditCategoryModal(category);
  });

  const deleteBtn = document.createElement('button');
  deleteBtn.className = 'button is-small is-danger';
  deleteBtn.innerHTML = '<span>×</span>';
  deleteBtn.title = 'Delete Category';
  deleteBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    deleteCategory(category.id);
  });

  rightSection.appendChild(applyBtn);
  rightSection.appendChild(editBtn);
  rightSection.appendChild(deleteBtn);

  headerDiv.appendChild(leftSection);
  headerDiv.appendChild(rightSection);

  div.appendChild(headerDiv);

  return div;
}

async function applyPrompt(category) {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

  if (!tab || !tab.url) {
    alert('Unable to access current tab. Please refresh the page and try again.');
    return;
  }

  const url = tab.url.toLowerCase();
  let promptText = '';
  let platform = '';

  if (url.includes('openai.com') || url.includes('chatgpt.com')) {
    promptText = category.promptChatGPT;
    platform = 'ChatGPT';
  } else if (url.includes('claude.ai')) {
    promptText = category.promptClaude;
    platform = 'Claude';
  } else if (url.includes('deepseek.com')) {
    promptText = category.promptDeepSeek;
    platform = 'DeepSeek';
  } else if (url.includes('gemini.google.com')) {
    promptText = category.promptGemini;
    platform = 'Gemini';
  } else if (url.includes('grok') || url.includes('x.com')) {
    promptText = category.promptXAI;
    platform = 'Grok';
  } else {
    alert('Unsupported AI platform. Supported: ChatGPT, Claude, DeepSeek, Gemini, Grok');
    return;
  }

  if (!promptText) {
    alert(`No ${platform} prompt configured for this category.`);
    return;
  }

  try {
    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: insertPrompt,
      args: [promptText]
    });

    setTimeout(() => {
      window.close();
    }, 100);
  } catch (error) {
    console.error('Error applying prompt:', error);
    alert('Failed to apply prompt. Please refresh the page and try again.');
  }
}

async function applyPromptViaMessage(category) {
}

async function applyPrompt(category) {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

  if (!tab || !tab.url) {
    alert('Unable to access current tab. Please refresh the page and try again.');
    return;
  }

  const url = tab.url.toLowerCase();
  let promptText = '';
  let platform = '';

  if (url.includes('openai.com') || url.includes('chatgpt.com')) {
    promptText = category.promptChatGPT;
    platform = 'ChatGPT';
  } else if (url.includes('claude.ai')) {
    promptText = category.promptClaude;
    platform = 'Claude';
  } else if (url.includes('deepseek.com')) {
    promptText = category.promptDeepSeek;
    platform = 'DeepSeek';
  } else if (url.includes('gemini.google.com')) {
    promptText = category.promptGemini;
    platform = 'Gemini';
  } else if (url.includes('grok') || url.includes('x.com')) {
    promptText = category.promptXAI;
    platform = 'Grok';
  } else {
    alert('Unsupported AI platform. Supported: ChatGPT, Claude, DeepSeek, Gemini, Grok');
    return;
  }

  if (!promptText) {
    alert(`No ${platform} prompt configured for this category.`);
    return;
  }

  try {
    // Try to send message first
    try {
      await sendMessageToTab(tab.id, promptText);
      window.close();
    } catch (err) {
      // If connection fails, try injecting the script and sending again
      console.log('Connection failed, injecting content script...', err);

      await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        files: ['content.js']
      });

      // Wait a small moment for script to initialize
      await new Promise(resolve => setTimeout(resolve, 100));

      await sendMessageToTab(tab.id, promptText);
      window.close();
    }
  } catch (error) {
    console.error('Error applying prompt:', error);
    alert('Failed to apply prompt. Please refresh the page and try again.');
  }
}

async function sendMessageToTab(tabId, promptText) {
  const response = await chrome.tabs.sendMessage(tabId, {
    action: 'insertPrompt',
    prompt: promptText
  });

  if (!response || !response.success) {
    throw new Error(response?.error || 'Unknown error');
  }
  return response;
}

// Open edit category modal
function openEditCategoryModal(category) {
  editingCategory = category;
  document.getElementById('categoryModalTitle').textContent = 'Edit Category';
  document.getElementById('categoryNameInput').value = category.name;
  document.getElementById('categoryPromptChatGPTInput').value = category.promptChatGPT || '';
  document.getElementById('categoryPromptClaudeInput').value = category.promptClaude || '';
  document.getElementById('categoryPromptDeepSeekInput').value = category.promptDeepSeek || '';
  document.getElementById('categoryPromptGeminiInput').value = category.promptGemini || '';
  document.getElementById('categoryPromptXAIInput').value = category.promptXAI || '';
  document.getElementById('modalSearchInput').value = '';
  filterModalFields('');
  document.getElementById('categoryModal').classList.add('is-active');
}

function closeCategoryModal() {
  document.getElementById('categoryModal').classList.remove('is-active');
  editingCategory = null;
  document.getElementById('categoryNameInput').value = '';
  document.getElementById('categoryPromptChatGPTInput').value = '';
  document.getElementById('categoryPromptClaudeInput').value = '';
  document.getElementById('categoryPromptDeepSeekInput').value = '';
  document.getElementById('categoryPromptGeminiInput').value = '';
  document.getElementById('categoryPromptXAIInput').value = '';
  document.getElementById('modalSearchInput').value = '';
}

// Save category
async function saveCategory() {
  const name = document.getElementById('categoryNameInput').value.trim();
  const promptChatGPT = document.getElementById('categoryPromptChatGPTInput').value.trim();
  const promptClaude = document.getElementById('categoryPromptClaudeInput').value.trim();
  const promptDeepSeek = document.getElementById('categoryPromptDeepSeekInput').value.trim();
  const promptGemini = document.getElementById('categoryPromptGeminiInput').value.trim();
  const promptXAI = document.getElementById('categoryPromptXAIInput').value.trim();

  if (!name) {
    alert('Please enter a category name');
    return;
  }

  if (!promptChatGPT && !promptClaude && !promptDeepSeek && !promptGemini && !promptXAI) {
    alert('Please enter at least one prompt');
    return;
  }

  if (editingCategory) {
    const cat = data.categories.find(c => c.id === editingCategory.id);
    if (cat) {
      cat.name = name;
      cat.promptChatGPT = promptChatGPT;
      cat.promptClaude = promptClaude;
      cat.promptDeepSeek = promptDeepSeek;
      cat.promptGemini = promptGemini;
      cat.promptXAI = promptXAI;
    }
  } else {
    const newCategory = {
      id: 'cat' + Date.now(),
      name: name,
      promptChatGPT: promptChatGPT,
      promptClaude: promptClaude,
      promptDeepSeek: promptDeepSeek,
      promptGemini: promptGemini,
      promptXAI: promptXAI
    };
    data.categories.push(newCategory);
  }

  await saveData();
  renderCategories();
  closeCategoryModal();
}

async function deleteCategory(categoryId) {
  if (confirm('Are you sure you want to delete this category?')) {
    data.categories = data.categories.filter(c => c.id !== categoryId);
    await saveData();
    renderCategories();
  }
}