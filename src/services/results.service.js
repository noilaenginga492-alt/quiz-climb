'use strict';

function rankPlayers(players = []) {
  const finished = players
    .filter((p) => p && p.completed !== false)
    .slice()
    .sort((a, b) => (b.score ?? 0) - (a.score ?? 0));

  let prevScore = null;
  let currentRank = 0;

  const rankedFinished = finished.map((player, index) => {
    const score = player.score ?? 0;
    if (index === 0 || score !== prevScore) {
      currentRank = index + 1;
      prevScore = score;
    }
    return { ...player, rank: currentRank };
  });

  const unfinished = players
    .filter((p) => p && p.completed === false)
    .map((player) => ({ ...player, rank: null }));

  return [...rankedFinished, ...unfinished];
}

module.exports = { rankPlayers };
