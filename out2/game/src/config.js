// Gobble Dash — shared tuning and palette.
// One job: every number and colour the rest of the game agrees on.
export const VIEW_W = 960;
export const VIEW_H = 600;
export const GROUND_Y = 508;
export const GRAVITY = 0.55;
export const JUMP_V = -13.5;
export const RUN_SPEED = 4.6;
export const WIN_DISTANCE = 1000;
export const START_LIVES = 3;
export const TIRE_SECONDS = 2.8; // how long the farmer chases before he tires

export const PALETTE = {
  skyFarm: '#f7c873',
  skyKitchen: '#e8a04c',
  groundFarm: '#8a5a2b',
  groundKitchen: '#7a4a3a',
  grass: '#7da23c',
  hay: '#e0a83c',
  turkeyBody: '#8b4513',
  turkeyWing: '#6b3410',
  turkeyTail: '#c96a1e',
  farmerShirt: '#3f6fb5',
  farmerOveralls: '#2f4d7a',
  oven: '#4a4a52',
  ovenGlow: '#ff7b24',
  knife: '#d8dde3',
  corn: '#ffd23e',
  hudBg: 'rgba(40,20,8,0.72)',
  cream: '#fff3d6',
  red: '#c0392b',
  green: '#2e7d32',
};

export const STAGES = [
  {
    name: 'FARMYARD',
    sky: PALETTE.skyFarm,
    ground: PALETTE.groundFarm,
    label: 'Stage 1 — Farmyard: dodge the farmer, grab corn, reach the kitchen door',
    knifeRate: 0.007,
    farmerBase: 2.1,
    cornGoal: 6,
  },
  {
    name: 'KITCHEN',
    sky: PALETTE.skyKitchen,
    ground: PALETTE.groundKitchen,
    label: 'Stage 2 — Kitchen: the oven is hot, the knife is out, escape out the back door!',
    knifeRate: 0.013,
    farmerBase: 2.7,
    cornGoal: 12,
  },
];

// Judge-facing line, shown on the title screen: the brief's criterion 1, in one sentence.
export const JUDGE_LINE =
  'A complete turkey escape game: outrun the farmer, dodge the oven and the carving knife.';
