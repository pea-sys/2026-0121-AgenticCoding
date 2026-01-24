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
    autoTimeout: null,
    storyMode: false,
    storyChapter: 0,
    timeAttackMode: false,
    timeRemaining: 60,
    timeAttackInterval: null,
    startTime: 0,
    endTime: 0
};

// Initialize the game
window.addEventListener('DOMContentLoaded', () => {
    // Show mode select screen
    showModeSelect();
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
    
    // エフェクトを再生
    createPlacementEffect(toPeg);
    
    return true;
}

function createPlacementEffect(pegIdx) {
    // 棒内の円盤要素を取得
    const disksArea = document.getElementById(`disks${pegIdx}`);
    const diskElements = disksArea.querySelectorAll('.disk');
    
    // 最後に追加された円盤要素
    if (diskElements.length === 0) return;
    
    const lastDisk = diskElements[diskElements.length - 1];
    const rect = lastDisk.getBoundingClientRect();
    
    // パーティクルエフェクトを生成
    for (let i = 0; i < 12; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        document.body.appendChild(particle);
        
        // ランダムな方向と速度
        const angle = (Math.PI * 2 / 12) * i + (Math.random() - 0.5) * 0.5;
        const velocity = 200 + Math.random() * 100;
        const vx = Math.cos(angle) * velocity;
        const vy = Math.sin(angle) * velocity;
        
        // 初期位置（円盤の中心）
        particle.style.left = rect.left + rect.width / 2 + 'px';
        particle.style.top = rect.top + rect.height / 2 + 'px';
        
        // アニメーション
        let x = rect.left + rect.width / 2;
        let y = rect.top + rect.height / 2;
        let vx2 = vx;
        let vy2 = vy;
        const gravity = 300;
        const duration = 1000;
        const startTime = Date.now();
        
        function animateParticle() {
            const elapsed = Date.now() - startTime;
            const progress = elapsed / duration;
            
            if (progress >= 1) {
                particle.remove();
                return;
            }
            
            // 物理演算
            vy2 += gravity * (elapsed / 1000) * 0.016;
            x += vx2 * (elapsed / 1000) * 0.016;
            y += vy2 * (elapsed / 1000) * 0.016;
            
            particle.style.left = x + 'px';
            particle.style.top = y + 'px';
            particle.style.opacity = 1 - progress;
            
            requestAnimationFrame(animateParticle);
        }
        
        animateParticle();
    }
    
    // パルスエフェクト（ディスク中心）
    const pulse = document.createElement('div');
    pulse.className = 'pulse-effect';
    pulse.style.left = rect.left + rect.width / 2 + 'px';
    pulse.style.top = rect.top + rect.height / 2 + 'px';
    document.body.appendChild(pulse);
    
    setTimeout(() => pulse.remove(), 600);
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
    
    if (gameState.timeAttackMode) {
        // タイムアタックモード
        clearInterval(gameState.timeAttackInterval);
        const timeUsed = 60 - gameState.timeRemaining;
        const score = Math.max(0, 1000 - actualMoves * 10 - timeUsed * 5);
        
        document.getElementById('finalScore').textContent = score;
        document.getElementById('timeAttackScore').style.display = 'block';
        document.getElementById('scorePlayerName').value = document.getElementById('playerName').value;
        document.getElementById('scorePlayerName').focus();
        
        showMessage(`🎉 クリア！ スコア: ${score}`, 'success');
        return;
    }
    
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
    
    // ストーリーモード進行
    if (gameState.storyMode) {
        setTimeout(() => {
            const chapter = storyData.chapters[gameState.storyChapter];
            showStoryPanel(chapter.character, chapter.emoji, chapter.onComplete);
            
            // 次のチャプターボタンを表示
            if (gameState.storyChapter < storyData.chapters.length - 1) {
                document.getElementById('storyText').innerHTML += 
                    '<br><br><button onclick="nextChapter()" style="margin-top: 15px; padding: 10px 20px; background: #667eea; color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: bold;">次のチャプターへ →</button>';
            } else {
                document.getElementById('storyText').innerHTML += 
                    '<br><br><button onclick="showEnding()" style="margin-top: 15px; padding: 10px 20px; background: #FFD700; color: #333; border: none; border-radius: 8px; cursor: pointer; font-weight: bold;">エンディングを見る 🏆</button>';
            }
        }, 2000);
    }
}

function nextChapter() {
    gameState.storyChapter++;
    if (gameState.storyChapter < storyData.chapters.length) {
        loadChapter(gameState.storyChapter);
    }
}

function showEnding() {
    closeStoryPanel();
    const endingText = `
    <div class="ending-screen">
        <h1>🎉 冒険 完 🎉</h1>
        <div class="ending-content">
            <p>おめでとう！</p>
            <p>君は秘宝の宮殿すべてを制覇し、</p>
            <p>ハノイ遺跡の最大の秘宝を手に入れた！</p>
            <br>
            <p>🏆 秘宝：「無限の知恵の水晶」 🏆</p>
            <br>
            <p>この冒険を通じて、君は：</p>
            <p>✓ 論理的な思考を学んだ</p>
            <p>✓ 難しい問題を解く力を得た</p>
            <p>✓ 新しい世界の扉を開いた</p>
            <br>
            <p>次の冒険はいつ？</p>
        </div>
        <button onclick="backToMenu()" class="ending-btn">メニューに戻る</button>
    </div>
    `;
    document.getElementById('messageArea').innerHTML = endingText;
}

// Time Attack Mode
function startTimeAttack() {
    gameState.startTime = Date.now();
    gameState.timeRemaining = 60;
    gameState.timeAttackInterval = setInterval(updateTimer, 100);
}

function stopTimeAttack() {
    if (gameState.timeAttackInterval) {
        clearInterval(gameState.timeAttackInterval);
    }
    gameState.timeAttackMode = false;
}

function updateTimer() {
    const elapsed = (Date.now() - gameState.startTime) / 1000;
    gameState.timeRemaining = 60 - elapsed;
    
    const timerEl = document.getElementById('timerValue');
    if (timerEl) {
        timerEl.textContent = Math.max(0, gameState.timeRemaining).toFixed(1);
        
        // 時間切れ
        if (gameState.timeRemaining <= 0) {
            clearInterval(gameState.timeAttackInterval);
            gameState.timeAttackMode = false;
            timeAttackGameOver();
        }
    }
}

function timeAttackGameOver() {
    showMessage('🔴 時間切れ！', 'error');
    document.getElementById('timeAttackScore').style.display = 'none';
    document.getElementById('backBtn').disabled = false;
    
    // ゲーム停止
    document.getElementById('difficulty').disabled = false;
    for (let peg of document.querySelectorAll('.peg')) {
        peg.style.pointerEvents = 'none';
    }
}

function submitScore() {
    const playerName = document.getElementById('scorePlayerName').value.trim();
    if (!playerName) {
        alert('名前を入力してね！');
        return;
    }
    
    const score = {
        name: playerName,
        difficulty: 4,
        moveCount: gameState.moveCount,
        minMoves: gameState.minMoves,
        timeUsed: 60 - gameState.timeRemaining,
        timestamp: new Date().toISOString()
    };
    
    // サーバーに送信
    fetch('/api/scores', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(score)
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            alert('ランキングに登録しました！🎉');
            showRanking();
        }
    })
    .catch(err => {
        console.log('スコア送信エラー:', err);
        // オフライン対応
        saveScoreLocally(score);
    });
}

function saveScoreLocally(score) {
    let scores = JSON.parse(localStorage.getItem('timeAttackScores') || '[]');
    scores.push(score);
    scores.sort((a, b) => {
        // 移動数が少ないほど高スコア、同じなら時間が早いほど高スコア
        if (a.moveCount !== b.moveCount) {
            return a.moveCount - b.moveCount;
        }
        return a.timeUsed - b.timeUsed;
    });
    localStorage.setItem('timeAttackScores', JSON.stringify(scores.slice(0, 20)));
    alert('ランキングに登録しました！🎉');
    showRanking();
}

function showRanking() {
    // サーバーからランキング取得
    fetch('/api/scores')
    .then(res => res.json())
    .then(data => {
        displayRanking(data.scores || []);
    })
    .catch(err => {
        console.log('ランキング取得エラー:', err);
        // ローカルランキングを表示
        const scores = JSON.parse(localStorage.getItem('timeAttackScores') || '[]');
        displayRanking(scores);
    });
}

function displayRanking(scores) {
    let html = '<div class="ranking-screen">';
    html += '<h2>🏆 タイムアタック ランキング 🏆</h2>';
    html += '<table class="ranking-table">';
    html += '<thead><tr><th>順位</th><th>名前</th><th>移動数</th><th>時間</th><th>スコア</th></tr></thead>';
    html += '<tbody>';
    
    scores.slice(0, 10).forEach((score, idx) => {
        const calcScore = Math.max(0, 1000 - score.moveCount * 10 - score.timeUsed * 5);
        html += `<tr class="${idx === 0 ? 'rank-1' : idx === 1 ? 'rank-2' : idx === 2 ? 'rank-3' : ''}">`;
        html += `<td>${idx + 1}${idx === 0 ? ' 🥇' : idx === 1 ? ' 🥈' : idx === 2 ? ' 🥉' : ''}</td>`;
        html += `<td>${score.name}</td>`;
        html += `<td>${score.moveCount}</td>`;
        html += `<td>${score.timeUsed.toFixed(1)}秒</td>`;
        html += `<td>${calcScore}</td>`;
        html += '</tr>';
    });
    
    html += '</tbody></table>';
    html += '<button onclick="backToMenu()" class="btn btn-primary" style="margin-top: 20px;">メニューに戻る</button>';
    html += '</div>';
    
    document.getElementById('messageArea').innerHTML = html;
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

// Story Mode Functions
const storyData = {
    chapters: [
        {
            title: '第1章：古い遺跡への入口',
            difficulty: 3,
            character: 'ルナ',
            emoji: '🧙‍♀️',
            intro: 'こんにちは！私はハノイ遺跡の探検家ルナです。\nこの古い遺跡には、魔法の秘宝が隠されているって聞いたの。\n最初のしかけを解いてみてよ！',
            onComplete: 'やった！最初のドアが開いたね。\n次の部屋に進もう！'
        },
        {
            title: '第2章：魔法の間',
            difficulty: 4,
            character: 'ミスティ',
            emoji: '✨',
            intro: 'ようこそ、魔法の間へ。\n私はこの部屋の守り人ミスティ。\nさらに複雑なしかけが待っているよ。\n力を合わせて解いてみようね！',
            onComplete: 'すごい！君は本当に賢いね。\n次は...最終の間だ。\n準備はいい？'
        },
        {
            title: '第3章：秘宝の宮殿',
            difficulty: 5,
            character: 'アルダー',
            emoji: '👑',
            intro: '遂に到着したな。\n最後の部屋、秘宝の宮殿だ。\nこれが一番難しいしかけ。\n成功したら、秘宝は君のものだ！',
            onComplete: 'やったな！君が秘宝を手に入れた！\n勇敢な探検家よ、\nおめでとう！'
        }
    ]
};

function showModeSelect() {
    document.getElementById('modeSelectScreen').style.display = 'block';
    document.getElementById('gameScreen').style.display = 'none';
}

function startStoryMode() {
    gameState.storyMode = true;
    gameState.storyChapter = 0;
    document.getElementById('modeSelectScreen').style.display = 'none';
    document.getElementById('gameScreen').style.display = 'block';
    document.getElementById('storyProgress').style.display = 'block';
    loadChapter(0);
}

function startClassicMode() {
    gameState.storyMode = false;
    document.getElementById('modeSelectScreen').style.display = 'none';
    document.getElementById('gameScreen').style.display = 'block';
    document.getElementById('storyProgress').style.display = 'none';
    document.getElementById('timeAttackPanel').style.display = 'none';
    resetGame();
}

function startTimeAttackMode() {
    gameState.timeAttackMode = true;
    gameState.storyMode = false;
    document.getElementById('modeSelectScreen').style.display = 'none';
    document.getElementById('gameScreen').style.display = 'block';
    document.getElementById('storyProgress').style.display = 'none';
    document.getElementById('timeAttackPanel').style.display = 'block';
    document.getElementById('timeAttackScore').style.display = 'none';
    
    gameState.difficulty = 4;
    document.getElementById('difficulty').value = 4;
    document.getElementById('difficulty').disabled = true;
    
    resetGame();
    startTimeAttack();
}

function loadChapter(chapterIdx) {
    const chapter = storyData.chapters[chapterIdx];
    gameState.difficulty = chapter.difficulty;
    document.getElementById('difficulty').value = chapter.difficulty;
    document.getElementById('storyChapter').textContent = chapter.title;
    
    resetGame();
    showStoryPanel(chapter.character, chapter.emoji, chapter.intro);
}

function showStoryPanel(character, emoji, text) {
    document.getElementById('characterImage').textContent = emoji;
    document.getElementById('characterName').textContent = character;
    document.getElementById('storyText').textContent = text;
    document.getElementById('storyPanel').style.display = 'block';
}

function closeStoryPanel() {
    document.getElementById('storyPanel').style.display = 'none';
}

function backToMenu() {
    if (gameState.autoMode) {
        stopAutoMode();
    }
    if (gameState.timeAttackMode) {
        stopTimeAttack();
    }
    showModeSelect();
}
