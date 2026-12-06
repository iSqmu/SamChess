import { Piece, PieceType, Color } from './types';

export function createPiece(type: PieceType, color: Color): Piece {
  return { type, color };
}

export const PIECE_SYMBOLS: Record<PieceType, string> = {
  king: 'K',
  queen: 'Q',
  rook: 'R',
  bishop: 'B',
  knight: 'N',
  pawn: 'P',
};

