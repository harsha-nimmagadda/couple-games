import { eligible, fill, type Card } from '../../couple/content';
import type { CoupleSetup, Heat } from '../../couple/setup';
import type { Rng } from '../types';

export type WhereZone = 'face' | 'upper' | 'hands' | 'torso' | 'lower' | 'intimate' | 'feet';

export interface ActionFace extends Card {
  label: string;
  /** Template containing {where} and {secs} plus standard couple tokens. */
  template: string;
  zones: readonly WhereZone[];
  mouth?: boolean;
  needsLickable?: boolean;
  needsSuckable?: boolean;
  needsMassageable?: boolean;
  needsSpankable?: boolean;
  minSecs?: number;
  maxSecs?: number;
}

export interface WhereFace extends Card {
  label: string;
  phraseTogether: string;
  phraseApart: string;
  zone: WhereZone;
  belowWaist?: boolean;
  lickable?: boolean;
  suckable?: boolean;
  massageable?: boolean;
  spankable?: boolean;
}

export interface TimeFace extends Card {
  label: string;
  secs: number;
}

const a = (
  id: string,
  heat: Heat,
  label: string,
  template: string,
  zones: readonly WhereZone[],
  extra: Omit<ActionFace, 'id' | 'heat' | 'label' | 'template' | 'zones' | 'text'> = {},
): ActionFace => ({
  id,
  heat,
  label,
  text: template,
  template,
  zones,
  ...extra,
});

const w = (
  id: string,
  heat: Heat,
  label: string,
  phraseTogether: string,
  phraseApart: string,
  zone: WhereZone,
  extra: Omit<WhereFace, 'id' | 'heat' | 'label' | 'phraseTogether' | 'phraseApart' | 'zone' | 'text'> = {},
): WhereFace => ({
  id,
  heat,
  label,
  text: phraseTogether,
  phraseTogether,
  phraseApart,
  zone,
  ...extra,
});

const t = (id: string, heat: Heat, secs: number): TimeFace => ({
  id,
  heat,
  label: `${secs}s`,
  text: `${secs} seconds`,
  secs,
});

// ============================================================================
// ACTION DIE FACES (together + apart, heat 1..4)
// ============================================================================

export const ACTION_FACES: readonly ActionFace[] = [
  // ---- Together: Heat 1 (Sweet) ----
  a('act-kiss', 1, 'Kiss', 'Kiss {where} softly for {secs} seconds.', ['face', 'upper', 'hands', 'torso', 'lower', 'intimate'], {
    mouth: true,
    where: 'together',
  }),
  a('act-caress', 1, 'Caress', 'Caress {where} gently with warm hands for {secs} seconds.', ['face', 'upper', 'hands', 'torso', 'lower', 'feet'], {
    where: 'together',
  }),
  a('act-massage', 1, 'Massage', 'Massage {where} with slow, soothing pressure for {secs} seconds.', ['upper', 'hands', 'torso', 'lower', 'feet'], {
    needsMassageable: true,
    minSecs: 20,
    where: 'together',
  }),
  a('act-fingertips', 1, 'Fingertips', 'Tease {where} with the lightest brush of your fingertips for {secs} seconds.', ['face', 'upper', 'hands', 'torso', 'lower', 'intimate'], {
    where: 'together',
  }),
  a('act-whisper', 1, 'Whisper to', 'Whisper something sweet right against {where} for {secs} seconds.', ['face', 'upper'], {
    maxSecs: 45,
    where: 'together',
  }),
  a('act-feather', 1, 'Feather', 'Glide a feather or soft fabric lightly across {where} for {secs} seconds.', ['upper', 'hands', 'torso', 'lower'], {
    props: ['feather'],
    where: 'together',
  }),

  // ---- Together: Heat 2 (Flirty) ----
  a('act-nibble', 2, 'Nibble', 'Tease and gently nibble {where} for {secs} seconds.', ['face', 'upper', 'hands', 'torso', 'lower'], {
    mouth: true,
    needsLickable: true,
    maxSecs: 45,
    where: 'together',
  }),
  a('act-lick', 2, 'Lick', 'Lick {where} slowly and deliberately for {secs} seconds.', ['face', 'upper', 'hands', 'torso', 'lower', 'intimate', 'feet'], {
    mouth: true,
    needsLickable: true,
    maxSecs: 60,
    where: 'together',
  }),
  a('act-blow', 2, 'Blow on', 'Blow soft, warm breath slowly over {where} for {secs} seconds.', ['face', 'upper', 'hands', 'torso', 'lower', 'intimate'], {
    tags: ['temperature'],
    maxSecs: 45,
    where: 'together',
  }),
  a('act-kiss-trail', 2, 'Kiss trail', 'Leave a slow trail of open-mouthed kisses over {where} for {secs} seconds.', ['upper', 'hands', 'torso', 'lower', 'intimate'], {
    mouth: true,
    where: 'together',
  }),
  a('act-oil-rub', 2, 'Oil rub', 'Warm a little massage oil in your hands and glide over {where} for {secs} seconds.', ['upper', 'torso', 'lower', 'feet'], {
    props: ['oil'],
    needsMassageable: true,
    minSecs: 20,
    where: 'together',
  }),
  a('act-ice', 2, 'Ice trace', 'Trace an ice cube lightly over {where} while kissing nearby skin for {secs} seconds.', ['upper', 'torso', 'lower'], {
    props: ['ice'],
    tags: ['temperature'],
    maxSecs: 45,
    where: 'together',
  }),

  // ---- Together: Heat 3 (Steamy) ----
  a('act-suck', 3, 'Suck', 'Kiss and suck gently on {where} for {secs} seconds.', ['face', 'upper', 'hands', 'torso', 'lower', 'intimate'], {
    mouth: true,
    needsSuckable: true,
    maxSecs: 60,
    where: 'together',
  }),
  a('act-tongue-tease', 3, 'Tongue tease', 'Circle and flick your tongue teasingly over {where} for {secs} seconds.', ['upper', 'torso', 'lower', 'intimate'], {
    mouth: true,
    needsLickable: true,
    where: 'together',
  }),
  a('act-stroke', 3, 'Stroke', 'Stroke {where} slowly with firm, attentive rhythm for {secs} seconds.', ['torso', 'lower', 'intimate'], {
    minSecs: 20,
    where: 'together',
  }),
  a('act-spank', 3, 'Spank', 'Give {where} playful smacks and rub the warmth in for {secs} seconds.', ['lower'], {
    tags: ['spanking'],
    needsSpankable: true,
    maxSecs: 30,
    where: 'together',
  }),
  a('act-blindfold', 3, 'Blindfold tease', 'With {b} blindfolded, tease {where} unpredictably for {secs} seconds.', ['upper', 'hands', 'torso', 'lower', 'intimate'], {
    props: ['blindfold'],
    where: 'together',
  }),
  a('act-food-lick', 3, 'Sweet lick', 'Dot a sweet treat onto {where} and lick every bit off for {secs} seconds.', ['upper', 'torso', 'lower'], {
    props: ['food'],
    tags: ['food'],
    mouth: true,
    needsLickable: true,
    maxSecs: 60,
    where: 'together',
  }),

  // ---- Together: Heat 4 (Explicit) ----
  a('act-oral', 4, 'Oral', 'Use your mouth and tongue eagerly on {where} for {secs} seconds.', ['intimate'], {
    mouth: true,
    tags: ['oral', 'nudity'],
    needsLickable: true,
    minSecs: 20,
    where: 'together',
  }),
  a('act-deep-stroke', 4, 'Pleasure', 'Touch and pleasure {where} with steady, rhythmic strokes for {secs} seconds.', ['intimate'], {
    tags: ['nudity'],
    minSecs: 20,
    where: 'together',
  }),
  a('act-vibrator', 4, 'Vibrator', 'Hold the vibrator against {where} and watch {b} react for {secs} seconds.', ['torso', 'lower', 'intimate'], {
    props: ['vibrator'],
    tags: ['toys', 'nudity'],
    maxSecs: 60,
    where: 'together',
  }),
  a('act-dirty-touch', 4, 'Talk dirty', 'Tell {b} explicitly what you love doing to {where} while touching {b:them} for {secs} seconds.', ['torso', 'lower', 'intimate'], {
    tags: ['dirty-talk'],
    where: 'together',
  }),
  a('act-edge', 4, 'Edge', 'Tease {where} steadily right toward the edge without letting {b} finish for {secs} seconds.', ['intimate'], {
    tags: ['climax', 'nudity'],
    minSecs: 30,
    where: 'together',
  }),

  // ---- Apart: Heat 1 (Sweet) ----
  a('act-apart-trace', 1, 'Trace', 'Trace {where} slowly with your fingertips while thinking of {b} for {secs} seconds.', ['face', 'upper', 'hands', 'torso', 'lower'], {
    where: 'apart',
  }),
  a('act-apart-describe-sweet', 1, 'Describe', 'Tell {b} over voice how you wish {b:they} would touch {where} for {secs} seconds.', ['face', 'upper', 'hands', 'torso', 'lower'], {
    where: 'apart',
  }),
  a('act-apart-kiss-hand', 1, 'Send kiss', 'Kiss your fingertips and press them gently over {where} for {b} for {secs} seconds.', ['face', 'upper', 'hands', 'torso'], {
    maxSecs: 45,
    where: 'apart',
  }),
  a('act-apart-show-sweet', 1, 'Show on cam', 'Frame {where} on camera for {b} with a warm, lingering smile for {secs} seconds.', ['face', 'upper', 'hands'], {
    tags: ['photos'],
    maxSecs: 45,
    where: 'apart',
  }),

  // ---- Apart: Heat 2 (Flirty) ----
  a('act-apart-touch-light', 2, 'Touch yourself', 'Caress {where} the way you want {b} to touch you for {secs} seconds.', ['face', 'upper', 'hands', 'torso', 'lower'], {
    where: 'apart',
  }),
  a('act-apart-whisper', 2, 'Whisper', 'Whisper closely into the mic about {b:their} lips on {where} for {secs} seconds.', ['face', 'upper', 'torso', 'lower'], {
    where: 'apart',
  }),
  a('act-apart-show-flirt', 2, 'Tease on cam', 'Give {b} a slow, teasing view of {where} on camera for {secs} seconds.', ['upper', 'torso', 'lower'], {
    tags: ['photos'],
    maxSecs: 45,
    where: 'apart',
  }),
  a('act-apart-ice', 2, 'Ice trace', 'Glide an ice cube over {where} while describing the chill to {b} for {secs} seconds.', ['upper', 'torso', 'lower'], {
    props: ['ice'],
    tags: ['temperature'],
    maxSecs: 45,
    where: 'apart',
  }),

  // ---- Apart: Heat 3 (Steamy) ----
  a('act-apart-touch-slow', 3, 'Self-tease', 'Touch {where} slowly through or under your clothes while {b} listens for {secs} seconds.', ['torso', 'lower'], {
    minSecs: 20,
    where: 'apart',
  }),
  a('act-apart-dirty-talk', 3, 'Talk dirty', 'Describe explicitly to {b} how you want {b:them} to taste {where} for {secs} seconds.', ['upper', 'torso', 'lower', 'intimate'], {
    tags: ['dirty-talk'],
    where: 'apart',
  }),
  a('act-apart-bare-touch', 3, 'Bare touch', 'Touch your bare {where} slowly while {b} watches or listens for {secs} seconds.', ['upper', 'torso', 'lower', 'intimate'], {
    tags: ['nudity'],
    minSecs: 20,
    where: 'apart',
  }),
  a('act-apart-spank', 3, 'Spank', 'Give {where} a few playful smacks on mic or cam while {b} counts for {secs} seconds.', ['lower'], {
    tags: ['spanking'],
    needsSpankable: true,
    maxSecs: 30,
    where: 'apart',
  }),
  a('act-apart-oil', 3, 'Oil rub', 'Smooth warm oil slowly over {where} while {b} watches or listens for {secs} seconds.', ['upper', 'torso', 'lower'], {
    props: ['oil'],
    tags: ['nudity'],
    needsMassageable: true,
    minSecs: 20,
    where: 'apart',
  }),

  // ---- Apart: Heat 4 (Explicit) ----
  a('act-apart-pleasure', 4, 'Touch yourself', 'Pleasure {where} with steady, rhythmic strokes while {b} watches or listens for {secs} seconds.', ['intimate'], {
    tags: ['nudity'],
    minSecs: 20,
    where: 'apart',
  }),
  a('act-apart-cam-close', 4, 'Close-up cam', 'Show {b} a close-up of {where} on camera while you touch yourself for {secs} seconds.', ['torso', 'lower', 'intimate'], {
    tags: ['photos', 'nudity'],
    minSecs: 20,
    where: 'apart',
  }),
  a('act-apart-narrate', 4, 'Narrate', 'Describe in explicit detail what you are doing to {where} right now for {secs} seconds.', ['torso', 'lower', 'intimate'], {
    tags: ['dirty-talk'],
    where: 'apart',
  }),
  a('act-apart-vibrator', 4, 'Vibrator', 'Use your vibrator on {where} while letting {b} watch or hear for {secs} seconds.', ['lower', 'intimate'], {
    props: ['vibrator'],
    tags: ['toys', 'nudity'],
    maxSecs: 60,
    where: 'apart',
  }),
  a('act-apart-edge', 4, 'Edge yourself', 'Tease {where} right up to the edge without finishing while {b} listens for {secs} seconds.', ['intimate'], {
    tags: ['climax', 'nudity'],
    minSecs: 30,
    where: 'apart',
  }),
];

// ============================================================================
// WHERE DIE FACES (body parts, heat-scaled & body-aware)
// ============================================================================

export const WHERE_FACES: readonly WhereFace[] = [
  // ---- Heat 1 (Sweet) ----
  w('wh-lips', 1, 'Lips', "{b}'s lips", 'your lips', 'face', { lickable: true }),
  w('wh-cheeks', 1, 'Cheeks', "{b}'s cheeks", 'your cheeks', 'face'),
  w('wh-neck', 1, 'Neck', "{b}'s neck", 'your neck', 'upper', { lickable: true, suckable: true, massageable: true }),
  w('wh-ears', 1, 'Ears', "{b}'s earlobes", 'your earlobes', 'face', { lickable: true, suckable: true }),
  w('wh-shoulders', 1, 'Shoulders', "{b}'s shoulders", 'your shoulders', 'upper', { massageable: true }),
  w('wh-wrist', 1, 'Inner wrist', "{b}'s inner wrist", 'your inner wrist', 'hands', { lickable: true }),
  w('wh-fingers', 1, 'Fingers', "{b}'s hands and fingers", 'your hands and fingers', 'hands', { lickable: true, suckable: true, massageable: true }),
  w('wh-back', 1, 'Back', "{b}'s back", 'your back', 'torso', { massageable: true, where: 'together' }),

  // ---- Heat 2 (Flirty) ----
  w('wh-collarbone', 2, 'Collarbone', "{b}'s collarbone", 'your collarbone', 'upper', { lickable: true }),
  w('wh-stomach', 2, 'Stomach', "{b}'s stomach", 'your stomach', 'torso', { lickable: true, massageable: true }),
  w('wh-lower-back', 2, 'Lower back', "{b}'s lower back", 'your lower back', 'torso', { massageable: true, where: 'together' }),
  w('wh-hips', 2, 'Hips', "{b}'s hips", 'your hips', 'lower', { belowWaist: true, massageable: true, spankable: true }),
  w('wh-thighs', 2, 'Thighs', "{b}'s thighs", 'your thighs', 'lower', { belowWaist: true, lickable: true, massageable: true, spankable: true }),
  w('wh-feet', 2, 'Feet', "{b}'s feet", 'your feet', 'feet', { belowWaist: true, lickable: true, massageable: true, where: 'together' }),
  w('wh-chest-p', 2, 'Chest', "{b}'s chest", 'your chest', 'torso', { body: { b: 'penis' }, where: 'together', lickable: true, massageable: true }),
  w('wh-chest-p-ap', 2, 'Chest', "{b}'s chest", 'your chest', 'torso', { body: { a: 'penis' }, where: 'apart', lickable: true, massageable: true }),

  // ---- Heat 3 (Steamy) ----
  w('wh-inner-thighs', 3, 'Inner thighs', "{b}'s inner thighs", 'your inner thighs', 'lower', {
    belowWaist: true,
    lickable: true,
    suckable: true,
    massageable: true,
  }),
  w('wh-bum', 3, 'Bum', "{b}'s bum", 'your bum', 'lower', {
    belowWaist: true,
    lickable: true,
    massageable: true,
    spankable: true,
  }),
  w('wh-breasts', 3, '{b:chest}', "{b}'s {b:chest}", "{b}'s {b:chest}", 'torso', {
    body: { b: 'vulva' },
    where: 'together',
    tags: ['nudity'],
    lickable: true,
    suckable: true,
    massageable: true,
  }),
  w('wh-breasts-ap', 3, '{a:chest}', 'your {a:chest}', 'your {a:chest}', 'torso', {
    body: { a: 'vulva' },
    where: 'apart',
    tags: ['nudity'],
    lickable: true,
    suckable: true,
    massageable: true,
  }),
  w('wh-nipples', 3, 'Nipples', "{b}'s nipples", 'your nipples', 'torso', {
    tags: ['nudity'],
    lickable: true,
    suckable: true,
  }),

  // ---- Heat 4 (Explicit) ----
  w('wh-gen-p', 4, '{b:genitals}', "{b}'s {b:genitals}", "{b}'s {b:genitals}", 'intimate', {
    body: { b: 'penis' },
    where: 'together',
    tags: ['nudity'],
    belowWaist: true,
    lickable: true,
    suckable: true,
  }),
  w('wh-gen-v', 4, '{b:genitals}', "{b}'s {b:genitals}", "{b}'s {b:genitals}", 'intimate', {
    body: { b: 'vulva' },
    where: 'together',
    tags: ['nudity'],
    belowWaist: true,
    lickable: true,
    suckable: true,
  }),
  w('wh-clit', 4, '{b:clit}', "{b}'s {b:clit}", "{b}'s {b:clit}", 'intimate', {
    body: { b: 'vulva' },
    where: 'together',
    tags: ['nudity'],
    belowWaist: true,
    lickable: true,
    suckable: true,
  }),
  w('wh-gen-p-ap', 4, '{a:genitals}', 'your {a:genitals}', 'your {a:genitals}', 'intimate', {
    body: { a: 'penis' },
    where: 'apart',
    tags: ['nudity'],
    belowWaist: true,
    lickable: true,
    suckable: true,
  }),
  w('wh-gen-v-ap', 4, '{a:genitals}', 'your {a:genitals}', 'your {a:genitals}', 'intimate', {
    body: { a: 'vulva' },
    where: 'apart',
    tags: ['nudity'],
    belowWaist: true,
    lickable: true,
    suckable: true,
  }),
  w('wh-clit-ap', 4, '{a:clit}', 'your {a:clit}', 'your {a:clit}', 'intimate', {
    body: { a: 'vulva' },
    where: 'apart',
    tags: ['nudity'],
    belowWaist: true,
    lickable: true,
    suckable: true,
  }),
];

// ============================================================================
// TIME DIE FACES (10 / 20 / 30 / 45 / 60 / 90 s, longer at higher heat)
// ============================================================================

export const TIME_FACES: readonly TimeFace[] = [
  t('tm-10', 1, 10),
  t('tm-20', 1, 20),
  t('tm-30', 1, 30),
  t('tm-45', 2, 45),
  t('tm-60', 3, 60),
  t('tm-90', 4, 90),
];

export const ACTION_BY_ID = new Map<string, ActionFace>(ACTION_FACES.map((f) => [f.id, f]));
export const WHERE_BY_ID = new Map<string, WhereFace>(WHERE_FACES.map((f) => [f.id, f]));
export const TIME_BY_ID = new Map<string, TimeFace>(TIME_FACES.map((f) => [f.id, f]));

// ============================================================================
// COMBO VALIDATION & SENTENCE FORMATTING
// ============================================================================

/** Validate that a (Action, Where, Time) combination is physically sensible and respects all couple limits/mode. */
export function isValidCombo(
  action: ActionFace,
  where: WhereFace,
  time: TimeFace,
  couple: CoupleSetup,
  actor: 0 | 1,
): boolean {
  if (eligible([action], couple, actor).length === 0) return false;
  if (eligible([where], couple, actor).length === 0) return false;
  if (eligible([time], couple, actor).length === 0) return false;

  if (!action.zones.includes(where.zone)) return false;
  if (action.needsLickable && !where.lickable) return false;
  if (action.needsSuckable && !where.suckable) return false;
  if (action.needsMassageable && !where.massageable) return false;
  if (action.needsSpankable && !where.spankable) return false;

  if (action.maxSecs !== undefined && time.secs > action.maxSecs) return false;
  if (action.minSecs !== undefined && time.secs < action.minSecs) return false;

  // Cross-die limit: oral limit blocks mouth/tongue actions below the waist (including feet & intimate parts).
  if (action.mouth && where.belowWaist && couple.limits.includes('oral')) return false;

  // Note: apart bare-touch uses "your bare {where}", avoid doubling "bare" or awkwardness if needed — all apart zones are natural.
  return true;
}

export interface DiceRollResult {
  action: ActionFace;
  where: WhereFace;
  time: TimeFace;
  heat: Heat;
}

/**
 * Deterministically roll the 3 dice for `actor` at `targetHeat`, rerolling invalid combinations.
 * Falls back cleanly across heats <= couple.heat if targetHeat has no valid combos under tight limits.
 */
export function rollDice(
  rng: Rng,
  couple: CoupleSetup,
  actor: 0 | 1,
  targetHeat: Heat,
  recentCombos: readonly string[] = [],
): DiceRollResult | null {
  const recent = new Set(recentCombos);

  // Build search heat windows: prefer items <= targetHeat (with bias toward targetHeat), then allow up to couple.heat.
  const heatOrder: Heat[] = [targetHeat];
  for (let h = targetHeat + 1; h <= couple.heat; h++) heatOrder.push(h as Heat);
  for (let h = targetHeat - 1; h >= 1; h--) heatOrder.push(h as Heat);

  // First try within targetHeat (plus lower heats if needed to fill pools), preferring fresh combos.
  const tryAtMaxHeat = (maxH: Heat, minActionHeat: Heat, minTimeHeat: Heat): DiceRollResult | null => {
    const actions = eligible(ACTION_FACES, couple, actor, { heat: maxH, minHeat: minActionHeat });
    const wheres = eligible(WHERE_FACES, couple, actor, { heat: maxH });
    const times = eligible(TIME_FACES, couple, actor, { heat: maxH, minHeat: minTimeHeat });
    if (actions.length === 0 || wheres.length === 0 || times.length === 0) return null;

    // 1) Fast deterministic reroll loop
    for (let attempt = 0; attempt < 48; attempt++) {
      const act = actions[rng.int(actions.length)]!;
      const wh = wheres[rng.int(wheres.length)]!;
      const tm = times[rng.int(times.length)]!;
      if (!isValidCombo(act, wh, tm, couple, actor)) continue;
      if (attempt < 36 && recent.has(`${act.id}|${wh.id}`)) continue;
      const heat = Math.max(act.heat, wh.heat, tm.heat) as Heat;
      return { action: act, where: wh, time: tm, heat };
    }

    // 2) Exact enumeration fallback so tight limit sets still resolve deterministically
    const fresh: DiceRollResult[] = [];
    const anyValid: DiceRollResult[] = [];
    for (const act of actions) {
      for (const wh of wheres) {
        for (const tm of times) {
          if (!isValidCombo(act, wh, tm, couple, actor)) continue;
          const res: DiceRollResult = {
            action: act,
            where: wh,
            time: tm,
            heat: Math.max(act.heat, wh.heat, tm.heat) as Heat,
          };
          anyValid.push(res);
          if (!recent.has(`${act.id}|${wh.id}`)) fresh.push(res);
        }
      }
    }
    const pool = fresh.length > 0 ? fresh : anyValid;
    if (pool.length === 0) return null;
    return pool[rng.int(pool.length)]!;
  };

  // Longer times at higher heat: at heat 3 prefer >=20s/30s, at heat 4 prefer >=45s when available.
  const minTimeHeat: Heat = targetHeat >= 4 ? 2 : 1;
  const minActHeat: Heat = targetHeat >= 3 ? 2 : 1;

  // Attempt 1: targetHeat window with heat-appropriate actions & longer times
  const first = tryAtMaxHeat(targetHeat, minActHeat, minTimeHeat);
  if (first) return first;

  // Attempt 2: full [1..targetHeat]
  const second = tryAtMaxHeat(targetHeat, 1, 1);
  if (second) return second;

  // Attempt 3: expand up to couple.heat
  for (const h of heatOrder) {
    const res = tryAtMaxHeat(h, 1, 1);
    if (res) return res;
  }

  return null;
}

/** Format the final readable instruction sentence for a rolled (Action, Where, Time) combo. */
export function formatDiceSentence(
  action: ActionFace,
  where: WhereFace,
  time: TimeFace,
  couple: CoupleSetup,
  actor: 0 | 1,
): string {
  const wherePhrase = couple.apart ? where.phraseApart : where.phraseTogether;
  const raw = action.template.replace('{where}', wherePhrase).replace('{secs}', String(time.secs));
  return fill(raw, couple, actor);
}
