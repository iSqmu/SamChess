import { Board } from '../board/board';
import { PieceType } from '../board/types';
import { Move } from '../moves/types';
import { MoveExecutor } from '../moves/Move';
import { getLegalMoves, isKingInCheck } from '../moves/MoveValidator';
import { evaluateBoard } from './evaluator';

const MATE_SCORE = 1000000;
const ORDER_PIECE_VALUE: Record<PieceType, number> = {
    pawn: 100,
    knight: 320,
    bishop: 330,
    rook: 500,
    queen: 900,
    king: 20000,
}

export interface SearchResult {
    bestMove: Move | null;
    score: number;
    nodesSearched: number;
}


function scoreMoveForOrdering(board: Board, move: Move): number {
    let score = 0;
    const victim = board.getPiece(move.to.row, move.to.col);
    const attacker = board.getPiece(move.from.row, move.from.col);

    //* Priorize captures using MVV-LVA (Most Valuable Victim - Least Valuable Attacker)
    if(victim && attacker){
        score += 10 * ORDER_PIECE_VALUE[victim.type] - ORDER_PIECE_VALUE[attacker.type];
    } else if(move.isEnPassant){
        score += 10 * ORDER_PIECE_VALUE['pawn'] - ORDER_PIECE_VALUE['pawn'];
    }

    //* Priorize promotion moves
    if(move.promotion){
        score += ORDER_PIECE_VALUE[move.promotion];
    }
    return score;
}

function orderMoves(board: Board, moves: Move[]): Move[] {
    return moves.sort((a,b) => scoreMoveForOrdering(board, b) - scoreMoveForOrdering(board, a));
}

export function findBestMove(board: Board, maxDepth: number): SearchResult {
    const executor = new MoveExecutor();
    let nodesSearched = 0;

    function negamax(
        depth: number,
        alpha: number,
        beta: number,
        ply: number
    ) : number {
        nodesSearched++;

        const currentTurn = board.getTurn();
        const legalMoves = getLegalMoves(board, currentTurn);

        //*  End condition: Checkmate or Stalemate
        if(legalMoves.length === 0){
            if(isKingInCheck(board, currentTurn)){
                return -MATE_SCORE + ply; // Checkmate
            }
            return 0; // Stalemate
        }

        if(depth === 0){
            return evaluateBoard(board);
        }

        const orderedMoves = orderMoves(board, legalMoves);
        let bestScore = -Infinity;

        for(const move of orderedMoves){
            executor.makeMove(move, board);
            const score = -negamax(depth -1, -beta, -alpha, ply + 1);
            executor.undoMove(board);

            if(score > bestScore){
                bestScore = score;
            }
            if(score > alpha){
                alpha = score;
            }
            if(alpha >= beta){
                break; // Beta cutoff
            }
        }
        return bestScore;
    }

    const rootMoves = orderMoves(board, getLegalMoves(board, board.getTurn()));
    let bestMove: Move | null = null;
    let bestScore = -Infinity;
    let alpha = -Infinity;
    const beta = Infinity;

    for(const move of rootMoves) {
        executor.makeMove(move, board);
        const score = -negamax(maxDepth - 1, -beta, -alpha, 1);
        executor.undoMove(board);

        if(score > bestScore){
            bestScore = score;
            bestMove = move;
        }
        if(score > alpha) {
            alpha = score;
        }
    }
    return { bestMove, score: bestScore, nodesSearched };
}