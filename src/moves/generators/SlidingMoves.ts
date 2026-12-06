import { Position, Move } from '../types';
import { Board } from '../../board/board';
import { Color } from '../../board/types';

export type Direction = readonly [number, number];

export function generateSlidingMoves(
  position: Position,
  board: Board,
  color: Color,
  directions: readonly Direction[],
): Move[] {
  const moves: Move[] = [];

  for (const [rowOffset, colOffset] of directions) {
    let newRow = position.row + rowOffset;
    let newCol = position.col + colOffset;

    while (board.isValidPosition(newRow, newCol)) {
      const targetPiece = board.getPiece(newRow, newCol);

      if (!targetPiece) {
        moves.push({
          from: position,
          to: {
            row: newRow,
            col: newCol,
          },
        });
      } else {
        if (targetPiece.color !== color) {
          moves.push({
            from: position,
            to: {
              row: newRow,
              col: newCol,
            },
          });
        }
        break;
      }

      newRow += rowOffset;
      newCol += colOffset;
    }
  }

  return moves;
}
