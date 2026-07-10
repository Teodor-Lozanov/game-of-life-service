export class GameAlreadyStartedError extends Error {
  constructor(id: string) {
    super(`Game already started - ${id}`);
    this.name = 'GameAlreadyStartedError';
  }
}
