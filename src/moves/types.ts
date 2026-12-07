import { PieceType } from "../board/types";

export interface Position {
  row: number;
  col: number;
}

export interface Move {
  from: Position;
  to: Position;
  promotion?: PieceType;
  isEnPassant?: boolean;
  isCastling?: boolean;
}
