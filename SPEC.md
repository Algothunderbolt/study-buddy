# Study Buddy: Spec

## Goal
A one-page flashcard app for studying on my own. I make cards with a question on the front and the answer on the back, flip them to test myself, and run a quick quiz with a score. Everything is saved in my browser, and the app is published free on GitHub Pages.

## Features
1. Add a card with a question and an answer. Both are required; empty cards are not saved.
2. Show all cards in a list, with an Edit and a Delete button on each.
3. Edit a card's question or answer, and save or cancel the change.
4. Delete a card, after a short "Are you sure?" confirmation.
5. Clicking or tapping a card flips it from question to answer with a simple flip animation (about half a second). Clicking again flips it back.
6. Cards are saved in the browser with localStorage and are still there after a refresh or after closing the browser.
7. On the very first visit, with no saved cards, show three example cards so the app isn't empty.
8. Quiz mode: show one card at a time, question first. After flipping, I mark it "Got it" or "Not yet". At the end, show my score as "7 / 10" and a "Try again" button.
9. A Shuffle option puts the quiz cards in a random order.
10. If there are no cards, quiz mode shows a friendly message asking me to add some first.
11. Works on a phone-sized screen (down to 360px wide) as well as a laptop.
12. Accessible: text and buttons pass colour contrast checks, every button can be used with the keyboard (Tab and Enter), and a card can be flipped with Enter or Space.

## Out of scope (for this version)
- Accounts, logins or passwords
- Syncing between devices, or any server or database
- Images, audio or formatting on cards
- More than one deck
- Sharing, importing or exporting decks
- "Review again" or spaced-repetition logic (added later in Exercise 10.6)
- Any paid tool or service

## Technical notes
- Plain HTML, CSS and JavaScript, in index.html, style.css and app.js. No frameworks, no build step.
- Save cards in localStorage under one key, as a list of { id, question, answer }.
- Published free on GitHub Pages from the main branch.

## Final check
1. First visit: three example cards appear.
2. Add a card; it appears in the list. Try to add an empty card; nothing is saved and a short message explains why.
3. Edit a card, save it, and see the change. Edit again and cancel; nothing changes.
4. Delete a card, confirm, and it disappears.
5. Click a card: it flips to the answer and back. Do the same with only the keyboard.
6. Refresh the page: all cards are exactly as they were.
7. Run a quiz of at least five cards, marking some "Got it" and some "Not yet"; the score at the end matches.
8. Turn on Shuffle and start two quizzes; the order changes.
9. Delete every card and open quiz mode; the friendly message appears.
10. At 360px wide, everything is readable and every button is easy to tap.
11. The published GitHub Pages link works on a phone.
