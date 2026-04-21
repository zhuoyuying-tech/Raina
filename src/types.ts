/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type GameMode = 'classic' | 'time';
export type GameState = 'menu' | 'playing' | 'paused' | 'gameover';

export interface Block {
  id: string;
  value: number;
  row: number;
  col: number;
  isSelected?: boolean;
  isMatching?: boolean;
}

export interface Particle {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

// Grid constants
export const GRID_COLS = 7;
export const GRID_ROWS = 12;
export const BLOCK_VALUES = [1, 2, 3, 4, 5, 6, 7, 8, 9];

// Timing constants
export const CLASSIC_TIME_PER_MOVE = 60;
export const TIME_MODE_SECONDS = 10;
