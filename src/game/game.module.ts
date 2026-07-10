import { Module } from '@nestjs/common';
import { GameController } from './game.controller';
import { GameService } from './application/game.service';
import { GameGateway } from './game.gateway';
import { GAME_EVENTS } from './application/ports/game-events';
import { GameEventsPublisherService } from './infrastructure/events/game-events-publisher.service';

@Module({
  imports: [],
  controllers: [GameController],
  providers: [
    GameService,
    GameGateway,
    {
      provide: GAME_EVENTS,
      useClass: GameEventsPublisherService,
    },
  ],
})
export class GameModule {}
