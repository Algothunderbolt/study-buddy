// All cards are saved in localStorage under this one key, as a list of { id, question, answer }
const STORAGE_KEY = 'study-buddy-cards';

// Shown only on a true first visit, when nothing has ever been saved
const EXAMPLE_CARDS = [
  { id: 1, question: 'What is the capital of France?', answer: 'Paris' },
  { id: 2, question: 'What is 7 × 8?', answer: '56' },
  { id: 3, question: 'What is the chemical symbol for water?', answer: 'H₂O' }
];

const cardButton = document.getElementById('card');
const cardInner = document.getElementById('card-inner');
const cardFront = document.getElementById('card-front');
const cardBack = document.getElementById('card-back');
const prevButton = document.getElementById('prev');
const nextButton = document.getElementById('next');
const counter = document.getElementById('counter');
const cardList = document.getElementById('card-list');
const studySection = document.getElementById('study');
const emptyMessage = document.getElementById('empty-message');
const storageMessage = document.getElementById('storage-message');
const addForm = document.getElementById('add-form');
const newQuestion = document.getElementById('new-question');
const newAnswer = document.getElementById('new-answer');
const addMessage = document.getElementById('add-message');

function showStorageMessage(text) {
  storageMessage.textContent = text;
  storageMessage.hidden = false;
}

function isValidCard(card) {
  return (
    card !== null &&
    typeof card === 'object' &&
    typeof card.id === 'number' &&
    typeof card.question === 'string' &&
    typeof card.answer === 'string'
  );
}

// Returns the saved cards. Nothing saved at all (null) means a true first visit,
// so the examples are used and saved. A saved empty list stays empty.
function loadCards() {
  let saved = null;
  try {
    saved = localStorage.getItem(STORAGE_KEY);
  } catch (error) {
    showStorageMessage('Your browser is blocking saving, so cards will be lost when you close this page.');
    return EXAMPLE_CARDS.map(function (card) {
      return Object.assign({}, card);
    });
  }

  if (saved === null) {
    const examples = EXAMPLE_CARDS.map(function (card) {
      return Object.assign({}, card);
    });
    saveCards(examples);
    return examples;
  }

  try {
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed)) throw new Error('Saved cards are not a list');
    return parsed.filter(isValidCard);
  } catch (error) {
    showStorageMessage('Your saved cards could not be read, so the list has started empty.');
    return [];
  }
}

// The single place cards are written to storage
function saveCards(list) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    return true;
  } catch (error) {
    showStorageMessage('Your cards could not be saved, so they may be lost when you close this page.');
    return false;
  }
}

let cards = loadCards();
let currentIndex = 0;
let isFlipped = false;

// Which list item is being edited or confirmed for deletion (only one at a time).
// The draft is kept here so re-rendering the list never loses what was typed.
let editingId = null;
let editDraft = null;
let confirmingId = null;

const EMPTY_FIELDS_MESSAGE = 'Please fill in both the question and the answer.';

function nextId() {
  return cards.reduce(function (highest, card) {
    return Math.max(highest, card.id);
  }, 0) + 1;
}

function renderCard() {
  const hasCards = cards.length > 0;
  studySection.hidden = !hasCards;
  emptyMessage.hidden = hasCards;
  if (!hasCards) return;

  if (currentIndex > cards.length - 1) currentIndex = cards.length - 1;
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

function makeButton(label, action, id, extraClass, ariaLabel) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'btn ' + extraClass;
  button.textContent = label;
  button.dataset.action = action;
  button.dataset.id = String(id);
  if (ariaLabel) button.setAttribute('aria-label', ariaLabel);
  return button;
}

function makeField(labelText, field, card) {
  const wrap = document.createElement('div');
  wrap.className = 'field';
  const inputId = 'edit-' + field + '-' + card.id;

  const label = document.createElement('label');
  label.htmlFor = inputId;
  label.textContent = labelText;

  const input = document.createElement('input');
  input.type = 'text';
  input.id = inputId;
  input.autocomplete = 'off';
  input.value = editDraft[field];
  input.dataset.field = field;

  wrap.appendChild(label);
  wrap.appendChild(input);
  return wrap;
}

function buildEditForm(card) {
  const form = document.createElement('form');
  form.className = 'edit-form';
  form.noValidate = true;
  form.dataset.id = String(card.id);

  form.appendChild(makeField('Question', 'question', card));
  form.appendChild(makeField('Answer', 'answer', card));

  const message = document.createElement('p');
  message.className = 'message';
  message.setAttribute('role', 'alert');
  form.appendChild(message);

  const actions = document.createElement('div');
  actions.className = 'card-actions';
  const save = document.createElement('button');
  save.type = 'submit';
  save.className = 'btn';
  save.textContent = 'Save';
  actions.appendChild(save);
  actions.appendChild(makeButton('Cancel', 'cancel-edit', card.id, 'btn-secondary'));
  form.appendChild(actions);
  return form;
}

function buildConfirm(card) {
  const box = document.createElement('div');
  box.className = 'confirm';

  const text = document.createElement('p');
  text.setAttribute('role', 'alert');
  text.textContent = 'Delete \u201c' + card.question + '\u201d? Are you sure?';
  box.appendChild(text);

  const actions = document.createElement('div');
  actions.className = 'card-actions';
  actions.appendChild(makeButton('Yes, delete', 'confirm-delete', card.id, 'btn-danger'));
  actions.appendChild(makeButton('Cancel', 'cancel-delete', card.id, 'btn-secondary'));
  box.appendChild(actions);
  return box;
}

function renderList() {
  cardList.textContent = '';
  cards.forEach(function (card, index) {
    const item = document.createElement('li');
    item.dataset.id = String(card.id);
    if (index === currentIndex) {
      item.classList.add('current');
      item.setAttribute('aria-current', 'true');
    }

    if (card.id === editingId) {
      item.classList.add('open');
      item.appendChild(buildEditForm(card));
    } else if (card.id === confirmingId) {
      item.classList.add('open');
      item.appendChild(buildConfirm(card));
    } else {
      const text = document.createElement('span');
      text.className = 'card-text';
      text.textContent = card.question;
      item.appendChild(text);

      const actions = document.createElement('div');
      actions.className = 'card-actions';
      actions.appendChild(
        makeButton('Edit', 'edit', card.id, 'btn-secondary', 'Edit card: ' + card.question)
      );
      actions.appendChild(
        makeButton('Delete', 'delete', card.id, 'btn-danger', 'Delete card: ' + card.question)
      );
      item.appendChild(actions);
    }
    cardList.appendChild(item);
  });
}

// Finds a control in the list so focus can be put back after the list is rebuilt
function focusInList(selector) {
  const element = cardList.querySelector(selector);
  if (element) element.focus();
}

function focusButton(action, id) {
  focusInList('button[data-action="' + action + '"][data-id="' + id + '"]');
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

function clearAddError() {
  addMessage.textContent = '';
  newQuestion.removeAttribute('aria-invalid');
  newAnswer.removeAttribute('aria-invalid');
}

// A real <button>, so Enter and Space also trigger this click handler
cardButton.addEventListener('click', function () {
  isFlipped = !isFlipped;
  renderCard();
});

prevButton.addEventListener('click', function () {
  if (currentIndex > 0) goTo(currentIndex - 1);
  // A disabled button cannot keep focus, so move it to the card
  if (prevButton.disabled) cardButton.focus();
});

nextButton.addEventListener('click', function () {
  if (currentIndex < cards.length - 1) goTo(currentIndex + 1);
  if (nextButton.disabled) cardButton.focus();
});

addForm.addEventListener('submit', function (event) {
  event.preventDefault();
  const question = newQuestion.value.trim();
  const answer = newAnswer.value.trim();

  // Both are required; nothing is added or saved if either is empty
  if (question === '' || answer === '') {
    addMessage.textContent = EMPTY_FIELDS_MESSAGE;
    newQuestion.setAttribute('aria-invalid', String(question === ''));
    newAnswer.setAttribute('aria-invalid', String(answer === ''));
    (question === '' ? newQuestion : newAnswer).focus();
    return;
  }

  cards.push({ id: nextId(), question: question, answer: answer });
  saveCards(cards);

  clearAddError();
  addForm.reset();
  goTo(cards.length - 1);
  newQuestion.focus();
});

// Clear the message as soon as the person starts correcting the form
newQuestion.addEventListener('input', clearAddError);
newAnswer.addEventListener('input', clearAddError);

function startEdit(id) {
  const card = cards.find(function (c) { return c.id === id; });
  if (!card) return;
  editingId = id;
  editDraft = { question: card.question, answer: card.answer };
  confirmingId = null;
  renderList();
  focusInList('input[data-field="question"]');
}

function cancelEdit() {
  const id = editingId;
  editingId = null;
  editDraft = null;
  renderList();
  focusButton('edit', id);
}

function saveEdit(form) {
  const question = editDraft.question.trim();
  const answer = editDraft.answer.trim();
  const questionInput = form.querySelector('input[data-field="question"]');
  const answerInput = form.querySelector('input[data-field="answer"]');

  // Both are required; the form stays open and nothing is saved if either is empty
  if (question === '' || answer === '') {
    form.querySelector('.message').textContent = EMPTY_FIELDS_MESSAGE;
    questionInput.setAttribute('aria-invalid', String(question === ''));
    answerInput.setAttribute('aria-invalid', String(answer === ''));
    (question === '' ? questionInput : answerInput).focus();
    return;
  }

  const id = editingId;
  const card = cards.find(function (c) { return c.id === id; });
  card.question = question;
  card.answer = answer;
  saveCards(cards);

  editingId = null;
  editDraft = null;
  render();
  focusButton('edit', id);
}

function startDelete(id) {
  confirmingId = id;
  editingId = null;
  editDraft = null;
  renderList();
  // Focus Cancel, so an accidental Enter never deletes anything
  focusButton('cancel-delete', id);
}

function cancelDelete() {
  const id = confirmingId;
  confirmingId = null;
  renderList();
  focusButton('delete', id);
}

function confirmDelete() {
  const index = cards.findIndex(function (c) { return c.id === confirmingId; });
  if (index === -1) return;

  cards.splice(index, 1);
  saveCards(cards);
  confirmingId = null;

  // Keep the same card in view if an earlier one was removed; otherwise the next one slides in
  if (index < currentIndex) currentIndex -= 1;
  goTo(currentIndex);

  // Never lose focus to the top of the page
  const neighbour = cards[index] || cards[index - 1];
  if (neighbour) {
    focusButton('delete', neighbour.id);
  } else {
    newQuestion.focus();
  }
}

// One set of listeners for the whole list, because its items are rebuilt on every change
cardList.addEventListener('click', function (event) {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const id = Number(button.dataset.id);

  switch (button.dataset.action) {
    case 'edit': startEdit(id); break;
    case 'cancel-edit': cancelEdit(); break;
    case 'delete': startDelete(id); break;
    case 'cancel-delete': cancelDelete(); break;
    case 'confirm-delete': confirmDelete(); break;
  }
});

cardList.addEventListener('submit', function (event) {
  event.preventDefault();
  if (event.target.classList.contains('edit-form')) saveEdit(event.target);
});

cardList.addEventListener('input', function (event) {
  const field = event.target.dataset.field;
  if (!field || !editDraft) return;
  editDraft[field] = event.target.value;

  // Clear the error as soon as the person starts correcting it
  const form = event.target.closest('form');
  form.querySelector('.message').textContent = '';
  form.querySelectorAll('input').forEach(function (input) {
    input.removeAttribute('aria-invalid');
  });
});

cardList.addEventListener('keydown', function (event) {
  if (event.key === 'Escape' && event.target.closest('.edit-form')) cancelEdit();
});

// ---------------------------------------------------------------------------
// Quiz mode. It has its own state and its own card, so it never touches the
// study area (cards, currentIndex and isFlipped are only read, never changed).
// ---------------------------------------------------------------------------
const quizStart = document.getElementById('quiz-start');
const quizStartButton = document.getElementById('quiz-start-btn');
const quizEmpty = document.getElementById('quiz-empty');
const quizPlay = document.getElementById('quiz-play');
const quizProgress = document.getElementById('quiz-progress');
const quizCard = document.getElementById('quiz-card');
const quizInner = document.getElementById('quiz-card-inner');
const quizFront = document.getElementById('quiz-card-front');
const quizBack = document.getElementById('quiz-card-back');
const quizGot = document.getElementById('quiz-got');
const quizNot = document.getElementById('quiz-not');
const quizResult = document.getElementById('quiz-result');
const quizScoreHeading = document.getElementById('quiz-score');
const quizAgain = document.getElementById('quiz-again');
const quizBackButton = document.getElementById('quiz-back');
const quizShuffle = document.getElementById('quiz-shuffle');

let quizDeck = [];
let quizIndex = 0;
let quizFlipped = false;
let quizScore = 0;

// Shows one of the three quiz views: 'start', 'play' or 'result'
function showQuizView(view) {
  quizStart.hidden = view !== 'start';
  quizPlay.hidden = view !== 'play';
  quizResult.hidden = view !== 'result';
}

function renderQuizCard() {
  const card = quizDeck[quizIndex];
  quizFront.textContent = card.question;
  quizBack.textContent = card.answer;
  quizInner.classList.toggle('flipped', quizFlipped);

  // Only the visible side is exposed to screen readers
  quizFront.setAttribute('aria-hidden', String(quizFlipped));
  quizBack.setAttribute('aria-hidden', String(!quizFlipped));
  quizCard.setAttribute(
    'aria-label',
    (quizFlipped ? 'Answer: ' + card.answer : 'Question: ' + card.question) +
      '. Press to flip.'
  );

  quizProgress.textContent = 'Question ' + (quizIndex + 1) + ' of ' + quizDeck.length;

  // The answer can only be marked once the card has been flipped
  quizGot.disabled = !quizFlipped;
  quizNot.disabled = !quizFlipped;
}

// Shows the current question face-up with no animation, then moves focus to the card
function showQuizQuestion() {
  quizFlipped = false;
  quizInner.classList.add('no-animation');
  renderQuizCard();
  void quizInner.offsetWidth; // force a reflow so the snap is applied before animation returns
  quizInner.classList.remove('no-animation');
  quizCard.focus();
}

// Fisher-Yates: working back from the last position, swap each item with a randomly
// chosen item from the part not yet settled (itself included). Every order is equally
// likely. Sorting with Math.random() is not fair, so it is not used. This changes the
// list it is given, so only ever pass it a copy.
function shuffleInPlace(list) {
  for (let i = list.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const held = list[i];
    list[i] = list[j];
    list[j] = held;
  }
  return list;
}

function startQuiz() {
  if (cards.length === 0) {
    quizEmpty.hidden = false;
    return;
  }
  quizEmpty.hidden = true;

  // A snapshot, so editing or deleting cards mid-quiz cannot break the run
  quizDeck = cards.map(function (card) {
    return { question: card.question, answer: card.answer };
  });
  // Shuffling the copy leaves the saved cards and the All cards list in their own order
  if (quizShuffle.checked) shuffleInPlace(quizDeck);
  quizIndex = 0;
  quizScore = 0;
  showQuizView('play');
  showQuizQuestion();
}

function finishQuiz() {
  quizScoreHeading.textContent = 'You scored ' + quizScore + ' / ' + quizDeck.length;
  showQuizView('result');
  quizScoreHeading.focus();
}

function answerQuiz(gotIt) {
  if (!quizFlipped) return;
  if (gotIt) quizScore += 1;

  if (quizIndex < quizDeck.length - 1) {
    quizIndex += 1;
    showQuizQuestion();
  } else {
    finishQuiz();
  }
}

function backToCards() {
  showQuizView('start');
  // Put focus somewhere sensible so it is never lost to the top of the page
  if (!studySection.hidden) {
    cardButton.focus();
  } else {
    quizStartButton.focus();
  }
}

// A real <button>, so Enter and Space also trigger this click handler
quizCard.addEventListener('click', function () {
  quizFlipped = !quizFlipped;
  renderQuizCard();
});

quizStartButton.addEventListener('click', startQuiz);
quizGot.addEventListener('click', function () { answerQuiz(true); });
quizNot.addEventListener('click', function () { answerQuiz(false); });
quizAgain.addEventListener('click', startQuiz);
quizBackButton.addEventListener('click', backToCards);

render();
