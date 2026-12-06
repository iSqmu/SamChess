import { Board } from '../../board/board';
import { Position, Move } from '../types';
import { Color } from '../../board/types';
import { generateSlidingMoves, Direction } from './SlidingMoves';

export const ROOK_DIRECTIONS: readonly Direction[] = [
  [-1, 0], //? Arriba
  [1, 0], //? Abajo
  [0, -1], //? Izquierda
  [0, 1], //? Derecha
];

export function generateRookMoves(
  position: Position,
  board: Board,
  color: Color,
): Move[] {
  return generateSlidingMoves(position, board, color, ROOK_DIRECTIONS);
}
