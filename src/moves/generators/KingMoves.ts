import { Position, Move } from "../types";
import { Board } from "../../board/board";
import { Color } from "../../board/types";
import { QUEEN_DIRECTIONS } from "./QueenMoves";

export function generateKingMoves(
    position: Position,
    board: Board,
    color: Color
) : Move[] {
    const moves: Move[] = []

    for(const [rowOffset, colOffset] of QUEEN_DIRECTIONS){
        const newRow = position.row + rowOffset;
        const newCol = position.col + colOffset;

        if(board.isValidPosition(newRow, newCol)){
            const targetPiece = board.getPiece(newRow, newCol);
            if(!targetPiece || targetPiece.color !== color){
                moves.push({
                    from: position,
                    to: {
                        row: newRow,
                        col: newCol
                    }
                })
            }
        }
    }

    //TODO: Castling

    return moves;
}