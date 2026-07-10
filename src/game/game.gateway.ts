import {
  ConnectedSocket,
  MessageBody,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Socket } from 'socket.io';
import { GameService } from './application/game.service';
import { toGridStateResponseDto } from './mapper/game.mapper';
import { OnEvent } from '@nestjs/event-emitter';
import type { GameTickEvent } from './application/events/game.events';
import { GameAlreadyStartedError } from './application/errors/game-already-started.error';
import { LiveGameNotFoundError } from './application/errors/live-game-not-found';
import { GameEndDto } from './dto/game-end.dto';

@WebSocketGateway({
  cors: {
    origin: ['http://localhost:4200'],
  },
})
export class GameGateway implements OnGatewayDisconnect {
  @WebSocketServer()
  server;

  constructor(private gameService: GameService) {}

  handleDisconnect(client: Socket) {
    this.gameService.endLiveGameByOwnerId(client.id);
  }

  @SubscribeMessage('game:start')
  handleGameStartMessage(@ConnectedSocket() client: Socket) {
    try {
      const { grid, gameId } = this.gameService.startLiveGame(client.id);
      const payload = toGridStateResponseDto(grid);

      client.join(`game:${gameId}`);

      console.log(`Client connected successfully: ${gameId}`);

      return {
        ok: true,
        gameId,
        initialSeed: payload,
      };
    } catch (error) {
      if (error instanceof GameAlreadyStartedError) {
        return {
          ok: false,
          error: {
            code: 'GAME_ALREADY_STARTED',
            message: 'The game is already started.',
          },
        };
      }
      return {
        ok: false,
        error: {
          code: 'GAME_START_FAILED',
          message: 'Could not start game.',
        },
      };
    }
  }

  @SubscribeMessage('game:end')
  handleGameEndMessage(
    @MessageBody() payload: GameEndDto,
    @ConnectedSocket() client: Socket,
  ) {
    try {
      this.gameService.endLiveGame(payload.gameId, client.id);
      client.leave(`game:${payload.gameId}`);

      return {
        ok: true,
      };
    } catch (error) {
      if (error instanceof LiveGameNotFoundError) {
        return {
          ok: false,
          error: {
            code: 'INVALID_END_GAME_ID',
            message: 'Invalid end game id',
          },
        };
      }

      return {
        ok: false,
        error: {
          code: 'GAME_END_FAILED',
          message: 'Could not end game.',
        },
      };
    }
  }

  @OnEvent('game.tick')
  handleGameTickEvent(event: GameTickEvent) {
    const payload = toGridStateResponseDto(event.grid);

    this.server.to(`game:${event.gameId}`).emit('game:state', payload);
  }
}
