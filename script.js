function Gameboard() {
  const rows = 3;
  const cols = 3;
  const board = [];

  for (let i = 0; i < rows; i++) {
    board[i] = [];
    for (let j = 0; j < cols; j++) {
      board[i].push(Cell());
    }
  }

  const getBoard = () => board;

  const placeTic = (row, col, player) => {
    board[row][col].setValue(player.getSymbol());
  };

  const checkEmpty = (row, col) => {
    return board[row][col].getValue() === "";
  };

  const printBoard = () => {
    const boardState = board.map((row) => row.map((cell) => cell.getValue()));
    console.log(boardState);
  };

  const checkWinCondition = (row, col) => {
    const playerSymbol = board[row][col].getValue();
    if (playerSymbol === "") return false;

    let count = 0;
    for (let i = 0; i < cols; i++) {
      if (board[row][i].getValue() === playerSymbol) {
        count++;
      } else {
        count = 0;
      }
      if (count === 3) return true;
    }

    count = 0;
    for (let i = 0; i < rows; i++) {
      if (board[i][col].getValue() === playerSymbol) {
        count++;
      } else {
        count = 0;
      }
      if (count === 3) return true;
    }

    count = 0;
    for (let i = 0; i < Math.min(rows, cols); i++) {
      if (board[i][i].getValue() === playerSymbol) {
        count++;
      } else {
        count = 0;
      }
      if (count === 3) return true;
    }

    count = 0;
    for (let i = 0; i < Math.min(rows, cols); i++) {
      if (board[i][cols - 1 - i].getValue() === playerSymbol) {
        count++;
      } else {
        count = 0;
      }
      if (count === 3) return true;
    }

    return false;
  };

  const Draw = () => {
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        if (board[i][j].getValue() === "") {
          return false;
        }
      }
    }
    return true;
  };

  const resetBoard = () => {
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        board[i][j].setValue("");
      }
    }
  };

  return {
    getBoard,
    placeTic,
    printBoard,
    checkWinCondition,
    Draw,
    resetBoard,
    checkEmpty,
  };
}

function Cell() {
  let value = "";

  const getValue = () => value;

  const setValue = (newValue) => {
    value = newValue;
  };

  return { getValue, setValue };
}

function Player(name, symbol) {
  const getName = () => name;
  const getSymbol = () => symbol;
  return { getName, getSymbol };
}

const GameController = (
  playerOneName = "Player One",
  playerTwoName = "Player Two"
) => {
  const board = Gameboard();

  const players = [Player(playerOneName, "X"), Player(playerTwoName, "O")];

  let activePlayer = players[0];

  const switchPlayer = () => {
    activePlayer = activePlayer === players[0] ? players[1] : players[0];
  };

  const getActivePlayer = () => activePlayer;

  const printNewTurn = () => {
    console.log(
      `It's ${activePlayer.getName()}'s turn (${activePlayer.getSymbol()})`
    );
  };

  const playTurn = (row, col) => {
    console.log(
      `${activePlayer.getName()} places ${activePlayer.getSymbol()} at (${row}, ${col})`
    );
    if (board.checkEmpty(row, col)) {
      board.placeTic(row, col, activePlayer);
    } else {
      console.log("Pick another cell!");
      return;
    }
    board.printBoard();

    if (board.checkWinCondition(row, col)) {
      board.resetBoard();
      return { gameOver: true, winner: activePlayer };
    }
    if (board.Draw()) {
      board.resetBoard();
      return { gameOver: true, draw: true };
    }
    switchPlayer();
    printNewTurn();
  };
  return {
    playTurn,
    getActivePlayer,
    printNewTurn,
    getBoard: board.getBoard,
    resetBoard: board.resetBoard,
  };
};

const playDialog = document.getElementById("playDialog");
const startBtn = document.getElementById("startBtn");
const playerOneInput = document.getElementById("playerOneInput");
const playerTwoInput = document.getElementById("playerTwoInput");
const gameOverDialog = document.getElementById("gameOverDialog");
const gameOverMessage = document.getElementById("gameOverMessage");
const restartBtn = document.getElementById("restartBtn");

playDialog.showModal();
gameOverDialog.close();

function ScreenController() {
  let game;

  const playerTurn = document.getElementById("playerTurn");
  const boardDiv = document.getElementById("boardDiv");
  const resetBtn = document.getElementById("resetBtn");

  const updateScreen = () => {
    if (!game) return;

    boardDiv.innerHTML = "";

    const board = game.getBoard();
    const activePlayer = game.getActivePlayer();
    playerTurn.textContent = `It's ${activePlayer.getName()}'s turn (${activePlayer.getSymbol()})`;

    board.forEach((row, rowIndex) => {
      row.forEach((cell, colIndex) => {
        const cellButton = document.createElement("button");
        cellButton.classList.add("cell");
        cellButton.dataset.column = colIndex;
        cellButton.dataset.row = rowIndex;
        cellButton.textContent = cell.getValue();
        boardDiv.appendChild(cellButton);
      });
    });
  };

  startBtn.addEventListener("click", (e) => {
    e.preventDefault();
    const playerOneName = playerOneInput.value || "Player One";
    const playerTwoName = playerTwoInput.value || "Player Two";
    game = GameController(playerOneName, playerTwoName);

    playDialog.close();
    gameOverDialog.close();
    updateScreen();
  });

  boardDiv.addEventListener("click", (e) => {
    const cellBtn = e.target.closest(".cell");
    if (!cellBtn || !game) return;
    const row = Number(cellBtn.dataset.row);
    const col = Number(cellBtn.dataset.column);
    const result = game.playTurn(row, col);
    if (result?.gameOver) {
      gameOverMessage.textContent = result.draw
        ? "It's a draw!"
        : `${result.winner.getName()} wins!`;
      gameOverDialog.showModal();
    }
    updateScreen();
  });

  resetBtn.addEventListener("click", () => {
    if (!game) return;
    game.resetBoard();
    updateScreen();
  });
  restartBtn.addEventListener("click", () => {
    gameOverDialog.close();
    updateScreen();
  });
}

ScreenController();
