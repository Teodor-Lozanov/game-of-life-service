export class LiveGameNotFoundError extends Error {
  constructor(gameId: string) {
    super(`No live game exists for this game id: ${gameId}`);
    this.name = 'LiveGameNotFoundError';
  }
}
