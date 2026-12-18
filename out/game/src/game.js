// game.js — game state, rendering, input and the four screens.
// Screens: title, table, victory and defeat. The table shows the
// player's hand face up, the opponents' card backs, every suit row,
// and each player's covered penalty points as the running score.

import { SUITS, RANK_LABELS, cardLabel, dealHands, findSevenOfSpadesHolder, seededRandom } from './cards.js';
import { emptyBoard, isPlayable, playableCards, applyPlay, isOnBoard, penaltyOf, winnerIndex } from './rules.js';
import { chooseAiMove } from './ai.js';

export const PLAYERS = [
  { name: 'You', face: '🙂', isHuman: true },
  { name: 'Er Er', face: '🐩', isHuman: false },
  { name: 'Mo Mo', face: '🐱', isHuman: false },
  { name: 'Pudding', face: '🐾', isHuman: false },
];

const state = {
  screen: 'title',
  hands: [[], [], [], []],
  board: emptyBoard(),
  covered: [[], [], [], []],
  turn: 0,
  selected: 0,
  message: '',
  finished: false,
  lastMove: null,
};

const el = (id) => document.getElementById(id);

function showScreen(name) {
  state.screen = name;
  for (const screenName of ['title', 'table', 'end']) {
    el('screen-' + screenName).classList.toggle('active', screenName === name || (name === 'end' && screenName === 'end'));
  }
  el('screen-title').classList.toggle('active', name === 'title');
  el('screen-table').classList.toggle('active', name === 'table');
  el('screen-end').classList.toggle('active', name === 'end');
}

export function startGame(seed) {
  const random = seededRandom(seed ?? Math.floor(Math.random() * 1000000) + 1);
  state.hands = dealHands(random);
  state.board = emptyBoard();
  state.covered = [[], [], [], []];
  state.turn = findSevenOfSpadesHolder(state.hands);
  state.selected = 0;
  state.finished = false;
  state.lastMove = null;
  state.message = PLAYERS[state.turn].name + ' opens with the 7♠.';
  showScreen('table');
  render();
  runAiTurns();
}

function currentHand() {
  return state.hands[state.turn];
}

function takeCard(player, index) {
  return state.hands[player].splice(index, 1)[0];
}

function playCard(player, index) {
  const card = takeCard(player, index);
  applyPlay(state.board, card);
  state.lastMove = { player, card, coveredCard: false };
  state.message = PLAYERS[player].name + ' played ' + cardLabel(card) + '.';
}

function coverCard(player, index) {
  const card = takeCard(player, index);
  state.covered[player].push(card);
  state.lastMove = { player, card, coveredCard: true };
  state.message = PLAYERS[player].name + ' had no move and covered a card (penalty grows).';
}

function allHandsEmpty() {
  return state.hands.every((hand) => hand.length === 0);
}

function advanceTurn() {
  if (allHandsEmpty()) return finishGame();
  do {
    state.turn = (state.turn + 1) % 4;
  } while (state.hands[state.turn].length === 0);
  state.selected = 0;
  render();
  runAiTurns();
}

function runAiTurns() {
  if (state.finished || state.screen !== 'table') return;
  if (PLAYERS[state.turn].isHuman) return;
  window.setTimeout(() => {
    if (state.finished || state.screen !== 'table') return;
    const move = chooseAiMove(currentHand(), state.board);
    if (move.type === 'play') playCard(state.turn, move.index);
    else coverCard(state.turn, move.index);
    render();
    advanceTurn();
  }, 620);
}

function finishGame() {
  state.finished = true;
  const winner = winnerIndex(state.covered);
  const humanWon = winner === 0;
  el('end-title').textContent = humanWon ? '🏆 You Win!' : '😿 You Lose';
  el('end-subtitle').textContent = humanWon
    ? 'Lowest penalty on the table — beautifully played!'
    : PLAYERS[winner].name + ' covered the least and takes the round.';
  el('end-scores').innerHTML = scoreRows();
  showScreen('end');
  render();
}

function scoreRows() {
  return PLAYERS.map((player, i) => {
    const penalty = penaltyOf(state.covered[i]);
    return '<div class="score-row"><span>' + player.face + ' ' + player.name + '</span>' +
      '<span>' + state.hands[i].length + ' cards left · penalty ' + penalty + '</span></div>';
  }).join('');
}

function humanPlayable() {
  return playableCards(state.hands[0], state.board);
}

export function humanAct(index) {
  if (state.finished || state.turn !== 0 || state.screen !== 'table') return;
  const hand = state.hands[0];
  if (index < 0 || index >= hand.length) return;
  const mustCover = humanPlayable().length === 0;
  if (!mustCover && !isPlayable(hand[index], state.board)) {
    state.message = 'That card does not touch a row end yet — pick a glowing card.';
    render();
    return;
  }
  if (mustCover) coverCard(0, index);
  else playCard(0, index);
  render();
  advanceTurn();
}

function onKeyDown(event) {
  if (state.screen === 'title' && (event.key === 'Enter' || event.key === ' ')) {
    startGame();
    return;
  }
  if (state.screen === 'end' && event.key === 'Enter') {
    startGame();
    return;
  }
  if (state.screen !== 'table' || state.turn !== 0 || state.finished) return;
  const hand = state.hands[0];
  if (event.key === 'ArrowRight') state.selected = Math.min(hand.length - 1, state.selected + 1);
  else if (event.key === 'ArrowLeft') state.selected = Math.max(0, state.selected - 1);
  else if (event.key === 'Enter') { humanAct(state.selected); return; }
  else return;
  render();
}

function renderOpponents() {
  el('opponents').innerHTML = [1, 2, 3].map((i) => {
    const player = PLAYERS[i];
    const backs = '🂠'.repeat(Math.min(state.hands[i].length, 13));
    return '<div class="opponent' + (state.turn === i && !state.finished ? ' turn' : '') + '">' +
      '<div class="face">' + player.face + '</div><b>' + player.name + '</b>' +
      '<div class="backs">' + backs + '</div>' +
      '<small>' + state.hands[i].length + ' cards · penalty ' + penaltyOf(state.covered[i]) + '</small></div>';
  }).join('');
}

function renderBoard() {
  el('board').innerHTML = SUITS.map((suit, s) => {
    let cells = '';
    for (let rank = 1; rank <= 13; rank++) {
      const filled = isOnBoard(state.board, s, rank);
      cells += '<div class="slot' + (filled ? ' filled' : '') + (suit.red ? ' red' : '') + '">' +
        (filled ? RANK_LABELS[rank] + suit.symbol : '') + '</div>';
    }
    return '<div class="row"><div class="suit' + (suit.red ? ' red' : '') + '">' + suit.symbol + '</div>' + cells + '</div>';
  }).join('');
}

function renderHand() {
  const myTurn = state.turn === 0 && !state.finished && state.screen === 'table';
  const mustCover = myTurn && humanPlayable().length === 0;
  el('hand').innerHTML = state.hands[0].map((card, i) => {
    const canPlay = myTurn && isPlayable(card, state.board);
    const classes = 'card' + (SUITS[card.suit].red ? ' red' : '') +
      (canPlay ? ' playable' : '') + (myTurn && i === state.selected ? ' selected' : '') +
      (mustCover ? ' coverable' : '');
    return '<button class="' + classes + '" data-index="' + i + '">' +
      RANK_LABELS[card.rank] + '<small>' + SUITS[card.suit].symbol + '</small></button>';
  }).join('');
  el('hand').querySelectorAll('.card').forEach((node) => {
    node.addEventListener('click', () => humanAct(Number(node.dataset.index)));
  });
  el('hint').textContent = !myTurn ? '' : mustCover
    ? 'No card fits — click one card to cover it face down (its value becomes penalty).'
    : 'Click a glowing card to play it · arrow keys + Enter work too.';
}

function renderScore() {
  el('scorebar').innerHTML = PLAYERS.map((player, i) =>
    '<span class="score-chip' + (state.turn === i ? ' turn' : '') + '">' + player.face + ' ' + player.name +
    ' · penalty ' + penaltyOf(state.covered[i]) + '</span>').join('');
}

export function render() {
  el('message').textContent = state.message;
  renderOpponents();
  renderBoard();
  renderHand();
  renderScore();
}

// --- Deterministic set-ups used only for the maker's screenshots ---
export function preparePlayScreenshot() {
  startGame(7);
  // Play a fixed run of legal moves by hand so the table, both hands
  // and the score are all mid-game when the picture is taken.
  let moves = 0;
  let guard = 0;
  while (guard++ < 60) {
    const move = chooseAiMove(currentHand(), state.board);
    if (move.type === 'play') playCard(state.turn, move.index);
    else coverCard(state.turn, move.index);
    moves++;
    if (allHandsEmpty()) break;
    do { state.turn = (state.turn + 1) % 4; } while (state.hands[state.turn].length === 0);
    const humanCanPlay = state.turn === 0 && playableCards(state.hands[0], state.board).length > 0;
    if (humanCanPlay && moves >= 14) break;
  }
  state.turn = 0;
  state.message = 'Your turn — play a glowing card onto a row end.';
  showScreen('table');
  render();
}

export function prepareEndScreenshot(humanWon) {
  startGame(11);
  // Freeze a believable finished table: clear the hands, set the
  // covered piles, then let the real finish path draw the screen.
  state.hands = [[], [], [], []];
  state.covered = humanWon
    ? [[{ suit: 1, rank: 2 }], [{ suit: 0, rank: 9 }, { suit: 2, rank: 5 }], [{ suit: 3, rank: 12 }], [{ suit: 1, rank: 8 }, { suit: 0, rank: 4 }]]
    : [[{ suit: 0, rank: 10 }, { suit: 2, rank: 6 }, { suit: 1, rank: 3 }], [{ suit: 3, rank: 2 }], [{ suit: 1, rank: 13 }, { suit: 0, rank: 5 }], [{ suit: 2, rank: 4 }]];
  for (let s = 0; s < 4; s++) state.board[s] = [1, 13];
  finishGame();
}

export function boot() {
  el('start-button').addEventListener('click', () => startGame());
  el('again-button').addEventListener('click', () => startGame());
  el('new-game-button').addEventListener('click', () => startGame());
  document.addEventListener('keydown', onKeyDown);
  const shot = new URLSearchParams(location.search).get('shot');
  if (shot === 'play') preparePlayScreenshot();
  else if (shot === 'win') prepareEndScreenshot(true);
  else if (shot === 'loss') prepareEndScreenshot(false);
  else showScreen('title');
}
