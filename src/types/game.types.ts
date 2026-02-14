export type SpeciesType = 'green' | 'blue' | 'red' | 'purple';

export interface IShape {
  id: string;
  type: SpeciesType;
  x: number;
  y: number;
  energy: number;
  age: number;
}

export interface IParticle {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  lifetime: number;
  age: number;
  alpha: number;
  update(deltaTime: number): boolean;
}

export interface IFloatingText {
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
  update(deltaTime: number): boolean;
}

export interface IDeadMatter {
  x: number;
  y: number;
  timer: number;
}

export interface IPopulations {
  green: number;
  blue: number;
  red: number;
  purple: number;
}

export interface IPopulationBar {
  current: number;
  target: number;
  flash: number;
}

export interface IScreenShake {
  x: number;
  y: number;
  intensity: number;
}

export interface IScreenFlash {
  alpha: number;
  color: string;
}

export interface IScreenPulse {
  scale: number;
  target: number;
}

export interface IGameConfig {
  waveTime: number;
  trashesPerWave: number;
  placementCooldown: number;
  autoSpawnInterval: number;
  speedIncrease: number;
  reproductionIncrease: number;
  hungerIncrease: number;
}

export interface IGameState {
  shapes: IShape[];
  deadMatter: IDeadMatter[];
  particles: IParticle[];
  floatingTexts: IFloatingText[];
  populations: IPopulations;
  populationBars: Record<SpeciesType, IPopulationBar>;
  energyField: number;
  hand: SpeciesType[];
  selectedShape: number | null;
  availableSpecies: SpeciesType[];
  trashesRemaining: number;
  score: number;
  currentWave: number;
  waveTimer: number;
  placementCooldown: number;
  autoSpawnTimer: number;
  waveGracePeriod: number;
  screenShake: IScreenShake;
  screenFlash: IScreenFlash;
  screenPulse: IScreenPulse;
  consecutiveBalanceTime: number;
  difficultyMultiplier: number;
  gameRunning: boolean;
  isDragging: boolean;
  dragStartX: number;
  dragStartY: number;
  dragCurrentX: number;
  dragCurrentY: number;
}

export interface IColorMap {
  green: string;
  blue: string;
  red: string;
  purple: string;
}

export type ScreenType = 'start' | 'game' | 'gameOver';

export interface IGameOverData {
  reason: string;
  score: number;
  wave: number;
}
