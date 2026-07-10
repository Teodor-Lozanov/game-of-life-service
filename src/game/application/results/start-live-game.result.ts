import { GridMatrix } from 'src/game/domain/types/cell-state.type';

export interface StartLiveGameResult {
  grid: GridMatrix;
  gameId: string;
}
