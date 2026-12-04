

import EnemyController from "./EnemyController.js";
import Player from "./player.js";
import BulletController from "./BulletController.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const menu = document.getElementById("game-menu");
const startButton = document.getElementById("start-button");
const menuTitle = document.getElementById("menu-title");

canvas.width = 600;
canvas.height = 600;

const background = new Image();
background.src = "./images/space.png";

let player;
let enemyController;
let playerBulletController;
let enemyBulletController;

let gameState = "menu";
let didWin = false;
let animationId;

function startGame() {
    cancelAnimationFrame(animationId);

    playerBulletController =
        new BulletController(canvas, 10, "red", true);

    enemyBulletController =
        new BulletController(canvas, 4, "white", false);

    enemyController = new EnemyController(
        canvas,
        enemyBulletController,
        playerBulletController
    );

    player = new Player(canvas, 3, playerBulletController);

    didWin = false;
    gameState = "playing";

    menu.style.display = "none";

    canvas.focus();

    gameLoop();
}

function gameLoop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(background, 0, 0, canvas.width, canvas.height);

    if (gameState === "playing") {
        enemyController.draw(ctx);
        player.draw(ctx);

        playerBulletController.draw(ctx);
        enemyBulletController.draw(ctx);

        checkGameOver();
    }

    if (gameState === "finished") {
        displayGameOver();
        return;
    }

    animationId = requestAnimationFrame(gameLoop);
}

function checkGameOver() {
    if (enemyBulletController.collideWith(player)) {
        endGame(false);
    }

    if (enemyController.collideWith(player)) {
        endGame(false);
    }

    if (enemyController.enemyRows.length === 0) {
        endGame(true);
    }
}

function endGame(win) {
    gameState = "finished";
    didWin = win;

    menu.style.display = "flex";

    menuTitle.textContent = didWin ? "🏆 YOU WIN !" : "GAME OVER";

    startButton.textContent = "↻ Recommencer";
}

function displayGameOver() {
    ctx.fillStyle = "white";
    ctx.font = "50px Arial";
    ctx.textAlign = "center";

    ctx.fillText(
        didWin ? "YOU WIN!" : "GAME OVER",
        canvas.width / 2,
        canvas.height / 2
    );
}

startButton.addEventListener("click", startGame);

// Affiche l'écran d'accueil dès l'ouverture.
ctx.fillStyle = "black";
ctx.fillRect(0, 0, canvas.width, canvas.height);

