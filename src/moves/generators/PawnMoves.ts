import { Board } from '../../board/board';
import { Position, Move } from '../types';
import { Color, PieceType } from '../../board/types';

const PROMOTION_PIECES: PieceType[] = ['queen', 'rook', 'bishop', 'knight'];

function pushPawnMove(
  moves: Move[],
  from: Position,
  to: Position,
  promotionRow: number,
): void {
  if (to.row === promotionRow) {
    for (const promotionPiece of PROMOTION_PIECES) {
      moves.push({
        from,
        to,
        promotion: promotionPiece,
      });
    }
  } else {
    moves.push({
      from,
      to,
    });
  } 
}

export function generatePawnMoves(
  position: Position,
  board: Board,
  color: Color,
): Move[] {
  const moves: Move[] = [];
  const direction = color === 'white' ? -1 : 1;
  const startRow = color === 'white' ? 6 : 1;
  const promotionRow = color === 'white' ? 0 : 7;

  //! Move forward one square
  const oneStepRow = position.row + direction;
  if (
    board.isValidPosition(oneStepRow, position.col) &&
    !board.getPiece(oneStepRow, position.col)
  ) {
    pushPawnMove(
      moves,
      position,
      { row: oneStepRow, col: position.col },
      promotionRow,
    );
  }

  //! Move forward two squares from the starting position
  const twoStepRow = position.row + 2 * direction;
  if (
    board.isValidPosition(twoStepRow, position.col) &&
    !board.getPiece(oneStepRow, position.col) &&
    !board.getPiece(twoStepRow, position.col) &&
    position.row === startRow
  ) {
    moves.push({
      from: position,
      to: { row: twoStepRow, col: position.col },
    });
  }

  //! Capture diagonally (normal and enPassant)
  const captureCols = [position.col - 1, position.col + 1];
  const enPassantTarget = board.getEnPassantTarget();
  for (const col of captureCols) {
    if (board.isValidPosition(oneStepRow, col)) {
      const targetPiece = board.getPiece(oneStepRow, col);
      if (targetPiece && targetPiece.color !== color) {
        pushPawnMove(
            moves,
            position,
            {row: oneStepRow, col},
            promotionRow
        )
      } else if (enPassantTarget && enPassantTarget.row === oneStepRow && enPassantTarget.col === col) {
        moves.push({
          from: position,
          to: { row: oneStepRow, col },
          isEnPassant: true,
        });
      }
    }
  }



  return moves;
}
