// Example cards (kept in an array for now; saving comes in a later slice)
const cards = [
  { id: 1, question: 'What is the capital of France?', answer: 'Paris' },
  { id: 2, question: 'What is 7 × 8?', answer: '56' },
  { id: 3, question: 'What is the chemical symbol for water?', answer: 'H₂O' }
];

let currentIndex = 0;
let isFlipped = false;

const cardButton = document.getElementById('card');
const cardInner = document.getElementById('card-inner');
const cardFront = document.getElementById('card-front');
const cardBack = document.getElementById('card-back');
const prevButton = document.getElementById('prev');
const nextButton = document.getElementById('next');
const counter = document.getElementById('counter');
const cardList = document.getElementById('card-list');

function renderCard() {
  const card = cards[currentIndex];
  cardFront.textContent = card.question;
  cardBack.textContent = card.answer;
  cardInner.classList.toggle('flipped', isFlipped);

  // Only the visible side is exposed to screen readers
  cardFront.setAttribute('aria-hidden', String(isFlipped));
  cardBack.setAttribute('aria-hidden', String(!isFlipped));
  cardButton.setAttribute(
    'aria-label',
    (isFlipped ? 'Answer: ' + card.answer : 'Question: ' + card.question) +
      '. Press to flip.'
  );

  counter.textContent = 'Card ' + (currentIndex + 1) + ' of ' + cards.length;
  prevButton.disabled = currentIndex === 0;
  nextButton.disabled = currentIndex === cards.length - 1;
}

function renderList() {
  cardList.textContent = '';
  cards.forEach(function (card, index) {
    const item = document.createElement('li');
    item.textContent = card.question;
    if (index === currentIndex) {
      item.classList.add('current');
      item.setAttribute('aria-current', 'true');
    }
    cardList.appendChild(item);
  });
}

function render() {
  renderCard();
  renderList();
}

function goTo(index) {
  currentIndex = index;
  isFlipped = false;
  // Snap to the question side with no animation so the new answer never shows
  cardInner.classList.add('no-animation');
  render();
  void cardInner.offsetWidth; // force a reflow so the snap is applied before animation returns
  cardInner.classList.remove('no-animation');
}

// A real <button>, so Enter and Space also trigger this click handler
cardButton.addEventListener('click', function () {
  isFlipped = !isFlipped;
  renderCard();
});

prevButton.addEventListener('click', function () {
  if (currentIndex > 0) goTo(currentIndex - 1);
});

nextButton.addEventListener('click', function () {
  if (currentIndex < cards.length - 1) goTo(currentIndex + 1);
});

render();
