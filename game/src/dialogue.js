// Dialogue: Bram's lines change as the player progresses — he remembers what Nara
// has done — and Nara answers with short feedback lines for wrong combinations.
// One line is shown at a time in the dialogue bar; clicking the bar advances it.

/** Bram's lines, one list per story stage (0 = opening … 5 = the lamp is lit). */
export const BRAM_LINES = [
  [
    'The lamp is dark, Nara. The tide-ship comes at dawn — no light, no harbour.',
    'The lamp needs oil, and the lamp-room door is locked tight.',
    'Check the workbench, and mind the rug. Old keepers hide things in plain sight.',
  ],
  [
    'Ah, the brass oil can. Your hands remember the work already.',
    'Oil is only half the job. The lamp-room door still needs its key.',
  ],
  [
    'You found them both — oil and key. These old bones can rest a little.',
    'Unlock the lamp-room door, then pour the oil slow, like I showed you.',
  ],
  [
    'The lamp room! Mind the steps, and pour slow.',
    'Once the lamp drinks, wind the crank steady — like turning the tide.',
  ],
  [
    'Now the crank, Nara. Wind her steady, and she will wake.',
    'One good turn, and Lowtide will shine again.',
  ],
  [
    'There she burns! Lowtide is safe tonight, keeper.',
    'You did it, Nara. The tide-ship will see us from miles out.',
  ],
];

/** Which stage Bram is on, from the world's flags. */
export function stageFor(flags) {
  if (flags.lampLit) return 5;
  if (flags.oilPoured) return 4;
  if (flags.doorOpen) return 3;
  if (flags.hasKey && flags.hasOilCan) return 2;
  if (flags.hasOilCan) return 1;
  return 0;
}

export function createDialogue() {
  const state = {
    speaker: 'Old Bram',
    line: BRAM_LINES[0][0],
    stage: 0,
    index: 0,
  };

  /** Switch Bram to the lines of a new stage (only when the stage actually changes). */
  function setBramStage(stage) {
    if (stage === state.stage && state.speaker === 'Old Bram') return;
    state.stage = stage;
    state.index = 0;
    state.speaker = 'Old Bram';
    state.line = BRAM_LINES[stage][0];
  }

  /** Nara speaks a one-off feedback line (a wrong combination, a discovery, a hint). */
  function naraSays(line) {
    state.speaker = 'Nara';
    state.line = line;
  }

  function bramSays(line) {
    state.speaker = 'Old Bram';
    state.line = line;
  }

  /** Clicking the dialogue bar moves to the next line of the current stage, then loops. */
  function advance() {
    if (state.speaker === 'Nara') {
      // After Nara's aside, return to Bram's current-stage line.
      setBramStage(state.stage);
      return;
    }
    const lines = BRAM_LINES[state.stage];
    state.index = (state.index + 1) % lines.length;
    state.line = lines[state.index];
  }

  return { state, setBramStage, naraSays, bramSays, advance };
}
