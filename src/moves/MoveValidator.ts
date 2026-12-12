import { Board } from '../board/board';
import { Color } from '../board/types';
import { Position, Move } from './types';
import { MoveExecutor } from './Move';
import { generatePseudoLegalMoves } from './MoveGenerator';
import { BISHOP_DIRECTIONS } from './generators/BishopMoves';
import { ROOK_DIRECTIONS } from './generators/RookMoves';
import { QUEEN_DIRECTIONS } from './generators/QueenMoves';

const KNIGHT_OFFSETS = [
  [2, 1],
  [2, -1],
  [-2, 1],
  [-2, -1],
  [1, 2],
  [1, -2],
  [-1, 2],
  [-1, -2],
];

export function findKing(board: Board, color: Color): Position | null {
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = board.getPiece(row, col);
      if (piece && piece.type === 'king' && piece.color === color) {
        return { row, col };
      }
    }
  }
  return null;
}

export function isSquareAttacked(
  board: Board,
  square: Position,
  byColor: Color,
): boolean {
  //!(1) Check for pawn attacks
  const pawnDirection = byColor === 'white' ? 1 : -1;
  for (const colOffset of [-1, 1]) {
    const r = square.row + pawnDirection;
    const c = square.col + colOffset;
    if (board.isValidPosition(r, c)) {
      const piece = board.getPiece(r, c);
      if (piece && piece.color === byColor && piece.type === 'pawn') {
        return true;
      }
    }
  }

  //! (2) Check for Knight attacks
  for (const [rowOffset, colOffset] of KNIGHT_OFFSETS) {
    const r = square.row + rowOffset;
    const c = square.col + colOffset;
    if (board.isValidPosition(r, c)) {
      const piece = board.getPiece(r, c);
      if (piece && piece.color === byColor && piece.type === 'knight') {
        return true;
      }
    }
  }

  //! (3) Check for king attacks
  for (const [rowOffset, colOffset] of QUEEN_DIRECTIONS) {
    const r = square.row + rowOffset;
    const c = square.col + colOffset;
    if (board.isValidPosition(r, c)) {
      const piece = board.getPiece(r, c);
      if (piece && piece.color === byColor && piece.type === 'king') {
        return true;
      }
    }
  }

  //! (4) Check for Ortogonal Sliding Attacks (Rook or queen)
  for (const [rowOffset, colOffset] of ROOK_DIRECTIONS) {
    let r = square.row + rowOffset;
    let c = square.col + colOffset;
    while (board.isValidPosition(r, c)) {
      const piece = board.getPiece(r, c);
      if (piece) {
        if (
          piece.color === byColor &&
          (piece.type === 'rook' || piece.type === 'queen')
        ) {
          return true;
        }
        break;
      }
      r += rowOffset;
      c += colOffset;
    }
  }

  //! (5) Check for diagonal Sliding Attacks (queen or bishop)
  for (const [rowOffset, colOffset] of BISHOP_DIRECTIONS) {
    let r = square.row + rowOffset;
    let c = square.col + colOffset;
    while (board.isValidPosition(r, c)) {
      const piece = board.getPiece(r, c);
      if (piece) {
        if (
          piece.color === byColor &&
          (piece.type === 'bishop' || piece.type === 'queen')
        ) {
          return true;
        }
        break;
      }
      r += rowOffset;
      c += colOffset;
    }
  }
  return false;
}

export function isKingInCheck(board: Board, color: Color): boolean {
  const kingPos = findKing(board, color);
  if (!kingPos) {
    throw new Error(`King not found for color: ${color}`);
  }

  const opponentColor: Color = color === 'white' ? 'black' : 'white';
  return isSquareAttacked(board, kingPos, opponentColor);
}

export function getLegalMoves(board: Board, color: Color): Move[] {
  const pseudoMoves = generatePseudoLegalMoves(board, color);
  const legalMoves: Move[] = [];
  const executor = new MoveExecutor();

  for (const move of pseudoMoves) {
    executor.makeMove(move, board);
    if (!isKingInCheck(board, color)) {
      legalMoves.push(move);
      console.log(
        `Legal move found: ${move.from.row},${move.from.col} to ${move.to.row},${move.to.col}`,
      );
    }
    executor.undoMove(board);
  }

  return legalMoves;
}
