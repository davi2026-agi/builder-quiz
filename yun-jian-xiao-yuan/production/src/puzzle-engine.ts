import type { GameSave } from "./types";

export const BOARD_SIZE = 8;
export const TILE_TYPES = 6;
export type Tile = number;
export type Board = Tile[][];

export interface PuzzleResult {
  board: Board;
  score: number;
  cleared: number;
  cascades: number;
  valid: boolean;
}

const clone = (board: Board): Board => board.map(row => [...row]);
const randomTile = (random: () => number): Tile => Math.min(TILE_TYPES - 1, Math.floor(random() * TILE_TYPES));

export function findMatches(board: Board): Set<string> {
  const matches = new Set<string>();
  if (board.length !== BOARD_SIZE || board.some(row => row.length !== BOARD_SIZE)) return matches;
  for (let r = 0; r < BOARD_SIZE; r++) {
    let start = 0;
    while (start < BOARD_SIZE) {
      const value = board[r][start];
      let end = start + 1;
      while (value >= 0 && end < BOARD_SIZE && board[r][end] === value) end++;
      if (value >= 0 && end - start >= 3) for (let c = start; c < end; c++) matches.add(`${r}:${c}`);
      start = end;
    }
  }
  for (let c = 0; c < BOARD_SIZE; c++) {
    let start = 0;
    while (start < BOARD_SIZE) {
      const value = board[start][c];
      let end = start + 1;
      while (value >= 0 && end < BOARD_SIZE && board[end][c] === value) end++;
      if (value >= 0 && end - start >= 3) for (let r = start; r < end; r++) matches.add(`${r}:${c}`);
      start = end;
    }
  }
  return matches;
}

export function createBoard(random: () => number = Math.random): Board {
  const board: Board = [];
  for (let r = 0; r < BOARD_SIZE; r++) {
    const row: Tile[] = [];
    for (let c = 0; c < BOARD_SIZE; c++) {
      let value = randomTile(random);
      let attempts = 0;
      while (attempts++ < 20 && ((c >= 2 && row[c - 1] === value && row[c - 2] === value) ||
        (r >= 2 && board[r - 1][c] === value && board[r - 2][c] === value))) value = (value + 1) % TILE_TYPES;
      row.push(value);
    }
    board.push(row);
  }
  if (!hasLegalMove(board)) return createBoard(random);
  return board;
}

export function hasLegalMove(board: Board): boolean {
  for (let r = 0; r < BOARD_SIZE; r++) for (let c = 0; c < BOARD_SIZE; c++) {
    for (const [dr, dc] of [[0, 1], [1, 0]]) {
      const nr = r + dr, nc = c + dc;
      if (nr >= BOARD_SIZE || nc >= BOARD_SIZE) continue;
      const copy = clone(board);
      [copy[r][c], copy[nr][nc]] = [copy[nr][nc], copy[r][c]];
      if (findMatches(copy).size) return true;
    }
  }
  return false;
}

export function resolveBoard(input: Board, random: () => number = Math.random): PuzzleResult {
  const board = clone(input);
  let score = 0, cleared = 0, cascades = 0;
  for (; cascades < 30; cascades++) {
    const matches = findMatches(board);
    if (!matches.size) break;
    cleared += matches.size;
    score += matches.size * 60 * (cascades + 1);
    for (const key of matches) {
      const [r, c] = key.split(":").map(Number);
      board[r][c] = -1;
    }
    for (let c = 0; c < BOARD_SIZE; c++) {
      const remaining = board.map(row => row[c]).filter(tile => tile >= 0);
      const missing = BOARD_SIZE - remaining.length;
      const filled = [...Array.from({ length: missing }, () => randomTile(random)), ...remaining];
      for (let r = 0; r < BOARD_SIZE; r++) board[r][c] = filled[r];
    }
  }
  return { board, score, cleared, cascades, valid: cascades < 30 };
}

export function swapTiles(input: Board, from: [number, number], to: [number, number], random: () => number = Math.random): PuzzleResult {
  const [r1, c1] = from, [r2, c2] = to;
  const inBounds = (r: number, c: number) => r >= 0 && c >= 0 && r < BOARD_SIZE && c < BOARD_SIZE;
  if (!inBounds(r1, c1) || !inBounds(r2, c2) || Math.abs(r1-r2) + Math.abs(c1-c2) !== 1) {
    return { board: clone(input), score: 0, cleared: 0, cascades: 0, valid: false };
  }
  const swapped = clone(input);
  [swapped[r1][c1], swapped[r2][c2]] = [swapped[r2][c2], swapped[r1][c1]];
  if (!findMatches(swapped).size) return { board: clone(input), score: 0, cleared: 0, cascades: 0, valid: false };
  return resolveBoard(swapped, random);
}

export function applyPuzzleWin(save: GameSave, stageId: number, score: number): GameSave {
  if (!Number.isInteger(stageId) || stageId < 1 || !Number.isFinite(score) || score < 0) throw new Error("Invalid puzzle result");
  const firstClear = !save.progress.completedStages.includes(stageId);
  const reward = Math.max(10, Math.min(120, Math.floor(score / 20)));
  return {
    ...save,
    economy: { ...save.economy, coins: save.economy.coins + (firstClear ? reward : Math.floor(reward / 4)), stars: save.economy.stars + (firstClear ? 1 : 0) },
    progress: { ...save.progress, experience: save.progress.experience + reward, level: 1 + Math.floor((save.progress.experience + reward) / 500), completedStages: firstClear ? [...save.progress.completedStages, stageId] : save.progress.completedStages },
    stats: { ...save.stats, puzzleWins: save.stats.puzzleWins + 1 }
  };
}
