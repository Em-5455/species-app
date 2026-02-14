import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { IGameOverData } from '../types/game.types';

interface GameOverScreenProps {
  gameOverData: IGameOverData;
  onRestart: () => void;
}

export const GameOverScreen: React.FC<GameOverScreenProps> = ({ gameOverData, onRestart }) => {
  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['rgba(15, 15, 30, 0.97)', 'rgba(26, 26, 46, 0.97)']}
        style={styles.gradient}
      >
        <View style={styles.content}>
          <Text style={styles.title}>Game Over</Text>

          <View style={styles.statsCard}>
            <Text style={styles.reason}>{gameOverData.reason}</Text>
            <Text style={styles.stat}>Score: {gameOverData.score}</Text>
            <Text style={styles.stat}>Wave: {gameOverData.wave}</Text>
          </View>

          <TouchableOpacity style={styles.restartButton} onPress={onRestart} activeOpacity={0.8}>
            <LinearGradient
              colors={['#3498db', '#2980b9']}
              style={styles.buttonGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Text style={styles.buttonText}>Play Again</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </LinearGradient>
    </View>
  );
};

const { width } = Dimensions.get('window');

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  title: {
    fontSize: width < 480 ? 48 : 56,
    fontWeight: '700',
    color: '#e74c3c',
    marginBottom: 24,
    textAlign: 'center',
    textShadowColor: 'rgba(231, 76, 60, 0.3)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 20,
  },
  statsCard: {
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    borderRadius: 16,
    padding: 32,
    marginBottom: 40,
    minWidth: 280,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  reason: {
    fontSize: width < 480 ? 20 : 24,
    fontWeight: '600',
    color: '#ffffff',
    marginBottom: 16,
    textAlign: 'center',
  },
  stat: {
    fontSize: width < 480 ? 18 : 22,
    color: 'rgba(255, 255, 255, 0.9)',
    marginBottom: 12,
    textAlign: 'center',
  },
  restartButton: {
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#3498db',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 24,
    elevation: 8,
  },
  buttonGradient: {
    paddingVertical: 16,
    paddingHorizontal: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#ffffff',
    letterSpacing: 0.5,
  },
});
