export type Color = 'white' | 'black';

export type PieceType =
  | 'pawn'
  | 'rook'
  | 'knight'
  | 'bishop'
  | 'queen'
  | 'king';

export interface CastleRights {
  whiteKingSide: boolean;
  whiteQueenSide: boolean;
  blackKingSide: boolean;
  blackQueenSide: boolean;
}

export interface Piece {
  type: PieceType;
  color: Color;
}

export type Square = Piece | null;

export type BoardState = Square[][];
