import { Board } from '../board/board';
import { Color, Square } from '../board/types';
import { Move } from './types';

export interface MoveHistory {
  move: Move;
  capturedPiece: Square | null;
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

    const capturedPiece = board.getPiece(move.to.row, move.to.col);

    //! (1) Guardar el estado antes de modificar el tablero
    this.history.push({
      move,
      capturedPiece: capturedPiece || null,
      previousTurn: board.getTurn(),
    });

    //! (2) Mover la pieza en el tablero
    board.setPiece(move.to.row, move.to.col, movingPiece);
    board.setPiece(move.from.row, move.from.col, null);

    //! (3) Cambiar el turno
    board.toggleTurn();
  }

  public undoMove(board: Board): MoveHistory | undefined {
    const lastState = this.history.pop();
    if (!lastState) {
      return undefined;
    }

    const { move, capturedPiece } = lastState;
    const movingPiece = board.getPiece(move.to.row, move.to.col);

    //! (1) Restaurar la pieza movida a su posición original
    board.setPiece(move.from.row, move.from.col, movingPiece);

    //! (2) Restaurar la pieza capturada (si la hubo) a su posición original
    board.setPiece(move.to.row, move.to.col, capturedPiece);

    //! (3) Restaurar el turno
    board.toggleTurn();

    return lastState;
  }

  public getHistory(): MoveHistory[] {
    return this.history;
  }
}
