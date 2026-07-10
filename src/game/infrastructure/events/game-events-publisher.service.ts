import { Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { GameEvents } from '../../application/ports/game-events';
import { GameTickEvent } from '../../application/events/game.events';

@Injectable()
export class GameEventsPublisherService implements GameEvents {
  constructor(private eventEmitter: EventEmitter2) {}

  tick(payload: GameTickEvent) {
    this.eventEmitter.emit('game.tick', payload);
  }

  end() {
    this.eventEmitter.emit('game.end');
  }
}
