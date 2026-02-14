import React from 'react';
import { Circle, Text as SkiaText, Paint, Group, BlurMask, Rect, matchFont } from '@shopify/react-native-skia';
import { IParticle, IFloatingText, IDeadMatter, IScreenFlash } from '../../types/game.types';
import { PARTICLE_SIZE, DEAD_MATTER_SIZE } from '../config';

interface EffectsRendererProps {
  particles: IParticle[];
  floatingTexts: IFloatingText[];
  deadMatter: IDeadMatter[];
  screenFlash: IScreenFlash;
  screenWidth: number;
  screenHeight: number;
}

export const EffectsRenderer: React.FC<EffectsRendererProps> = ({
  particles,
  floatingTexts,
  deadMatter,
  screenFlash,
  screenWidth,
  screenHeight,
}) => {
  return (
    <Group>
      {/* Dead Matter */}
      {deadMatter.map((matter, index) => (
        <Group key={index}>
          <BlurMask blur={10} style="normal" />
          <Circle cx={matter.x} cy={matter.y} r={DEAD_MATTER_SIZE}>
            <Paint color="rgba(139, 69, 19, 0.6)" />
          </Circle>
        </Group>
      ))}

      {/* Particles */}
      {particles.map((particle) => (
        <Group key={particle.id} opacity={particle.alpha}>
          <BlurMask blur={8} style="normal" />
          <Circle cx={particle.x} cy={particle.y} r={PARTICLE_SIZE}>
            <Paint color={particle.color} />
          </Circle>
        </Group>
      ))}

      {/* Floating Texts */}
      {floatingTexts.map((text) => (
        <Group key={text.id} opacity={text.alpha}>
          <BlurMask blur={15} style="normal" />
          <SkiaText
            x={text.x}
            y={text.y}
            text={text.text}
            color={text.color}
            font={matchFont({ fontSize: text.size })}
          />
        </Group>
      ))}

      {/* Screen Flash */}
      {screenFlash.alpha > 0 && (
        <Rect x={0} y={0} width={screenWidth} height={screenHeight}>
          <Paint color={screenFlash.color} opacity={screenFlash.alpha} />
        </Rect>
      )}
    </Group>
  );
};
