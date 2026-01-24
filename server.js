const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('.'));

// スコアファイルのパス
const SCORES_FILE = path.join(__dirname, 'data', 'scores.json');

// dataディレクトリを作成（存在しない場合）
const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
}

// スコアファイルを初期化（存在しない場合）
if (!fs.existsSync(SCORES_FILE)) {
    fs.writeFileSync(SCORES_FILE, JSON.stringify([], null, 2));
}

// スコアを取得
app.get('/api/scores', (req, res) => {
    try {
        const data = fs.readFileSync(SCORES_FILE, 'utf-8');
        const scores = JSON.parse(data);
        
        // スコアでソート（移動数が少ない、時間が早い順）
        scores.sort((a, b) => {
            if (a.moveCount !== b.moveCount) {
                return a.moveCount - b.moveCount;
            }
            return a.timeUsed - b.timeUsed;
        });
        
        res.json({
            success: true,
            scores: scores.slice(0, 50)
        });
    } catch (err) {
        console.error('スコア取得エラー:', err);
        res.status(500).json({ success: false, error: 'スコア取得に失敗しました' });
    }
});

// スコアを送信
app.post('/api/scores', (req, res) => {
    try {
        const newScore = {
            name: req.body.name,
            difficulty: req.body.difficulty,
            moveCount: req.body.moveCount,
            minMoves: req.body.minMoves,
            timeUsed: req.body.timeUsed,
            timestamp: req.body.timestamp
        };
        
        // バリデーション
        if (!newScore.name || newScore.name.length === 0) {
            return res.status(400).json({ success: false, error: '名前が必要です' });
        }
        
        if (newScore.name.length > 20) {
            newScore.name = newScore.name.substring(0, 20);
        }
        
        // スコアを追加
        const data = fs.readFileSync(SCORES_FILE, 'utf-8');
        let scores = JSON.parse(data);
        scores.push(newScore);
        
        // スコアでソート
        scores.sort((a, b) => {
            if (a.moveCount !== b.moveCount) {
                return a.moveCount - b.moveCount;
            }
            return a.timeUsed - b.timeUsed;
        });
        
        // 上位50件のみ保存
        scores = scores.slice(0, 50);
        
        fs.writeFileSync(SCORES_FILE, JSON.stringify(scores, null, 2));
        
        res.json({ success: true });
    } catch (err) {
        console.error('スコア送信エラー:', err);
        res.status(500).json({ success: false, error: 'スコア送信に失敗しました' });
    }
});

// ランキングをリセット（開発用）
app.delete('/api/scores', (req, res) => {
    try {
        fs.writeFileSync(SCORES_FILE, JSON.stringify([], null, 2));
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ success: false });
    }
});

app.listen(PORT, () => {
    console.log(`🎮 ハノイの塔サーバーが起動しました！`);
    console.log(`📍 http://localhost:${PORT}`);
    console.log(`💾 スコアは data/scores.json に保存されます`);
});
