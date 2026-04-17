// AI系统

// 游戏常量
const BOARD_SIZE = 15;
const CELL_SIZE = 30;
const PIECE_SIZE = 24;

// 游戏状态
const EMPTY = 0;
const BLACK = 1;
const WHITE = 2;

// AI评分系统
function evaluateBoard(board, player) {
    let score = 0;
    const opponent = 3 - player;
    
    // 检查所有可能的落子位置
    for (let i = 0; i < BOARD_SIZE; i++) {
        for (let j = 0; j < BOARD_SIZE; j++) {
            if (board[i][j] === EMPTY) {
                // 模拟落子
                board[i][j] = player;
                
                // 检查是否获胜
                if (checkWin(board, i, j, player)) {
                    score += 10000;
                } else {
                    // 检查不同长度的连子
                    score += evaluatePosition(board, i, j, player) * 10;
                    // 位置价值
                    score += getPositionValue(i, j) * 2;
                }
                
                // 检查对手
                board[i][j] = opponent;
                if (checkWin(board, i, j, opponent)) {
                    score -= 9000;
                } else {
                    score -= evaluatePosition(board, i, j, opponent) * 10;
                    score -= getPositionValue(i, j) * 2;
                }
                
                // 恢复棋盘
                board[i][j] = EMPTY;
            } else if (board[i][j] === player) {
                score += evaluatePosition(board, i, j, player);
                score += getPositionValue(i, j);
            } else {
                score -= evaluatePosition(board, i, j, opponent);
                score -= getPositionValue(i, j);
            }
        }
    }
    
    return score;
}

// 评估位置
function evaluatePosition(board, x, y, player) {
    let score = 0;
    const directions = [
        [1, 0],   // 水平
        [0, 1],   // 垂直
        [1, 1],   // 对角线
        [1, -1]   // 反对角线
    ];
    
    for (const [dx, dy] of directions) {
        let count = 1;
        let blockedEnds = 0;
        
        // 检查正方向
        let nx = x + dx;
        let ny = y + dy;
        while (nx >= 0 && nx < BOARD_SIZE && ny >= 0 && ny < BOARD_SIZE && board[nx][ny] === player) {
            count++;
            nx += dx;
            ny += dy;
        }
        if (nx < 0 || nx >= BOARD_SIZE || ny < 0 || ny >= BOARD_SIZE || board[nx][ny] === 3 - player) {
            blockedEnds++;
        }
        
        // 检查反方向
        nx = x - dx;
        ny = y - dy;
        while (nx >= 0 && nx < BOARD_SIZE && ny >= 0 && ny < BOARD_SIZE && board[nx][ny] === player) {
            count++;
            nx -= dx;
            ny -= dy;
        }
        if (nx < 0 || nx >= BOARD_SIZE || ny < 0 || ny >= BOARD_SIZE || board[nx][ny] === 3 - player) {
            blockedEnds++;
        }
        
        // 根据连子长度和阻塞情况评分
        if (count >= 5) {
            score += 1000;
        } else if (count === 4) {
            if (blockedEnds === 0) {
                score += 500;
            } else if (blockedEnds === 1) {
                score += 100;
            }
        } else if (count === 3) {
            if (blockedEnds === 0) {
                score += 50;
            } else if (blockedEnds === 1) {
                score += 10;
            }
        } else if (count === 2) {
            if (blockedEnds === 0) {
                score += 5;
            }
        }
    }
    
    return score;
}

// 位置价值评估
function getPositionValue(x, y) {
    // 中心位置价值更高
    const centerX = BOARD_SIZE / 2;
    const centerY = BOARD_SIZE / 2;
    const distance = Math.sqrt(Math.pow(x - centerX, 2) + Math.pow(y - centerY, 2));
    
    // 距离中心越近，价值越高
    return Math.max(0, 10 - Math.floor(distance));
}

// 检查胜负
function checkWin(board, x, y, player) {
    const directions = [
        [1, 0],   // 水平
        [0, 1],   // 垂直
        [1, 1],   // 对角线
        [1, -1]   // 反对角线
    ];
    
    for (const [dx, dy] of directions) {
        let count = 1;
        
        // 检查正方向
        let nx = x + dx;
        let ny = y + dy;
        while (nx >= 0 && nx < BOARD_SIZE && ny >= 0 && ny < BOARD_SIZE && board[nx][ny] === player) {
            count++;
            nx += dx;
            ny += dy;
        }
        
        // 检查反方向
        nx = x - dx;
        ny = y - dy;
        while (nx >= 0 && nx < BOARD_SIZE && ny >= 0 && ny < BOARD_SIZE && board[nx][ny] === player) {
            count++;
            nx -= dx;
            ny -= dy;
        }
        
        if (count >= 5) {
            return true;
        }
    }
    
    return false;
}

// 检查禁手
function checkForbiddenMove(board, x, y, player) {
    // 只有黑棋有禁手
    if (player !== BLACK) return false;
    
    // 检查长连禁手
    if (checkLongLink(board, x, y, player)) return true;
    
    // 检查三三禁手
    if (checkThreeThree(board, x, y, player)) return true;
    
    // 检查四四禁手
    if (checkFourFour(board, x, y, player)) return true;
    
    return false;
}

// 检查长连禁手（六个或以上连续同色棋子）
function checkLongLink(board, x, y, player) {
    const directions = [
        [1, 0],   // 水平
        [0, 1],   // 垂直
        [1, 1],   // 对角线
        [1, -1]   // 反对角线
    ];
    
    for (const [dx, dy] of directions) {
        let count = 1;
        
        // 检查正方向
        let nx = x + dx;
        let ny = y + dy;
        while (nx >= 0 && nx < BOARD_SIZE && ny >= 0 && ny < BOARD_SIZE && board[nx][ny] === player) {
            count++;
            nx += dx;
            ny += dy;
        }
        
        // 检查反方向
        nx = x - dx;
        ny = y - dy;
        while (nx >= 0 && nx < BOARD_SIZE && ny >= 0 && ny < BOARD_SIZE && board[nx][ny] === player) {
            count++;
            nx -= dx;
            ny -= dy;
        }
        
        if (count >= 6) {
            return true;
        }
    }
    
    return false;
}

// 检查三三禁手
function checkThreeThree(board, x, y, player) {
    let threeCount = 0;
    
    // 模拟落子
    board[x][y] = player;
    
    // 检查所有方向的活三
    const directions = [
        [1, 0],   // 水平
        [0, 1],   // 垂直
        [1, 1],   // 对角线
        [1, -1]   // 反对角线
    ];
    
    for (const [dx, dy] of directions) {
        let count = 1;
        let blockedEnds = 0;
        
        // 检查正方向
        let nx = x + dx;
        let ny = y + dy;
        while (nx >= 0 && nx < BOARD_SIZE && ny >= 0 && ny < BOARD_SIZE && board[nx][ny] === player) {
            count++;
            nx += dx;
            ny += dy;
        }
        if (nx < 0 || nx >= BOARD_SIZE || ny < 0 || ny >= BOARD_SIZE || board[nx][ny] === 3 - player) {
            blockedEnds++;
        }
        
        // 检查反方向
        nx = x - dx;
        ny = y - dy;
        while (nx >= 0 && nx < BOARD_SIZE && ny >= 0 && ny < BOARD_SIZE && board[nx][ny] === player) {
            count++;
            nx -= dx;
            ny -= dy;
        }
        if (nx < 0 || nx >= BOARD_SIZE || ny < 0 || ny >= BOARD_SIZE || board[nx][ny] === 3 - player) {
            blockedEnds++;
        }
        
        if (count === 3 && blockedEnds === 0) {
            threeCount++;
        }
    }
    
    // 恢复棋盘
    board[x][y] = EMPTY;
    
    return threeCount >= 2;
}

// 检查四四禁手
function checkFourFour(board, x, y, player) {
    let fourCount = 0;
    
    // 模拟落子
    board[x][y] = player;
    
    // 检查所有方向的冲四或活四
    const directions = [
        [1, 0],   // 水平
        [0, 1],   // 垂直
        [1, 1],   // 对角线
        [1, -1]   // 反对角线
    ];
    
    for (const [dx, dy] of directions) {
        let count = 1;
        let blockedEnds = 0;
        
        // 检查正方向
        let nx = x + dx;
        let ny = y + dy;
        while (nx >= 0 && nx < BOARD_SIZE && ny >= 0 && ny < BOARD_SIZE && board[nx][ny] === player) {
            count++;
            nx += dx;
            ny += dy;
        }
        if (nx < 0 || nx >= BOARD_SIZE || ny < 0 || ny >= BOARD_SIZE || board[nx][ny] === 3 - player) {
            blockedEnds++;
        }
        
        // 检查反方向
        nx = x - dx;
        ny = y - dy;
        while (nx >= 0 && nx < BOARD_SIZE && ny >= 0 && ny < BOARD_SIZE && board[nx][ny] === player) {
            count++;
            nx -= dx;
            ny -= dy;
        }
        if (nx < 0 || nx >= BOARD_SIZE || ny < 0 || ny >= BOARD_SIZE || board[nx][ny] === 3 - player) {
            blockedEnds++;
        }
        
        if (count === 4) {
            fourCount++;
        }
    }
    
    // 恢复棋盘
    board[x][y] = EMPTY;
    
    return fourCount >= 2;
}

// 极小极大算法
function minimax(board, depth, isMaximizing, alpha, beta, currentPlayer) {
    // 检查是否到达搜索深度
    if (depth === 0) {
        return evaluateBoard(board, currentPlayer);
    }
    
    if (isMaximizing) {
        let maxScore = -Infinity;
        
        // 找到所有可能的落子位置
        for (let i = 0; i < BOARD_SIZE; i++) {
            for (let j = 0; j < BOARD_SIZE; j++) {
                if (board[i][j] === EMPTY) {
                    // 检查禁手
                    if (checkForbiddenMove(board, i, j, currentPlayer)) {
                        continue;
                    }
                    
                    // 模拟落子
                    board[i][j] = currentPlayer;
                    
                    // 递归评估
                    const score = minimax(board, depth - 1, false, alpha, beta, currentPlayer);
                    
                    // 恢复棋盘
                    board[i][j] = EMPTY;
                    
                    maxScore = Math.max(maxScore, score);
                    alpha = Math.max(alpha, score);
                    
                    // 剪枝
                    if (beta <= alpha) {
                        break;
                    }
                }
            }
        }
        
        return maxScore;
    } else {
        let minScore = Infinity;
        const opponent = 3 - currentPlayer;
        
        // 找到所有可能的落子位置
        for (let i = 0; i < BOARD_SIZE; i++) {
            for (let j = 0; j < BOARD_SIZE; j++) {
                if (board[i][j] === EMPTY) {
                    // 检查禁手
                    if (checkForbiddenMove(board, i, j, opponent)) {
                        continue;
                    }
                    
                    // 模拟落子
                    board[i][j] = opponent;
                    
                    // 递归评估
                    const score = minimax(board, depth - 1, true, alpha, beta, currentPlayer);
                    
                    // 恢复棋盘
                    board[i][j] = EMPTY;
                    
                    minScore = Math.min(minScore, score);
                    beta = Math.min(beta, score);
                    
                    // 剪枝
                    if (beta <= alpha) {
                        break;
                    }
                }
            }
        }
        
        return minScore;
    }
}

// AI落子
function aiMove(board, currentPlayer, aiLevel) {
    let bestMove = null;
    let bestScore = -Infinity;
    
    // 搜索深度
    const depth = aiLevel === 1 ? 2 : aiLevel === 2 ? 3 : 4;
    
    // 找到所有可能的落子位置
    const possibleMoves = [];
    for (let i = 0; i < BOARD_SIZE; i++) {
        for (let j = 0; j < BOARD_SIZE; j++) {
            if (board[i][j] === EMPTY) {
                possibleMoves.push({x: i, y: j});
            }
        }
    }
    
    // 对每个可能的落子位置进行评估
    for (const move of possibleMoves) {
        // 检查禁手
        if (checkForbiddenMove(board, move.x, move.y, currentPlayer)) {
            continue;
        }
        
        // 模拟落子
        board[move.x][move.y] = currentPlayer;
        
        // 评估分数
        const score = minimax(board, depth - 1, false, -Infinity, Infinity, currentPlayer);
        
        // 恢复棋盘
        board[move.x][move.y] = EMPTY;
        
        if (score > bestScore) {
            bestScore = score;
            bestMove = move;
        }
    }
    
    // 如果没有找到最佳落子位置，随机选择一个
    if (!bestMove) {
        const randomMove = possibleMoves[Math.floor(Math.random() * possibleMoves.length)];
        bestMove = randomMove;
    }
    
    return bestMove;
}

// 导出AI相关函数
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        aiMove,
        checkWin,
        checkForbiddenMove
    };
} else if (typeof window !== 'undefined') {
    window.AI = {
        aiMove,
        checkWin,
        checkForbiddenMove
    };
}