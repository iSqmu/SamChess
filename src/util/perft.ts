import { Board } from '../board/board';
import { MoveExecutor } from '../moves/Move';
import { getLegalMoves } from '../moves/MoveValidator';
import { Move } from '../moves/types';

export function perft(
    board: Board,
    depth: number,
    executor: MoveExecutor = new MoveExecutor(),
): number {
    if (depth === 0) {
        return 1;
    }

    const legalMoves = getLegalMoves(board, board.getTurn());

    if(depth === 1){
        return legalMoves.length;
    }

    let nodes = 0;

    for(const move of legalMoves){
        executor.makeMove(move, board);
        nodes += perft(board, depth - 1, executor);
        executor.undoMove(board);
    }

    return nodes;
}

export function runPerftBenchmark(maxDepth: number = 4): void {
    const board = new Board();
    const executor = new MoveExecutor();

    console.log('---- INICIANDO BENCHMARK DE PERFT ----');
    for(let depth = 1; depth <= maxDepth; depth++){
        const start = performance.now();
        const nodes = perft(board, depth, executor);
        const end = performance.now();

        const elapsedSeconds = (end - start) / 1000;
        const nps = elapsedSeconds > 0 ? Math.round(nodes / elapsedSeconds) : nodes;

        console.log(`Depth: ${depth}, Nodes: ${nodes}, Time: ${elapsedSeconds.toFixed(4)}s, NPS: ${nps}`);
    }
}



