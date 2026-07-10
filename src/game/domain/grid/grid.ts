import {
  LIVE_NEIGHBOURS_COUNT_FOR_REPRODUCTION,
  LiveCellSurvivalBoundariesEnum,
  UNDERPOPULATION_THRESHOLD,
} from '../constants/grid.constant';
import { CellState, GridMatrix } from '../types/cell-state.type';

export const computeRandomCellState = (): CellState =>
  Math.random() < 0.5 ? 0 : 1;

export const createRandomInitialGrid = (
  rowsCount: number,
  columnsCount: number,
): GridMatrix => {
  const grid: GridMatrix = [];

  for (let i = 0; i < rowsCount; i++) {
    grid[i] = [];
    for (let k = 0; k < columnsCount; k++) {
      grid[i].push(computeRandomCellState());
    }
  }

  return grid;
};

export const getCountOfLiveNeighbours = (
  grid: GridMatrix,
  rowIndex: number,
  columnIndex: number,
): number => {
  let neighboursCount = 0;
  const topLeftCell = grid[rowIndex - 1]?.[columnIndex - 1];
  if (topLeftCell) {
    neighboursCount++;
  }

  const topCenterCell = grid[rowIndex - 1]?.[columnIndex];
  if (topCenterCell) {
    neighboursCount++;
  }

  const topRightCell = grid[rowIndex - 1]?.[columnIndex + 1];
  if (topRightCell) {
    neighboursCount++;
  }

  const centerLeftCell = grid[rowIndex]?.[columnIndex - 1];
  if (centerLeftCell) {
    neighboursCount++;
  }

  const centerRightCell = grid[rowIndex]?.[columnIndex + 1];
  if (centerRightCell) {
    neighboursCount++;
  }

  const bottomLeftCell = grid[rowIndex + 1]?.[columnIndex - 1];
  if (bottomLeftCell) {
    neighboursCount++;
  }

  const bottomCenterCell = grid[rowIndex + 1]?.[columnIndex];
  if (bottomCenterCell) {
    neighboursCount++;
  }

  const bottomRightCell = grid[rowIndex + 1]?.[columnIndex + 1];
  if (bottomRightCell) {
    neighboursCount++;
  }

  return neighboursCount;
};

export const hasUnderpopulation = (liveNeighboursCount: number): boolean =>
  liveNeighboursCount < UNDERPOPULATION_THRESHOLD;

export const shouldLiveToNextGeneration = (
  liveNeighboursCount: number,
): boolean =>
  liveNeighboursCount >= LiveCellSurvivalBoundariesEnum.Min &&
  liveNeighboursCount <= LiveCellSurvivalBoundariesEnum.Max;

export const shouldReproduce = (liveNeighboursCount: number): boolean =>
  liveNeighboursCount === LIVE_NEIGHBOURS_COUNT_FOR_REPRODUCTION;

export const getNextGenerationCellState = (
  cellState: CellState,
  liveNeighboursCount: number,
): CellState => {
  if (cellState) {
    if (hasUnderpopulation(liveNeighboursCount)) {
      return 0;
    } else if (shouldLiveToNextGeneration(liveNeighboursCount)) {
      return cellState;
    }

    return 0;
  }

  if (shouldReproduce(liveNeighboursCount)) {
    return 1;
  }

  return cellState;
};

export const getNextGenerationBoard = (board: GridMatrix): GridMatrix => {
  const nextBoard: GridMatrix = [];
  for (let i = 0; i < board.length; i++) {
    const row = board[i];
    nextBoard[i] = [];
    for (let k = 0; k < row.length; k++) {
      const liveNeighboursCount = getCountOfLiveNeighbours(board, i, k);
      const cellState = board[i][k];

      nextBoard[i][k] = getNextGenerationCellState(
        cellState,
        liveNeighboursCount,
      );
    }
  }

  return nextBoard;
};
