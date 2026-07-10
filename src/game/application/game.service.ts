import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  createRandomInitialGrid,
  getNextGenerationBoard,
} from '../domain/grid/grid';
import { StartLiveGameResult } from './results/start-live-game.result';
import { GAME_TICK_INTERVAL_MILLISECONDS } from '../domain/constants/grid.constant';
import { GameAlreadyStartedError } from './errors/game-already-started.error';
import { GAME_EVENTS, type GameEvents } from './ports/game-events';
import { LiveGameNotFoundError } from './errors/live-game-not-found';

@Injectable()
export class GameService {
  // Game id by connected socket id
  private gameIdByOwnerId: Map<string, string> = new Map();

  private liveGameByGameId: Map<
    string,
    { ownerId: string; interval: NodeJS.Timeout }
  > = new Map();

  constructor(
    private configService: ConfigService,

    @Inject(GAME_EVENTS)
    private gameEventsService: GameEvents,
  ) {}

  getInitialSeed() {
    const rows = this.configService.get<number>('game.gridRows');
    const columns = this.configService.get<number>('game.gridColumns');

    if (rows == null || columns == null) {
      throw new Error('Game grid dimensions are not loaded.');
    }

    const grid = createRandomInitialGrid(rows, columns);

    return grid;
  }

  startLiveGame(ownerId: string): StartLiveGameResult {
    const existingGameId = this.gameIdByOwnerId.get(ownerId);

    if (existingGameId) {
      throw new GameAlreadyStartedError(existingGameId);
    }

    let grid = this.getInitialSeed();
    const gameId = crypto.randomUUID();

    const interval = setInterval(() => {
      grid = getNextGenerationBoard(grid);
      this.gameEventsService.tick({ grid, gameId });
    }, GAME_TICK_INTERVAL_MILLISECONDS);

    this.gameIdByOwnerId.set(ownerId, gameId);
    this.liveGameByGameId.set(gameId, { interval, ownerId });

    return { grid, gameId };
  }

  endLiveGame(gameId: string, ownerId: string) {
    const liveGame = this.liveGameByGameId.get(gameId);

    if (!liveGame || liveGame.ownerId !== ownerId) {
      throw new LiveGameNotFoundError(gameId);
    }

    clearInterval(liveGame.interval);
    this.liveGameByGameId.delete(gameId);
    this.gameIdByOwnerId.delete(liveGame.ownerId);

    this.gameEventsService.end();
  }

  endLiveGameByOwnerId(ownerId: string) {
    const gameId = this.gameIdByOwnerId.get(ownerId);

    if (!gameId) {
      return;
    }

    try {
      this.endLiveGame(gameId, ownerId);
    } catch (error) {}
  }
}
