import React, { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StyleSheet } from 'react-native';
import { StartScreen } from './src/screens/StartScreen';
import { GameScreen } from './src/screens/GameScreen';
import { GameOverScreen } from './src/screens/GameOverScreen';
import { ScreenType, IGameOverData } from './src/types/game.types';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<ScreenType>('start');
  const [gameOverData, setGameOverData] = useState<IGameOverData | null>(null);

  const handleStartGame = () => {
    setCurrentScreen('game');
  };

  const handleGameOver = (data: IGameOverData) => {
    setGameOverData(data);
    setCurrentScreen('gameOver');
  };

  const handleRestart = () => {
    setCurrentScreen('game');
  };

  return (
    <GestureHandlerRootView style={styles.container}>
      <StatusBar style="light" />

      {currentScreen === 'start' && <StartScreen onStart={handleStartGame} />}

      {currentScreen === 'game' && <GameScreen onGameOver={handleGameOver} onStartGame={handleStartGame} />}

      {currentScreen === 'gameOver' && gameOverData && (
        <GameOverScreen gameOverData={gameOverData} onRestart={handleRestart} />
      )}
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
