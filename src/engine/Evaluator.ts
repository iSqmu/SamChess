import { Board } from '../board/board';
import { PieceType } from '../board/types';
import pstData from './pst.json';

const PIECE_VALUES: Record<PieceType, number> = pstData.pieceValues;
const PST_MAP: Record<PieceType, number[][]> = pstData.tables;

export function evaluateBoard(board: Board): number {
    let whiteScore = 0;
    let blackScore = 0;

    for(let row = 0; row < 8; row++){
        for(let col = 0; col < 8; col++){
            const piece = board.getPiece(row,col);
            if(!piece) continue;

            const material = PIECE_VALUES[piece.type];
            const pstRow = piece.color === 'white' ? row : 7 - row;
            const positional = PST_MAP[piece.type][pstRow][col];

            if(piece.color === 'white'){
                whiteScore += material + positional;
            } else {
                blackScore += material + positional;
            }
        }
    }
    const netScore = whiteScore - blackScore;
    return board.getTurn() === 'white' ? netScore : -netScore;
}