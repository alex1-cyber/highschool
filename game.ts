export interface Player {
  $id: string;
  gameId: string;
  name: string;
  color: string;
  position: number;
  money: number;
  properties: string[];
  jailTurns: number;
  isActive: boolean;
  avatar?: string;
  createdAt: string;
}

export interface Property {
  $id: string;
  gameId: string;
  name: string;
  position: number;
  type: 'street' | 'railroad' | 'utility' | 'special';
  purchasePrice: number;
  owner?: string;
  mortgaged: boolean;
  houses: number;
  hotels: number;
  color: string;
  rentPrices: number[];
}

export interface Game {
  $id: string;
  name: string;
  status: 'waiting' | 'playing' | 'completed';
  createdBy: string;
  players: string[];
  currentPlayerIndex: number;
  board: Property[];
  totalTurns: number;
  createdAt: string;
  updatedAt: string;
}

export interface Transaction {
  $id: string;
  gameId: string;
  fromPlayer?: string;
  toPlayer?: string;
  amount: number;
  reason: string;
  propertyId?: string;
  timestamp: string;
}

export interface GameState {
  game: Game | null;
  players: Player[];
  currentPlayer: Player | null;
  properties: Property[];
  gameLog: string[];
  loading: boolean;
  error: string | null;
}