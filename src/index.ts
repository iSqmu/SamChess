import { Board } from './board/board';
import { MoveExecutor } from './moves/Move';
import { getLegalMoves } from './moves/MoveValidator';
import { runPerftBenchmark } from './util/perft';

const board = new Board();
const executor = new MoveExecutor();

board.printBoard();
runPerftBenchmark(5);
