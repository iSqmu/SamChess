import { Board } from '../board/board';
import { PieceType } from '../board/types';
import { Move, Position } from '../moves/types';
import { MoveExecutor } from '../moves/Move';
import { getLegalMoves, isKingInCheck } from '../moves/MoveValidator';

const PIECE_TO_SAN: Record<PieceType, string> = {
  pawn: '',
  knight: 'N',
  bishop: 'B',
  rook: 'R',
  queen: 'Q',
  king: 'K',
};

const SAN_TO_PIECE: Record<string, PieceType> = {
  N: 'knight',
  B: 'bishop',
  R: 'rook',
  Q: 'queen',
  K: 'king',
};

export function posToAlgebraic(pos: Position): string {
  const file = String.fromCharCode(97 + pos.col);
  const rank = 8 - pos.row;
  return `${file}${rank}`;
}

export function algebraicToPos(sq: string): Position | null {
  if (sq.length !== 2) return null;
  const col = sq.charCodeAt(0) - 97;
  const rank = parseInt(sq[1], 10);
  if (isNaN(rank) || col < 0 || col > 7 || rank < 1 || rank > 8) return null;
  return { row: 8 - rank, col };
}

export function moveToSan(
  move: Move,
  board: Board,
  legalMoves?: Move[],
): string {
  const movingPiece = board.getPiece(move.from.row, move.from.col);
  if (!movingPiece) throw new Error('No piece at the source position');

  const allLegal = legalMoves ?? getLegalMoves(board, board.getTurn());
  let san = '';

  //! Castling
  if (move.isCastling) {
    san = move.to.col === 6 ? 'O-O' : 'O-O-O';
  } else {
    const isCapture =
      board.getPiece(move.to.row, move.to.col) !== null ||
      Boolean(move.isEnPassant);

    if (movingPiece.type === 'pawn') {
      if (isCapture) {
        san += String.fromCharCode(97 + move.from.col); // file of the pawn
      }
    } else {
      san += PIECE_TO_SAN[movingPiece.type];
      const ambiguous = allLegal.filter((other) => {
        if (
          other.from.row === move.from.row &&
          other.from.col === move.from.col
        ) {
          return false;
        }
        if (other.to.row !== move.to.row || other.to.col !== move.to.col) {
          return false;
        }

        const otherPiece = board.getPiece(other.from.row, other.from.col);
        return otherPiece?.type === movingPiece.type;
      });

      if (ambiguous.length > 0) {
        const sameCol = ambiguous.some((m) => m.from.col === move.from.col);
        const sameRow = ambiguous.some((m) => m.from.row === move.from.row);

        const fromFile = String.fromCharCode(97 + move.from.col);
        const fromRank = `${8 - move.from.row}`;

        if (!sameCol) {
          san += fromFile;
        }
        if (!sameRow) {
          san += fromRank;
        } else {
          san += `${fromFile}${fromRank}`;
        }
      }
    }
    //! Capture
    if (isCapture) {
      san += 'x';
    }
    san += posToAlgebraic(move.to);

    //! Promotion
    if (move.promotion) {
      san += `=${PIECE_TO_SAN[move.promotion]}`;
    }
  }

  const tempExecutor = new MoveExecutor();
  tempExecutor.makeMove(move, board);

  const opponentTurn = board.getTurn();
  if (isKingInCheck(board, opponentTurn)) {
    const opponentMoves = getLegalMoves(board, opponentTurn);
    san += opponentMoves.length === 0 ? '#' : '+';
  }

  tempExecutor.undoMove(board);

  return san;
}

export function sanToMove(
  input: string,
  board: Board,
  legalMoves?: Move[],
): Move | null {
  const allLegal = legalMoves ?? getLegalMoves(board, board.getTurn());
  const raw = input.trim();
  if (!raw) return null;

  const normalizedCastle = raw.replace(/0/g, 'O').replace(/[+#?!]+$/g, '');
  if (normalizedCastle === 'O-O' || normalizedCastle === 'O-O-O') {
    const targetCol = normalizedCastle === 'O-O' ? 6 : 2;
    const castlingMove = allLegal.find(
      (m) => m.isCastling && m.to.col === targetCol,
    );
    return castlingMove ?? null;
  }

  const uciMatch = raw
    .toLowerCase()
    .match(/^([a-h][1-8])([a-h][1-8])(=[qrbn])?$/);
  if (uciMatch) {
    const from = algebraicToPos(uciMatch[1])!;
    const to = algebraicToPos(uciMatch[2])!;
    const promo = uciMatch[3]
      ? SAN_TO_PIECE[uciMatch[3][1].toUpperCase()]
      : undefined;

    const matches = allLegal.filter(
      (m) =>
        m.from.row === from.row &&
        m.from.col === from.col &&
        m.to.row === to.row &&
        m.to.col === to.col,
    );

    if (matches.length === 0) return null;
    if (matches[0].promotion) {
      return matches.find((m) => m.promotion === (promo || 'queen')) || null;
    }
    return matches[0];
  }

  const sanRegex = /^([NBRQK])?([a-h])?([1-8])?(x)?([a-h][1-8])(?:=([QRBN]))?[+#?!]*$/;
  const match = raw.match(sanRegex);
  if(!match) return null;

  const [, pieceChar, fromFile, fromRank, capture, toSq, promotionChar] = match;
  const expectedPiece: PieceType = pieceChar ? SAN_TO_PIECE[pieceChar] : 'pawn';
  const toPos = algebraicToPos(toSq);
  if (!toPos) return null;

  const expectedFromCol = fromFile ? fromFile.charCodeAt(0) - 97 : null;
  const expectedFromRow = fromRank ? 8 - parseInt(fromRank, 10) : null;
  const expectedPromo = promotionChar ? SAN_TO_PIECE[promotionChar] : undefined;

  const candidates = allLegal.filter((move) => {
    if(move.to.row !== toPos.row || move.to.col !== toPos.col) return false;

    const piece = board.getPiece(move.from.row, move.from.col);
    if(!piece || piece.type !== expectedPiece) return false;

    if(expectedFromCol !== null && move.from.col !== expectedFromCol) return false;
    if(expectedFromRow !== null && move.from.row !== expectedFromRow) return false;
    if(move.promotion || expectedPromo){
        return move.promotion === (expectedPromo || 'queen');
    }

    return true;
  })
  return candidates.length === 1 ? candidates[0] : null;
}
