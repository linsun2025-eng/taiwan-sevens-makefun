// ai.js — how the three computer players choose their moves.
// They play the card furthest from 7 first, which opens the table
// fastest, and when they are stuck they cover their biggest card's
// neighbour: they sacrifice the highest card they hold, because a
// covered card costs its face value in penalty points at the end.

import { isPlayable } from './rules.js';

export function chooseAiMove(hand, board) {
  let playIndex = -1;
  let playDistance = -1;
  let coverIndex = 0;
  let coverRank = -1;
  hand.forEach((card, index) => {
    if (isPlayable(card, board)) {
      const distance = Math.abs(card.rank - 7);
      if (distance > playDistance) {
        playDistance = distance;
        playIndex = index;
      }
    }
    if (card.rank > coverRank) {
      coverRank = card.rank;
      coverIndex = index;
    }
  });
  if (playIndex >= 0) return { type: 'play', index: playIndex };
  return { type: 'cover', index: coverIndex };
}
