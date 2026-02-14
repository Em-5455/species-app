import { IShape, SpeciesType } from '../../types/game.types';

export class Shape implements IShape {
  id: string;
  type: SpeciesType;
  x: number;
  y: number;
  energy: number;
  age: number;

  constructor(type: SpeciesType, x: number, y: number) {
    this.id = `${Date.now()}-${Math.random()}`;
    this.type = type;
    this.x = x;
    this.y = y;
    this.energy = 100;
    this.age = 0;
  }

  update(deltaTime: number) {
    this.age += deltaTime;
    this.energy -= 0.1 * (deltaTime / 16);
  }

  isDead(): boolean {
    return this.energy <= 0;
  }
}
