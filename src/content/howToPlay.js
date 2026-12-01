// Short rule sections displayed on the How to Play screen.
export const howToPlaySections = [
  {
    title: 'Goal',
    body: 'Be the last player below 502 points.',
  },
  {
    title: 'Your Turn',
    body: 'Match the top card by suit or value. Or draw one card and end your turn, even if you could play.',
  },
  {
    title: 'End a Round',
    body: 'Empty your hand to score zero, or play 7♥ to end the round. Cards left in your hand still count against you. Going out on a 2 or A♠ makes the next player draw first.',
  },
  {
    title: 'Special Cards',
    body: 'Play these cards to trigger a special effect:',
    specialCards: [
      {
        id: 'JS',
        suit: 'S',
        rank: 'J',
        description: 'Choose a suit.',
      },
      {
        id: '7H',
        suit: 'H',
        rank: '7',
        description: 'Ends the round immediately. Cannot answer a penalty.',
      },
      {
        id: '2S',
        suit: 'S',
        rank: '2',
        description: 'Next player draws two. Twos can stack.',
      },
      {
        id: 'AS',
        suit: 'S',
        rank: 'A',
        description: 'Next player draws five. Any Ace passes it on; it never grows.',
      },
      {
        id: '8H',
        suit: 'H',
        rank: '8',
        description: 'Skips the next player; another 8 passes the skip to the next player.',
      },
    ],
  },
  {
    title: 'Card Points',
    body: 'Points added to your score when a round ends:',
    cardPoints: [
      { cards: '7♥ (7 of Hearts)', points: '100 points' },
      { cards: 'A♠ (Ace of Spades)', points: '100 points' },
      { cards: '2, J, 8', points: '30 points' },
      { cards: 'Other Aces', points: '20 points' },
      { cards: '10, Q, K', points: '10 points' },
      { cards: '3, 4, 5, 6, 7, 9', points: '5 points' },
    ],
  },
  {
    title: 'Elimination',
    body: 'A total of 502 or more eliminates a player. The last player remaining wins. A 7♥ winner cannot be eliminated that round.',
  },
];
