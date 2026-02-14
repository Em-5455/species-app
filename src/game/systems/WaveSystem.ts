import { SpeciesType } from '../../types/game.types';
import { POPULATION_RANGES } from '../config';

export class WaveSystem {
  static unlockSpeciesForWave(wave: number, availableSpecies: SpeciesType[]): {
    species: SpeciesType[];
    message: string | null;
  } {
    let message: string | null = null;

    if (wave === 3 && !availableSpecies.includes('red')) {
      availableSpecies.push('red');
      message = 'RED PREDATORS UNLOCKED';
    }

    if (wave === 5 && !availableSpecies.includes('purple')) {
      availableSpecies.push('purple');
      message = 'PURPLE DECOMPOSERS UNLOCKED';
    }

    return { species: availableSpecies, message };
  }

  static calculateBalanceBonus(shapes: number, populations: Record<SpeciesType, number>, availableSpecies: SpeciesType[]): number {
    const totalPop = shapes;
    if (totalPop === 0) return 0;

    let bonus = 0;

    for (const type of availableSpecies) {
      if (!POPULATION_RANGES[type]) continue;

      const percentage = populations[type] / totalPop;
      const [min, max] = POPULATION_RANGES[type];

      if (percentage >= min && percentage <= max) {
        const center = (min + max) / 2;
        const perfection = 1 - Math.abs(percentage - center) / ((max - min) / 2);
        bonus += perfection * 250;
      }
    }

    return Math.floor(bonus);
  }

  static getOverpopulationThreshold(wave: number): number {
    if (wave === 1) return 0.95;
    if (wave <= 2) return 0.90;
    if (wave === 4) return 0.82;
    if (wave === 5) return 0.78;
    if (wave <= 4) return 0.80;
    return 0.75;
  }

  static getWaveGracePeriod(wave: number): number {
    if (wave === 2) return 20000;
    if (wave === 3) return 30000;
    if (wave === 4) return 10000;
    if (wave === 5) return 12000;
    return 5000;
  }
}
