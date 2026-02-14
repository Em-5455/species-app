import React from 'react';
import { Circle, Path, Rect, Paint, Group, RadialGradient, vec, BlurMask } from '@shopify/react-native-skia';
import { IShape } from '../../types/game.types';
import { SHAPE_SIZE, ENERGY_RING_OFFSET } from '../config';
import { getColorForType, darkenColor } from '../utils';

interface ShapeRendererProps {
  shapes: IShape[];
}

export const ShapeRenderer: React.FC<ShapeRendererProps> = ({ shapes }) => {
  return (
    <>
      {shapes.map((shape) => (
        <ShapeItem key={shape.id} shape={shape} />
      ))}
    </>
  );
};

const ShapeItem: React.FC<{ shape: IShape }> = ({ shape }) => {
  const color = getColorForType(shape.type);
  const darkColor = darkenColor(color, 0.7);
  const energyPercent = shape.energy / 100;
  const energyColor = energyPercent > 0.3 ? `rgba(46, 204, 113, ${energyPercent * 0.6})` : `rgba(231, 76, 60, ${energyPercent * 0.8})`;

  return (
    <Group>
      {/* Energy Ring */}
      <Circle cx={shape.x} cy={shape.y} r={SHAPE_SIZE + ENERGY_RING_OFFSET}>
        <Paint color={energyColor} style="stroke" strokeWidth={3} />
      </Circle>

      {/* Glow Effect */}
      <Group>
        <BlurMask blur={12} style="normal" />
        {renderShapeByType(shape, color, darkColor)}
      </Group>

      {/* Main Shape */}
      {renderShapeByType(shape, color, darkColor)}
    </Group>
  );
};

function renderShapeByType(shape: IShape, color: string, darkColor: string) {
  const { x, y, type } = shape;

  switch (type) {
    case 'green':
      return (
        <Circle cx={x} cy={y} r={SHAPE_SIZE}>
          <Paint>
            <RadialGradient c={vec(x, y)} r={SHAPE_SIZE} colors={[color, darkColor]} />
          </Paint>
        </Circle>
      );

    case 'blue': {
      const path = `M ${x} ${y - SHAPE_SIZE} L ${x + SHAPE_SIZE} ${y + SHAPE_SIZE} L ${x - SHAPE_SIZE} ${y + SHAPE_SIZE} Z`;
      return (
        <Path path={path}>
          <Paint>
            <RadialGradient c={vec(x, y)} r={SHAPE_SIZE} colors={[color, darkColor]} />
          </Paint>
        </Path>
      );
    }

    case 'red':
      return (
        <Rect x={x - SHAPE_SIZE} y={y - SHAPE_SIZE} width={SHAPE_SIZE * 2} height={SHAPE_SIZE * 2}>
          <Paint>
            <RadialGradient c={vec(x, y)} r={SHAPE_SIZE} colors={[color, darkColor]} />
          </Paint>
        </Rect>
      );

    case 'purple': {
      const points: string[] = [];
      for (let i = 0; i < 5; i++) {
        const angle = (Math.PI * 2 * i) / 5 - Math.PI / 2;
        const px = x + Math.cos(angle) * SHAPE_SIZE;
        const py = y + Math.sin(angle) * SHAPE_SIZE;
        points.push(i === 0 ? `M ${px} ${py}` : `L ${px} ${py}`);
      }
      points.push('Z');

      return (
        <Path path={points.join(' ')}>
          <Paint>
            <RadialGradient c={vec(x, y)} r={SHAPE_SIZE} colors={[color, darkColor]} />
          </Paint>
        </Path>
      );
    }

    default:
      return null;
  }
}
