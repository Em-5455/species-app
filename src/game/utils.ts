import { IShape, SpeciesType, IDeadMatter } from '../types/game.types';
import { COLORS } from './config';

export function random(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

export function distance(obj1: { x: number; y: number }, obj2: { x: number; y: number }): number {
  const dx = obj1.x - obj2.x;
  const dy = obj1.y - obj2.y;
  return Math.sqrt(dx * dx + dy * dy);
}

export function moveToward(
  shape: IShape,
  target: { x: number; y: number },
  speed: number,
  deltaTime: number,
  screenWidth: number,
  screenHeight: number
) {
  const dx = target.x - shape.x;
  const dy = target.y - shape.y;
  const dist = Math.sqrt(dx * dx + dy * dy);

  if (dist > 0) {
    shape.x += (dx / dist) * speed * (deltaTime / 16);
    shape.y += (dy / dist) * speed * (deltaTime / 16);
  }

  shape.x = Math.max(20, Math.min(screenWidth - 20, shape.x));
  shape.y = Math.max(20, Math.min(screenHeight * 0.8, shape.y));
}

export function findNearest(shape: IShape, targetType: SpeciesType, shapes: IShape[]): IShape | null {
  let nearest: IShape | null = null;
  let minDist = Infinity;

  for (const other of shapes) {
    if (other.type === targetType) {
      const d = distance(shape, other);
      if (d < minDist) {
        minDist = d;
        nearest = other;
      }
    }
  }

  return nearest;
}

export function findNearestDeadMatter(shape: IShape, deadMatter: IDeadMatter[]): IDeadMatter | null {
  if (deadMatter.length === 0) return null;

  let nearest: IDeadMatter | null = null;
  let minDist = Infinity;

  for (const matter of deadMatter) {
    const d = distance(shape, matter);
    if (d < minDist) {
      minDist = d;
      nearest = matter;
    }
  }

  return nearest;
}

export function countNearby(shape: IShape, targetType: SpeciesType, radius: number, shapes: IShape[]): number {
  let count = 0;
  for (const other of shapes) {
    if (other.id !== shape.id && other.type === targetType) {
      if (distance(shape, other) < radius) {
        count++;
      }
    }
  }
  return count;
}

export function getColorForType(type: SpeciesType): string {
  return COLORS[type] || '#ffffff';
}

export function darkenColor(color: string, factor: number): string {
  const r = parseInt(color.slice(1, 3), 16);
  const g = parseInt(color.slice(3, 5), 16);
  const b = parseInt(color.slice(5, 7), 16);
  return `rgb(${Math.floor(r * factor)}, ${Math.floor(g * factor)}, ${Math.floor(b * factor)})`;
}
