'use strict';
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { sequelize } = require('./models');
const gameInfo = require('./config/game-info');
const resultsRepo = require('./repositories/results.repository');
const { rankPlayers } = require('./services/results.service');
const { AppError } = require('./errors/app-error');
const errorHandler = require('./middlewares/error-handler');

const app = express();
const allowed = (process.env.CORS_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean);
app.use(cors({ origin: (o, cb) => cb(null, !o || allowed.includes(o)) }));
app.use(express.json());
app.get('/', (req, res) => res.send('QuizClimb Backend API is running!'));
app.get('/api/v1/game-info', (req, res) => res.json(gameInfo));
app.get('/api/v1/health', async (req, res, next) => {
  try { await sequelize.authenticate(); res.json({ database: 'up' }); }
  catch (e) { console.error('[health]', e); next(new AppError(503, 'DB_UNAVAILABLE', 'DB failed')); }
});
app.get('/api/v1/results', async (req, res, next) => {
  try {
    if (!process.env.HUB_API_KEY || req.headers['x-hub-key'] !== process.env.HUB_API_KEY) {
      return next(new AppError(401, 'HUB_KEY_REQUIRED', 'Unauthorized'));
    }
    const since = req.query.since ? new Date(req.query.since) : null;
    if (since && Number.isNaN(since.getTime())) return next(new AppError(400, 'INVALID_SINCE', 'Bad since'));
    const rows = await resultsRepo.findFinishedGamePlayers(since);
    const map = new Map();
    for (const r of rows) {
      const k = r.session_code || 'default';
      if (!map.has(k)) map.set(k, { session_code: r.session_code, started_at: r.started_at, ended_at: r.ended_at, school_id: r.school_id, players: [] });
      map.get(k).players.push({ nickname: r.nickname, score: r.score, completed: r.completed });
    }
    const results = [...map.values()].map((g) => {
      const players = rankPlayers(g.players);
      return { ...g, players, podium: players.filter((p) => p.rank !== null) };
    });
    res.json({ results });
  } catch (e) { next(e); }
});
app.use('/api/v1', require('./routes'));
app.use((req, res, next) => next(new AppError(404, 'NOT_FOUND', 'Not found')));
app.use(errorHandler);
module.exports = app;
