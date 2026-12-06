import { Board } from './board/board';
import { MoveExecutor } from './moves/Move';
import { generatePseudoLegalMoves } from './moves/MoveGenerator';

const board = new Board();
const moveExecutor = new MoveExecutor();

console.log('Welcome to SamChess!');

const moves = generatePseudoLegalMoves(board, board.getTurn());

console.log(`Turn: ${board.getTurn()}`);
console.log('Available moves:');
moves.forEach((move, index) => {
  console.log(
    `${index}: (${move.from.row}, ${move.from.col}) -> (${move.to.row}, ${move.to.col})`,
  );
});

moveExecutor.makeMove(moves[16], board);
board.printBoard();

moveExecutor.undoMove(board);
board.printBoard();
