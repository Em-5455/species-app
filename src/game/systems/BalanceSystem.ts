import { IPopulations, SpeciesType } from '../../types/game.types';
import { POPULATION_RANGES } from '../config';

export class BalanceSystem {
  static checkBalance(
    totalPop: number,
    populations: IPopulations,
    availableSpecies: SpeciesType[],
    waveGracePeriod: number,
    currentWave: number
  ): {
    isExtinct: boolean;
    isOverpopulated: boolean;
    extinctSpecies: string | null;
    overpopulatedSpecies: string | null;
    isInBalance: boolean;
  } {
    if (waveGracePeriod > 0) {
      return {
        isExtinct: false,
        isOverpopulated: false,
        extinctSpecies: null,
        overpopulatedSpecies: null,
        isInBalance: false,
      };
    }

    const overpopThreshold = this.getOverpopulationThreshold(currentWave);

    for (const type of availableSpecies) {
      const percentage = populations[type] / totalPop;

      if (populations[type] === 0 && type !== 'purple') {
        return {
          isExtinct: true,
          isOverpopulated: false,
          extinctSpecies: type.toUpperCase(),
          overpopulatedSpecies: null,
          isInBalance: false,
        };
      }

      if (percentage > overpopThreshold) {
        return {
          isExtinct: false,
          isOverpopulated: true,
          extinctSpecies: null,
          overpopulatedSpecies: type.toUpperCase(),
          isInBalance: false,
        };
      }
    }

    const isInBalance = this.checkIfInBalance(totalPop, populations, availableSpecies);

    return {
      isExtinct: false,
      isOverpopulated: false,
      extinctSpecies: null,
      overpopulatedSpecies: null,
      isInBalance,
    };
  }

  private static checkIfInBalance(
    totalPop: number,
    populations: IPopulations,
    availableSpecies: SpeciesType[]
  ): boolean {
    if (totalPop === 0) return false;

    for (const type of availableSpecies) {
      if (!POPULATION_RANGES[type]) continue;

      const percentage = populations[type] / totalPop;
      const [min, max] = POPULATION_RANGES[type];

      if (percentage < min || percentage > max) {
        return false;
      }
    }

    return true;
  }

  private static getOverpopulationThreshold(wave: number): number {
    if (wave === 1) return 0.95;
    if (wave <= 2) return 0.90;
    if (wave === 4) return 0.82;
    if (wave === 5) return 0.78;
    if (wave <= 4) return 0.80;
    return 0.75;
  }
}
