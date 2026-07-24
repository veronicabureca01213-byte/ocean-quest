// =======================================
// ELEMENTS
// =======================================
const menuScreen = document.getElementById("menuScreen");
const gameScreen = document.getElementById("gameScreen");
const victoryScreen = document.getElementById("victoryScreen");
const defeatScreen = document.getElementById("defeatScreen");

const startBtn = document.getElementById("startBtn");
const playAgainBtn = document.getElementById("playAgainBtn");
const retryBtn = document.getElementById("retryBtn");
const menuButtons = document.querySelectorAll(".backToMenuBtn");
const diffButtons = document.querySelectorAll(".diffBtn");

const player = document.getElementById("player");
const sunfish = document.getElementById("sunfish");
const sharks = document.querySelectorAll(".shark");

const bgMusic = document.getElementById("bgMusic");
const winSound = document.getElementById("winSound");

// =======================================
// AUDIO CONFIG
// =======================================
bgMusic.src = ""; 
winSound.src = ""; 
bgMusic.volume = 0.5;
winSound.volume = 1;

// =======================================
// GAME STATE
// =======================================
let playerX = 120;
let playerY = 120;
const speed = 8;

let sharkData = [];
let gameInterval;
let baseSharkSpeed = 4.5; // Defaults to medium speed setting

// =======================================
// DIFFICULTY SELECTOR SYSTEM
// =======================================
diffButtons.forEach(button => {
    button.onclick = function() {
        diffButtons.forEach(btn => btn.classList.remove("active"));
        this.classList.add("active");
        baseSharkSpeed = parseFloat(this.getAttribute("data-speed"));
    };
});

// =======================================
// GAME CONTROL LOGIC
// =======================================
function startGame() {
    menuScreen.classList.add("hidden");
    victoryScreen.classList.add("hidden");
    defeatScreen.classList.add("hidden");
    gameScreen.classList.remove("hidden");

    resetPlayer();

    // Random Sunfish Position - STRICTLY spawns only on the right half of the screen
    const halfWidth = window.innerWidth / 2;
    const fishX = Math.random() * (halfWidth - 200) + halfWidth; 
    const fishY = Math.random() * (window.innerHeight - 250) + 100;

    sunfish.style.left = fishX + "px";
    sunfish.style.top = fishY + "px";
    sunfish.style.display = "block";

    // Setup Sharks with current difficulty configuration
    setupSharks();

    bgMusic.currentTime = 0;
    bgMusic.play().catch(() => {});

    // Clear old loops and run clean at 60 FPS
    clearInterval(gameInterval);
    gameInterval = setInterval(updateGameLoop, 1000 / 60);
}

function resetPlayer() {
    playerX = 120;
    playerY = 120;
    player.style.left = playerX + "px";
    player.style.top = playerY + "px";
}

function setupSharks() {
    sharkData = [];
    
    sharks.forEach((shark, index) => {
        // Line them up dynamically based on visible width segment dividers
        const segmentWidth = window.innerWidth / (sharks.length + 1);
        const sharkX = segmentWidth * (index + 1) - 60;
        
        const sharkY = Math.random() * (window.innerHeight - 150) + 50;
        
        // Use difficulty dynamic parameter + some slight variety fluctuation per shark
        const individualSpeed = baseSharkSpeed + (Math.random() * 0.8 - 0.4);
        const directionSign = Math.random() > 0.5 ? 1 : -1;

        shark.style.left = sharkX + "px";
        shark.style.top = sharkY + "px";

        sharkData.push({
            element: shark,
            x: sharkX,
            y: sharkY,
            speedY: individualSpeed * directionSign
        });
    });
}

// =======================================
// ENGINE LOOP
// =======================================
function updateGameLoop() {
    if (gameScreen.classList.contains("hidden")) return;

    sharkData.forEach(shark => {
        shark.y += shark.speedY;

        const maxSharkY = window.innerHeight - shark.element.offsetHeight;
        if (shark.y <= 0) {
            shark.y = 0;
            shark.speedY *= -1;
        } else if (shark.y >= maxSharkY) {
            shark.y = maxSharkY;
            shark.speedY *= -1;
        }

        shark.element.style.top = shark.y + "px";

        // Handle shark touch processing
        checkSharkCollision(shark.element);
    });
}

// =======================================
// SYSTEM SCREEN TRANSITIONS
// =======================================
function winGame() {
    clearInterval(gameInterval);
    gameScreen.classList.add("hidden");
    victoryScreen.classList.remove("hidden");
    bgMusic.pause();
    winSound.play();
}

function loseGame() {
    clearInterval(gameInterval);
    gameScreen.classList.add("hidden");
    defeatScreen.classList.remove("hidden");
    bgMusic.pause();
}

function returnToMainMenu() {
    clearInterval(gameInterval);
    victoryScreen.classList.add("hidden");
    defeatScreen.classList.add("hidden");
    gameScreen.classList.add("hidden");
    menuScreen.classList.remove("hidden");
    bgMusic.pause();
}

// =======================================
// BUTTON EVENT LINKS
// =======================================
startBtn.onclick = startGame;
playAgainBtn.onclick = startGame;
retryBtn.onclick = startGame;

menuButtons.forEach(btn => {
    btn.onclick = returnToMainMenu;
});

// =======================================
// CONTROL INTERFACES
// =======================================
document.addEventListener("keydown", function(e){
    if(gameScreen.classList.contains("hidden")) return;

    switch(e.key){
        case "ArrowUp":
            playerY -= speed;
            break;
        case "ArrowDown":
            playerY += speed;
            break;
        case "ArrowLeft":
            playerX -= speed;
            break;
        case "ArrowRight":
            playerX += speed;
            break;
        default:
            return;
    }

    const maxX = window.innerWidth - player.offsetWidth;
    const maxY = window.innerHeight - player.offsetHeight;

    playerX = Math.max(0, Math.min(playerX, maxX));
    playerY = Math.max(0, Math.min(playerY, maxY));

    player.style.left = playerX + "px";
    player.style.top = playerY + "px";

    checkGoalCollision();
});

// =======================================
// COLLISION EVALUATIONS
// =======================================
function checkGoalCollision(){
    const playerRect = player.getBoundingClientRect();
    const fishRect = sunfish.getBoundingClientRect();

    if(
        playerRect.left < fishRect.right &&
        playerRect.right > fishRect.left &&
        playerRect.top < fishRect.bottom &&
        playerRect.bottom > fishRect.top
    ){
        sunfish.style.display = "none";
        setTimeout(function(){
            winGame();
        }, 400);
    }
}

function checkSharkCollision(sharkElement) {
    const playerRect = player.getBoundingClientRect();
    const sharkRect = sharkElement.getBoundingClientRect();

    // 15px hit validation balance to cover image transparency nicely
    if(
        playerRect.left < sharkRect.right - 15 &&
        playerRect.right > sharkRect.left + 15 &&
        playerRect.top < sharkRect.bottom - 15 &&
        playerRect.bottom > sharkRect.top + 15
    ){
        loseGame();
    }
}

// =======================================
// RESIZE
// =======================================
window.addEventListener("resize", function(){
    playerX = Math.min(playerX, window.innerWidth-player.offsetWidth);
    playerY = Math.min(playerY, window.innerHeight-player.offsetHeight);
    player.style.left = playerX + "px";
    player.style.top = playerY + "px";
});
