import { IGameConfig, IColorMap } from '../types/game.types';

export const CONFIG: IGameConfig = {
  waveTime: 45000,
  trashesPerWave: 5,
  placementCooldown: 200,
  autoSpawnInterval: 6000,
  speedIncrease: 1.1,
  reproductionIncrease: 1.15,
  hungerIncrease: 1.05,
};

export const COLORS: IColorMap = {
  green: '#2ecc71',
  blue: '#3498db',
  red: '#e74c3c',
  purple: '#9b59b6',
};

export const POPULATION_RANGES = {
  green: [0.20, 0.30] as [number, number],
  blue: [0.25, 0.35] as [number, number],
  red: [0.15, 0.25] as [number, number],
  purple: [0.10, 0.20] as [number, number],
};

export const SHAPE_SIZE = 14;
export const HAND_SHAPE_SIZE = 28;
export const DRAG_SHAPE_SIZE = 32;
export const PLACEMENT_MIN_DISTANCE = 30;
export const ENERGY_RING_OFFSET = 5;
export const DEAD_MATTER_SIZE = 6;
export const PARTICLE_SIZE = 3;
