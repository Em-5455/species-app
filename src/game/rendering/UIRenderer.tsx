import React from 'react';
import { Rect, Text as SkiaText, RoundedRect, Paint, Group, Path, Circle, RadialGradient, vec, BlurMask, matchFont } from '@shopify/react-native-skia';
import { IGameState, SpeciesType } from '../../types/game.types';
import { HAND_SHAPE_SIZE, DRAG_SHAPE_SIZE } from '../config';
import { getColorForType, darkenColor } from '../utils';

interface UIRendererProps {
  gameState: IGameState;
  screenWidth: number;
  screenHeight: number;
}

export const UIRenderer: React.FC<UIRendererProps> = ({ gameState, screenWidth, screenHeight }) => {
  const isMobile = screenWidth < 768;
  const isSmallMobile = screenWidth < 480;
  const topBarHeight = isMobile ? 140 : 100;
  const scoreFontSize = isSmallMobile ? 16 : isMobile ? 18 : 22;
  const infoFontSize = isSmallMobile ? 14 : isMobile ? 15 : 18;
  const padding = isSmallMobile ? 12 : 24;

  const scoreFont = matchFont({ fontFamily: 'System', fontSize: scoreFontSize, fontWeight: 'bold' });
  const infoFont = matchFont({ fontFamily: 'System', fontSize: infoFontSize });

  return (
    <Group>
      {/* Top Bar Background */}
      <Rect x={0} y={0} width={screenWidth} height={topBarHeight}>
        <Paint color="rgba(0, 0, 0, 0.4)" />
      </Rect>

      {/* Score and Wave */}
      <SkiaText
        x={padding}
        y={isMobile ? 22 : 35}
        text={`Score: ${gameState.score}`}
        color="#ffffff"
        font={scoreFont}
      />
      <SkiaText
        x={padding}
        y={isMobile ? 42 : 62}
        text={`Wave ${gameState.currentWave}`}
        color="rgba(255, 255, 255, 0.8)"
        font={infoFont}
      />

      {/* Timer and Trash */}
      <SkiaText
        x={screenWidth - padding - 80}
        y={isMobile ? 22 : 35}
        text={`⏱ ${Math.max(0, Math.ceil(gameState.waveTimer / 1000))}s`}
        color="#ffffff"
        font={infoFont}
      />
      <SkiaText
        x={screenWidth - padding - 60}
        y={isMobile ? 42 : 62}
        text={`🗑 ${gameState.trashesRemaining}`}
        color="#ffffff"
        font={infoFont}
      />

      {/* Population Bar */}
      <PopulationBar gameState={gameState} screenWidth={screenWidth} isMobile={isMobile} isSmallMobile={isSmallMobile} topBarHeight={topBarHeight} />

      {/* Energy Indicator */}
      <SkiaText
        x={screenWidth / 2}
        y={isMobile ? topBarHeight - 20 : topBarHeight + 24}
        text={`⚡ ${Math.floor(gameState.energyField)}`}
        color="rgba(46, 204, 113, 0.9)"
        font={matchFont({ fontFamily: 'System', fontSize: isSmallMobile ? 13 : isMobile ? 14 : 16 })}
      />

      {/* Hand Section */}
      <HandSection gameState={gameState} screenWidth={screenWidth} screenHeight={screenHeight} />

      {/* Drag Preview */}
      {gameState.isDragging && gameState.selectedShape !== null && (
        <DragPreview gameState={gameState} screenWidth={screenWidth} screenHeight={screenHeight} />
      )}
    </Group>
  );
};

const PopulationBar: React.FC<{
  gameState: IGameState;
  screenWidth: number;
  isMobile: boolean;
  isSmallMobile: boolean;
  topBarHeight: number;
}> = ({ gameState, screenWidth, isMobile, isSmallMobile, topBarHeight }) => {
  const padding = isSmallMobile ? 12 : 24;
  const barWidth = isMobile ? Math.min(screenWidth - padding * 2, 300) : 360;
  const barHeight = isMobile ? 36 : 50;
  const barX = screenWidth / 2 - barWidth / 2;
  const barY = isMobile ? 58 : 24;

  const totalPop = gameState.shapes.length || 1;
  let currentX = barX + 2;

  const popFont = matchFont({ fontFamily: 'System', fontSize: isSmallMobile ? 12 : isMobile ? 13 : 16, fontWeight: 'bold' });

  return (
    <Group>
      {/* Background */}
      <RoundedRect x={barX} y={barY} width={barWidth} height={barHeight} r={12}>
        <Paint color="rgba(255, 255, 255, 0.08)" />
      </RoundedRect>
      <RoundedRect x={barX} y={barY} width={barWidth} height={barHeight} r={12}>
        <Paint color="rgba(255, 255, 255, 0.15)" style="stroke" strokeWidth={2} />
      </RoundedRect>

      {/* Population Segments */}
      {(['green', 'blue', 'red', 'purple'] as SpeciesType[]).map((type) => {
        if (!gameState.availableSpecies.includes(type)) return null;

        const bar = gameState.populationBars[type];
        const width = Math.max(0, (bar.current / totalPop) * (barWidth - 4));

        if (width === 0) return null;

        const segment = (
          <Group key={type}>
            <RoundedRect x={currentX} y={barY + 2} width={width} height={barHeight - 4} r={width < 10 ? 5 : 8}>
              <Paint>
                <RadialGradient c={vec(currentX + width / 2, barY + barHeight / 2)} r={barHeight} colors={[getColorForType(type), darkenColor(getColorForType(type), 0.7)]} />
              </Paint>
            </RoundedRect>

            {width > (isMobile ? 30 : 40) && (
              <SkiaText
                x={currentX + width / 2}
                y={barY + barHeight / 2 + (isMobile ? 4 : 6)}
                text={Math.floor(bar.current).toString()}
                color="rgba(255, 255, 255, 0.95)"
                font={popFont}
              />
            )}
          </Group>
        );

        currentX += width;
        return segment;
      })}
    </Group>
  );
};

const HandSection: React.FC<{
  gameState: IGameState;
  screenWidth: number;
  screenHeight: number;
}> = ({ gameState, screenWidth, screenHeight }) => {
  const handY = screenHeight * 0.85;
  const slotWidth = screenWidth / 3;
  const slotPadding = 16;

  return (
    <Group>
      {/* Hand Background */}
      <Rect x={0} y={handY} width={screenWidth} height={screenHeight - handY}>
        <Paint color="rgba(0, 0, 0, 0.5)" />
      </Rect>

      {/* Hand Slots */}
      {[0, 1, 2].map((i) => {
        const slotX = slotWidth * i + slotPadding;
        const slotY = handY + slotPadding;
        const slotW = slotWidth - slotPadding * 2;
        const slotH = screenHeight - handY - slotPadding * 2;
        const centerX = slotX + slotW / 2;
        const centerY = slotY + slotH / 2;
        const isSelected = gameState.selectedShape === i;

        return (
          <Group key={i}>
            {/* Slot Card */}
            <RoundedRect x={slotX} y={slotY} width={slotW} height={slotH} r={16}>
              <Paint color={isSelected ? 'rgba(255, 255, 255, 0.15)' : 'rgba(255, 255, 255, 0.08)'} />
            </RoundedRect>
            <RoundedRect x={slotX} y={slotY} width={slotW} height={slotH} r={16}>
              <Paint color={isSelected ? 'rgba(255, 255, 255, 0.3)' : 'rgba(255, 255, 255, 0.15)'} style="stroke" strokeWidth={2} />
            </RoundedRect>

            {/* Shape Preview */}
            {gameState.hand[i] && <HandShapePreview type={gameState.hand[i]} centerX={centerX} centerY={centerY} />}
          </Group>
        );
      })}
    </Group>
  );
};

const HandShapePreview: React.FC<{ type: SpeciesType; centerX: number; centerY: number }> = ({ type, centerX, centerY }) => {
  const color = getColorForType(type);
  const darkColor = darkenColor(color, 0.6);

  return (
    <Group>
      <BlurMask blur={20} style="normal" />
      {renderHandShape(type, centerX, centerY, color, darkColor)}
    </Group>
  );
};

function renderHandShape(type: SpeciesType, x: number, y: number, color: string, darkColor: string) {
  switch (type) {
    case 'green':
      return (
        <Circle cx={x} cy={y} r={HAND_SHAPE_SIZE}>
          <Paint>
            <RadialGradient c={vec(x, y)} r={HAND_SHAPE_SIZE} colors={[color, darkColor]} />
          </Paint>
        </Circle>
      );

    case 'blue': {
      const path = `M ${x} ${y - HAND_SHAPE_SIZE} L ${x + HAND_SHAPE_SIZE} ${y + HAND_SHAPE_SIZE} L ${x - HAND_SHAPE_SIZE} ${y + HAND_SHAPE_SIZE} Z`;
      return (
        <Path path={path}>
          <Paint>
            <RadialGradient c={vec(x, y)} r={HAND_SHAPE_SIZE} colors={[color, darkColor]} />
          </Paint>
        </Path>
      );
    }

    case 'red':
      return (
        <Rect x={x - HAND_SHAPE_SIZE} y={y - HAND_SHAPE_SIZE} width={HAND_SHAPE_SIZE * 2} height={HAND_SHAPE_SIZE * 2}>
          <Paint>
            <RadialGradient c={vec(x, y)} r={HAND_SHAPE_SIZE} colors={[color, darkColor]} />
          </Paint>
        </Rect>
      );

    case 'purple': {
      const points: string[] = [];
      for (let i = 0; i < 5; i++) {
        const angle = (Math.PI * 2 * i) / 5 - Math.PI / 2;
        const px = x + Math.cos(angle) * HAND_SHAPE_SIZE;
        const py = y + Math.sin(angle) * HAND_SHAPE_SIZE;
        points.push(i === 0 ? `M ${px} ${py}` : `L ${px} ${py}`);
      }
      points.push('Z');

      return (
        <Path path={points.join(' ')}>
          <Paint>
            <RadialGradient c={vec(x, y)} r={HAND_SHAPE_SIZE} colors={[color, darkColor]} />
          </Paint>
        </Path>
      );
    }
  }
}

const DragPreview: React.FC<{
  gameState: IGameState;
  screenWidth: number;
  screenHeight: number;
}> = ({ gameState, screenWidth, screenHeight }) => {
  const swipeDistance = gameState.dragStartY - gameState.dragCurrentY;

  if (swipeDistance < 30 || gameState.selectedShape === null) return null;

  const type = gameState.hand[gameState.selectedShape];
  if (!type) return null;

  const color = getColorForType(type);
  const darkColor = darkenColor(color, 0.6);
  const trashFont = matchFont({ fontFamily: 'System', fontSize: 60 });

  return (
    <Group opacity={0.7}>
      <BlurMask blur={25} style="normal" />
      {renderHandShape(type, gameState.dragCurrentX, gameState.dragCurrentY, color, darkColor)}

      {/* Trash Zone Indicator */}
      {swipeDistance > 60 && (
        <SkiaText
          x={screenWidth / 2}
          y={100}
          text="🗑️"
          font={trashFont}
        />
      )}
    </Group>
  );
};
