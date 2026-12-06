import { Position, Move } from '../types';
import { Board } from '../../board/board';
import { Color } from '../../board/types';
import { generateSlidingMoves, Direction } from './SlidingMoves';

export const BISHOP_DIRECTIONS: readonly Direction[] = [
  [-1, -1],
  [-1, 1],
  [1, -1],
  [1, 1],
];

export function generateBishopMoves(
  position: Position,
  board: Board,
  color: Color,
): Move[] {
  return generateSlidingMoves(position, board, color, BISHOP_DIRECTIONS);
}
