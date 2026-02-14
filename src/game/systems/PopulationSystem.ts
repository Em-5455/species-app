import { IShape, IPopulations, SpeciesType } from '../../types/game.types';

export class PopulationSystem {
  static updatePopulations(shapes: IShape[]): IPopulations {
    const populations: IPopulations = { green: 0, blue: 0, red: 0, purple: 0 };

    shapes.forEach((shape) => {
      populations[shape.type]++;
    });

    return populations;
  }

  static checkSurvival(shapes: IShape[], populations: IPopulations): boolean {
    if (shapes.length < 5) return false;

    let speciesCount = 0;
    for (const type in populations) {
      if (populations[type as SpeciesType] > 0) speciesCount++;
    }

    return speciesCount >= 2;
  }
}
