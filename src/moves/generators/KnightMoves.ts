import { Position, Move } from '../types';
import { Board } from '../../board/board';
import { Color } from '../../board/types';

export function generateKnightMoves(position: Position, board: Board, color: Color): Move[] {
  const moves: Move[] = [];
  //! Define the possible knight moves as row and column offsets
  const KNIGHT_OFFSETS = [
    [2, 1],
    [2, -1],
    [-2, 1],
    [-2, -1],
    [1, 2],
    [-1, 2],
    [1, -2],
    [-1, -2],
  ];

  //! Generate moves based on the knight's movement pattern
  for (const [rowOffset, colOffset] of KNIGHT_OFFSETS) {
    //! Define the new position based on the current position and the offsets
    const newRow = position.row + rowOffset;
    const newCol = position.col + colOffset;

    //! Check if the new position is on the board (0-7 for both row and column)
    if (board.isValidPosition(newRow, newCol)) {
        //! Check if there is a piece and if it's of the opposite color (for capturing)
        const targetPiece = board.getPiece(newRow, newCol);
        if (!targetPiece || targetPiece.color !== color) {
            moves.push({
                from: position,
                to: { row: newRow, col: newCol },
            });
        }
    }
  }
  return moves;
}

