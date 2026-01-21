const board = document.getElementById('board');
const cells = document.querySelectorAll('.cell');
const status = document.getElementById('status');
const restartButton = document.getElementById('restartButton');
const aiFirstButton = document.getElementById('aiFirstButton');

let gameBoard = Array(9).fill(null);
let isPlayerTurn = true;

// Initialize the game
function initGame() {
    gameBoard = Array(9).fill(null);
    isPlayerTurn = true;
    cells.forEach(cell => {
        cell.textContent = '';
        cell.classList.remove('x', 'o');
    });
    status.textContent = 'Your turn (X)';
}

// Make AI play first
async function aiPlaysFirst() {
    // Reset the board
    initGame();
    
    // Set player turn to false so AI can play
    isPlayerTurn = false;
    status.textContent = 'AI is thinking...';
    
    // Get AI's move
    try {
        const response = await fetch('http://localhost:3000/api/move', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ board: gameBoard }),
        });

        const data = await response.json();
        makeMove(data.move, 'X');
        
        // Switch back to player's turn
        isPlayerTurn = true;
        status.textContent = 'Your turn (O)';
    } catch (error) {
        console.error('Error:', error);
        status.textContent = 'Error occurred. Please try again.';
    }
}

// Handle cell click
async function handleCellClick(e) {
    const cell = e.target;
    const index = cell.dataset.cellIndex;

    if (gameBoard[index] || !isPlayerTurn) return;

    // Player's move
    makeMove(index, 'O');
    
    if (checkWinner(gameBoard)) {
        status.textContent = 'You won!';
        return;
    }

    if (gameBoard.every(cell => cell !== null)) {
        status.textContent = 'Draw!';
        return;
    }

    // AI's turn
    isPlayerTurn = false;
    status.textContent = 'AI is thinking...';

    try {
        const response = await fetch('http://localhost:3000/api/move', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ board: gameBoard }),
        });

        const data = await response.json();
        makeMove(data.move, 'X');

        if (checkWinner(gameBoard)) {
            status.textContent = 'AI won!';
        } else if (gameBoard.every(cell => cell !== null)) {
            status.textContent = 'Draw!';
        } else {
            isPlayerTurn = true;
            status.textContent = 'Your turn (O)';
        }
    } catch (error) {
        console.error('Error:', error);
        status.textContent = 'Error occurred. Please try again.';
    }
}

// Make a move
function makeMove(index, player) {
    gameBoard[index] = player;
    cells[index].textContent = player;
    cells[index].classList.add(player.toLowerCase());
}

// Check for winner
function checkWinner(board) {
    const winPatterns = [
        [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
        [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
        [0, 4, 8], [2, 4, 6] // Diagonals
    ];

    for (let pattern of winPatterns) {
        const [a, b, c] = pattern;
        if (board[a] && board[a] === board[b] && board[a] === board[c]) {
            return board[a];
        }
    }
    return null;
}

// Event listeners
cells.forEach(cell => {
    cell.addEventListener('click', handleCellClick);
});

restartButton.addEventListener('click', initGame);
aiFirstButton.addEventListener('click', aiPlaysFirst);

// Initialize the game
initGame(); 