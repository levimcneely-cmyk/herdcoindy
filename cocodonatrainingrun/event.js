/* Everything that changes from race to race lives in this file.
   New Aravaipa race: copy this folder, edit this file, swap the colors at the top of theme.css. */
window.EVENT = {
  id: 'cocotrain27',                       // unique per race, letters and numbers only
  // Web app URL from the Apps Script deployment. Empty = each phone works on its own.
  // One Aravaipa backend can serve every race, because rows are kept apart by the id above.
  api: 'https://script.google.com/macros/s/AKfycbxW_UJtZuNy7wSrly4h2WhTLEvzPs3tpOCnIm3S1cmFWrrn4MNg7p6qmKCji7ELhnhZ/exec',
  name: 'Cocodona', sub: 'Training Run', host: 'Aravaipa Running',
  date: 'Saturday, April 3, 2027', place: 'Black Canyon City to Crown King', miles: 36.6,
  boss: 'Steve',
  ends: '2027-04-17T00:00:00-07:00',       // read-only from here on. The script's RACES list enforces it.
  more: 'levi@herdcoindy.com',             // where "Set up another race" goes
  logo: 'aravaipa.png', badge: 'badge.webp', // cut from a screenshot; swap in the original files when Aravaipa sends them
  // GPX handling: where the course starts, and where to cut a longer race file
  start: [34.08283, -112.1573],
  cut: { near: [34.20607, -112.33901], from: 34, to: 40, name: 'Crown King' },
  // Marking types, from Steve's CalTopo file and the Cocodona runner guide
  codes: {
    L:  { n: 'Left arrow',      say: 'Left arrow',      ic: 'left' },
    R:  { n: 'Right arrow',     say: 'Right arrow',     ic: 'right' },
    S:  { n: 'Straight arrow',  say: 'Straight arrow',  ic: 'up' },
    LS: { n: 'Left turn sign',  say: 'Left turn sign',  ic: 'left' },
    RS: { n: 'Right turn sign', say: 'Right turn sign', ic: 'right' },
    K:  { n: 'Critical turn ahead', say: 'Critical turn ahead sign', ic: 'warn' },
    W:  { n: 'Wrong way sign',  say: 'Wrong way sign',  ic: 'wrong' },
    P:  { n: 'Polka dot tape',  say: 'Polka dot tape',  ic: 'tape' },
    F:  { n: 'Orange pin flag', say: 'Pin flag',        ic: 'flag' },
    C:  { n: 'Caution sign',    say: 'Caution sign',    ic: 'warn' },
    A:  { n: 'Aid station sign',say: 'Aid station sign',ic: 'aid' },
    H:  { n: 'Water sign',      say: 'Water sign',      ic: 'water' }
  },
  gap: 0.5,                                // confidence marking spacing on straightaways, miles
  tour: 2.86,                              // mile where the practice walk starts
  // Turn notes from Aravaipa's 2027 section descriptions. They attach to the director's signs, or become
  // starting pins if the GPX has no signs in it. turn: L, R, or ? (read it from the route)
  key: [
    { mi: 0.1,  turn: 'R', note: 'Hard right to climb onto the Black Canyon Trail' },
    { mi: 2.4,  code: 'S', note: 'Leave the Black Canyon Trail, straight onto double-track' },
    { mi: 3.1,  turn: 'L', note: 'Easy to miss. Off the dirt road, down into the Slate Creek drainage' },
    { mi: 4.2,  turn: 'R', note: 'Back onto Black Canyon Trail single-track' },
    { mi: 6.9,  turn: 'R', note: 'Sharp right off the Black Canyon Trail onto double-track' },
    { mi: 10.4, code: 'A', note: 'Cottonwood Creek' },
    { mi: 28.6, turn: 'R', note: 'Sharp right off the jeep road onto Lane Mountain Trail' },
    { mi: 31.0, turn: '?', note: 'Top of the climb. Leave single-track for double-track' },
    { mi: 32.5, code: 'A', note: 'Lane Mountain' },
    { mi: 36.5, turn: 'L', note: 'Quick left into Crown King' }
  ],
  sections: [
    { name: 'Start to Cottonwood Creek', from: 0, to: 10.4 },
    { name: 'Cottonwood Creek to Lane Mountain', from: 10.4, to: 32.6 },
    { name: 'Lane Mountain to Crown King', from: 32.6, to: 99 }
  ]
};
