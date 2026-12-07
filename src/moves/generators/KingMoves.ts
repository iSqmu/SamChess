import { Position, Move } from "../types";
import { Board } from "../../board/board";
import { Color } from "../../board/types";
import { QUEEN_DIRECTIONS } from "./QueenMoves";
import { isSquareAttacked } from "../MoveValidator";

export function generateKingMoves(
    position: Position,
    board: Board,
    color: Color
) : Move[] {
    const moves: Move[] = []
    //! Normal King moves (one square in any direction)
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

    //! Castling moves
    const homeRow = color === 'white' ? 7 : 0;
    const opponentColor: Color = color === 'white' ? 'black' : 'white';
    const rights = board.getCastlingRights();

    //? The king must be in his original position and not in check
    if(position.row === homeRow && position.col === 4 && !isSquareAttacked(board, position, opponentColor)){
        const canKingSide = color === 'white' ? rights.whiteKingSide : rights.blackKingSide;
        const canQueenSide = color === 'white' ? rights.whiteQueenSide : rights.blackQueenSide

        //* O-O: ke1 - kg1
        if(
            canKingSide &&
            !board.getPiece(homeRow, 5) &&
            !board.getPiece(homeRow, 6) &&
            !isSquareAttacked(board, { row: homeRow, col : 5}, opponentColor) &&
            !isSquareAttacked(board, { row: homeRow, col: 6}, opponentColor)
        ){
            moves.push({
                from: position,
                to: { row: homeRow, col: 6},
                isCastling: true
            })
        }

        //* O-O-O: ke1 - kc1
        if(
            canQueenSide &&
            !board.getPiece(homeRow, 3) &&
            !board.getPiece(homeRow, 2) &&
            !board.getPiece(homeRow, 1) &&
            !isSquareAttacked(board, {row: homeRow, col: 3}, opponentColor) &&
            !isSquareAttacked(board,  {row: homeRow, col: 2}, opponentColor)
        ){
            moves.push({
                from: position,
                to: { row: homeRow, col: 2},
                isCastling: true
            })
        }
    }
    return moves;
}