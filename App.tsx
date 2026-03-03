import React, { useState, useEffect } from 'react';
import { GameService } from './services/gameService';
import GameLobby from './components/GameLobby';
import GameBoard from './components/GameBoard';
import { GameState } from './types/game';
import './App.css';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>({
    game: null,
    players: [],
    currentPlayer: null,
    properties: [],
    gameLog: [],
    loading: false,
    error: null,
  });

  const userId = 'user-' + Math.random().toString(36).substr(2, 9);

  const handleGameCreated = async (gameId: string) => {
    setGameState(prev => ({ ...prev, loading: true }));

    try {
      const game = await GameService.getGame(gameId);
      const players = await GameService.getGamePlayers(gameId);

      setGameState({
        game,
        players,
        currentPlayer: players[0] || null,
        properties: game.board || [],
        gameLog: [`Game "${game.name}" started!`],
        loading: false,
        error: null,
      });

      // Start the game after a short delay
      setTimeout(() => {
        GameService.startGame(gameId);
      }, 1000);
    } catch (error) {
      setGameState(prev => ({
        ...prev,
        loading: false,
        error: error instanceof Error ? error.message : 'Failed to load game',
      }));
    }
  };

  const handlePropertyClick = async (property: any) => {
    if (!gameState.currentPlayer || !gameState.game) return;

    try {
      if (!property.owner && property.type !== 'special') {
        // Purchase property
        await GameService.purchaseProperty(gameState.currentPlayer.$id, property.$id);
        
        const updatedPlayers = await GameService.getGamePlayers(gameState.game.$id);
        setGameState(prev => ({
          ...prev,
          players: updatedPlayers,
          currentPlayer: updatedPlayers.find(p => p.$id === gameState.currentPlayer?.$id) || null,
          gameLog: [...prev.gameLog, `${gameState.currentPlayer.name} purchased ${property.name}!`],
        }));
      }
    } catch (error) {
      setGameState(prev => ({
        ...prev,
        error: error instanceof Error ? error.message : 'Failed to purchase property',
      }));
    }
  };

  if (!gameState.game) {
    return <GameLobby userId={userId} onGameCreated={handleGameCreated} />;
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>🎓 High School Huddle</h1>
        <div className="game-info">
          <span className="game-name">{gameState.game.name}</span>
          <span className="game-status">{gameState.game.status}</span>
        </div>
      </header>

      <main className="app-main">
        {gameState.error && (
          <div className="error-banner">
            {gameState.error}
            <button onClick={() => setGameState(prev => ({ ...prev, error: null }))}>×</button>
          </div>
        )}

        <div className="game-container">
          <GameBoard
            game={gameState.game}
            players={gameState.players}
            currentPlayer={gameState.currentPlayer}
            onPropertyClick={handlePropertyClick}
          />

          <aside className="game-sidebar">
            <div className="log-container">
              <h3>Game Log</h3>
              <div className="log-entries">
                {gameState.gameLog.map((entry, idx) => (
                  <div key={idx} className="log-entry">
                    {entry}
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
};

export default App;