import React, { useState, useEffect } from 'react';
import { Game, Player, Property } from '../types/game';
import './GameBoard.css';

interface GameBoardProps {
  game: Game;
  players: Player[];
  currentPlayer: Player | null;
  onPropertyClick: (property: Property) => void;
}

const GameBoard: React.FC<GameBoardProps> = ({ game, players, currentPlayer, onPropertyClick }) => {
  const [diceRolled, setDiceRolled] = useState(false);
  const [diceValue, setDiceValue] = useState([0, 0]);

  const rollDice = () => {
    const die1 = Math.floor(Math.random() * 6) + 1;
    const die2 = Math.floor(Math.random() * 6) + 1;
    setDiceValue([die1, die2]);
    setDiceRolled(true);
  };

  const getPlayerAtPosition = (position: number): Player | undefined => {
    return players.find(p => p.position === position);
  };

  const renderBoardSpace = (property: Property, index: number) => {
    const player = getPlayerAtPosition(index);
    const isOwned = property.owner !== undefined;
    const owner = players.find(p => p.$id === property.owner);

    return (
      <div
        key={property.$id}
        className={`board-space ${property.type} ${isOwned ? 'owned' : ''}`}
        style={isOwned ? { borderColor: owner?.color } : {}}
        onClick={() => onPropertyClick(property)}
      >
        <div className="space-name">{property.name}</div>
        {property.type === 'street' && (
          <div className="space-price">${property.purchasePrice}</div>
        )}
        {property.houses > 0 && (
          <div className="houses">
            {Array(property.houses)
              .fill(0)
              .map((_, i) => (
                <div key={i} className="house" />
              ))}
          </div>
        )}
        {property.hotels > 0 && (
          <div className="hotels">
            {Array(property.hotels)
              .fill(0)
              .map((_, i) => (
                <div key={i} className="hotel" />
              ))}
          </div>
        )}
        {player && (
          <div className="player-token" style={{ backgroundColor: player.color }}>
            {player.name.charAt(0)}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="game-board-container">
      <div className="board">
        {game.board.map((property, idx) => renderBoardSpace(property, idx))}
      </div>

      <div className="game-controls">
        <div className="dice-area">
          <button onClick={rollDice} disabled={diceRolled}>
            Roll Dice
          </button>
          {diceRolled && (
            <div className="dice-display">
              <span className="die">{diceValue[0]}</span>
              <span className="die">{diceValue[1]}</span>
              <span className="total">Total: {diceValue[0] + diceValue[1]}</span>
            </div>
          )}
        </div>

        <div className="players-status">
          {players.map(player => (
            <div
              key={player.$id}
              className={`player-card ${currentPlayer?.$id === player.$id ? 'active' : ''}`}
            >
              <div className="player-avatar" style={{ backgroundColor: player.color }}>
                {player.name.charAt(0)}
              </div>
              <div className="player-info">
                <div className="player-name">{player.name}</div>
                <div className="player-money">${player.money}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default GameBoard;