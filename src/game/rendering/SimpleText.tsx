import React from 'react';
import { Text as SkiaText, matchFont } from '@shopify/react-native-skia';

interface SimpleTextProps {
  x: number;
  y: number;
  text: string;
  color: string;
  fontSize: number;
}

export const SimpleText: React.FC<SimpleTextProps> = ({ x, y, text, color, fontSize }) => {
  const font = matchFont({
    fontSize,
  });

  return <SkiaText x={x} y={y} text={text} color={color} font={font} />;
};
