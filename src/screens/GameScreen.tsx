import React from 'react';
import { View, StyleSheet } from 'react-native';
import { GameCanvas } from '../components/GameCanvas';
import { IGameOverData } from '../types/game.types';

interface GameScreenProps {
  onGameOver: (data: IGameOverData) => void;
  onStartGame: () => void;
}

export const GameScreen: React.FC<GameScreenProps> = ({ onGameOver, onStartGame }) => {
  return (
    <View style={styles.container}>
      <GameCanvas onGameOver={onGameOver} onStartGame={onStartGame} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
