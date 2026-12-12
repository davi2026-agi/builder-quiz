import { describe, expect, it } from "vitest";
import { applyPuzzleWin, createBoard, findMatches, swapTiles } from "./puzzle-engine";
import { createNewSave } from "./game-rules";

describe("puzzle engine", () => {
  it("creates a board without automatic matches", () => {
    const board = createBoard(() => 0.42);
    expect(findMatches(board).size).toBe(0);
  });

  it("finds horizontal and vertical runs", () => {
    const board = Array.from({ length: 8 }, () => Array(8).fill(0));
    expect(findMatches(board).size).toBe(64);
  });

  it("rejects a non-adjacent swap without changing the board", () => {
    const board = createBoard();
    const result = swapTiles(board, [0, 0], [0, 2]);
    expect(result.valid).toBe(false);
    expect(result.board).toEqual(board);
  });

  it("awards a first-clear star only once", () => {
    const save = createNewSave("test-player", "Tester", "en");
    const first = applyPuzzleWin(save, 1, 1200);
    const repeat = applyPuzzleWin(first, 1, 1200);
    expect(first.economy.stars).toBe(save.economy.stars + 1);
    expect(repeat.economy.stars).toBe(first.economy.stars);
  });
});
