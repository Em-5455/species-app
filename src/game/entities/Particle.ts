import { IParticle } from '../../types/game.types';

interface ParticleVelocity {
  x: number;
  y: number;
}

export class Particle implements IParticle {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  lifetime: number;
  age: number;
  alpha: number;

  constructor(x: number, y: number, color: string, velocity: ParticleVelocity, lifetime: number) {
    this.id = `${Date.now()}-${Math.random()}`;
    this.x = x;
    this.y = y;
    this.vx = velocity.x;
    this.vy = velocity.y;
    this.color = color;
    this.lifetime = lifetime;
    this.age = 0;
    this.alpha = 1;
  }

  update(deltaTime: number): boolean {
    this.age += deltaTime;
    this.x += this.vx * (deltaTime / 16);
    this.y += this.vy * (deltaTime / 16);
    this.alpha = 1 - this.age / this.lifetime;
    this.vy += 0.2;
    return this.age < this.lifetime;
  }
}
