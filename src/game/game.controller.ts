import { Controller, Get, Inject, Injectable } from '@nestjs/common';
import { GameService } from './application/game.service';
import { toGridStateResponseDto } from './mapper/game.mapper';

@Controller('game')
export class GameController {
  constructor(private gameService: GameService) {}

  @Get()
  getInitialSeed() {
    const grid = this.gameService.getInitialSeed();
    return toGridStateResponseDto(grid);
  }
}

interface UsersRepository {}

export const USERS_REPOSITORY = Symbol('USERS_REPOSITORY');

@Injectable()
export class SomeService {
  constructor(
    @Inject(USERS_REPOSITORY)
    private asd: UsersRepository,
  ) {}
}
