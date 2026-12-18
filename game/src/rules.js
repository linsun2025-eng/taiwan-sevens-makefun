// rules.js — the rules of Taiwan Sevens (排七), and nothing else.
//
// Each suit grows on the table as a row that starts at its 7 and
// stretches down to the A on one side and up to the K on the other.
// A card can be played when it is a 7, or when it touches the end of
// its suit's row. A player with no playable card must cover one card
// face down; covered cards become penalty points (their face value),
// and the lowest penalty wins when the last hand is empty.

export function emptyBoard() {
  // Per suit: null until its 7 lands, then [lowestRank, highestRank].
  return [null, null, null, null];
}

export function isPlayable(card, board) {
  if (card.rank === 7) return true;
  const row = board[card.suit];
  if (!row) return false;
  return card.rank === row[0] - 1 || card.rank === row[1] + 1;
}

export function playableCards(hand, board) {
  return hand.filter((card) => isPlayable(card, board));
}

export function applyPlay(board, card) {
  if (card.rank === 7) {
    board[card.suit] = [7, 7];
  } else if (card.rank < board[card.suit][0]) {
    board[card.suit][0] = card.rank;
  } else {
    board[card.suit][1] = card.rank;
  }
}

export function isOnBoard(board, suit, rank) {
  const row = board[suit];
  return !!row && rank >= row[0] && rank <= row[1];
}

export function penaltyOf(coveredCards) {
  return coveredCards.reduce((sum, card) => sum + card.rank, 0);
}

export function winnerIndex(coveredByPlayer) {
  const penalties = coveredByPlayer.map(penaltyOf);
  let best = 0;
  for (let i = 1; i < penalties.length; i++) {
    if (penalties[i] < penalties[best]) best = i;
  }
  return best;
}
