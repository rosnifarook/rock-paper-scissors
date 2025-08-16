// Game state
let gameState = {
    playerScore: 0,
    computerScore: 0,
    ties: 0,
    gameHistory: [],
    gameInProgress: false
};

// DOM elements
const elements = {
    playerScore: document.getElementById('player-score'),
    computerScore: document.getElementById('computer-score'),
    tiesScore: document.getElementById('ties-score'),
    resultText: document.getElementById('result-text'),
    playerIcon: document.getElementById('player-icon'),
    computerIcon: document.getElementById('computer-icon'),
    choicesContainer: document.getElementById('choices'),
    historyContainer: document.getElementById('history-container'),
    resetBtn: document.getElementById('reset-btn'),
    rulesBtn: document.getElementById('rules-btn'),
    rulesModal: document.getElementById('rules-modal'),
    winnerModal: document.getElementById('winner-modal'),
    closeRules: document.getElementById('close-rules'),
    closeWinner: document.getElementById('close-winner'),
    playAgainBtn: document.getElementById('play-again-btn'),
    winnerTitle: document.getElementById('winner-title'),
    winnerAnnouncement: document.getElementById('winner-announcement'),
    finalScore: document.getElementById('final-score')
};

// Game choices with icons
const choices = [
    { name: 'rock', icon: '✊', class: 'rock' },
    { name: 'paper', icon: '✋', class: 'paper' },
    { name: 'scissors', icon: '✌️', class: 'scissors' }
];

// Initialize the game
function initGame() {
    createChoiceButtons();
    setupEventListeners();
    updateScoreDisplay();
    loadGameState();
}

// Create choice buttons
function createChoiceButtons() {
    elements.choicesContainer.innerHTML = '';
    
    choices.forEach(choice => {
        const button = document.createElement('button');
        button.className = `choice-btn ${choice.class}`;
        button.innerHTML = choice.icon;
        button.setAttribute('data-choice', choice.name);
        button.setAttribute('aria-label', `Choose ${choice.name}`);
        
        button.addEventListener('click', () => handleChoice(choice));
        elements.choicesContainer.appendChild(button);
    });
}

// Setup event listeners
function setupEventListeners() {
    elements.resetBtn.addEventListener('click', resetGame);
    elements.rulesBtn.addEventListener('click', showRules);
    elements.closeRules.addEventListener('click', hideRules);
    elements.closeWinner.addEventListener('click', hideWinner);
    elements.playAgainBtn.addEventListener('click', playAgain);
    
    // Close modals when clicking outside
    window.addEventListener('click', (e) => {
        if (e.target === elements.rulesModal) hideRules();
        if (e.target === elements.winnerModal) hideWinner();
    });
    
    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            hideRules();
            hideWinner();
        }
    });
}

// Handle player choice
function handleChoice(choice) {
    if (gameState.gameInProgress) return;
    
    gameState.gameInProgress = true;
    
    // Disable choice buttons temporarily
    const choiceButtons = document.querySelectorAll('.choice-btn');
    choiceButtons.forEach(btn => btn.style.pointerEvents = 'none');
    
    // Show player choice
    showChoice(elements.playerIcon, choice);
    
    // Simulate computer thinking
    setTimeout(() => {
        const computerChoice = getComputerChoice();
        showChoice(elements.computerIcon, computerChoice);
        
        // Determine result
        const result = determineWinner(choice, computerChoice);
        
        // Update game state
        updateGameState(result);
        
        // Show result
        showResult(result, choice, computerChoice);
        
        // Add to history
        addToHistory(result, choice, computerChoice);
        
        // Check for game end
        if (gameState.playerScore >= 5 || gameState.computerScore >= 5) {
            setTimeout(() => showWinnerModal(), 1000);
        } else {
            // Re-enable choice buttons
            setTimeout(() => {
                choiceButtons.forEach(btn => btn.style.pointerEvents = 'auto');
                gameState.gameInProgress = false;
            }, 1500);
        }
    }, 800);
}

// Show choice
function showChoice(element, choice) {
    element.innerHTML = choice.icon;
    element.className = `choice-icon ${choice.class}`;
}

// Get computer choice
function getComputerChoice() {
    const randomIndex = Math.floor(Math.random() * choices.length);
    return choices[randomIndex];
}

// Determine winner
function determineWinner(playerChoice, computerChoice) {
    if (playerChoice.name === computerChoice.name) {
        return 'tie';
    }
    
    const winConditions = {
        'rock': 'scissors',
        'paper': 'rock',
        'scissors': 'paper'
    };
    
    return winConditions[playerChoice.name] === computerChoice.name ? 'win' : 'lose';
}

// Update game state
function updateGameState(result) {
    switch (result) {
        case 'win':
            gameState.playerScore++;
            break;
        case 'lose':
            gameState.computerScore++;
            break;
        case 'tie':
            gameState.ties++;
            break;
    }
    
    updateScoreDisplay();
    saveGameState();
}

// Update score display
function updateScoreDisplay() {
    elements.playerScore.textContent = gameState.playerScore;
    elements.computerScore.textContent = gameState.computerScore;
    elements.tiesScore.textContent = gameState.ties;
}

// Show result
function showResult(result, playerChoice, computerChoice) {
    const resultMessages = {
        'win': `You win! ${playerChoice.name} beats ${computerChoice.name}`,
        'lose': `You lose! ${computerChoice.name} beats ${playerChoice.name}`,
        'tie': `It's a tie! Both chose ${playerChoice.name}`
    };
    
    elements.resultText.textContent = resultMessages[result];
    elements.resultText.className = `result-text ${result}`;
}

// Add to history
function addToHistory(result, playerChoice, computerChoice) {
    const historyItem = {
        result,
        playerChoice: playerChoice.name,
        computerChoice: computerChoice.name,
        timestamp: new Date().toLocaleTimeString()
    };
    
    gameState.gameHistory.unshift(historyItem);
    
    // Keep only last 10 games
    if (gameState.gameHistory.length > 10) {
        gameState.gameHistory = gameState.gameHistory.slice(0, 10);
    }
    
    updateHistoryDisplay();
}

// Update history display
function updateHistoryDisplay() {
    if (gameState.gameHistory.length === 0) {
        elements.historyContainer.innerHTML = '<div class="history-placeholder">No games played yet</div>';
        return;
    }
    
    elements.historyContainer.innerHTML = gameState.gameHistory.map(item => `
        <div class="history-item ${item.result}">
            <div class="history-choices">
                <span>${getChoiceIcon(item.playerChoice)} vs ${getChoiceIcon(item.computerChoice)}</span>
            </div>
            <div class="history-result ${item.result}">
                ${item.result.toUpperCase()}
            </div>
            <small>${item.timestamp}</small>
        </div>
    `).join('');
}

// Get choice icon
function getChoiceIcon(choiceName) {
    const choice = choices.find(c => c.name === choiceName);
    return choice ? choice.icon : '?';
}

// Show rules modal
function showRules() {
    elements.rulesModal.style.display = 'block';
    document.body.style.overflow = 'hidden';
}

// Hide rules modal
function hideRules() {
    elements.rulesModal.style.display = 'none';
    document.body.style.overflow = 'auto';
}

// Show winner modal
function showWinnerModal() {
    const winner = gameState.playerScore >= 5 ? 'player' : 'computer';
    
    if (winner === 'player') {
        elements.winnerTitle.textContent = 'Champion!';
        elements.winnerAnnouncement.textContent = 'Congratulations! You are the Rock Paper Scissors Champion!';
    } else {
        elements.winnerTitle.textContent = 'Game Over';
        elements.winnerAnnouncement.textContent = 'The computer has won this round. Better luck next time!';
    }
    
    elements.finalScore.innerHTML = `
        Final Score:<br>
        <strong>You: ${gameState.playerScore}</strong> | 
        <strong>Computer: ${gameState.computerScore}</strong> | 
        <strong>Ties: ${gameState.ties}</strong>
    `;
    
    elements.winnerModal.style.display = 'block';
    document.body.style.overflow = 'hidden';
}

// Hide winner modal
function hideWinner() {
    elements.winnerModal.style.display = 'none';
    document.body.style.overflow = 'auto';
}

// Play again
function playAgain() {
    hideWinner();
    resetGame();
}

// Reset game
function resetGame() {
    gameState = {
        playerScore: 0,
        computerScore: 0,
        ties: 0,
        gameHistory: [],
        gameInProgress: false
    };
    
    // Reset UI
    elements.resultText.textContent = 'Choose your weapon!';
    elements.resultText.className = 'result-text';
    elements.playerIcon.innerHTML = '?';
    elements.playerIcon.className = 'choice-icon';
    elements.computerIcon.innerHTML = '?';
    elements.computerIcon.className = 'choice-icon';
    
    // Re-enable buttons
    const choiceButtons = document.querySelectorAll('.choice-btn');
    choiceButtons.forEach(btn => btn.style.pointerEvents = 'auto');
    
    updateScoreDisplay();
    updateHistoryDisplay();
    saveGameState();
}

// Save game state to localStorage
function saveGameState() {
    try {
        localStorage.setItem('rockPaperScissorsState', JSON.stringify(gameState));
    } catch (e) {
        console.warn('Could not save game state:', e);
    }
}

// Load game state from localStorage
function loadGameState() {
    try {
        const savedState = localStorage.getItem('rockPaperScissorsState');
        if (savedState) {
            const parsedState = JSON.parse(savedState);
            gameState = { ...gameState, ...parsedState };
            updateScoreDisplay();
            updateHistoryDisplay();
        }
    } catch (e) {
        console.warn('Could not load game state:', e);
    }
}

// Add keyboard shortcuts
document.addEventListener('keydown', (e) => {
    if (gameState.gameInProgress) return;
    
    switch (e.key.toLowerCase()) {
        case 'r':
            const rockBtn = document.querySelector('[data-choice="rock"]');
            if (rockBtn) rockBtn.click();
            break;
        case 'p':
            const paperBtn = document.querySelector('[data-choice="paper"]');
            if (paperBtn) paperBtn.click();
            break;
        case 's':
            const scissorsBtn = document.querySelector('[data-choice="scissors"]');
            if (scissorsBtn) scissorsBtn.click();
            break;
        case ' ':
            e.preventDefault();
            if (gameState.playerScore >= 5 || gameState.computerScore >= 5) {
                playAgain();
            }
            break;
    }
});

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    initGame();
});