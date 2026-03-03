import { appwriteConfig, databases } from '../appwrite-config';
import { ID } from 'appwrite';
import { Game, Player, Property, Transaction } from '../types/game';

const HIGH_SCHOOL_PROPERTIES = [
  { name: 'Cafeteria', type: 'street', price: 60, color: '#8B4513' },
  { name: 'Library', type: 'street', price: 100, color: '#4169E1' },
  { name: 'Gym', type: 'street', price: 120, color: '#DC143C' },
  { name: 'Principal Office', type: 'special', price: 200, color: '#FFD700' },
  { name: 'Student Center', type: 'street', price: 140, color: '#FF8C00' },
  { name: 'Science Lab', type: 'utility', price: 150, color: '#32CD32' },
  { name: 'Art Room', type: 'street', price: 160, color: '#9370DB' },
  { name: 'Theater', type: 'street', price: 180, color: '#FF69B4' },
  { name: 'Football Field', type: 'railroad', price: 200, color: '#A9A9A9' }
];

export class GameService {
  static async createGame(gameName: string, userId: string): Promise<Game> {
    const board = HIGH_SCHOOL_PROPERTIES.map((prop, idx) => ({
      $id: ID.unique(),
      gameId: '',
      position: idx,
      ...prop,
      purchasePrice: prop.price,
      mortgaged: false,
      houses: 0,
      hotels: 0,
      rentPrices: [10, 30, 90, 160, 250],
    }));

    const gameData = {
      name: gameName,
      status: 'waiting' as const,
      createdBy: userId,
      players: [userId],
      currentPlayerIndex: 0,
      board: board,
      totalTurns: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const response = await databases.createDocument(
      appwriteConfig.databaseId,
      appwriteConfig.collectionIds.games,
      ID.unique(),
      gameData
    );

    return response as unknown as Game;
  }

  static async addPlayerToGame(gameId: string, playerName: string, color: string): Promise<Player> {
    const playerData = {
      gameId,
      name: playerName,
      color,
      position: 0,
      money: 1500,
      properties: [],
      jailTurns: 0,
      isActive: true,
      createdAt: new Date().toISOString(),
    };

    const response = await databases.createDocument(
      appwriteConfig.databaseId,
      appwriteConfig.collectionIds.players,
      ID.unique(),
      playerData
    );

    return response as unknown as Player;
  }

  static async getGame(gameId: string): Promise<Game> {
    const response = await databases.getDocument(
      appwriteConfig.databaseId,
      appwriteConfig.collectionIds.games,
      gameId
    );

    return response as unknown as Game;
  }

  static async getGamePlayers(gameId: string): Promise<Player[]> {
    const response = await databases.listDocuments(
      appwriteConfig.databaseId,
      appwriteConfig.collectionIds.players,
      [{ key: 'gameId', value: gameId }]
    );

    return response.documents as unknown as Player[];
  }

  static async rollDice(): Promise<[number, number]> {
    const die1 = Math.floor(Math.random() * 6) + 1;
    const die2 = Math.floor(Math.random() * 6) + 1;
    return [die1, die2];
  }

  static async movePlayer(playerId: string, spaces: number): Promise<void> {
    const player = await databases.getDocument(
      appwriteConfig.databaseId,
      appwriteConfig.collectionIds.players,
      playerId
    );

    const newPosition = (player.position + spaces) % 40;
    const passedGo = newPosition < player.position;

    await databases.updateDocument(
      appwriteConfig.databaseId,
      appwriteConfig.collectionIds.players,
      playerId,
      {
        position: newPosition,
        money: passedGo ? player.money + 200 : player.money,
      }
    );
  }

  static async purchaseProperty(playerId: string, propertyId: string): Promise<void> {
    const player = await databases.getDocument(
      appwriteConfig.databaseId,
      appwriteConfig.collectionIds.players,
      playerId
    );

    const property = await databases.getDocument(
      appwriteConfig.databaseId,
      appwriteConfig.collectionIds.properties,
      propertyId
    );

    if (player.money < property.purchasePrice) {
      throw new Error('Insufficient funds');
    }

    await databases.updateDocument(
      appwriteConfig.databaseId,
      appwriteConfig.collectionIds.players,
      playerId,
      {
        money: player.money - property.purchasePrice,
        properties: [...player.properties, propertyId],
      }
    );

    await databases.updateDocument(
      appwriteConfig.databaseId,
      appwriteConfig.collectionIds.properties,
      propertyId,
      { owner: playerId }
    );
  }

  static async payRent(fromPlayerId: string, toPlayerId: string, amount: number): Promise<void> {
    const fromPlayer = await databases.getDocument(
      appwriteConfig.databaseId,
      appwriteConfig.collectionIds.players,
      fromPlayerId
    );

    const toPlayer = await databases.getDocument(
      appwriteConfig.databaseId,
      appwriteConfig.collectionIds.players,
      toPlayerId
    );

    await databases.updateDocument(
      appwriteConfig.databaseId,
      appwriteConfig.collectionIds.players,
      fromPlayerId,
      { money: Math.max(0, fromPlayer.money - amount) }
    );

    await databases.updateDocument(
      appwriteConfig.databaseId,
      appwriteConfig.collectionIds.players,
      toPlayerId,
      { money: toPlayer.money + amount }
    );

    await this.recordTransaction(fromPlayerId, toPlayerId, amount, 'rent', '');
  }

  static async recordTransaction(
    fromPlayerId: string,
    toPlayerId: string,
    amount: number,
    reason: string,
    propertyId: string
  ): Promise<void> {
    const transactionData = {
      gameId: '',
      fromPlayer: fromPlayerId,
      toPlayer: toPlayerId,
      amount,
      reason,
      propertyId,
      timestamp: new Date().toISOString(),
    };

    await databases.createDocument(
      appwriteConfig.databaseId,
      appwriteConfig.collectionIds.transactions,
      ID.unique(),
      transactionData
    );
  }

  static async upgradeProperty(playerId: string, propertyId: string, type: 'house' | 'hotel'): Promise<void> {
    const property = await databases.getDocument(
      appwriteConfig.databaseId,
      appwriteConfig.collectionIds.properties,
      propertyId
    );

    const player = await databases.getDocument(
      appwriteConfig.databaseId,
      appwriteConfig.collectionIds.players,
      playerId
    );

    const upgradeCost = type === 'house' ? property.purchasePrice / 2 : property.purchasePrice;

    if (player.money < upgradeCost) {
      throw new Error('Insufficient funds for upgrade');
    }

    const updates = type === 'house'
      ? { houses: property.houses + 1 }
      : { hotels: property.hotels + 1, houses: 0 };

    await databases.updateDocument(
      appwriteConfig.databaseId,
      appwriteConfig.collectionIds.properties,
      propertyId,
      updates
    );

    await databases.updateDocument(
      appwriteConfig.databaseId,
      appwriteConfig.collectionIds.players,
      playerId,
      { money: player.money - upgradeCost }
    );
  }

  static async startGame(gameId: string): Promise<void> {
    await databases.updateDocument(
      appwriteConfig.databaseId,
      appwriteConfig.collectionIds.games,
      gameId,
      { status: 'playing' }
    );
  }

  static async endGame(gameId: string): Promise<void> {
    await databases.updateDocument(
      appwriteConfig.databaseId,
      appwriteConfig.collectionIds.games,
      gameId,
      { status: 'completed' }
    );
  }
}