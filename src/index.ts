import { Board } from './board/board';
import { generatePawnMoves } from './moves/generators/PawnMoves';
import { generateKnightMoves } from './moves/generators/KnightMoves';

const board = new Board();

console.log('Welcome to SamChess!');

board.setPiece(5, 2, {
  type: 'pawn',
  color: 'black',
});

board.printBoard();

const [row, col] = board.translateCoordinate('b1');
// console.log(generatePawnMoves({ row, col }, board, 'white'));
console.log(generateKnightMoves({ row, col }, board, 'white'));
