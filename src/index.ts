import { Board } from './board/board';
import { MoveExecutor } from './moves/Move';
import { getLegalMoves } from './moves/MoveValidator';

const board = new Board();
const executor = new MoveExecutor();

// 1. Limpiamos el tablero para dejar solo las piezas del experimento
for (let r = 0; r < 8; r++) {
  for (let c = 0; c < 8; c++) {
    board.setPiece(r, c, null);
  }
}

// 2. Ponemos los dos reyes (obligatorio para isKingInCheck) y los peones
board.setPiece(0, 4, { type: 'king', color: 'black' }); // e8
board.setPiece(3, 0, { type: 'king', color: 'white' }); // a5
board.setPiece(3, 3, { type: 'pawn', color: 'white' }); // d5
board.setPiece(1, 4, { type: 'pawn', color: 'black' }); // e7

// 3. Simulamos el salto doble de las negras: e7 -> e5
board.toggleTurn(); // Cambiamos turno a 'black'
executor.makeMove(
  { from: { row: 1, col: 4 }, to: { row: 3, col: 4 } },
  board,
); // Tras makeMove, el turno vuelve a 'white' y enPassantTarget queda en e6 (2, 4)

console.log('--- CASO 1: Sin torre clavando (en passant DEBE aparecer) ---');
const movesSinTorre = getLegalMoves(board, 'white').filter(
  (m) => m.from.row === 3 && m.from.col === 3,
);
console.log(movesSinTorre); // Debe mostrar 2 movimientos: avanzar a d6 (2,3) y en passant a e6 (2,4)

// 4. Ahora ponemos la torre negra en h5 (3, 7) clavando horizontalmente ambos peones
board.setPiece(3, 7, { type: 'rook', color: 'black' });

console.log('--- CASO 2: Con torre en h5 (en passant DEBE desaparecer) ---');
const movesConTorre = getLegalMoves(board, 'white').filter(
  (m) => m.from.row === 3 && m.from.col === 3,
);
console.log(movesConTorre); // Debe mostrar SOLO 1 movimiento: avanzar a d6 (2,3)