// Tic Tac Toe - Complete Game with AI

// Game state
let gameState = {
    board: ['', '', '', '', '', '', '', '', ''],
    currentPlayer: 'X',
    gameMode: null, // 'twoPlayer', 'aiEasy', 'aiHard'
    gameActive: false,
    scores: {
        X: 0,
        O: 0,
        draws: 0
    },
    moveHistory: []
};

// DOM Elements
let modeSelection, gameContainer, board, cells, winLineCanvas, ctx;
let turnIndicator, turnText, playerXLabel, playerOLabel;
let xScoreEl, oScoreEl, drawScoreEl;
let gameOverModal, gameOverTitle, winnerDisplay, winnerText;

// Winning combinations
const WINNING_COMBINATIONS = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
    [0, 4, 8], [2, 4, 6] // Diagonals
];

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    initializeElements();
    loadScores();
    setupEventListeners();
    updateScoreDisplay();
});

function initializeElements() {
    modeSelection = document.getElementById('modeSelection');
    gameContainer = document.getElementById('gameContainer');
    board = document.getElementById('board');
    cells = document.querySelectorAll('.cell');
    winLineCanvas = document.getElementById('winLine');
    ctx = winLineCanvas.getContext('2d');
    
    turnIndicator = document.getElementById('turnIndicator');
    turnText = document.getElementById('turnText');
    playerXLabel = document.getElementById('playerXLabel');
    playerOLabel = document.getElementById('playerOLabel');
    
    xScoreEl = document.getElementById('xScore');
    oScoreEl = document.getElementById('oScore');
    drawScoreEl = document.getElementById('drawScore');
    
    gameOverModal = document.getElementById('gameOverModal');
    gameOverTitle = document.getElementById('gameOverTitle');
    winnerDisplay = document.getElementById('winnerDisplay');
    winnerText = document.getElementById('winnerText');
}

function loadScores() {
    const savedScores = localStorage.getItem('ticTacToeScores');
    if (savedScores) {
        gameState.scores = JSON.parse(savedScores);
    }
}

function saveScores() {
    localStorage.setItem('ticTacToeScores', JSON.stringify(gameState.scores));
}

function updateScoreDisplay() {
    xScoreEl.textContent = gameState.scores.X;
    oScoreEl.textContent = gameState.scores.O;
    drawScoreEl.textContent = gameState.scores.draws;
}

function updatePlayerLabels() {
    if (gameState.gameMode === 'twoPlayer') {
        playerXLabel.textContent = 'Player X';
        playerOLabel.textContent = 'Player O';
    } else {
        playerXLabel.textContent = 'You (X)';
        playerOLabel.textContent = 'AI (O)';
    }
}

function updateTurnDisplay() {
    turnIndicator.innerHTML = gameState.currentPlayer === 'X' 
        ? '<i class="fa-solid fa-x"></i>' 
        : '<i class="fa-regular fa-circle"></i>';
    
    turnIndicator.className = `turn-indicator ${gameState.currentPlayer === 'X' ? 'x-turn' : 'o-turn'}`;
    
    if (gameState.gameMode === 'twoPlayer') {
        turnText.textContent = `Player ${gameState.currentPlayer}'s Turn`;
    } else {
        turnText.textContent = gameState.currentPlayer === 'X' ? 'Your Turn' : 'AI Thinking...';
    }
}

// Game initialization
function startGame(mode) {
    gameState.gameMode = mode;
    gameState.board = ['', '', '', '', '', '', '', '', ''];
    gameState.currentPlayer = 'X';
    gameState.gameActive = true;
    gameState.moveHistory = [];
    
    updatePlayerLabels();
    updateTurnDisplay();
    renderBoard();
    clearWinLine();
    
    modeSelection.classList.add('hidden');
    gameContainer.classList.remove('hidden');
}

function renderBoard() {
    cells.forEach((cell, index) => {
        const value = gameState.board[index];
        cell.textContent = value;
        cell.className = 'cell';
        
        if (value === 'X') {
            cell.classList.add('x-move');
        } else if (value === 'O') {
            cell.classList.add('o-move');
        }
    });
}

function clearWinLine() {
    ctx.clearRect(0, 0, winLineCanvas.width, winLineCanvas.height);
}

// Move handling
function handleMove(index) {
    if (!gameState.gameActive) return false;
    if (gameState.board[index] !== '') return false;
    
    // Check if it's AI's turn
    if (gameState.gameMode !== 'twoPlayer' && gameState.currentPlayer === 'O') return false;
    
    makeMove(index);
    return true;
}

function makeMove(index) {
    // Save move
    gameState.board[index] = gameState.currentPlayer;
    gameState.moveHistory.push({ index, player: gameState.currentPlayer });
    
    renderBoard();
    
    // Check for win or draw
    const winner = checkWinner();
    
    if (winner) {
        endGame(winner);
        return;
    } else if (isBoardFull()) {
        endGame('draw');
        return;
    }
    
    // Switch player
    gameState.currentPlayer = gameState.currentPlayer === 'X' ? 'O' : 'X';
    updateTurnDisplay();
    
    // AI move if applicable
    if (gameState.gameActive && gameState.gameMode !== 'twoPlayer' && gameState.currentPlayer === 'O') {
        setTimeout(() => makeAIMove(), 500);
    }
}

function makeAIMove() {
    if (!gameState.gameActive) return;
    if (gameState.currentPlayer !== 'O') return;
    
    let moveIndex;
    
    if (gameState.gameMode === 'aiEasy') {
        moveIndex = getRandomMove();
    } else {
        moveIndex = getBestMove();
    }
    
    if (moveIndex !== null) {
        makeMove(moveIndex);
    }
}

function getRandomMove() {
    const availableMoves = gameState.board
        .map((cell, index) => cell === '' ? index : null)
        .filter(index => index !== null);
    
    if (availableMoves.length === 0) return null;
    
    const randomIndex = Math.floor(Math.random() * availableMoves.length);
    return availableMoves[randomIndex];
}

function getBestMove() {
    const availableMoves = gameState.board
        .map((cell, index) => cell === '' ? index : null)
        .filter(index => index !== null);
    
    if (availableMoves.length === 0) return null;
    
    let bestScore = -Infinity;
    let bestMove = availableMoves[0];
    
    for (const move of availableMoves) {
        gameState.board[move] = 'O';
        const score = minimax(gameState.board, 0, false);
        gameState.board[move] = '';
        
        if (score > bestScore) {
            bestScore = score;
            bestMove = move;
        }
    }
    
    return bestMove;
}

function minimax(board, depth, isMaximizing) {
    const winner = checkWinnerOnBoard(board);
    
    if (winner === 'O') return 10 - depth;
    if (winner === 'X') return depth - 10;
    if (isBoardFullOnBoard(board)) return 0;
    
    if (isMaximizing) {
        let bestScore = -Infinity;
        for (let i = 0; i < 9; i++) {
            if (board[i] === '') {
                board[i] = 'O';
                const score = minimax(board, depth + 1, false);
                board[i] = '';
                bestScore = Math.max(score, bestScore);
            }
        }
        return bestScore;
    } else {
        let bestScore = Infinity;
        for (let i = 0; i < 9; i++) {
            if (board[i] === '') {
                board[i] = 'X';
                const score = minimax(board, depth + 1, true);
                board[i] = '';
                bestScore = Math.min(score, bestScore);
            }
        }
        return bestScore;
    }
}

function checkWinner() {
    return checkWinnerOnBoard(gameState.board);
}

function checkWinnerOnBoard(board) {
    for (const combo of WINNING_COMBINATIONS) {
        const [a, b, c] = combo;
        if (board[a] && board[a] === board[b] && board[a] === board[c]) {
            return board[a];
        }
    }
    return null;
}

function isBoardFull() {
    return isBoardFullOnBoard(gameState.board);
}

function isBoardFullOnBoard(board) {
    return board.every(cell => cell !== '');
}

// Game end
function endGame(result) {
    gameState.gameActive = false;
    
    if (result === 'X') {
        gameState.scores.X++;
        showGameOver('X');
        drawWinLine(findWinningCombo('X'));
        highlightWinningCells(findWinningCombo('X'));
    } else if (result === 'O') {
        gameState.scores.O++;
        showGameOver('O');
        drawWinLine(findWinningCombo('O'));
        highlightWinningCells(findWinningCombo('O'));
    } else {
        gameState.scores.draws++;
        showGameOver('draw');
    }
    
    saveScores();
    updateScoreDisplay();
}

function findWinningCombo(player) {
    for (const combo of WINNING_COMBINATIONS) {
        const [a, b, c] = combo;
        if (gameState.board[a] === player && 
            gameState.board[b] === player && 
            gameState.board[c] === player) {
            return combo;
        }
    }
    return null;
}

function highlightWinningCells(combo) {
    if (!combo) return;
    combo.forEach(index => {
        cells[index].classList.add('winning');
    });
}

function drawWinLine(combo) {
    if (!combo) return;
    
    const cellSize = cells[0].offsetWidth;
    const gap = 10;
    const boardSize = cellSize * 3 + gap * 2;
    
    winLineCanvas.width = boardSize;
    winLineCanvas.height = boardSize;
    
    const positions = combo.map(index => {
        const row = Math.floor(index / 3);
        const col = index % 3;
        return {
            x: col * (cellSize + gap) + cellSize / 2,
            y: row * (cellSize + gap) + cellSize / 2
        };
    });
    
    ctx.beginPath();
    ctx.moveTo(positions[0].x, positions[0].y);
    ctx.lineTo(positions[2].x, positions[2].y);
    ctx.strokeStyle = combo[0] === 0 ? '#e94560' : '#48dbfb';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.stroke();
}

function showGameOver(result) {
    if (result === 'X') {
        gameOverTitle.textContent = 'Player X Wins!';
        winnerDisplay.innerHTML = '<i class="fa-solid fa-x"></i>';
        winnerText.textContent = gameState.gameMode === 'twoPlayer' ? 'Player X Wins!' : 'You Win!';
    } else if (result === 'O') {
        gameOverTitle.textContent = 'Player O Wins!';
        winnerDisplay.innerHTML = '<i class="fa-regular fa-circle"></i>';
        winnerText.textContent = gameState.gameMode === 'twoPlayer' ? 'Player O Wins!' : 'AI Wins!';
    } else {
        gameOverTitle.textContent = "It's a Draw!";
        winnerDisplay.innerHTML = '<i class="fa-solid fa-hand-peace"></i>';
        winnerText.textContent = "It's a Draw!";
    }
    
    gameOverModal.classList.remove('hidden');
}

function resetGame() {
    gameState.board = ['', '', '', '', '', '', '', '', ''];
    gameState.currentPlayer = 'X';
    gameState.gameActive = true;
    gameState.moveHistory = [];
    
    cells.forEach(cell => {
        cell.classList.remove('winning');
    });
    
    renderBoard();
    clearWinLine();
    updateTurnDisplay();
    gameOverModal.classList.add('hidden');
}

function returnToMenu() {
    gameContainer.classList.add('hidden');
    modeSelection.classList.remove('hidden');
    gameOverModal.classList.add('hidden');
    gameState.gameActive = false;
}

function showToast(message) {
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toastMessage');
    toastMessage.textContent = message;
    toast.classList.remove('hidden');
    
    setTimeout(() => {
        toast.classList.add('hidden');
    }, 2000);
}

// Event listeners
function setupEventListeners() {
    // Mode selection
    document.querySelectorAll('.mode-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const mode = btn.dataset.mode;
            startGame(mode);
        });
    });
    
    // Cell clicks
    cells.forEach((cell, index) => {
        cell.addEventListener('click', () => {
            handleMove(index);
        });
    });
    
    // Control buttons
    document.getElementById('resetBtn').addEventListener('click', resetGame);
    document.getElementById('changeModeBtn').addEventListener('click', returnToMenu);
    document.getElementById('menuBtn').addEventListener('click', returnToMenu);
    
    // Modal buttons
    document.getElementById('playAgainModalBtn').addEventListener('click', () => {
        resetGame();
    });
    
    document.getElementById('menuModalBtn').addEventListener('click', () => {
        returnToMenu();
    });
    
    // Close modal on background click
    gameOverModal.addEventListener('click', (e) => {
        if (e.target === gameOverModal) {
            gameOverModal.classList.add('hidden');
        }
    });
    
    // Resize handler for win line
    window.addEventListener('resize', () => {
        if (gameState.gameActive === false) {
            const winner = checkWinner();
            if (winner) {
                drawWinLine(findWinningCombo(winner));
            }
        }
    });
}

// Update canvas size on board render
const observer = new ResizeObserver(() => {
    if (!gameState.gameActive) {
        const winner = checkWinner();
        if (winner) {
            drawWinLine(findWinningCombo(winner));
        }
    }
});

observer.observe(board);