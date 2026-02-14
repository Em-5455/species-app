import { IFloatingText } from '../../types/game.types';

export class FloatingText implements IFloatingText {
  id: string;
  x: number;
  y: number;
  text: string;
  color: string;
  size: number;
  vy: number;
  alpha: number;
  lifetime: number;
  age: number;

  constructor(x: number, y: number, text: string, color: string, size: number = 20) {
    this.id = `${Date.now()}-${Math.random()}`;
    this.x = x;
    this.y = y;
    this.text = text;
    this.color = color;
    this.size = size;
    this.vy = -2;
    this.alpha = 1;
    this.lifetime = 1500;
    this.age = 0;
  }

  update(deltaTime: number): boolean {
    this.age += deltaTime;
    this.y += this.vy;
    this.alpha = 1 - this.age / this.lifetime;
    return this.age < this.lifetime;
  }
}
