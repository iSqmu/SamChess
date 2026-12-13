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

    const {
      move,
      capturedPiece,
      previousEnPassantTarget,
      previousCastlingRights,
    } = lastState;

    const movedPiece = board.getPiece(move.to.row, move.to.col);

    //! (0) Si hubo promoción, restaurar el peón original
    const originalPiece: Square | null =
      move.promotion && movedPiece
        ? { type: 'pawn', color: movedPiece.color }
        : movedPiece;

    //! (1) Restaurar la pieza original a su casilla de salida
    board.setPiece(move.from.row, move.from.col, originalPiece);

    //! (2) Restaurar la pieza capturada (si la hubo)
    if (move.isEnPassant) {
      board.setPiece(move.to.row, move.to.col, null);
      board.setPiece(move.from.row, move.to.col, capturedPiece);
    } else {
      board.setPiece(move.to.row, move.to.col, capturedPiece);
    }

    //! (3) Restaurar enroque (devolver la torre a su esquina)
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

    //! (4) Restaurar estado de en passant, derechos de enroque y turno
    board.setEnPassantTarget(previousEnPassantTarget);
    board.setCastlingRights(previousCastlingRights);
    board.toggleTurn();

    return lastState;
  }

  public undoSteps(board: Board, steps: number = 1): number {
    const count = Math.min(steps, this.history.length);
    for (let i = 0; i < count; i++) {
      this.undoMove(board);
    }
    return count;
  }
}
