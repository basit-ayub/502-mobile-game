// Static card image lookup for Metro's asset bundler.
import type { Card } from '../../shared/engine/types';
const faces:Record<string,number>={
  AS:require('../../assets/cards/Spades_ACE.png'),AH:require('../../assets/cards/Hearts_ACE.png'),AD:require('../../assets/cards/Diamonds_ACE.png'),AC:require('../../assets/cards/Clubs_ACE.png'),
  '2S':require('../../assets/cards/Spades_2.png'),'2H':require('../../assets/cards/Hearts_2.png'),'2D':require('../../assets/cards/Diamonds_2.png'),'2C':require('../../assets/cards/Clubs_2.png'),
  '3S':require('../../assets/cards/Spades_3.png'),'3H':require('../../assets/cards/Hearts_3.png'),'3D':require('../../assets/cards/Diamonds_3.png'),'3C':require('../../assets/cards/Clubs_3.png'),
  '4S':require('../../assets/cards/Spades_4.png'),'4H':require('../../assets/cards/Hearts_4.png'),'4D':require('../../assets/cards/Diamonds_4.png'),'4C':require('../../assets/cards/Clubs_4.png'),
  '5S':require('../../assets/cards/Spades_5.png'),'5H':require('../../assets/cards/Hearts_5.png'),'5D':require('../../assets/cards/Diamonds_5.png'),'5C':require('../../assets/cards/Clubs_5.png'),
  '6S':require('../../assets/cards/Spades_6.png'),'6H':require('../../assets/cards/Hearts_6.png'),'6D':require('../../assets/cards/Diamonds_6.png'),'6C':require('../../assets/cards/Clubs_6.png'),
  '7S':require('../../assets/cards/Spades_7.png'),'7H':require('../../assets/cards/Hearts_7.png'),'7D':require('../../assets/cards/Diamonds_7.png'),'7C':require('../../assets/cards/Clubs_7.png'),
  '8S':require('../../assets/cards/Spades_8.png'),'8H':require('../../assets/cards/Hearts_8.png'),'8D':require('../../assets/cards/Diamonds_8.png'),'8C':require('../../assets/cards/Clubs_8.png'),
  '9S':require('../../assets/cards/Spades_9.png'),'9H':require('../../assets/cards/Hearts_9.png'),'9D':require('../../assets/cards/Diamonds_9.png'),'9C':require('../../assets/cards/Clubs_9.png'),
  '10S':require('../../assets/cards/Spades_10.png'),'10H':require('../../assets/cards/Hearts_10.png'),'10D':require('../../assets/cards/Diamonds_10.png'),'10C':require('../../assets/cards/Clubs_10.png'),
  JS:require('../../assets/cards/Spades_J.png'),JH:require('../../assets/cards/Hearts_J.png'),JD:require('../../assets/cards/Diamonds_J.png'),JC:require('../../assets/cards/Clubs_J.png'),
  QS:require('../../assets/cards/Spades_Q.png'),QH:require('../../assets/cards/Hearts_Q.png'),QD:require('../../assets/cards/Diamonds_Q.png'),QC:require('../../assets/cards/Clubs_Q.png'),
  KS:require('../../assets/cards/Spades_K.png'),KH:require('../../assets/cards/Hearts_K.png'),KD:require('../../assets/cards/Diamonds_K.png'),KC:require('../../assets/cards/Clubs_K.png'),
};
export const cardImage=(card:Card)=>faces[card.id];
export const cardBack=require('../../assets/cards/Back_1.png');
