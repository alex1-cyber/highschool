import React, { useState } from 'react';
import { GameService } from '../services/gameService';
import './GameLobby.css';

interface GameLobbyProps {
  userId: string;
  onGameCreated: (gameId: string) => void;
}

const PLAYER_COLORS = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8', '#F7DC6F'];

const GameLobby: React.FC<GameLobbyProps> = ({ userId, onGameCreated }) => {
  const [gameName, setGameName] = useState('');
  const [playerName, setPlayerName] = useState('');
  const [selectedColor, setSelectedColor] = useState(PLAYER_COLORS[0]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCreateGame = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (!gameName.trim()) throw new Error('Game name is required');
      if (!playerName.trim()) throw new Error('Player name is required');

      const game = await GameService.createGame(gameName, userId);
      await GameService.addPlayerToGame(game.$id, playerName, selectedColor);

      onGameCreated(game.$id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create game');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="lobby-container">
      <div className="lobby-card">
        <h1 className="lobby-title">🎓 High School Huddle</h1>
        <p className="lobby-subtitle">Digital Monopoly Board Game</p>

        <form onSubmit={handleCreateGame} className="lobby-form">
          <div className="form-group">
            <label htmlFor="gameName">Game Name</label>
            <input
              id="gameName"
              type="text"
              placeholder="Enter game name"
              value={gameName}
              onChange={(e) => setGameName(e.target.value)}
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="playerName">Your Name</label>
            <input
              id="playerName"
              type="text"
              placeholder="Enter your name"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label>Player Color</label>
            <div className="color-selector">
              {PLAYER_COLORS.map(color => (
                <div
                  key={color}
                  className={`color-option ${selectedColor === color ? 'selected' : ''}`}
                  style={{ backgroundColor: color }}
                  onClick={() => setSelectedColor(color)}
                />
              ))}
            </div>
          </div>

          {error && <div className="error-message">{error}</div>}

          <button type="submit" className="create-button" disabled={loading}>
            {loading ? 'Creating Game...' : 'Create Game'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default GameLobby;