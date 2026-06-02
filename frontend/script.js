// State variables
let currentProfile = {
  name: '',
  age: 25,
  year: 2030,
  goal: '',
  struggle: '',
  vision: '',
  tone: 'Motivational'
};

let currentReflection = null;
let chatHistory = [];

// DOM elements
const setupView = document.getElementById('setup-view');
const loadingView = document.getElementById('loading-view');
const resultView = document.getElementById('result-view');
const chatView = document.getElementById('chat-view');

const loadingText = document.getElementById('loading-text');
const progressFill = document.getElementById('progress-fill');

const tonePills = document.querySelectorAll('.tone-pill');
const toast = document.getElementById('toast');

// Tone pill click handlers
tonePills.forEach(pill => {
  pill.addEventListener('click', () => {
    tonePills.forEach(p => p.classList.remove('active'));
    pill.classList.add('active');
    currentProfile.tone = pill.getAttribute('data-tone');
  });
});

// View switcher helper
function switchView(targetView) {
  const views = [setupView, loadingView, resultView, chatView];
  views.forEach(view => {
    if (view === targetView) {
      view.style.display = (view === loadingView || view === setupView || view === resultView) ? 'flex' : 'flex';
      // Use block/flex based on original layout
      if (view === chatView) {
        view.style.display = 'flex';
      } else {
        view.style.display = (view === loadingView) ? 'flex' : 'flex';
      }
      // Force element display visibility
      view.style.opacity = 1;
    } else {
      view.style.display = 'none';
      view.style.opacity = 0;
    }
  });
}

// Initiate Neural Link Connection
async function initiateConnection() {
  const name = document.getElementById('user-name').value.trim();
  const age = parseInt(document.getElementById('user-age').value);
  const year = parseInt(document.getElementById('future-year').value);
  const goal = document.getElementById('core-goal').value.trim();
  const struggle = document.getElementById('current-struggle').value.trim();
  const vision = document.getElementById('one-year-vision').value.trim();

  if (!name || !age || !year || !goal || !struggle || !vision) {
    alert("Please fill in all neural link parameters.");
    return;
  }

  currentProfile = {
    name,
    age,
    year,
    goal,
    struggle,
    vision,
    tone: currentProfile.tone
  };

  // Switch to loading
  switchView(loadingView);
  
  // Loading screen stages simulation
  const stages = [
    { progress: 10, text: "Aligning temporal frequencies..." },
    { progress: 30, text: "Bypassing timeline paradoxes..." },
    { progress: 55, text: "Downloading future state coordinates..." },
    { progress: 75, text: "Decrypting temporal memories..." },
    { progress: 90, text: "Stabilizing quantum connection..." }
  ];

  let currentStageIndex = 0;
  progressFill.style.width = '0%';
  
  const progressInterval = setInterval(() => {
    if (currentStageIndex < stages.length) {
      const stage = stages[currentStageIndex];
      loadingText.innerText = stage.text;
      progressFill.style.width = `${stage.progress}%`;
      currentStageIndex++;
    }
  }, 700);

  try {
    const response = await fetch('/api/generate-futureme', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(currentProfile)
    });

    if (!response.ok) {
      const errData = await response.json();
      throw new Error(errData.error || "Failed server response");
    }

    const data = await response.json();
    currentReflection = data;

    // Finish progress bar and switch view
    clearInterval(progressInterval);
    progressFill.style.width = '100%';
    loadingText.innerText = "Connection established.";

    setTimeout(() => {
      renderReflection(data);
      switchView(resultView);
    }, 600);

  } catch (error) {
    clearInterval(progressInterval);
    alert("Temporal Paradox Detected: " + error.message);
    switchView(setupView);
  }
}

// Render the Reflection response onto DOM elements
function renderReflection(data) {
  document.getElementById('result-year-badge').innerText = `${currentProfile.year} Temporal Link`;
  document.getElementById('res-identity').innerText = data.futureIdentity || '';
  document.getElementById('res-message').innerText = data.message || '';
  
  const movesList = document.getElementById('res-moves');
  movesList.innerHTML = '';
  if (data.nextMoves && Array.isArray(data.nextMoves)) {
    data.nextMoves.forEach(move => {
      const li = document.createElement('li');
      li.innerText = move;
      movesList.appendChild(li);
    });
  }

  document.getElementById('res-habit').innerText = data.smallHabit || '';
  document.getElementById('res-warning').innerText = data.warning || '';
  document.getElementById('res-mantra').innerText = data.mantra || 'ACTION CURES FEAR';
}

// Copy reflection card to clipboard
function copyReflection() {
  if (!currentReflection) return;

  const textToCopy = `
=== FUTUREME TEMPORAL CONNECTION RESULT ===
Target Year: ${currentProfile.year}
Tone: ${currentProfile.tone}
For: ${currentProfile.name} (Age: ${currentProfile.age})

FUTURE IDENTITY:
${currentReflection.futureIdentity}

MESSAGE FROM YOUR FUTURE SELF:
"${currentReflection.message}"

NEXT 3 MOVES:
${currentReflection.nextMoves ? currentReflection.nextMoves.map((m, i) => `${i+1}. ${m}`).join('\n') : ''}

DAILY MICRO-HABIT:
${currentReflection.smallHabit}

TEMPORAL WARNING:
${currentReflection.warning}

PERSONAL MANTRA:
${currentReflection.mantra}
==========================================
  `.trim();

  navigator.clipboard.writeText(textToCopy).then(() => {
    // Show Toast
    toast.classList.add('show');
    setTimeout(() => {
      toast.classList.remove('show');
    }, 2500);
  }).catch(err => {
    console.error("Could not copy reflection: ", err);
  });
}

// Chat functions
function startChatView() {
  document.getElementById('display-name').innerText = currentProfile.name;
  document.getElementById('display-year').innerText = currentProfile.year;
  
  // Clear any existing chat except standard initial greeting if reset
  const chatMessages = document.getElementById('chat-messages');
  chatMessages.innerHTML = '';
  chatHistory = [];

  switchView(chatView);

  // Add initial warm greeting from Future Self
  const welcomeText = `Temporal link is stabilized. Hello, ${currentProfile.name}. I am looking back at ${currentProfile.year} from our timeline. I remember when we were struggling with ${currentProfile.struggle} and trying to ${currentProfile.goal}. What would you like to know about our journey?`;
  
  addChatMessage(welcomeText, 'future');
  chatHistory.push({ sender: 'future', text: welcomeText });
}

function showResultView() {
  switchView(resultView);
}

function resetForm() {
  // Clear input fields
  document.getElementById('connection-form').reset();
  // Reset selected tone pill to Motivational
  tonePills.forEach(p => p.classList.remove('active'));
  tonePills[0].classList.add('active');
  currentProfile.tone = 'Motivational';

  switchView(setupView);
}

function handleKeyPress(event) {
  if (event.key === 'Enter') {
    sendMessage();
  }
}

async function sendMessage() {
  const inputEl = document.getElementById('message-input');
  const message = inputEl.value.trim();
  if (!message) return;

  // Add user message to UI and history
  addChatMessage(message, 'user');
  chatHistory.push({ sender: 'user', text: message });
  inputEl.value = '';

  const typingIndicator = document.getElementById('typing-indicator');
  typingIndicator.style.display = 'block';
  
  const chatMessages = document.getElementById('chat-messages');
  chatMessages.scrollTop = chatMessages.scrollHeight;

  try {
    const response = await fetch('/api/chat-futureme', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        profile: currentProfile,
        history: chatHistory,
        message: message
      })
    });

    if (!response.ok) {
      throw new Error("Connection lost");
    }

    const data = await response.json();
    
    // Hide indicator
    typingIndicator.style.display = 'none';

    // Print future self message
    addChatMessage(data.text, 'future');
    chatHistory.push({ sender: 'future', text: data.text });

  } catch (error) {
    typingIndicator.style.display = 'none';
    addChatMessage("Temporal interference detected. Link unstable. Please try sending your transmission again.", 'future');
  }
}

function addChatMessage(text, sender) {
  const chatMessages = document.getElementById('chat-messages');
  const msgDiv = document.createElement('div');
  msgDiv.classList.add('message', sender);
  
  // Format line breaks nicely
  msgDiv.innerHTML = text.replace(/\n/g, '<br>');
  chatMessages.appendChild(msgDiv);
  
  // Smooth scroll to bottom
  chatMessages.scrollTop = chatMessages.scrollHeight;
}
