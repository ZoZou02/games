// 游戏常量
const BOARD_SIZE = 15;
const CELL_SIZE = 30;
const PIECE_SIZE = 24;

// 游戏状态
const EMPTY = 0;
const BLACK = 1;
const WHITE = 2;

// 游戏变量
let board = [];
let currentPlayer = BLACK;
let gameOver = false;
let moveHistory = [];
let blackScore = 0;
let whiteScore = 0;
let gameMode = 'human'; // human, ai, ai-vs-ai
let aiLevel = 1; // 1: 简单, 2: 中等, 3: 困难
let aiThinking = false;

// 鼠标位置相关变量
let mousePos = null; // 鼠标在棋盘上的位置

// 复盘相关变量
let replayMode = false; // 是否处于复盘模式
let replayIndex = 0; // 复盘当前索引
let isPlaying = false; // 是否自动播放
let replaySpeed = 3; // 自动播放速度（1-5）
let showHint = false; // 是否显示落子提示
let replayTimer = null; // 自动播放计时器

// DOM 元素
const canvas = document.getElementById('board');
const ctx = canvas.getContext('2d');
const blackCard = document.getElementById('black-card');
const whiteCard = document.getElementById('white-card');
const blackScoreEl = document.getElementById('black-score');
const whiteScoreEl = document.getElementById('white-score');
const resetButton = document.getElementById('reset');
const undoButton = document.getElementById('undo');
const modal = document.getElementById('modal');
const modalTitle = document.getElementById('modal-title');
const resultTitle = document.getElementById('result-title');
const resultSubtitle = document.getElementById('result-subtitle');
const resultReason = document.getElementById('result-reason');
const modalClose = document.getElementById('modal-close');
const newgameBtn = document.getElementById('newgame-btn');
const gameModeSelect = document.getElementById('game-mode');
const aiLevelSelect = document.getElementById('ai-level');

// 复盘相关DOM元素
const prevMoveBtn = document.getElementById('prev-move');
const playPauseBtn = document.getElementById('play-pause');
const nextMoveBtn = document.getElementById('next-move');
const speedSlider = document.getElementById('speed-slider');
const hintToggle = document.getElementById('hint-toggle');
const moveCountEl = document.getElementById('move-count');
const replayBtn = document.getElementById('replay-btn');

// 初始化棋盘
function initBoard() {
    board = [];
    for (let i = 0; i < BOARD_SIZE; i++) {
        board[i] = [];
        for (let j = 0; j < BOARD_SIZE; j++) {
            board[i][j] = EMPTY;
        }
    }
    moveHistory = [];
    currentPlayer = BLACK;
    gameOver = false;
    
    // 重置复盘相关变量
    replayMode = false;
    replayIndex = 0;
    isPlaying = false;
    if (replayTimer) {
        clearInterval(replayTimer);
        replayTimer = null;
    }
    if (playPauseBtn) {
        playPauseBtn.textContent = '播放';
    }
    updateMoveCount();
    updateScoreCards();
    drawBoard();
}

// 更新分数卡片
function updateScoreCards() {
    if (currentPlayer === BLACK) {
        blackCard.classList.add('card-selected');
        whiteCard.classList.remove('card-selected');
    } else {
        whiteCard.classList.add('card-selected');
        blackCard.classList.remove('card-selected');
    }
    blackScoreEl.textContent = blackScore;
    whiteScoreEl.textContent = whiteScore;
}

// 更新步数显示
function updateMoveCount() {
    if (moveCountEl) {
        moveCountEl.textContent = `步数: ${replayIndex}/${moveHistory.length}`;
    }
}

// 绘制棋盘
function drawBoard() {
    // 清空画布
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // 绘制棋盘背景
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, '#e6c893');
    gradient.addColorStop(1, '#d4b07a');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // 绘制网格线
    ctx.strokeStyle = '#8b5a2b';
    ctx.lineWidth = 1;
    
    for (let i = 0; i < BOARD_SIZE; i++) {
        // 绘制竖线
        ctx.beginPath();
        ctx.moveTo(CELL_SIZE / 2 + i * CELL_SIZE, CELL_SIZE / 2);
        ctx.lineTo(CELL_SIZE / 2 + i * CELL_SIZE, canvas.height - CELL_SIZE / 2);
        ctx.stroke();
        
        // 绘制横线
        ctx.beginPath();
        ctx.moveTo(CELL_SIZE / 2, CELL_SIZE / 2 + i * CELL_SIZE);
        ctx.lineTo(canvas.width - CELL_SIZE / 2, CELL_SIZE / 2 + i * CELL_SIZE);
        ctx.stroke();
    }
    
    // 绘制天元和星位
    const starPoints = [
        {x: 3, y: 3}, {x: 3, y: 11}, {x: 7, y: 7}, {x: 11, y: 3}, {x: 11, y: 11}
    ];
    
    ctx.fillStyle = '#8b5a2b';
    starPoints.forEach(point => {
        const x = CELL_SIZE / 2 + point.x * CELL_SIZE;
        const y = CELL_SIZE / 2 + point.y * CELL_SIZE;
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fill();
    });
    
    // 绘制棋子
    for (let i = 0; i < BOARD_SIZE; i++) {
        for (let j = 0; j < BOARD_SIZE; j++) {
            if (board[i][j] !== EMPTY) {
                drawPiece(i, j, board[i][j]);
            }
        }
    }
    
    // 绘制复盘时的当前位置标记
    if (replayMode && replayIndex < moveHistory.length) {
        const move = moveHistory[replayIndex];
        drawReplayMarker(move.x, move.y);
        
        // 复盘时的落子提示
        if (showHint) {
            drawReplayHint(move.x, move.y, move.player);
        }
    }
    
    // 绘制鼠标位置的棋子预览
    if (mousePos && !gameOver && !replayMode) {
        const {x, y} = mousePos;
        if (board[x][y] === EMPTY) {
            // 检查禁手
            if (!checkForbiddenMove(x, y, currentPlayer)) {
                // 绘制半透明的棋子预览
                ctx.globalAlpha = 0.5;
                drawPiece(x, y, currentPlayer);
                ctx.globalAlpha = 1;
            }
        }
    }
    
    // 游戏中的落子提示（已移除框选效果）
    // if (showHint && !gameOver && !replayMode) {
    //     drawHint();
    // }
}

// 绘制落子提示
function drawHint() {
    // 简单的提示算法：找到当前玩家最有利的位置
    let bestScore = -Infinity;
    let bestMove = null;
    
    for (let i = 0; i < BOARD_SIZE; i++) {
        for (let j = 0; j < BOARD_SIZE; j++) {
            if (board[i][j] === EMPTY) {
                // 检查禁手
                if (checkForbiddenMove(i, j, currentPlayer)) {
                    continue;
                }
                
                // 模拟落子
                board[i][j] = currentPlayer;
                const score = evaluatePosition(i, j, currentPlayer);
                board[i][j] = EMPTY;
                
                if (score > bestScore) {
                    bestScore = score;
                    bestMove = {x: i, y: j};
                }
            }
        }
    }
    
    // 绘制提示标记
    if (bestMove) {
        const centerX = CELL_SIZE / 2 + bestMove.x * CELL_SIZE;
        const centerY = CELL_SIZE / 2 + bestMove.y * CELL_SIZE;
        
        ctx.fillStyle = 'rgba(74, 144, 226, 0.3)';
        ctx.beginPath();
        ctx.arc(centerX, centerY, PIECE_SIZE / 2, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.strokeStyle = 'rgba(74, 144, 226, 0.8)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(centerX, centerY, PIECE_SIZE / 2 + 2, 0, Math.PI * 2);
        ctx.stroke();
    }
}

// 绘制复盘标记
function drawReplayMarker(x, y) {
    const centerX = CELL_SIZE / 2 + x * CELL_SIZE;
    const centerY = CELL_SIZE / 2 + y * CELL_SIZE;
    
    ctx.strokeStyle = 'rgba(255, 0, 0, 0.8)';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.arc(centerX, centerY, PIECE_SIZE / 2 + 6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
}

// 绘制复盘时的落子提示
function drawReplayHint(x, y, player) {
    const centerX = CELL_SIZE / 2 + x * CELL_SIZE;
    const centerY = CELL_SIZE / 2 + y * CELL_SIZE;
    
    // 绘制提示圆圈
    ctx.fillStyle = player === BLACK ? 'rgba(0, 0, 0, 0.2)' : 'rgba(255, 255, 255, 0.6)';
    ctx.beginPath();
    ctx.arc(centerX, centerY, PIECE_SIZE / 2 + 4, 0, Math.PI * 2);
    ctx.fill();
    
    // 绘制提示文字
    ctx.fillStyle = '#333';
    ctx.font = '12px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`第${replayIndex + 1}步`, centerX, centerY - 15);
    ctx.fillText(player === BLACK ? '黑棋' : '白棋', centerX, centerY + 15);
}

// 绘制棋子
function drawPiece(x, y, player, scale = 1) {
    const centerX = CELL_SIZE / 2 + x * CELL_SIZE;
    const centerY = CELL_SIZE / 2 + y * CELL_SIZE;
    
    // 绘制棋子阴影
    ctx.shadowColor = 'rgba(0,0,0,0.3)';
    ctx.shadowBlur = 5;
    ctx.shadowOffsetX = 2;
    ctx.shadowOffsetY = 2;
    
    // 绘制棋子
    ctx.fillStyle = player === BLACK ? '#000' : '#fff';
    ctx.beginPath();
    ctx.arc(centerX, centerY, (PIECE_SIZE / 2) * scale, 0, Math.PI * 2);
    ctx.fill();
    
    // 绘制棋子边框
    ctx.strokeStyle = player === BLACK ? '#333' : '#999';
    ctx.lineWidth = 1;
    ctx.stroke();
    
    // 重置阴影
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;
}

// 落子动画
function animatePiece(x, y, player) {
    let scale = 0.3;
    const increment = 0.1;
    
    function animate() {
        scale += increment;
        if (scale <= 1) {
            drawBoard();
            drawPiece(x, y, player, scale);
            requestAnimationFrame(animate);
        }
    }
    
    animate();
}

// 检查胜负
function checkWin(x, y, player) {
    return window.AI.checkWin(board, x, y, player);
}

// 检查禁手
function checkForbiddenMove(x, y, player) {
    return window.AI.checkForbiddenMove(board, x, y, player);
}

// 处理鼠标点击
function handleClick(e) {
    if (gameOver || aiThinking || replayMode) return;
    
    // 只有在双人对战或人机对战中玩家是黑棋时才允许点击
    if (gameMode === 'ai' && currentPlayer === WHITE) return;
    
    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    
    // 计算棋盘坐标
    const x = Math.round((mouseX - CELL_SIZE / 2) / CELL_SIZE);
    const y = Math.round((mouseY - CELL_SIZE / 2) / CELL_SIZE);
    
    // 检查坐标是否有效
    if (x >= 0 && x < BOARD_SIZE && y >= 0 && y < BOARD_SIZE && board[x][y] === EMPTY) {
        // 检查禁手
        if (checkForbiddenMove(x, y, currentPlayer)) {
            alert('禁手！');
            return;
        }
        
        // 落子
        board[x][y] = currentPlayer;
        moveHistory.push({x, y, player: currentPlayer});
        
        // 绘制棋子动画
        animatePiece(x, y, currentPlayer);
        
        // 检查胜负
        if (checkWin(x, y, currentPlayer)) {
            gameOver = true;
            const winner = currentPlayer === BLACK ? '黑棋' : '白棋';
            if (currentPlayer === BLACK) {
                blackScore++;
            } else {
                whiteScore++;
            }
            updateScoreCards();
            showModal(winner);
        } else {
            // 切换玩家
            currentPlayer = currentPlayer === BLACK ? WHITE : BLACK;
            updateScoreCards();
            
            // 如果是AI对战模式，AI落子
            if ((gameMode === 'ai' && currentPlayer === WHITE) || gameMode === 'ai-vs-ai') {
                setTimeout(() => {
                    aiMove();
                }, 300);
            }
        }
        
        // 更新步数显示
        updateMoveCount();
    }
}

// 进入复盘模式
function enterReplayMode() {
    replayMode = true;
    replayIndex = moveHistory.length;
    // 添加replay-mode类到容器
    const container = document.querySelector('.container');
    if (container) {
        container.classList.add('replay-mode');
    }
    updateMoveCount();
    drawBoard();
}

// 退出复盘模式
function exitReplayMode() {
    replayMode = false;
    replayIndex = moveHistory.length;
    // 移除replay-mode类从容器
    const container = document.querySelector('.container');
    if (container) {
        container.classList.remove('replay-mode');
    }
    // 恢复棋盘到最新状态
    restoreBoardToIndex(replayIndex);
    updateMoveCount();
    drawBoard();
}

// 恢复棋盘到指定索引
function restoreBoardToIndex(index) {
    // 重置棋盘
    for (let i = 0; i < BOARD_SIZE; i++) {
        for (let j = 0; j < BOARD_SIZE; j++) {
            board[i][j] = EMPTY;
        }
    }
    
    // 重新落子到指定索引
    for (let i = 0; i < index; i++) {
        const move = moveHistory[i];
        board[move.x][move.y] = move.player;
    }
    
    // 更新当前玩家
    if (index < moveHistory.length) {
        currentPlayer = moveHistory[index].player;
    } else if (moveHistory.length > 0) {
        currentPlayer = 3 - moveHistory[moveHistory.length - 1].player;
    } else {
        currentPlayer = BLACK;
    }
    
    updateScoreCards();
}

// 上一步
function prevMove() {
    if (replayIndex > 0) {
        replayIndex--;
        restoreBoardToIndex(replayIndex);
        updateMoveCount();
        drawBoard();
    }
}

// 下一步
function nextMove() {
    if (replayIndex < moveHistory.length) {
        replayIndex++;
        restoreBoardToIndex(replayIndex);
        updateMoveCount();
        drawBoard();
    }
}

// 开始/暂停自动播放
function togglePlayPause() {
    if (isPlaying) {
        // 暂停
        clearInterval(replayTimer);
        replayTimer = null;
        isPlaying = false;
        if (playPauseBtn) {
            playPauseBtn.textContent = '播放';
        }
    } else {
        // 开始播放
        if (replayIndex >= moveHistory.length) {
            replayIndex = 0;
        }
        isPlaying = true;
        if (playPauseBtn) {
            playPauseBtn.textContent = '暂停';
        }
        playNextMove();
    }
}

// 自动播放下一步
function playNextMove() {
    if (isPlaying && replayIndex < moveHistory.length) {
        nextMove();
        
        // 根据速度设置延迟
        const delay = 1000 / replaySpeed;
        replayTimer = setTimeout(playNextMove, delay);
    } else if (isPlaying && replayIndex >= moveHistory.length) {
        // 播放结束
        clearInterval(replayTimer);
        replayTimer = null;
        isPlaying = false;
        if (playPauseBtn) {
            playPauseBtn.textContent = '播放';
        }
    }
}

// AI落子
function aiMove() {
    if (gameOver || aiThinking) return;
    
    aiThinking = true;
    
    // 使用独立的AI模块进行落子
    const bestMove = window.AI.aiMove(board, currentPlayer, aiLevel);
    
    // 执行落子
    if (bestMove) {
        board[bestMove.x][bestMove.y] = currentPlayer;
        moveHistory.push({x: bestMove.x, y: bestMove.y, player: currentPlayer});
        
        // 绘制棋子动画
        animatePiece(bestMove.x, bestMove.y, currentPlayer);
        
        // 检查胜负
        if (checkWin(bestMove.x, bestMove.y, currentPlayer)) {
            gameOver = true;
            const winner = currentPlayer === BLACK ? '黑棋' : '白棋';
            if (currentPlayer === BLACK) {
                blackScore++;
            } else {
                whiteScore++;
            }
            updateScoreCards();
            showModal(winner);
        } else {
            // 切换玩家
            currentPlayer = currentPlayer === BLACK ? WHITE : BLACK;
            updateScoreCards();
            
            // 如果是AI互战模式，继续AI落子
            if (gameMode === 'ai-vs-ai') {
                setTimeout(() => {
                    aiMove();
                }, 300);
            }
        }
        
        // 更新步数显示
        updateMoveCount();
    }
    
    aiThinking = false;
}

// 显示模态框
function showModal(winner) {
    resultTitle.textContent = '游戏结束';
    resultSubtitle.textContent = `${winner}胜利`;
    resultReason.textContent = '五子连珠';
    modal.classList.add('show');
}

// 隐藏模态框
function hideModal() {
    modal.classList.remove('show');
}

// 悔棋
function undoMove() {
    if (moveHistory.length === 0 || gameOver) return;
    
    const lastMove = moveHistory.pop();
    board[lastMove.x][lastMove.y] = EMPTY;
    currentPlayer = lastMove.player;
    updateScoreCards();
    drawBoard();
}

// 重置游戏
function resetGame() {
    // 退出复盘模式
    if (replayMode) {
        exitReplayMode();
    }
    initBoard();
}

// 事件监听
canvas.addEventListener('click', handleClick);

// 鼠标移动事件，显示棋子位置预览
canvas.addEventListener('mousemove', function(e) {
    if (gameOver || replayMode || (gameMode === 'ai' && currentPlayer === WHITE)) {
        mousePos = null;
        drawBoard();
        return;
    }
    
    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    
    // 计算棋盘坐标
    const x = Math.round((mouseX - CELL_SIZE / 2) / CELL_SIZE);
    const y = Math.round((mouseY - CELL_SIZE / 2) / CELL_SIZE);
    
    // 检查坐标是否有效
    if (x >= 0 && x < BOARD_SIZE && y >= 0 && y < BOARD_SIZE) {
        if (!mousePos || mousePos.x !== x || mousePos.y !== y) {
            mousePos = {x, y};
            drawBoard();
        }
    } else {
        if (mousePos) {
            mousePos = null;
            drawBoard();
        }
    }
});

// 鼠标离开事件
canvas.addEventListener('mouseleave', function() {
    if (mousePos) {
        mousePos = null;
        drawBoard();
    }
});

resetButton.addEventListener('click', resetGame);
undoButton.addEventListener('click', undoMove);
modalClose.addEventListener('click', hideModal);
newgameBtn.addEventListener('click', function() {
    hideModal();
    resetGame();
});

// 游戏模式和AI难度切换
if (gameModeSelect) {
    gameModeSelect.addEventListener('change', function() {
        gameMode = this.value;
        resetGame();
        
        // 如果是AI互战模式，自动开始
        if (gameMode === 'ai-vs-ai') {
            setTimeout(() => {
                aiMove();
            }, 300);
        }
    });
}

if (aiLevelSelect) {
    aiLevelSelect.addEventListener('change', function() {
        aiLevel = parseInt(this.value);
    });
}

// 复盘按钮事件监听
if (replayBtn) {
    replayBtn.addEventListener('click', function() {
        hideModal();
        enterReplayMode();
        // 从头开始复盘
        replayIndex = 0;
        restoreBoardToIndex(replayIndex);
        updateMoveCount();
        drawBoard();
    });
}

// 复盘功能事件监听（只有在复盘模式下才生效）
if (prevMoveBtn) {
    prevMoveBtn.addEventListener('click', function() {
        if (replayMode) {
            prevMove();
        }
    });
}

if (playPauseBtn) {
    playPauseBtn.addEventListener('click', function() {
        if (replayMode) {
            togglePlayPause();
        }
    });
}

if (nextMoveBtn) {
    nextMoveBtn.addEventListener('click', function() {
        if (replayMode) {
            nextMove();
        }
    });
}

if (speedSlider) {
    speedSlider.addEventListener('input', function() {
        replaySpeed = parseInt(this.value);
    });
}

if (hintToggle) {
    hintToggle.addEventListener('change', function() {
        showHint = this.checked;
        drawBoard();
    });
}

// 初始化游戏
initBoard();