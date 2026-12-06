import { Board } from './board/board';
import { generatePawnMoves } from './moves/generators/PawnMoves';
import { generateKnightMoves } from './moves/generators/KnightMoves';
import { generateBishopMoves } from './moves/generators/BishopMoves';
import { generateRookMoves } from './moves/generators/RookMoves';

const board = new Board();

console.log('Welcome to SamChess!');

board.setPiece(3, 5, {
  type: 'pawn',
  color: 'white',
});

board.printBoard();

const [row, col] = board.translateCoordinate('d3');
// console.log(generatePawnMoves({ row, col }, board, 'white'));
// console.log(generateKnightMoves({ row, col }, board, 'white'));
console.log(generateRookMoves({ row, col }, board, 'white'));
