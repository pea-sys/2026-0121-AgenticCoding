// Game state
let gameState = {
    pegs: [[], [], []],
    selectedPeg: null,
    moveCount: 0,
    difficulty: 3,
    minMoves: 0,
    draggedDiskElement: null,
    draggedFromPeg: null,
    autoMode: false,
    autoSpeed: 1,
    autoQueue: [],
    autoTimeout: null
};

// Initialize the game
window.addEventListener('DOMContentLoaded', () => {
    resetGame();
});

function resetGame() {
    // Initialize pegs with disks
    gameState.pegs = [[], [], []];
    gameState.selectedPeg = null;
    gameState.moveCount = 0;
    
    // Add disks to first peg (largest to smallest)
    for (let i = gameState.difficulty; i >= 1; i--) {
        gameState.pegs[0].push(i);
    }
    
    // Calculate minimum moves: 2^n - 1
    gameState.minMoves = Math.pow(2, gameState.difficulty) - 1;
    
    // Clear message area
    clearMessage();
    
    // Render the game
    render();
}

function render() {
    // Update move count
    document.getElementById('moveCount').textContent = gameState.moveCount;
    document.getElementById('minMoves').textContent = gameState.minMoves;
    
    // Render each peg
    for (let pegIdx = 0; pegIdx < 3; pegIdx++) {
        const disksArea = document.getElementById(`disks${pegIdx}`);
        disksArea.innerHTML = '';
        
        // Add disks to the peg
        for (let disk of gameState.pegs[pegIdx]) {
            const diskEl = document.createElement('div');
            diskEl.className = `disk size${disk}`;
            diskEl.textContent = disk;
            diskEl.draggable = true;
            diskEl.dataset.pegIdx = pegIdx;
            diskEl.dataset.diskSize = disk;
            
            // ドラッグイベントリスナー
            diskEl.addEventListener('dragstart', (e) => handleDragStart(e, pegIdx, disk));
            diskEl.addEventListener('dragend', handleDragEnd);
            
            disksArea.appendChild(diskEl);
        }
        
        // ドロップゾーンのイベントリスナー
        const disksArea2 = document.getElementById(`disks${pegIdx}`);
        disksArea2.addEventListener('dragover', (e) => handleDragOver(e, pegIdx));
        disksArea2.addEventListener('drop', (e) => handleDrop(e, pegIdx));
        disksArea2.addEventListener('dragleave', handleDragLeave);
    }
    
    // Update selected peg styling (for click mode)
    for (let i = 0; i < 3; i++) {
        const pegEl = document.getElementById(`peg${i}`);
        if (i === gameState.selectedPeg) {
            pegEl.classList.add('selected');
        } else {
            pegEl.classList.remove('selected');
        }
    }
}

function handleDragStart(e, pegIdx, diskSize) {
    gameState.draggedFromPeg = pegIdx;
    gameState.draggedDiskElement = e.target;
    e.target.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/html', e.target.innerHTML);
}

function handleDragEnd(e) {
    e.target.classList.remove('dragging');
    // Remove all drag-over classes
    document.querySelectorAll('.disks-area').forEach(el => {
        el.classList.remove('drag-over');
    });
}

function handleDragOver(e, pegIdx) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    document.getElementById(`disks${pegIdx}`).classList.add('drag-over');
}

function handleDragLeave(e) {
    if (e.target.classList.contains('disks-area')) {
        e.target.classList.remove('drag-over');
    }
}

function handleDrop(e, pegIdx) {
    e.preventDefault();
    document.getElementById(`disks${pegIdx}`).classList.remove('drag-over');
    
    if (gameState.draggedFromPeg !== null && gameState.draggedFromPeg !== pegIdx) {
        if (moveDisk(gameState.draggedFromPeg, pegIdx)) {
            gameState.moveCount++;
            gameState.selectedPeg = null;
            render();
            
            // Check if game is won
            if (gameState.pegs[2].length === gameState.difficulty) {
                winGame();
            }
        }
    }
    gameState.draggedFromPeg = null;
}

function selectPeg(pegIdx) {
    if (gameState.selectedPeg === null) {
        // Select a peg if it has disks
        if (gameState.pegs[pegIdx].length > 0) {
            gameState.selectedPeg = pegIdx;
            render();
        } else {
            showMessage('円盤がありません', 'error');
        }
    } else if (gameState.selectedPeg === pegIdx) {
        // Deselect the same peg
        gameState.selectedPeg = null;
        render();
    } else {
        // Try to move disk from selectedPeg to pegIdx
        if (moveDisk(gameState.selectedPeg, pegIdx)) {
            gameState.moveCount++;
            gameState.selectedPeg = null;
            render();
            
            // Check if game is won
            if (gameState.pegs[2].length === gameState.difficulty) {
                winGame();
            }
        }
    }
}

function moveDisk(fromPeg, toPeg) {
    if (gameState.pegs[fromPeg].length === 0) {
        showMessage('円盤がありません', 'error');
        return false;
    }
    
    const disk = gameState.pegs[fromPeg][gameState.pegs[fromPeg].length - 1];
    const targetDisk = gameState.pegs[toPeg].length > 0 
        ? gameState.pegs[toPeg][gameState.pegs[toPeg].length - 1]
        : null;
    
    // Check if move is valid (can't place larger disk on smaller disk)
    if (targetDisk && disk > targetDisk) {
        showMessage('大きい円盤は小さい円盤の上に置けません！', 'error');
        return false;
    }
    
    // Move the disk
    gameState.pegs[fromPeg].pop();
    gameState.pegs[toPeg].push(disk);
    
    return true;
}

function showMessage(text, type = 'info') {
    const messageArea = document.getElementById('messageArea');
    messageArea.innerHTML = `<div class="message ${type}">${text}</div>`;
    
    // Auto-clear error and info messages
    if (type !== 'success') {
        setTimeout(() => {
            if (messageArea.innerHTML.includes(text)) {
                messageArea.innerHTML = '';
            }
        }, 3000);
    }
}

function clearMessage() {
    document.getElementById('messageArea').innerHTML = '';
}

function winGame() {
    const pegCount = gameState.difficulty;
    const minMoves = gameState.minMoves;
    const actualMoves = gameState.moveCount;
    
    let message = `🎉 やったね！すべての円盤を移動できました！\n`;
    message += `移動数: ${actualMoves} (最少: ${minMoves})`;
    
    if (actualMoves === minMoves) {
        message += '\n⭐ パーフェクト！最高のプレーです！';
        showMessage(message, 'success');
    } else if (actualMoves <= minMoves + 5) {
        message += '\n🌟 すごい！いい成績です！';
        showMessage(message, 'success');
    } else {
        message += '\n👍 クリア成功！もっと少ない回数でできるかな？';
        showMessage(message, 'success');
    }
}

function changeDifficulty(difficulty) {
    gameState.difficulty = parseInt(difficulty);
    resetGame();
}

function showHint() {
    const difficulty = gameState.difficulty;
    let hintText = '';
    
    if (difficulty === 3) {
        hintText = '💡 ヒント: 小さい円盤を B の棒に移してから、大きい円盤を C に移そう！';
    } else if (difficulty === 4) {
        hintText = '💡 ヒント: 3枚の円盤を C に移してから、一番大きい円盤を B に移し、残りの3枚を C に移そう！';
    } else if (difficulty === 5) {
        hintText = '💡 ヒント: まず4枚を B に移してから、一番大きい円盤を C に移し、4枚を C に移そう！';
    }
    
    showMessage(hintText, 'info');
}

// Auto mode functions
function toggleAutoMode() {
    if (gameState.autoMode) {
        stopAutoMode();
    } else {
        startAutoMode();
    }
}

function startAutoMode() {
    gameState.autoMode = true;
    gameState.autoQueue = [];
    
    // ハノイの塔を解く
    solveHanoi(gameState.difficulty, 0, 2, 1);
    
    // UIを更新
    document.getElementById('autoControlsArea').style.display = 'block';
    document.getElementById('autoBtn').textContent = '⏸ 実行中...';
    document.getElementById('autoBtn').disabled = true;
    document.getElementById('resetBtn').disabled = true;
    document.getElementById('hintBtn').disabled = true;
    document.getElementById('difficulty').disabled = true;
    
    // 最初の移動を実行
    executeNextAutoMove();
}

function stopAutoMode() {
    gameState.autoMode = false;
    if (gameState.autoTimeout) {
        clearTimeout(gameState.autoTimeout);
    }
    gameState.autoQueue = [];
    
    document.getElementById('autoControlsArea').style.display = 'none';
    document.getElementById('autoBtn').textContent = '⚡ オートモード';
    document.getElementById('autoBtn').disabled = false;
    document.getElementById('resetBtn').disabled = false;
    document.getElementById('hintBtn').disabled = false;
    document.getElementById('difficulty').disabled = false;
}

function solveHanoi(n, source, target, auxiliary) {
    if (n === 1) {
        gameState.autoQueue.push({ from: source, to: target });
        return;
    }
    
    solveHanoi(n - 1, source, auxiliary, target);
    gameState.autoQueue.push({ from: source, to: target });
    solveHanoi(n - 1, auxiliary, target, source);
}

function executeNextAutoMove() {
    if (!gameState.autoMode || gameState.autoQueue.length === 0) {
        if (gameState.autoQueue.length === 0 && gameState.autoMode) {
            gameState.autoMode = false;
            document.getElementById('autoControlsArea').style.display = 'none';
            document.getElementById('autoBtn').textContent = '⚡ オートモード';
            document.getElementById('autoBtn').disabled = false;
            document.getElementById('resetBtn').disabled = false;
            document.getElementById('hintBtn').disabled = false;
            document.getElementById('difficulty').disabled = false;
        }
        return;
    }
    
    const move = gameState.autoQueue.shift();
    if (moveDisk(move.from, move.to)) {
        gameState.moveCount++;
        render();
        
        if (gameState.pegs[2].length === gameState.difficulty) {
            gameState.autoMode = false;
            document.getElementById('autoControlsArea').style.display = 'none';
            document.getElementById('autoBtn').textContent = '⚡ オートモード';
            document.getElementById('autoBtn').disabled = false;
            document.getElementById('resetBtn').disabled = false;
            document.getElementById('hintBtn').disabled = false;
            document.getElementById('difficulty').disabled = false;
            winGame();
            return;
        }
    }
    
    // 次の移動を計画
    const delay = 800 / gameState.autoSpeed;
    gameState.autoTimeout = setTimeout(executeNextAutoMove, delay);
}

function setAutoSpeed(speed) {
    gameState.autoSpeed = parseFloat(speed);
    document.getElementById('speedLabel').textContent = speed + 'x';
}

// Keyboard support
document.addEventListener('keydown', (e) => {
    if (!gameState.autoMode) {
        if (e.key === '1') selectPeg(0);
        if (e.key === '2') selectPeg(1);
        if (e.key === '3') selectPeg(2);
    }
    if (e.key === 'r' || e.key === 'R') resetGame();
});
