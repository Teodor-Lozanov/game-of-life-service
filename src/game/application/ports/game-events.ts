import { GameTickEvent } from '../events/game.events';

export const GAME_EVENTS = Symbol('GAME_EVENTS');

export interface GameEvents {
  tick: (payload: GameTickEvent) => void;
  end: () => void;
}
