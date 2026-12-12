import { Board } from './board/board';
import { MoveExecutor } from './moves/Move';
import { Position, Move } from './moves/types';
import { findBestMove } from './engine/Search';
import { runPerftBenchmark } from './util/perft';

// Helper rápido para imprimir coordenadas legibles (ej. {row: 6, col: 4} -> "e2")
function toAlgebraic(pos: Position): string {
  const file = String.fromCharCode(97 + pos.col); // a-h
  const rank = 8 - pos.row; // 1-8
  return `${file}${rank}`;
}

function formatMove(move: Move | null): string {
  if (!move) return 'none';
  const promo = move.promotion ? `=${move.promotion[0].toUpperCase()}` : '';
  return `${toAlgebraic(move.from)} -> ${toAlgebraic(move.to)}${promo}`;
}

// =========================================================
// PRUEBA 1: Problema táctico (Mate en 2 para las blancas)
// Posición: Rey negro encerrado en h8, Dama blanca en h5, Torre en f1
// =========================================================
console.log('=== PRUEBA 1: Resolución de Mate en 2 ===');
const puzzleBoard = new Board();

// Limpiar tablero
for (let r = 0; r < 8; r++) {
  for (let c = 0; c < 8; c++) {
    puzzleBoard.setPiece(r, c, null);
  }
}

// Montar piezas del puzzle
puzzleBoard.setPiece(0, 7, { type: 'king', color: 'black' }); // h8
puzzleBoard.setPiece(1, 6, { type: 'pawn', color: 'black' }); // g7
puzzleBoard.setPiece(1, 7, { type: 'pawn', color: 'black' }); // h7
puzzleBoard.setPiece(0, 0, { type: 'rook', color: 'black' }); // a8
puzzleBoard.setPiece(7, 6, { type: 'king', color: 'white' }); // g1
puzzleBoard.setPiece(3, 7, { type: 'queen', color: 'white' }); // h5
puzzleBoard.setPiece(7, 4, { type: 'rook', color: 'white' }); // f1

puzzleBoard.printBoard();

const t0 = performance.now();
// Con depth 3 ve: 1. Dama/Torre (ply 1) -> 2. Respuesta negra (ply 2) -> 3. Mate (ply 3)
const puzzleResult = findBestMove(puzzleBoard, 3);
const t1 = performance.now();

console.log(`Mejor jugada: ${formatMove(puzzleResult.bestMove)}`);
console.log(`Puntuación:   ${puzzleResult.score} (99997 = Mate en 2)`);
console.log(`Nodos:        ${puzzleResult.nodesSearched.toLocaleString()}`);
console.log(`Tiempo:       ${(t1 - t0).toFixed(2)} ms\n`);

// =========================================================
// PRUEBA 2: Partida autónoma (SamChess vs SamChess a Depth 4)
// =========================================================
console.log('=== PRUEBA 2: SamChess vs SamChess (Depth 4) ===');
const gameBoard = new Board();
const executor = new MoveExecutor();

for (let turn = 1; turn <= 6; turn++) {
  const side = gameBoard.getTurn();
  const start = performance.now();
  const result = findBestMove(gameBoard, 4);
  const elapsed = performance.now() - start;

  if (!result.bestMove) {
    console.log(`Fin de la partida en turno ${turn}. Score: ${result.score}`);
    break;
  }

  console.log(
    `Jugada ${turn} (${side}): ${formatMove(result.bestMove)} | Score: ${result.score} | Nodos: ${result.nodesSearched.toLocaleString()} | ${elapsed.toFixed(0)} ms`,
  );

  executor.makeMove(result.bestMove, gameBoard);
}

console.log('\nTablero tras 6 medias jugadas:');
gameBoard.printBoard();

runPerftBenchmark(4);
