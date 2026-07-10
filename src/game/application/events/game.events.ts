import { GridMatrix } from 'src/game/domain/types/cell-state.type';

export interface GameTickEvent {
  grid: GridMatrix;
  gameId: string;
}
