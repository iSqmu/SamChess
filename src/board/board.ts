import {
  BoardState,
  CastleRights,
  Color,
  Piece,
  PieceType,
  Square,
} from './types';

import { createPiece, PIECE_SYMBOLS } from './pieces';
import { Position } from '../moves/types';

export class Board {
  private board: BoardState;
  private turn: Color;
  private enPassantTarget: Position | null = null;

  constructor() {
    this.board = this.createInitialBoard();
    this.turn = 'white';
  }

  private createInitialBoard(): BoardState {
    const board: BoardState = Array.from({ length: 8 }, () =>
      Array<Square>(8).fill(null),
    );

    const backRow: PieceType[] = [
      'rook',
      'knight',
      'bishop',
      'queen',
      'king',
      'bishop',
      'knight',
      'rook',
    ];
    const frontRow: PieceType[] = Array(8).fill('pawn');

    //! Black pieces
    for (let col = 0; col < 8; col++) {
      board[0][col] = createPiece(backRow[col], 'black');
      board[1][col] = createPiece(frontRow[col], 'black');
    }

    //! White pieces
    for (let col = 0; col < 8; col++) {
      board[7][col] = createPiece(backRow[col], 'white');
      board[6][col] = createPiece(frontRow[col], 'white');
    }

    return board;
  }

  //! Castling

  private castlingRights: CastleRights = {
    whiteKingSide: true,
    whiteQueenSide: true,
    blackKingSide: true,
    blackQueenSide: true,
  };

  public getCastlingRights(): CastleRights {
    return { ...this.castlingRights };
  }

  public setCastlingRights(rights: CastleRights): void {
    this.castlingRights = { ...rights };
  }

  public toggleTurn(): void {
    this.turn = this.turn === 'white' ? 'black' : 'white';
  }

  public getPiece(row: number, col: number): Square {
    if (!this.isValidPosition(row, col)) {
      throw new Error(`Invalid position: (${row}, ${col})`);
    }

    return this.board[row][col];
  }

  public getTurn(): Color {
    return this.turn;
  }

  public isValidPosition(row: number, col: number): boolean {
    return row >= 0 && row < 8 && col >= 0 && col < 8;
  }

  public printBoard(): void {
    console.log('\n  a b c d e f g h');
    for (let row = 0; row < 8; row++) {
      let rowString = `${8 - row} `;
      for (let col = 0; col < 8; col++) {
        const piece = this.board[row][col];

        if (!piece) {
          rowString += '. ';
          continue;
        }

        let symbol = PIECE_SYMBOLS[piece.type];
        if (piece.color === 'black') {
          symbol = symbol.toLowerCase();
        }
        rowString += symbol + ' ';
      }
      console.log(rowString);
    }
    console.log('  a b c d e f g h\n');
  }

  public getPiecesCount(color: Color): number {
    let count = 0;
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const piece = this.board[row][col];
        if (piece && piece.color === color) {
          count++;
        }
      }
    }
    return count;
  }

  public getByCoordinate(cord: string): Square {
    const [col, row] = cord.split('');
    const colIndex = col.charCodeAt(0) - 'a'.charCodeAt(0);
    const rowIndex = 8 - parseInt(row);
    return this.getPiece(rowIndex, colIndex);
  }

  public translateCoordinate(cord: string): number[] {
    const [col, row] = cord.split('');
    const colIndex = col.charCodeAt(0) - 'a'.charCodeAt(0);
    const rowIndex = 8 - parseInt(row);
    return [rowIndex, colIndex];
  }

  public getEnPassantTarget(): Position | null {
    return this.enPassantTarget;
  }

  public setEnPassantTarget(position: Position | null): void {
    this.enPassantTarget = position;
  }

  //! TEMPORAL
  public setPiece(row: number, col: number, piece: Square): void {
    if (!this.isValidPosition(row, col)) {
      throw new Error(`Invalid position: (${row}, ${col})`);
    }
    this.board[row][col] = piece;
  }
}
