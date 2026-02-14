import { IShape, IDeadMatter } from '../../types/game.types';
import { Shape } from '../entities/Shape';
import { random } from '../utils';

export class ReproductionSystem {
  static checkReproduction(
    shapes: IShape[],
    currentWave: number,
    difficultyMultiplier: number,
    deltaTime: number,
    deadMatter: IDeadMatter[]
  ): IShape[] {
    const newShapes: IShape[] = [];

    shapes.forEach((shape) => {
      const shouldReproduce = this.shouldReproduce(shape, currentWave, difficultyMultiplier, deltaTime, deadMatter);

      if (shouldReproduce) {
        const offspring = new Shape(shape.type, shape.x + random(-30, 30), shape.y + random(-30, 30));
        newShapes.push(offspring);
        shape.energy -= 30;
      }
    });

    return newShapes;
  }

  private static shouldReproduce(
    shape: IShape,
    currentWave: number,
    rate: number,
    deltaTime: number,
    deadMatter: IDeadMatter[]
  ): boolean {
    switch (shape.type) {
      case 'green':
        if (shape.energy > 70 && shape.age > 2000) {
          return Math.random() < 0.035 * rate * (deltaTime / 16);
        }
        break;

      case 'blue': {
        if (shape.energy > 75 && shape.age > 5000) {
          let blueRate = 0.008;
          if (currentWave === 1) blueRate = 0.004;
          else if (currentWave === 2) blueRate = 0.005;
          else if (currentWave === 3) blueRate = 0.008;
          else if (currentWave === 4) blueRate = 0.010;
          else if (currentWave === 5) blueRate = 0.012;

          return Math.random() < blueRate * rate * (deltaTime / 16);
        }
        break;
      }

      case 'red': {
        if (shape.energy > 75 && shape.age > 5000) {
          const redRate = currentWave === 3 ? 0.003 : 0.01;
          return Math.random() < redRate * rate * (deltaTime / 16);
        }
        break;
      }

      case 'purple':
        if (shape.energy > 60 && deadMatter.length > 5) {
          return Math.random() < 0.006 * rate * (deltaTime / 16);
        }
        break;
    }

    return false;
  }
}
