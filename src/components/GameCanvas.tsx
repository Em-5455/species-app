import React, { useEffect, useRef, useState, useCallback } from 'react';
import { StyleSheet, Dimensions } from 'react-native';
import { Canvas, Group, LinearGradient, Rect, vec } from '@shopify/react-native-skia';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import { runOnJS } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { GameEngine } from '../game/GameEngine';
import { ShapeRenderer } from '../game/rendering/ShapeRenderer';
import { UIRenderer } from '../game/rendering/UIRenderer';
import { EffectsRenderer } from '../game/rendering/EffectsRenderer';
import { IGameState, IGameOverData } from '../types/game.types';

interface GameCanvasProps {
  onGameOver: (data: IGameOverData) => void;
  onStartGame: () => void;
}

export const GameCanvas: React.FC<GameCanvasProps> = ({ onGameOver, onStartGame }) => {
  const { width: screenWidth, height: screenHeight } = Dimensions.get('window');
  const engineRef = useRef<GameEngine | null>(null);
  const [gameState, setGameState] = useState<IGameState | null>(null);
  const lastUpdateRef = useRef<number>(0);
  const animationFrameRef = useRef<number>(0);

  // Initialize game engine
  useEffect(() => {
    const engine = new GameEngine(
      screenWidth,
      screenHeight,
      onGameOver,
      (x, y, text, color, size) => {
        // Spawn floating text callback
        const state = engine.getState();
        engine.spawnFloatingText(x, y, text, color, size);
      }
    );
    engine.initializeHand();
    engineRef.current = engine;
    setGameState(engine.getState());
    lastUpdateRef.current = Date.now();

    return () => {
      engineRef.current = null;
    };
  }, [screenWidth, screenHeight, onGameOver]);

  // Game loop using requestAnimationFrame
  useEffect(() => {
    const gameLoop = () => {
      if (!engineRef.current) return;

      const currentTime = Date.now();
      const deltaTime = currentTime - lastUpdateRef.current;
      lastUpdateRef.current = currentTime;

      engineRef.current.update(deltaTime);
      setGameState({ ...engineRef.current.getState() });

      animationFrameRef.current = requestAnimationFrame(gameLoop);
    };

    animationFrameRef.current = requestAnimationFrame(gameLoop);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  // JS thread callbacks for game actions
  const handlePanStart = useCallback((x: number, y: number) => {
    if (!engineRef.current) return;
    const state = engineRef.current.getState();

    if (y > screenHeight * 0.85) {
      const slotWidth = screenWidth / 3;
      const slot = Math.floor(x / slotWidth);
      if (slot >= 0 && slot < 3 && state.hand[slot]) {
        state.selectedShape = slot;
        state.isDragging = false;
        state.dragStartX = x;
        state.dragStartY = y;
        state.dragCurrentX = x;
        state.dragCurrentY = y;
      }
    }
  }, [screenHeight, screenWidth]);

  const handlePanUpdate = useCallback((x: number, y: number) => {
    if (!engineRef.current) return;
    const state = engineRef.current.getState();
    if (state.selectedShape === null) return;

    state.dragCurrentX = x;
    state.dragCurrentY = y;

    const swipeDistance = state.dragStartY - y;
    const horizontalDistance = Math.abs(state.dragStartX - x);
    const startedFromHand = state.dragStartY > screenHeight * 0.85;

    if (startedFromHand && swipeDistance > 50 && swipeDistance > horizontalDistance * 1.5) {
      state.isDragging = true;
    }
  }, [screenHeight]);

  const handlePanEnd = useCallback((x: number, y: number) => {
    if (!engineRef.current) return;
    const state = engineRef.current.getState();
    if (state.selectedShape === null) return;

    const swipeDistance = state.dragStartY - y;

    if (state.isDragging && swipeDistance > 60) {
      const success = engineRef.current.trashShape(state.selectedShape);
      if (success) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      }
      state.selectedShape = null;
      state.isDragging = false;
    } else if (state.selectedShape !== null && y < screenHeight * 0.85) {
      const success = engineRef.current.placeShape(state.selectedShape, x, y);
      if (success) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
    }

    state.selectedShape = null;
    state.isDragging = false;
  }, [screenHeight]);

  const handleTap = useCallback((x: number, y: number) => {
    if (!engineRef.current) return;
    const state = engineRef.current.getState();

    if (y > screenHeight * 0.85) {
      const slotWidth = screenWidth / 3;
      const slot = Math.floor(x / slotWidth);
      if (slot >= 0 && slot < 3 && state.hand[slot]) {
        state.selectedShape = slot;
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
    } else if (state.selectedShape !== null) {
      const success = engineRef.current.placeShape(state.selectedShape, x, y);
      if (success) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
    }
  }, [screenHeight, screenWidth]);

  // Touch gestures
  const panGesture = Gesture.Pan()
    .onStart((event) => {
      runOnJS(handlePanStart)(event.x, event.y);
    })
    .onUpdate((event) => {
      runOnJS(handlePanUpdate)(event.x, event.y);
    })
    .onEnd((event) => {
      runOnJS(handlePanEnd)(event.x, event.y);
    });

  const tapGesture = Gesture.Tap().onEnd((event) => {
    runOnJS(handleTap)(event.x, event.y);
  });

  const composed = Gesture.Race(panGesture, tapGesture);

  if (!gameState) return null;

  return (
    <GestureDetector gesture={composed}>
      <Canvas style={styles.canvas}>
        {/* Background Gradient */}
        <Rect x={0} y={0} width={screenWidth} height={screenHeight}>
          <LinearGradient
            start={vec(0, 0)}
            end={vec(screenWidth, screenHeight)}
            colors={['#1a0b2e', '#2d1b4e', '#16213e', '#0f3460', '#16537e']}
          />
        </Rect>

        {/* Effects (dead matter, particles, floating text, flash) */}
        <EffectsRenderer
          particles={gameState.particles}
          floatingTexts={gameState.floatingTexts}
          deadMatter={gameState.deadMatter}
          screenFlash={gameState.screenFlash}
          screenWidth={screenWidth}
          screenHeight={screenHeight}
        />

        {/* Shapes */}
        <ShapeRenderer shapes={gameState.shapes} />

        {/* UI (score, wave, population bar, hand) */}
        <UIRenderer gameState={gameState} screenWidth={screenWidth} screenHeight={screenHeight} />
      </Canvas>
    </GestureDetector>
  );
};

const styles = StyleSheet.create({
  canvas: {
    flex: 1,
  },
});
