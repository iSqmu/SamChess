import { Board } from '../board/board';
import { Color } from '../board/types';
import { Position, Move } from './types';
import { generatePawnMoves } from './generators/PawnMoves';
import { generateBishopMoves } from './generators/BishopMoves';
import { generateRookMoves } from './generators/RookMoves';
import { generateKnightMoves } from './generators/KnightMoves';
import { generateQueenMoves } from './generators/QueenMoves';
import { generateKingMoves } from './generators/KingMoves';

export function generatePseudoLegalMoves(board: Board, color: Color): Move[] {
  const allMoves: Move[] = [];

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = board.getPiece(row, col);
      if (!piece || piece.color !== color) continue;

      const position: Position = { row, col };

      switch (piece.type) {
        case 'pawn':
          allMoves.push(...generatePawnMoves(position, board, color));
          break;
        case 'knight':
          allMoves.push(...generateKnightMoves(position, board, color));
          break;
        case 'bishop':
          allMoves.push(...generateBishopMoves(position, board, color));
          break;
        case 'rook':
          allMoves.push(...generateRookMoves(position, board, color));
          break;
        case 'queen':
          allMoves.push(...generateQueenMoves(position, board, color));
          break;
        case 'king':
          allMoves.push(...generateKingMoves(position, board, color));
          break;
      }
    }
  }

  return allMoves;
}
