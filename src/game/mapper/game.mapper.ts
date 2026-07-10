import { GridMatrix } from '../domain/types/cell-state.type';
import { InitialSeedGridResponseDto } from '../dto/initial-seed-grid-response.dto';

export const toGridStateResponseDto = (
  grid: GridMatrix,
): InitialSeedGridResponseDto => ({
  rows: grid.map((row) => ({
    cellsState: row,
  })),
});
