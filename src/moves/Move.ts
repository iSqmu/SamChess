import { Board } from '../board/board';
import { Color, Square } from '../board/types';
import { Move, Position } from './types';

export interface MoveHistory {
  move: Move;
  capturedPiece: Square | null;
  previousEnPassantTarget: Position | null;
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
      previousTurn: board.getTurn(),
    });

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
    if(move.isEnPassant){
      board.setPiece(move.to.row, move.to.col, null);
      board.setPiece(move.from.row, move.to.col, capturedPiece);
    } else {
      board.setPiece(move.to.row, move.to.col, capturedPiece);
    }

    board.setEnPassantTarget(previousEnPassantTarget);

    //! (3) Restaurar el turno
    board.toggleTurn();

    return lastState;
  }

  public getHistory(): MoveHistory[] {
    return this.history;
  }
}
