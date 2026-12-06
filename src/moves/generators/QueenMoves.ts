import { Board } from '../../board/board';
import { Position, Move } from '../types';
import { Color } from '../../board/types';
import { generateSlidingMoves, Direction } from './SlidingMoves';
import { BISHOP_DIRECTIONS } from './BishopMoves';
import { ROOK_DIRECTIONS } from './RookMoves';

export const QUEEN_DIRECTIONS: readonly Direction[] = [
  ...BISHOP_DIRECTIONS,
  ...ROOK_DIRECTIONS,
];

export function generateQueenMoves(
  position: Position,
  board: Board,
  color: Color,
): Move[] {
  return generateSlidingMoves(position, board, color, QUEEN_DIRECTIONS);
}
