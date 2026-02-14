import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

interface StartScreenProps {
  onStart: () => void;
}

export const StartScreen: React.FC<StartScreenProps> = ({ onStart }) => {
  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#1a0b2e', '#2d1b4e', '#16213e', '#0f3460', '#16537e']}
        style={styles.gradient}
      >
        <View style={styles.content}>
          <Text style={styles.title}>🌿 Ecosystem Balance</Text>

          <View style={styles.instructionsCard}>
            <Text style={styles.instructions}>
              Keep all species alive by maintaining population balance.{'\n\n'}
              Tap shapes from your hand to select, then tap canvas to place.{'\n\n'}
              <Text style={styles.bold}>Swipe up</Text> to trash unwanted shapes (watch for the 🗑️ icon!).
            </Text>
          </View>

          <TouchableOpacity style={styles.startButton} onPress={onStart} activeOpacity={0.8}>
            <LinearGradient
              colors={['#2ecc71', '#27ae60']}
              style={styles.buttonGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Text style={styles.buttonText}>Start Game</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </LinearGradient>
    </View>
  );
};

const { width, height } = Dimensions.get('window');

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
    fontSize: width < 480 ? 42 : 56,
    fontWeight: '700',
    color: '#2ecc71',
    marginBottom: 16,
    textAlign: 'center',
    textShadowColor: 'rgba(46, 204, 113, 0.3)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 20,
  },
  instructionsCard: {
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    borderRadius: 16,
    padding: 24,
    marginBottom: 48,
    maxWidth: 600,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  instructions: {
    fontSize: width < 480 ? 16 : 18,
    lineHeight: 28,
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
  },
  bold: {
    fontWeight: '700',
  },
  startButton: {
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#2ecc71',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 24,
    elevation: 8,
  },
  buttonGradient: {
    paddingVertical: 18,
    paddingHorizontal: 64,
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
