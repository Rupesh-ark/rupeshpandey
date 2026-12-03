/**
 * The capsule-as-circuit-board palette. Real PCB materials (solder mask,
 * ENIG gold, copper, silkscreen) plus one phosphor green that is reserved for
 * things carrying current: energised traces, active glows, focus.
 * CSS mirrors these as custom properties in styles/base.css.
 */
export const PALETTE = {
  void: '#060a08',
  mask: '#0e2a1e',
  maskRaised: '#16402d',
  maskDeep: '#081a12',
  phosphor: '#4dff91',
  trace: '#1e5e3e',
  silkscreen: '#e6ece2',
  gold: '#c9a24a',
  goldDeep: '#7d6326',
  copper: '#b8693a',
  chip: '#121614',
  steel: '#a3aca7',
} as const;
