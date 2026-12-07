import { Board } from '../board/board';
import { CastleRights, Color, Square } from '../board/types';
import { Move, Position } from './types';

export interface MoveHistory {
  move: Move;
  capturedPiece: Square | null;
  previousEnPassantTarget: Position | null;
  previousCastlingRights: CastleRights;
  previousTurn: Color;
}

export class MoveExecutor {
  private history: MoveHistory[] = [];

  public makeMove(move: Move, board: Board): void {
    const movingPiece = board.getPiece(move.from.row, move.from.col);
    if (!movingPiece) {
      throw new Error(
        `No piece at position (${move.from.row}, ${move.from.col})`,
      );
    }

    const capturedPiece = move.isEnPassant
      ? board.getPiece(move.from.row, move.to.col)
      : board.getPiece(move.to.row, move.to.col);

    //! (1) Guardar el estado antes de modificar el tablero
    this.history.push({
      move,
      capturedPiece: capturedPiece || null,
      previousEnPassantTarget: board.getEnPassantTarget(),
      previousCastlingRights: board.getCastlingRights(),
      previousTurn: board.getTurn(),
    });

    //? Enroque

    if (move.isCastling) {
      const row = move.from.row;
      if (move.to.col === 6) {
        const rook = board.getPiece(row, 7);
        board.setPiece(row, 5, rook);
        board.setPiece(row, 7, null);
      } else if (move.to.col === 2) {
        const rook = board.getPiece(row, 0);
        board.setPiece(row, 3, rook);
        board.setPiece(row, 0, null);
      }
    }

    const rights = board.getCastlingRights();
    if (movingPiece.type === 'king') {
      if (movingPiece.color === 'white') {
        rights.whiteKingSide = false;
        rights.whiteQueenSide = false;
      } else {
        rights.blackKingSide = false;
        rights.blackQueenSide = false;
      }
    }

    if (
      (move.from.row === 7 && move.from.col === 7) ||
      (move.to.row === 7 && move.to.col === 7)
    ) {
      rights.whiteKingSide = false;
    }
    if (
      (move.from.row === 7 && move.from.col === 0) ||
      (move.to.row === 7 && move.to.col === 0)
    ) {
      rights.whiteQueenSide = false;
    }
    if (
      (move.from.row === 0 && move.from.col === 7) ||
      (move.to.row === 0 && move.to.col === 0)
    ) {
      rights.blackKingSide = false;
    }
    if (
      (move.from.row === 0 && move.from.col === 0) ||
      (move.to.row === 0 && move.to.col === 0)
    ) {
      rights.blackQueenSide = false;
    }
    board.setCastlingRights(rights);

    //? Determinar promoción y colocar la pieza correspondiente en la posición de destino
    const placedPiece = move.promotion
      ? { type: move.promotion, color: movingPiece.color }
      : movingPiece;

    //! (2) Mover la pieza en el tablero
    board.setPiece(move.to.row, move.to.col, placedPiece);
    board.setPiece(move.from.row, move.from.col, null);

    if (move.isEnPassant) {
      board.setPiece(move.from.row, move.to.col, null);
    }

    //! (3) Actualizar casilla objetivo de en passant para el siguiente turno
    if (
      movingPiece.type === 'pawn' &&
      Math.abs(move.to.row - move.from.row) === 2
    ) {
      const midRow = (move.from.row + move.to.row) / 2;
      board.setEnPassantTarget({ row: midRow, col: move.from.col });
    } else {
      board.setEnPassantTarget(null);
    }

    //! (4) Cambiar el turno
    board.toggleTurn();
  }

  public undoMove(board: Board): MoveHistory | undefined {
    const lastState = this.history.pop();
    if (!lastState) {
      return undefined;
    }

    const { move, capturedPiece, previousEnPassantTarget } = lastState;
    const movedPiece = board.getPiece(move.to.row, move.to.col);

    //! (0) Verificar si hubo promoción y restaurar la pieza original si es necesario
    const originalPiece = move.promotion
      ? { type: 'pawn', color: movedPiece?.color }
      : movedPiece;

    //! (1) Restaurar la pieza movida a su posición original
    board.setPiece(move.from.row, move.from.col, movedPiece);

    //! (2) Restaurar la pieza capturada (si la hubo) a su posición original
    if (move.isEnPassant) {
      board.setPiece(move.to.row, move.to.col, null);
      board.setPiece(move.from.row, move.to.col, capturedPiece);
    } else {
      board.setPiece(move.to.row, move.to.col, capturedPiece);
    }

    board.setEnPassantTarget(previousEnPassantTarget);

    //! (3) Restaurar enroque
    if (move.isCastling) {
      const row = move.from.row;
      if (move.to.col === 6) {
        const rook = board.getPiece(row, 5);
        board.setPiece(row, 7, rook);
        board.setPiece(row, 5, null);
      } else if (move.to.col === 2) {
        const rook = board.getPiece(row, 3);
        board.setPiece(row, 0, rook);
        board.setPiece(row, 3, null);
      }
    }

    //! (4) Restaurar el turno
    board.toggleTurn();

    return lastState;
  }

  public getHistory(): MoveHistory[] {
    return this.history;
  }
}
