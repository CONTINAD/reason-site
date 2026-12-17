// Where the knob sits on the hero photo (art-src/hero-noknob.jpg, 1376x768).
// Shaft collar centre (923, 387); hero-1's knob skirt is 280px wide; the split knob layers
// (tools/knob.py) are squares centred on the skirt, skirt = 0.4741 of the square.
export const ART = {
  ar: 1376 / 768,      // hero photo w / h
  kx: 0.6708,            // knob centre x
  ky: 0.5039,            // knob centre y
  ks: 0.429,            // knob diameter, share of photo width
  pr: 0.4095,            // plate radius, share of photo height
  pcx: 918 / 1376,     // plate centre (labels ring around it)
  pcy: 376 / 768,
  knobRot: 0,          // angle that makes the knob's pointer face straight up
  angles: [-60, 2, 61, 121, 178, 237], // measured tick angles on hero-noknob (10, 12, 2, 4, 6, 8 o'clock), clockwise, 0 = up
  wrap: true,          // full-circle dial: the knob can turn past Burns back to Pays
  off: -120,           // rest angle before the entrance (arc dials only)
};

export const REASONS = [
  {
    id: 'pays', rx: 'Payout', live: 'Pays every holder in SOL, every 5 minutes.', name: 'Pays',
    line: 'Pays every holder in SOL, pro rata.',
    does: () => 'pay every holder in SOL, pro rata',
    dest: 'to holders',
    job: 'Pay every holder, pro rata', done: 'Paid holders in SOL',
    see: ['A payout tx every run', 'What each wallet got', 'Claimed vs paid'],
  },
  {
    id: 'bitcoin', rx: 'BTC drop', live: 'Buys Bitcoin and drops it to holders, every 5 minutes.', name: 'Bitcoin',
    line: 'Buys wrapped Bitcoin and drops it to holders.',
    does: () => 'buy wrapped Bitcoin and drop it to every holder, pro rata',
    dest: 'in Bitcoin to holders',
    job: 'Buy Bitcoin, drop it to holders', done: 'Bought BTC, dropped to holders',
    see: ['The buy tx', 'The drop tx', 'BTC sent so far'],
  },
  {
    id: 'defends', rx: 'Dump buy', live: 'Buys real dumps and burns them, every 5 minutes.', name: 'Defends',
    line: 'Buys real dumps and burns what it buys.',
    does: () => 'buy into real dumps and burn every token they buy',
    dest: 'buying dumps to burn',
    job: 'Buy the latest dump, burn it', done: 'Bought a dump, burned it',
    see: ['The dump it bought', 'The buy tx', 'The burn tx'],
  },
  {
    id: 'computes', rx: 'Credit buy', live: 'Buys AI credits for holders, every 5 minutes.', name: 'Computes',
    line: 'Buys AI credits that holders can spend.',
    does: () => 'buy AI credits that every holder can spend',
    dest: 'in AI credits for holders',
    job: 'Buy AI credits for holders', done: 'Bought AI credits',
    see: ['Credit purchase receipts', 'Credits per wallet', 'What was spent, on what'],
  },
  {
    id: 'trains', rx: 'Checkpoint', live: 'Rents GPU time to train a model, every 5 minutes.', name: 'Trains',
    line: 'Rents GPU time to train an open model in public.',
    does: () => 'rent GPU time to train an open model in public',
    dest: 'of GPU time',
    job: 'Rent GPU time, keep training', done: 'Rented GPU time',
    see: ['Every checkpoint', 'The loss curve', 'GPU hours bought'],
  },
  {
    id: 'burns', rx: 'Burn', live: 'Buys back and burns, every 5 minutes.', name: 'Burns',
    line: 'Buys back and burns. Nothing else.',
    does: (t) => `buy back ${t || 'the coin'} and burn it`,
    dest: 'to buy back and burn',
    job: 'Buy back, burn it', done: 'Bought back, burned',
    see: ['The buyback tx', 'The burn tx', 'Supply burned so far'],
  },
];

// Example used everywhere a number is shown. Labelled as an example on the page.
export const EXAMPLE = { volume: 100000, fee: 0.003, runsPerDay: 288 };
