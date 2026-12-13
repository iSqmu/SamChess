import * as readline from 'readline';
import { Board } from '../board/board';
import { Color } from '../board/types';
import { MoveExecutor } from '../moves/Move';
import { getLegalMoves, isKingInCheck } from '../moves/MoveValidator';
import { findBestMove } from '../engine/Search';
import { moveToSan, sanToMove } from '../util/san';

export async function startConsoleGame(
  humanColor: Color = 'white',
  aiDepth: number = 4,
): Promise<void> {
  const board = new Board();
  const executor = new MoveExecutor();

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  const ask = (question: string): Promise<string> =>
    new Promise((resolve) => rl.question(question, resolve));

  console.log('\n=========================================');
  console.log('       SAMCHESS - MODO CONSOLA');
  console.log('=========================================');
  console.log('Notación aceptada: SAN (e4, Nf3, O-O, exd5, e8=Q) o UCI (e2e4)');
  console.log('Comandos: "moves" (ver legales), "undo" (deshacer), "exit"');
  console.log(`Juegas con: ${humanColor.toUpperCase()} | Profundidad IA: ${aiDepth}\n`);

  while (true) {
    board.printBoard();

    const currentTurn = board.getTurn();
    const legalMoves = getLegalMoves(board, currentTurn);
    const inCheck = isKingInCheck(board, currentTurn);

    if (legalMoves.length === 0) {
      if (inCheck) {
        const winner = currentTurn === 'white' ? 'NEGRAS' : 'BLANCAS';
        console.log(`\n¡JAQUE MATE! Ganan las ${winner}.`);
      } else {
        console.log('\n¡TABLAS por rey ahogado!');
      }
      break;
    }

    if (inCheck) {
      console.log(`¡JAQUE al rey ${currentTurn === 'white' ? 'blanco' : 'negro'}!`);
    }

    if (currentTurn === humanColor) {
      const answer = await ask('\nTu jugada > ');
      const cmd = answer.trim();

      if (cmd.toLowerCase() === 'exit') {
        console.log('Partida terminada.');
        break;
      }

      if (cmd.toLowerCase() === 'moves') {
        console.log(
          'Jugadas legales:',
          legalMoves.map((m) => moveToSan(m, board, legalMoves)).join(', '),
        );
        continue;
      }

      if (cmd.toLowerCase().startsWith('undo')) {
        const parts = cmd.split(/\s+/);
        const steps = parts[1] ? parseInt(parts[1], 10) : 1;

        if (isNaN(steps) || steps < 1) {
          console.log('Uso: "undo" (1 jugada) o "undo 2" (2 jugadas).');
          continue;
        }

        const undone = executor.undoSteps(board, steps);
        if (undone === 0) {
          console.log('No hay jugadas para deshacer.');
        } else {
          console.log(
            `Se deshicieron ${undone} medio(s) turno(s). Ahora juegan: ${board.getTurn().toUpperCase()}`,
          );
        }
        continue;
      }

      const chosenMove = sanToMove(cmd, board, legalMoves);
      if (!chosenMove) {
        console.log('Jugada inválida o ambigua. Intenta de nuevo (ej. Nf3, e4, O-O) o escribe "moves".');
        continue;
      }

      executor.makeMove(chosenMove, board);
    } else {
      console.log('\nSamChess está pensando...');
      const t0 = performance.now();
      const result = findBestMove(board, aiDepth);
      const elapsed = ((performance.now() - t0) / 1000).toFixed(2);

      if (!result.bestMove) break;

      const sanStr = moveToSan(result.bestMove, board, legalMoves);
      executor.makeMove(result.bestMove, board);

      console.log(
        `SamChess juega: ${sanStr} | Eval: ${result.score} | Nodos: ${result.nodesSearched.toLocaleString()} | ${elapsed}s`,
      );
    }
  }

  rl.close();
}