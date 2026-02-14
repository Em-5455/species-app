import { IGameState, IShape, SpeciesType, IDeadMatter, IGameOverData } from '../types/game.types';
import { Shape } from './entities/Shape';
import { Particle } from './entities/Particle';
import { FloatingText } from './entities/FloatingText';
import { PopulationSystem } from './systems/PopulationSystem';
import { WaveSystem } from './systems/WaveSystem';
import { ReproductionSystem } from './systems/ReproductionSystem';
import { BalanceSystem } from './systems/BalanceSystem';
import { CONFIG } from './config';
import { random, distance, findNearest, findNearestDeadMatter, countNearby, getColorForType, moveToward } from './utils';

export class GameEngine {
  private screenWidth: number;
  private screenHeight: number;
  private gameState: IGameState;
  private onGameOver: (data: IGameOverData) => void;
  private onSpawnFloatingText: (x: number, y: number, text: string, color: string, size: number) => void;

  constructor(
    screenWidth: number,
    screenHeight: number,
    onGameOver: (data: IGameOverData) => void,
    onSpawnFloatingText: (x: number, y: number, text: string, color: string, size: number) => void
  ) {
    this.screenWidth = screenWidth;
    this.screenHeight = screenHeight;
    this.onGameOver = onGameOver;
    this.onSpawnFloatingText = onSpawnFloatingText;
    this.gameState = this.createInitialState();
  }

  private createInitialState(): IGameState {
    const initialShapes: IShape[] = [];

    for (let i = 0; i < 15; i++) {
      initialShapes.push(
        new Shape('green', random(100, this.screenWidth - 100), random(100, this.screenHeight * 0.6))
      );
    }

    return {
      shapes: initialShapes,
      deadMatter: [],
      particles: [],
      floatingTexts: [],
      populations: { green: 15, blue: 0, red: 0, purple: 0 },
      populationBars: {
        green: { current: 15, target: 15, flash: 0 },
        blue: { current: 0, target: 0, flash: 0 },
        red: { current: 0, target: 0, flash: 0 },
        purple: { current: 0, target: 0, flash: 0 },
      },
      energyField: 1000,
      hand: [],
      selectedShape: null,
      availableSpecies: ['green', 'blue'],
      trashesRemaining: CONFIG.trashesPerWave,
      score: 0,
      currentWave: 1,
      waveTimer: CONFIG.waveTime,
      placementCooldown: 0,
      autoSpawnTimer: 0,
      waveGracePeriod: 25000,
      screenShake: { x: 0, y: 0, intensity: 0 },
      screenFlash: { alpha: 0, color: '#FFFFFF' },
      screenPulse: { scale: 1.0, target: 1.0 },
      consecutiveBalanceTime: 0,
      difficultyMultiplier: 1.0,
      gameRunning: true,
      isDragging: false,
      dragStartX: 0,
      dragStartY: 0,
      dragCurrentX: 0,
      dragCurrentY: 0,
    };
  }

  initializeHand(): void {
    const hand: SpeciesType[] = [];

    if (this.gameState.currentWave <= 3) {
      hand.push('green');
      for (let i = 1; i < 3; i++) {
        hand.push(this.getRandomSpecies());
      }
    } else if (this.gameState.currentWave === 4 || this.gameState.currentWave === 5) {
      hand.push('green');
      hand.push('blue');
      hand.push(this.getRandomSpecies());
    } else {
      for (let i = 0; i < 3; i++) {
        hand.push(this.getRandomSpecies());
      }
    }

    this.gameState.hand = hand;
  }

  private getRandomSpecies(): SpeciesType {
    const { currentWave, shapes, populations, availableSpecies } = this.gameState;
    const totalPop = shapes.length;

    if (currentWave <= 3 && totalPop > 0) {
      const bluePercent = populations.blue / totalPop;
      const greenPercent = populations.green / totalPop;

      if (currentWave === 1) {
        if (bluePercent > 0.4 && Math.random() < 0.75) return 'green';
        if (greenPercent < 0.3 && Math.random() < 0.7) return 'green';
      } else if (currentWave === 3) {
        if (greenPercent < 0.25 && Math.random() < 0.85) return 'green';
        if (bluePercent < 0.3 && Math.random() < 0.7) return 'blue';
        if (populations.blue < 8 && Math.random() < 0.8) return 'blue';
      } else {
        if (bluePercent > 0.5 && Math.random() < 0.6) return 'green';
        if (greenPercent < 0.2 && Math.random() < 0.5) return 'green';
      }
    }

    if ((currentWave === 4 || currentWave === 5) && totalPop > 0) {
      const bluePercent = populations.blue / totalPop;
      const greenPercent = populations.green / totalPop;

      if (bluePercent < 0.25 && Math.random() < 0.8) return 'blue';
      if (greenPercent < 0.25 && Math.random() < 0.8) return 'green';
      if (currentWave === 5 && bluePercent < 0.35 && Math.random() < 0.7) return 'blue';

      const roll = Math.random();
      if (roll < 0.45) return 'green';
      else if (roll < 0.9) return 'blue';
    }

    return availableSpecies[Math.floor(Math.random() * availableSpecies.length)];
  }

  update(deltaTime: number): void {
    if (!this.gameState.gameRunning) return;

    deltaTime *= 0.95; // Slow down by 5%

    // Update all shapes
    this.gameState.shapes.forEach((shape) => {
      shape.age += deltaTime;

      switch (shape.type) {
        case 'green':
          this.updateGreen(shape, deltaTime);
          break;
        case 'blue':
          this.updateBlue(shape, deltaTime);
          break;
        case 'red':
          this.updateRed(shape, deltaTime);
          break;
        case 'purple':
          this.updatePurple(shape, deltaTime);
          break;
      }

      shape.energy -= 0.1 * (deltaTime / 16);

      if (shape.energy <= 0) {
        this.killShape(shape);
      }
    });

    // Reproduction
    const newShapes = ReproductionSystem.checkReproduction(
      this.gameState.shapes,
      this.gameState.currentWave,
      this.gameState.difficultyMultiplier,
      deltaTime,
      this.gameState.deadMatter
    );
    this.gameState.shapes.push(...newShapes);

    // Update populations
    this.gameState.populations = PopulationSystem.updatePopulations(this.gameState.shapes);

    // Update wave system
    this.updateWaveSystem(deltaTime);

    // Check balance
    this.checkBalance(deltaTime);

    // Update visual effects
    this.updateEffects(deltaTime);

    // Update dead matter
    this.gameState.deadMatter = this.gameState.deadMatter.filter((m) => {
      m.timer -= deltaTime;
      return m.timer > 0;
    });

    // Update cooldowns
    if (this.gameState.placementCooldown > 0) {
      this.gameState.placementCooldown -= deltaTime;
    }

    // Auto spawn
    this.gameState.autoSpawnTimer += deltaTime;
    if (this.gameState.autoSpawnTimer > CONFIG.autoSpawnInterval && this.gameState.currentWave > 2) {
      const randomType = this.getRandomSpecies();
      const x = random(100, this.screenWidth - 100);
      const y = random(100, this.screenHeight * 0.7);
      if (this.isValidPlacement(x, y)) {
        this.gameState.shapes.push(new Shape(randomType, x, y));
      }
      this.gameState.autoSpawnTimer = 0;
    }
  }

  private updateGreen(shape: IShape, deltaTime: number): void {
    if (this.gameState.energyField > 0) {
      const consumption = 0.5 * (deltaTime / 16);
      shape.energy += consumption;
      this.gameState.energyField -= consumption;
      if (shape.energy > 100) shape.energy = 100;
    }

    const nearbyGreens = countNearby(shape, 'green', 50, this.gameState.shapes);
    if (nearbyGreens > 5) {
      shape.energy -= 0.5 * (deltaTime / 16);
    }
  }

  private updateBlue(shape: IShape, deltaTime: number): void {
    const nearestGreen = findNearest(shape, 'green', this.gameState.shapes);
    if (nearestGreen) {
      const wave = this.gameState.currentWave;
      const speed = wave === 1 ? 0.8 : wave === 2 ? 1.0 : 1.2;
      moveToward(shape, nearestGreen, speed * this.gameState.difficultyMultiplier, deltaTime, this.screenWidth, this.screenHeight);

      if (distance(shape, nearestGreen) < 15) {
        shape.energy += 30;
        this.killShape(nearestGreen);
        shape.energy = Math.min(shape.energy, 100);
      }
    } else {
      const wave = this.gameState.currentWave;
      const hungerRate = wave === 1 ? 0.6 : wave === 2 ? 0.55 : 0.5;
      shape.energy -= hungerRate * (deltaTime / 16);
    }
  }

  private updateRed(shape: IShape, deltaTime: number): void {
    const nearestBlue = findNearest(shape, 'blue', this.gameState.shapes);
    if (nearestBlue) {
      const wave = this.gameState.currentWave;
      let redSpeed = 2.5;
      if (wave === 3) redSpeed = 1.8;
      else if (wave === 4) redSpeed = 1.9;
      else if (wave === 5) redSpeed = 2.0;

      moveToward(shape, nearestBlue, redSpeed * this.gameState.difficultyMultiplier, deltaTime, this.screenWidth, this.screenHeight);

      if (distance(shape, nearestBlue) < 15) {
        shape.energy += 40;
        this.killShape(nearestBlue);
        shape.energy = Math.min(shape.energy, 100);
      }
    } else {
      const hungerRate = this.gameState.currentWave === 4 ? 0.12 : 0.2;
      shape.energy -= hungerRate * (deltaTime / 16);
    }
  }

  private updatePurple(shape: IShape, deltaTime: number): void {
    const nearestDead = findNearestDeadMatter(shape, this.gameState.deadMatter);
    if (nearestDead) {
      moveToward(shape, nearestDead, 1.5 * this.gameState.difficultyMultiplier, deltaTime, this.screenWidth, this.screenHeight);

      if (distance(shape, nearestDead) < 15) {
        shape.energy += 20;
        this.gameState.energyField += 10;
        this.gameState.deadMatter = this.gameState.deadMatter.filter((m) => m !== nearestDead);
      }
    }
  }

  private updateWaveSystem(deltaTime: number): void {
    this.gameState.waveTimer -= deltaTime;

    if (this.gameState.waveTimer <= 0) {
      this.completeWave();
    }
  }

  private completeWave(): void {
    this.gameState.currentWave++;

    const survivalBonus = 1000;
    const balanceBonus = WaveSystem.calculateBalanceBonus(
      this.gameState.shapes.length,
      this.gameState.populations,
      this.gameState.availableSpecies
    );
    this.gameState.score += survivalBonus + balanceBonus;

    const { species, message } = WaveSystem.unlockSpeciesForWave(this.gameState.currentWave, this.gameState.availableSpecies);
    this.gameState.availableSpecies = species;

    if (message) {
      this.onSpawnFloatingText(this.screenWidth / 2, 150, message, message.includes('RED') ? '#e74c3c' : '#9b59b6', 24);

      if (this.gameState.currentWave === 3) {
        for (let i = 0; i < 5; i++) {
          this.gameState.shapes.push(
            new Shape('blue', random(100, this.screenWidth - 100), random(100, this.screenHeight * 0.6))
          );
        }
      }
    }

    this.gameState.waveTimer = CONFIG.waveTime;
    this.gameState.trashesRemaining = CONFIG.trashesPerWave;
    this.gameState.waveGracePeriod = WaveSystem.getWaveGracePeriod(this.gameState.currentWave);
    this.gameState.difficultyMultiplier *= 1.1;

    if (!PopulationSystem.checkSurvival(this.gameState.shapes, this.gameState.populations)) {
      this.endGame('Ecosystem Collapsed');
    } else {
      this.onSpawnFloatingText(this.screenWidth / 2, this.screenHeight / 2, `Wave ${this.gameState.currentWave}!`, '#FFD700', 40);
      this.triggerScreenPulse();
    }
  }

  private checkBalance(deltaTime: number): void {
    const totalPop = this.gameState.shapes.length;
    if (totalPop === 0) return;

    if (this.gameState.waveGracePeriod > 0) {
      this.gameState.waveGracePeriod -= deltaTime;
      return;
    }

    const balanceCheck = BalanceSystem.checkBalance(
      totalPop,
      this.gameState.populations,
      this.gameState.availableSpecies,
      this.gameState.waveGracePeriod,
      this.gameState.currentWave
    );

    if (balanceCheck.isExtinct) {
      this.endGame(`${balanceCheck.extinctSpecies} EXTINCT`);
      return;
    }

    if (balanceCheck.isOverpopulated) {
      this.endGame(`${balanceCheck.overpopulatedSpecies} OVERPOPULATION`);
      return;
    }

    if (balanceCheck.isInBalance) {
      this.gameState.consecutiveBalanceTime += deltaTime;
      if (this.gameState.consecutiveBalanceTime > 3000 && this.gameState.consecutiveBalanceTime % 1000 < deltaTime) {
        this.gameState.score += 50;
        this.onSpawnFloatingText(this.screenWidth / 2, this.screenHeight / 3, 'BALANCED!', '#FFD700', 28);
        this.triggerScreenFlash('#FFD700', 0.15);
      }
    } else {
      this.gameState.consecutiveBalanceTime = 0;
    }
  }

  private updateEffects(deltaTime: number): void {
    // Update particles
    this.gameState.particles = this.gameState.particles.filter((p) => p.update(deltaTime));

    // Update floating texts
    this.gameState.floatingTexts = this.gameState.floatingTexts.filter((t) => t.update(deltaTime));

    // Update screen shake
    if (this.gameState.screenShake.intensity > 0) {
      this.gameState.screenShake.x = (Math.random() - 0.5) * this.gameState.screenShake.intensity;
      this.gameState.screenShake.y = (Math.random() - 0.5) * this.gameState.screenShake.intensity;
      this.gameState.screenShake.intensity *= 0.9;
      if (this.gameState.screenShake.intensity < 0.1) {
        this.gameState.screenShake = { x: 0, y: 0, intensity: 0 };
      }
    }

    // Update screen flash
    if (this.gameState.screenFlash.alpha > 0) {
      this.gameState.screenFlash.alpha -= deltaTime / 300;
      if (this.gameState.screenFlash.alpha < 0) this.gameState.screenFlash.alpha = 0;
    }

    // Update screen pulse
    this.gameState.screenPulse.scale += (this.gameState.screenPulse.target - this.gameState.screenPulse.scale) * 0.1;
    if (Math.abs(this.gameState.screenPulse.scale - this.gameState.screenPulse.target) < 0.001) {
      if (this.gameState.screenPulse.target > 1.0) {
        this.gameState.screenPulse.target = 1.0;
      }
    }

    // Update population bars
    for (const type of ['green', 'blue', 'red', 'purple'] as SpeciesType[]) {
      const bar = this.gameState.populationBars[type];
      bar.target = this.gameState.populations[type];
      bar.current += (bar.target - bar.current) * 0.1;
      if (bar.flash > 0) {
        bar.flash -= deltaTime / 300;
        if (bar.flash < 0) bar.flash = 0;
      }
    }
  }

  private killShape(shape: IShape): void {
    const deadMatterItem: IDeadMatter = {
      x: shape.x,
      y: shape.y,
      timer: 10000,
    };
    this.gameState.deadMatter.push(deadMatterItem);

    this.spawnParticles(shape.x, shape.y, getColorForType(shape.type), 12);
    this.gameState.shapes = this.gameState.shapes.filter((s) => s.id !== shape.id);

    if (this.gameState.populationBars[shape.type]) {
      this.gameState.populationBars[shape.type].flash = 1;
    }
  }

  spawnParticles(x: number, y: number, color: string, count: number): void {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count;
      const speed = random(2, 5);
      this.gameState.particles.push(
        new Particle(x, y, color, { x: Math.cos(angle) * speed, y: Math.sin(angle) * speed }, 500)
      );
    }
  }

  spawnFloatingText(x: number, y: number, text: string, color: string, size: number): void {
    this.gameState.floatingTexts.push(new FloatingText(x, y, text, color, size));
  }

  placeShape(slotIndex: number, x: number, y: number): boolean {
    if (this.gameState.placementCooldown > 0) return false;
    if (!this.isValidPlacement(x, y)) {
      this.triggerScreenShake(5);
      return false;
    }

    const type = this.gameState.hand[slotIndex];
    this.gameState.shapes.push(new Shape(type, x, y));
    this.gameState.hand[slotIndex] = this.getRandomSpecies();
    this.gameState.selectedShape = null;
    this.gameState.placementCooldown = CONFIG.placementCooldown;

    this.spawnParticles(x, y, getColorForType(type), 8);
    this.gameState.score += 10;

    return true;
  }

  trashShape(slotIndex: number): boolean {
    if (this.gameState.trashesRemaining <= 0) {
      this.onSpawnFloatingText(this.screenWidth / 2, this.screenHeight / 2 - 100, 'NO TRASHES LEFT', '#e74c3c', 24);
      return false;
    }

    this.gameState.hand[slotIndex] = this.getRandomSpecies();
    this.gameState.trashesRemaining--;
    this.gameState.score -= 5;
    this.onSpawnFloatingText(this.screenWidth / 2, this.screenHeight / 2 - 100, '🗑️ TRASHED', '#e74c3c', 28);
    this.triggerScreenFlash('#e74c3c', 0.1);
    return true;
  }

  isValidPlacement(x: number, y: number): boolean {
    if (x < 20 || x > this.screenWidth - 20 || y < 20 || y > this.screenHeight * 0.8) {
      return false;
    }

    for (const shape of this.gameState.shapes) {
      if (distance({ x, y }, shape) < 30) {
        return false;
      }
    }

    return true;
  }

  triggerScreenShake(intensity: number): void {
    this.gameState.screenShake.intensity = intensity;
  }

  triggerScreenFlash(color: string, alpha: number): void {
    this.gameState.screenFlash.color = color;
    this.gameState.screenFlash.alpha = alpha;
  }

  triggerScreenPulse(): void {
    this.gameState.screenPulse.target = 1.05;
  }

  private endGame(reason: string): void {
    this.gameState.gameRunning = false;
    this.onGameOver({
      reason,
      score: this.gameState.score,
      wave: this.gameState.currentWave,
    });
  }

  getState(): IGameState {
    return this.gameState;
  }

  reset(): void {
    this.gameState = this.createInitialState();
    this.initializeHand();
  }
}
