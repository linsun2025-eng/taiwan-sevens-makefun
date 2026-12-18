// cards.js — the deck: suits, ranks, card labels and a seeded shuffle.
// Taiwan Sevens uses one ordinary 52-card deck, split evenly between
// four players, so every card in the deck is in somebody's hand.

export const SUITS = [
  { symbol: '♠', name: 'Spades', red: false },
  { symbol: '♥', name: 'Hearts', red: true },
  { symbol: '♦', name: 'Diamonds', red: true },
  { symbol: '♣', name: 'Clubs', red: false },
];

export const RANK_LABELS = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

export function makeCard(suit, rank) {
  return { suit, rank };
}

export function cardLabel(card) {
  return RANK_LABELS[card.rank] + SUITS[card.suit].symbol;
}

export function buildDeck() {
  const deck = [];
  for (let suit = 0; suit < 4; suit++) {
    for (let rank = 1; rank <= 13; rank++) deck.push(makeCard(suit, rank));
  }
  return deck;
}

// Small deterministic random generator so screenshot games and
// practice deals can be reproduced exactly from a seed number.
export function seededRandom(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffleDeck(deck, random) {
  const cards = deck.slice();
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    const swap = cards[i];
    cards[i] = cards[j];
    cards[j] = swap;
  }
  return cards;
}

export function sortHand(hand) {
  hand.sort((a, b) => a.suit - b.suit || a.rank - b.rank);
  return hand;
}

export function dealHands(random) {
  const deck = shuffleDeck(buildDeck(), random);
  const hands = [[], [], [], []];
  deck.forEach((card, index) => hands[index % 4].push(card));
  hands.forEach(sortHand);
  return hands;
}

export function findSevenOfSpadesHolder(hands) {
  return hands.findIndex((hand) => hand.some((c) => c.suit === 0 && c.rank === 7));
}
