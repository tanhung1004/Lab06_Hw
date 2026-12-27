import type { MatchOutcome, TeamStanding } from './league';

// Clearly labeled sample data for layout and regression checks; not verified league results.
export const demoMatchResults: readonly MatchOutcome[] = ['W', 'D', 'L', 'L', 'L', 'L'];
export const demoStandings: readonly TeamStanding[] = [
  { id: 'saigon', name: 'Saigon United', played: 18, points: 45, goalDifference: 14, previousRank: 1 },
  { id: 'binh-duong', name: 'Binh Duong City', played: 18, points: 38, goalDifference: 6, previousRank: 2 },
  { id: 'can-tho', name: 'Can Tho FC', played: 18, points: 35, goalDifference: 2, previousRank: 4 },
  { id: 'dong-nai', name: 'Dong Nai Athletic', played: 18, points: 32, goalDifference: -3, previousRank: 3 },
  { id: 'hue', name: 'Hue Mariners', played: 18, points: 28, goalDifference: -5, previousRank: 5 },
  { id: 'vung-tau', name: 'Vung Tau Rovers', played: 18, points: 25, goalDifference: -7, previousRank: 6 },
  { id: 'da-lat', name: 'Da Lat Athletic', played: 18, points: 21, goalDifference: -10, previousRank: 7 },
  { id: 'hai-phong', name: 'Hai Phong Juniors', played: 18, points: 19, goalDifference: -12, previousRank: 8 },
  { id: 'man-dan', name: 'MAN DAN FC', played: 18, points: 14, goalDifference: -19, previousRank: 9 },
  { id: 'kien-giang', name: 'Kien Giang FC', played: 18, points: 12, goalDifference: -22, previousRank: 10 }
];

export interface FanStory { id: string; tag: string; quote: string; author: string }

export const demoStories: readonly FanStory[] = [
  { id: 'note-1', tag: 'SAMPLE FAN NOTE', quote: 'Eight matches left in this sample season. Keep showing up and keep fighting.', author: 'Illustrative community voice' },
  { id: 'note-2', tag: 'SAMPLE FAN NOTE', quote: 'The next result can change the table. We are here for the full ninety minutes.', author: 'Illustrative supporter' },
  { id: 'note-3', tag: 'SAMPLE FAN NOTE', quote: 'One match at a time. The club still has a chance to climb.', author: 'Illustrative matchday note' }
] as const;
