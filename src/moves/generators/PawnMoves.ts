import { Board } from "../../board/board";
import { Position, Move } from "../types";
import { Color } from "../../board/types";

export function generatePawnMoves(position: Position, board: Board, color: Color): Move[] {
    const moves: Move[] = [];
    const direction = color === "white" ? -1 : 1;
    const startRow = color === "white" ? 6 : 1;

    //! Move forward one square
    const oneStepRow = position.row + direction;
    if (board.isValidPosition(oneStepRow, position.col) && !board.getPiece(oneStepRow, position.col)) {
        moves.push({
            from: position,
            to: { row: oneStepRow, col: position.col },
        });
    }

    //! Move forward two squares from the starting position
    const twoStepRow = position.row + 2 * direction;
    if (
        board.isValidPosition(twoStepRow, position.col)
        && !board.getPiece(oneStepRow, position.col)
        && !board.getPiece(twoStepRow, position.col) 
        && position.row === startRow
    ) {
        moves.push({
            from: position,
            to: { row: twoStepRow, col: position.col },
        });
    }

    //! Capture diagonally
    const captureCols = [position.col - 1, position.col + 1];
    for (const col of captureCols) {
        if (board.isValidPosition(oneStepRow, col)) {
            const targetPiece = board.getPiece(oneStepRow, col);
            if (targetPiece && targetPiece.color !== color) {
                moves.push({
                    from: position,
                    to: { row: oneStepRow, col: col },
                });
            }
        }
    }

    //! En passant capture logic can be added here if needed

    //! Promotion logic can be added here if needed
    
    return moves;
}