import { accessWeight, cardSecs, dirAllowed, eligible, fill, pickCard, type Card } from '../../couple/content';
import type { Body, CoupleSetup, Heat, LimitTag } from '../../couple/setup';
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

const t = (id: string, heat: Heat, secs: number, extra: Partial<Card> = {}): TimeFace => ({
  ...extra,
  id,
  heat,
  label: `${secs}s`,
  text: `${secs} seconds`,
  secs,
});

/** Body-specific where faces: returns the together variant (about {b}) and the apart variant (about you). */
const wBody = (
  id: string,
  label: string,
  part: string,
  body: Body,
  flags: { suckable?: boolean; torso?: boolean } = {},
): WhereFace[] => {
  const shared = {
    tags: ['nudity'] as LimitTag[],
    lickable: true,
    suckable: flags.suckable ?? true,
    massageable: true,
    belowWaist: !flags.torso,
  };
  const zone: WhereZone = flags.torso ? 'torso' : 'intimate';
  const together = part.replace(/\{x\}/g, '{b}').replace(/\{x:/g, '{b:');
  const apartPart = part.replace(/\{x\}'s/g, 'your').replace(/\{x:their\}/g, 'your').replace(/\{x:/g, '{a:');
  return [
    w(id, 4, label.replace(/\{x:/g, '{b:'), together, together, zone, { ...shared, body: { b: body }, where: 'together', ...(flags.torso ? {} : { needs: { b: ['feel-lower'] } }) }),
    w(`${id}-ap`, 4, label.replace(/\{x:/g, '{a:'), apartPart, apartPart, zone, { ...shared, body: { a: body }, where: 'apart', ...(flags.torso ? {} : { needs: { a: ['feel-lower'] } }) }),
  ];
};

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
    needs: { a: ['hands'] },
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
    needs: { a: ['hands'] },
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
    needs: { a: ['hands'] },
  }),
  a('act-ice', 2, 'Ice trace', 'Trace an ice cube lightly over {where} while kissing nearby skin for {secs} seconds.', ['upper', 'torso', 'lower'], {
    props: ['ice'],
    tags: ['temperature'],
    maxSecs: 45,
    where: 'together',
    needs: { a: ['hands'] },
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
    dir: { spanking: 'ab' },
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
    dir: { oral: 'ab' },
    needsLickable: true,
    minSecs: 20,
    where: 'together',
    needs: { b: ['feel-lower'] },
  }),
  a('act-deep-stroke', 4, 'Pleasure', 'Touch and pleasure {where} with steady, rhythmic strokes for {secs} seconds.', ['intimate'], {
    tags: ['nudity'],
    minSecs: 20,
    where: 'together',
    needs: { b: ['feel-lower'] },
  }),
  a('act-vibrator', 4, 'Vibrator', 'Hold the vibrator against {where} and watch {b} react for {secs} seconds.', ['torso', 'lower', 'intimate'], {
    props: ['vibrator'],
    tags: ['toys', 'nudity'],
    dir: { toys: 'ab' },
    maxSecs: 60,
    where: 'together',
    needs: { a: ['hands'], b: ['feel-lower'] },
  }),
  a('act-dirty-touch', 4, 'Talk dirty', 'Tell {b} explicitly what you love doing to {where} while touching {b:them} for {secs} seconds.', ['torso', 'lower', 'intimate'], {
    tags: ['dirty-talk'],
    dir: { 'dirty-talk': 'ab' },
    where: 'together',
  }),
  a('act-edge', 4, 'Edge', 'Tease {where} steadily right toward the edge without letting {b} finish for {secs} seconds.', ['intimate'], {
    tags: ['climax', 'nudity'],
    minSecs: 30,
    where: 'together',
    needs: { b: ['feel-lower'] },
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
    needs: { a: ['hands'] },
  }),

  // ---- Apart: Heat 3 (Steamy) ----
  a('act-apart-touch-slow', 3, 'Self-tease', 'Touch {where} slowly through or under your clothes while {b} listens for {secs} seconds.', ['torso', 'lower'], {
    minSecs: 20,
    where: 'apart',
  }),
  a('act-apart-dirty-talk', 3, 'Talk dirty', 'Describe explicitly to {b} how you want {b:them} to taste {where} for {secs} seconds.', ['upper', 'torso', 'lower', 'intimate'], {
    tags: ['dirty-talk', 'oral'],
    dir: { 'dirty-talk': 'ab', oral: 'talk' },
    where: 'apart',
  }),
  a('act-apart-bare-touch', 3, 'Bare touch', 'Touch your bare {where} slowly while {b} watches or listens for {secs} seconds.', ['upper', 'torso', 'lower', 'intimate'], {
    tags: ['nudity'],
    minSecs: 20,
    where: 'apart',
  }),
  a('act-apart-spank', 3, 'Spank', 'Give {where} a few playful smacks on mic or cam while {b} counts for {secs} seconds.', ['lower'], {
    tags: ['spanking'],
    dir: { spanking: 'talk' },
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
    needs: { a: ['hands'] },
  }),

  // ---- Apart: Heat 4 (Explicit) ----
  a('act-apart-pleasure', 4, 'Touch yourself', 'Pleasure {where} with steady, rhythmic strokes while {b} watches or listens for {secs} seconds.', ['intimate'], {
    tags: ['nudity'],
    minSecs: 20,
    where: 'apart',
    needs: { a: ['feel-lower'] },
  }),
  a('act-apart-cam-close', 4, 'Close-up cam', 'Show {b} a close-up of {where} on camera while you touch yourself for {secs} seconds.', ['torso', 'lower', 'intimate'], {
    tags: ['photos', 'nudity'],
    minSecs: 20,
    where: 'apart',
  }),
  a('act-apart-narrate', 4, 'Narrate', 'Describe in explicit detail what you are doing to {where} right now for {secs} seconds.', ['torso', 'lower', 'intimate'], {
    tags: ['dirty-talk'],
    dir: { 'dirty-talk': 'ab' },
    where: 'apart',
  }),
  a('act-apart-vibrator', 4, 'Vibrator', 'Use your vibrator on {where} while letting {b} watch or hear for {secs} seconds.', ['lower', 'intimate'], {
    props: ['vibrator'],
    tags: ['toys', 'nudity'],
    dir: { toys: 'talk' },
    maxSecs: 60,
    where: 'apart',
    needs: { a: ['hands', 'feel-lower'] },
  }),
  a('act-apart-edge', 4, 'Edge yourself', 'Tease {where} right up to the edge without finishing while {b} listens for {secs} seconds.', ['intimate'], {
    tags: ['climax', 'nudity'],
    minSecs: 30,
    where: 'apart',
    needs: { a: ['feel-lower'] },
  }),

  // ---- Together: Heat 1 (Sweet), more ----
  a('act-nuzzle', 1, 'Nuzzle', 'Nuzzle your nose and cheek against {where} for {secs} seconds.', ['face', 'upper', 'hands', 'torso', 'lower'], {
    where: 'together',
  }),
  a('act-cradle', 1, 'Cradle', 'Cradle {where} in both hands and just breathe together for {secs} seconds.', ['face', 'upper', 'hands', 'lower', 'feet'], {
    where: 'together',
  }),
  a('act-pecks', 1, 'Little pecks', 'Press quick, playful little kisses all over {where} for {secs} seconds.', ['face', 'upper', 'hands', 'torso', 'lower'], {
    mouth: true,
    where: 'together',
  }),
  a('act-smooth', 1, 'Smooth', 'Smooth your palm slowly back and forth over {where} for {secs} seconds.', ['upper', 'hands', 'torso', 'lower', 'feet'], {
    where: 'together',
  }),
  a('act-squeeze', 1, 'Gentle squeeze', 'Give {where} slow, affectionate squeezes for {secs} seconds.', ['upper', 'hands', 'torso', 'lower', 'feet'], {
    needsMassageable: true,
    where: 'together',
    needs: { a: ['hands'] },
  }),
  a('act-tickle', 1, 'Tickle', 'Tickle {where} lightly and see if you can get a giggle for {secs} seconds.', ['upper', 'hands', 'torso', 'lower', 'feet'], {
    maxSecs: 30,
    where: 'together',
  }),
  a('act-hum', 1, 'Hum against', 'Hum a favourite tune softly against {where} for {secs} seconds.', ['face', 'upper', 'hands', 'torso'], {
    maxSecs: 45,
    where: 'together',
  }),
  a('act-warm-palms', 1, 'Warm palms', 'Rub your palms together until warm, then rest them over {where} for {secs} seconds.', ['upper', 'hands', 'torso', 'lower', 'feet'], {
    where: 'together',
  }),
  a('act-praise-kiss', 1, 'Praise & kiss', 'Kiss {where} and tell {b} what you love most about it for {secs} seconds.', ['face', 'upper', 'hands', 'torso', 'lower', 'feet'], {
    mouth: true,
    where: 'together',
  }),
  a('act-write-note', 1, 'Love note', 'Slowly write a secret love note on {where} with one fingertip for {secs} seconds.', ['upper', 'hands', 'torso', 'lower'], {
    where: 'together',
  }),
  a('act-rest-cheek', 1, 'Rest & breathe', 'Rest your cheek against {where} and match {b:their} breathing for {secs} seconds.', ['upper', 'hands', 'torso', 'lower'], {
    where: 'together',
  }),
  a('act-brush-lips', 1, 'Lip brush', 'Brush your lips so lightly over {where} that it almost tickles for {secs} seconds.', ['face', 'upper', 'hands', 'torso', 'lower'], {
    mouth: true,
    where: 'together',
  }),

  // ---- Together: Heat 2 (Flirty), more ----
  a('act-knead', 2, 'Knead', 'Knead {where} with slow, firm thumbs for {secs} seconds.', ['upper', 'hands', 'torso', 'lower', 'feet'], {
    needsMassageable: true,
    minSecs: 20,
    where: 'together',
    needs: { a: ['hands'] },
  }),
  a('act-scratch', 2, 'Light scratch', 'Drag your fingernails lightly over {where} until the goosebumps rise for {secs} seconds.', ['upper', 'hands', 'torso', 'lower'], {
    where: 'together',
  }),
  a('act-kiss-pause', 2, 'Kiss & pause', 'Kiss {where}, pause for a heartbeat, then kiss it again for {secs} seconds.', ['face', 'upper', 'hands', 'torso', 'lower', 'feet'], {
    mouth: true,
    where: 'together',
  }),
  a('act-hum-skin', 2, 'Hum on skin', 'Hum low against {where} so {b} feels it vibrate for {secs} seconds.', ['face', 'upper', 'torso', 'lower'], {
    mouth: true,
    maxSecs: 30,
    where: 'together',
  }),
  a('act-hands-up-kiss', 2, 'Hands up', 'Hold {b:their} hands gently above {b:their} head and kiss {where} for {secs} seconds.', ['face', 'upper', 'torso'], {
    mouth: true,
    tags: ['dominance'],
    dir: { dominance: 'ab' },
    where: 'together',
    needs: { a: ['hands'] },
  }),
  a('act-through-fabric', 2, 'Through fabric', 'Kiss {where} right through {b:their} clothes, leaving warm breath behind, for {secs} seconds.', ['upper', 'torso', 'lower'], {
    mouth: true,
    where: 'together',
  }),
  a('act-thumb-circles', 2, 'Thumb circles', 'Draw slow, wide thumb circles over {where} for {secs} seconds.', ['upper', 'hands', 'torso', 'lower', 'feet'], {
    where: 'together',
  }),
  a('act-inhale', 2, 'Breathe in', 'Bury your face against {where} and breathe in {b:their} scent for {secs} seconds.', ['face', 'upper', 'torso', 'lower'], {
    where: 'together',
  }),
  a('act-pull-close', 2, 'Pull close', 'Pull {b} against you by {where} and hold {b:them} there while you kiss {b:their} lips for {secs} seconds.', ['upper', 'torso', 'lower'], {
    where: 'together',
    needs: { a: ['hands'] },
  }),
  a('act-hand-under', 2, 'Hand under', 'Slip one hand just under the clothing covering {where} and rest it there warmly for {secs} seconds.', ['upper', 'torso', 'lower'], {
    where: 'together',
  }),
  a('act-lip-drag', 2, 'Lip drag', 'Drag your bottom lip very slowly across {where} for {secs} seconds.', ['face', 'upper', 'hands', 'torso', 'lower'], {
    mouth: true,
    where: 'together',
  }),
  a('act-lash-kiss', 2, 'Butterfly kisses', 'Flutter your eyelashes against {where} in soft butterfly kisses for {secs} seconds.', ['face', 'upper', 'hands', 'torso'], {
    maxSecs: 45,
    where: 'together',
  }),
  a('act-press-release', 2, 'Press & release', 'Press your thumb into {where} slowly, hold, then release, again and again, for {secs} seconds.', ['upper', 'hands', 'torso', 'lower', 'feet'], {
    needsMassageable: true,
    where: 'together',
    needs: { a: ['hands'] },
  }),

  // ---- Together: Heat 3 (Steamy), more ----
  a('act-rock-against', 3, 'Rock against', 'Press close against {where} and rock slowly for {secs} seconds.', ['torso', 'lower'], {
    where: 'together',
  }),
  a('act-pin-kiss', 3, 'Pin & kiss', 'Pin {b:their} wrists lightly and kiss {where} for {secs} seconds.', ['face', 'upper', 'torso'], {
    mouth: true,
    tags: ['dominance', 'restraint'],
    dir: { dominance: 'ab', restraint: 'ab' },
    where: 'together',
    needs: { a: ['hands'] },
  }),
  a('act-love-bite', 3, 'Gentle bite', 'Bite {where} gently, then soothe it with a soft kiss, for {secs} seconds.', ['face', 'upper', 'hands', 'torso', 'lower'], {
    mouth: true,
    needsSuckable: true,
    maxSecs: 45,
    where: 'together',
  }),
  a('act-cup-squeeze', 3, 'Cup & squeeze', 'Cup {where} firmly in your hands and squeeze slowly for {secs} seconds.', ['upper', 'torso', 'lower'], {
    needsMassageable: true,
    where: 'together',
    needs: { a: ['hands'] },
  }),
  a('act-nail-trail', 3, 'Nail trail', 'Drag your nails slowly over {where} while kissing the skin beside it for {secs} seconds.', ['upper', 'torso', 'lower'], {
    mouth: true,
    where: 'together',
  }),
  a('act-skin-to-skin', 3, 'Skin to skin', 'Press your bare skin against {where} and glide slowly for {secs} seconds.', ['upper', 'torso', 'lower'], {
    tags: ['nudity'],
    where: 'together',
  }),
  a('act-moan-against', 3, 'Moan against', 'Moan low against {where} so {b} feels every vibration for {secs} seconds.', ['face', 'upper', 'torso'], {
    mouth: true,
    maxSecs: 45,
    where: 'together',
  }),
  a('act-flat-tongue', 3, 'Flat tongue', 'Drag the flat of your tongue slowly across {where} for {secs} seconds.', ['upper', 'torso', 'lower', 'intimate'], {
    mouth: true,
    needsLickable: true,
    where: 'together',
  }),
  a('act-rub-through', 3, 'Rub through', 'Rub and squeeze {where} through the fabric until {b} squirms for {secs} seconds.', ['torso', 'lower', 'intimate'], {
    where: 'together',
  }),
  a('act-whisper-wicked', 3, 'Whisper wicked', 'Whisper something wicked about {where} straight into {b:their} ear for {secs} seconds.', ['upper', 'torso', 'lower', 'intimate'], {
    tags: ['dirty-talk'],
    dir: { 'dirty-talk': 'ab' },
    maxSecs: 45,
    where: 'together',
  }),
  a('act-hold-in-place', 3, 'Hold in place', 'Hold {b} firmly in place by {where} while you kiss {b:their} mouth for {secs} seconds.', ['torso', 'lower'], {
    tags: ['dominance'],
    dir: { dominance: 'ab' },
    where: 'together',
    needs: { a: ['hands'] },
  }),
  a('act-kiss-all-the-way', 3, 'Kiss all the way', 'Kiss slowly all the way along {where}, never rushing, for {secs} seconds.', ['upper', 'torso', 'lower', 'feet'], {
    mouth: true,
    minSecs: 20,
    where: 'together',
  }),
  a('act-hover', 3, 'Hover', 'Hover your mouth an inch from {where} and breathe, never quite touching, for {secs} seconds.', ['torso', 'lower', 'intimate'], {
    mouth: true,
    tags: ['temperature'],
    where: 'together',
  }),
  a('act-take-control', 3, 'Take control', 'Roll {b} over and take charge, tracing {where} with your hands, then your lips, for {secs} seconds.', ['torso', 'lower'], {
    mouth: true,
    tags: ['dominance'],
    dir: { dominance: 'ab' },
    minSecs: 20,
    where: 'together',
    needs: { a: ['hands'], b: ['roll'] },
  }),

  // ---- Together: Heat 4 (Explicit), more ----
  a('act-straddle-grind', 4, 'Straddle', 'Straddle {b} bare and grind slowly against {where} for {secs} seconds.', ['lower', 'intimate'], {
    tags: ['nudity'],
    minSecs: 20,
    where: 'together',
    needs: { a: ['straddle'] },
  }),
  a('act-slow-fingers', 4, 'Slow fingers', 'Slide your fingers slowly over and around {where}, finding what makes {b} shudder, for {secs} seconds.', ['torso', 'lower', 'intimate'], {
    tags: ['nudity'],
    minSecs: 20,
    where: 'together',
  }),
  a('act-long-licks', 4, 'Long licks', 'Run long, slow strokes of your tongue over {where} for {secs} seconds.', ['lower', 'intimate'], {
    mouth: true,
    tags: ['oral', 'nudity'],
    dir: { oral: 'ab' },
    needsLickable: true,
    minSecs: 20,
    where: 'together',
    needs: { b: ['feel-lower'] },
  }),
  a('act-soft-suck', 4, 'Soft suck', 'Take {where} gently into your mouth and suck softly for {secs} seconds.', ['intimate'], {
    mouth: true,
    tags: ['oral', 'nudity'],
    dir: { oral: 'ab' },
    needsSuckable: true,
    minSecs: 20,
    where: 'together',
    needs: { b: ['feel-lower'] },
  }),
  a('act-spank-rub', 4, 'Spank & rub', 'Alternate firm spanks and slow, soothing rubs on {where} for {secs} seconds.', ['lower'], {
    tags: ['spanking', 'nudity'],
    dir: { spanking: 'ab' },
    needsSpankable: true,
    maxSecs: 45,
    where: 'together',
  }),
  a('act-ask-obey', 4, 'Ask & obey', 'Ask {b} in a low voice exactly how {b:they} want {where} touched, then do just that for {secs} seconds.', ['torso', 'lower', 'intimate'], {
    tags: ['dirty-talk', 'nudity'],
    dir: { 'dirty-talk': 'ab' },
    where: 'together',
  }),
  a('act-grip-guide', 4, 'Grip & guide', 'Grip {b:their} hips and guide {b:them} slowly against your hand on {where} for {secs} seconds.', ['lower', 'intimate'], {
    tags: ['dominance', 'nudity'],
    dir: { dominance: 'ab' },
    where: 'together',
    needs: { a: ['hands'], b: ['feel-lower'] },
  }),
  a('act-both-hands', 4, 'Both hands', 'Use both hands on {where} at once, one soft and one firm, for {secs} seconds.', ['torso', 'lower', 'intimate'], {
    tags: ['nudity'],
    where: 'together',
    needs: { a: ['hands'], b: ['feel-lower'] },
  }),
  a('act-kiss-and-touch', 4, 'Kiss & touch', 'Kiss {b:their} mouth deeply while one hand explores {where} for {secs} seconds.', ['torso', 'lower', 'intimate'], {
    tags: ['nudity'],
    where: 'together',
  }),
  a('act-stop-start', 4, 'Stop & start', 'Touch {where} until {b} gasps, stop for five seconds, then start again for {secs} seconds.', ['lower', 'intimate'], {
    tags: ['climax', 'nudity'],
    minSecs: 30,
    where: 'together',
    needs: { b: ['feel-lower'] },
  }),
  a('act-hum-lick', 4, 'Hum & lick', 'Lick {where} while humming so {b} feels the vibration for {secs} seconds.', ['lower', 'intimate'], {
    mouth: true,
    tags: ['oral', 'nudity'],
    dir: { oral: 'ab' },
    needsLickable: true,
    maxSecs: 60,
    where: 'together',
    needs: { b: ['feel-lower'] },
  }),
  a('act-lap-stroke', 4, 'On your lap', 'Pull {b} onto your lap, bare skin to skin, and stroke {where} between kisses for {secs} seconds.', ['torso', 'lower', 'intimate'], {
    tags: ['nudity'],
    where: 'together',
    needs: { a: ['carry'], b: ['straddle'] },
  }),
  a('act-praise-stroke', 4, 'Praise', 'Tell {b} aloud how good {where} feels under your hands while you stroke it for {secs} seconds.', ['torso', 'lower', 'intimate'], {
    tags: ['dirty-talk', 'nudity'],
    dir: { 'dirty-talk': 'ab' },
    where: 'together',
  }),

  // ---- Apart: Heat 1 (Sweet), more ----
  a('act-apart-kiss-memory', 1, 'Kiss memory', 'Tell {b} how it feels when {b:they} kiss {where}, as slowly as you can, for {secs} seconds.', ['face', 'upper', 'hands', 'torso'], {
    where: 'apart',
  }),
  a('act-apart-self-hug', 1, 'Self hug', 'Wrap your own arms around yourself, imagine {b}, and rest a hand on {where} for {secs} seconds.', ['face', 'upper', 'hands', 'torso'], {
    where: 'apart',
  }),
  a('act-apart-warm-hands', 1, 'Warm hands', 'Warm your hands, rest them over {where}, and tell {b} how it feels for {secs} seconds.', ['face', 'upper', 'hands', 'torso', 'lower'], {
    where: 'apart',
  }),
  a('act-apart-remember', 1, 'Remember', 'Touch {where} and tell {b} about a time {b:they} touched you there that still makes you smile, for {secs} seconds.', ['face', 'upper', 'hands', 'torso', 'lower'], {
    where: 'apart',
  }),
  a('act-apart-hum', 1, 'Hum for you', 'Hum {b} a little tune while you stroke {where} for {secs} seconds.', ['face', 'upper', 'hands', 'torso'], {
    maxSecs: 45,
    where: 'apart',
  }),
  a('act-apart-breath-sync', 1, 'Breathe together', 'Breathe slowly in time with {b} on the call while resting a hand on {where} for {secs} seconds.', ['face', 'upper', 'hands', 'torso'], {
    where: 'apart',
  }),
  a('act-apart-write-name', 1, 'Write a name', "Write {b}'s name slowly on {where} with one fingertip for {secs} seconds.", ['upper', 'hands', 'torso', 'lower'], {
    where: 'apart',
  }),
  a('act-apart-like-best', 1, 'Like best', 'Tell {b} what you like best about {where}, then let {b} add one thing, for {secs} seconds.', ['face', 'upper', 'hands', 'torso', 'lower'], {
    where: 'apart',
  }),
  a('act-apart-eyes-closed', 1, 'Eyes closed', 'Close your eyes, hold {where} lightly, and tell {b} one soft thing you are imagining for {secs} seconds.', ['face', 'upper', 'hands', 'torso', 'lower'], {
    where: 'apart',
  }),

  // ---- Apart: Heat 2 (Flirty), more ----
  a('act-apart-wish-hand', 2, 'Wish hand', 'Run your hand along {where} the way you wish {b} would, and describe it, for {secs} seconds.', ['face', 'upper', 'hands', 'torso', 'lower'], {
    where: 'apart',
  }),
  a('act-apart-sigh', 2, 'Sigh', 'Sigh softly into the mic while you stroke {where} for {secs} seconds.', ['face', 'upper', 'hands', 'torso', 'lower'], {
    where: 'apart',
  }),
  a('act-apart-lip-bite', 2, 'Lip bite', 'Bite your lip, hold the camera gaze, and touch {where} slowly for {secs} seconds.', ['face', 'upper', 'hands', 'torso'], {
    tags: ['photos'],
    where: 'apart',
  }),
  a('act-apart-last-time', 2, 'Last time', 'Tell {b} about the last time {b:their} hands found {where}, in as much detail as you can, for {secs} seconds.', ['face', 'upper', 'hands', 'torso', 'lower'], {
    where: 'apart',
  }),
  a('act-apart-guided', 2, 'Guided touch', 'Ask {b} how to touch {where} and obey every word for {secs} seconds.', ['face', 'upper', 'hands', 'torso', 'lower'], {
    tags: ['dominance'],
    dir: { dominance: 'ba' },
    where: 'apart',
  }),
  a('act-apart-flat-palm', 2, 'Flat palm', 'Press your whole palm flat over {where} and tell {b} how warm it feels for {secs} seconds.', ['upper', 'hands', 'torso', 'lower'], {
    where: 'apart',
  }),
  a('act-apart-nails', 2, 'Nails on mic', 'Drag your nails lightly over {where} so {b} can hear it on the mic for {secs} seconds.', ['upper', 'hands', 'torso', 'lower'], {
    where: 'apart',
  }),
  a('act-apart-narrate-kiss', 2, 'Narrate a kiss', 'Slowly narrate what {b} would find if {b:they} kissed {where} right now for {secs} seconds.', ['face', 'upper', 'hands', 'torso', 'lower'], {
    where: 'apart',
  }),
  a('act-apart-through-clothes', 2, 'Through clothes', 'Rub {where} slowly through your clothes while {b} watches or listens for {secs} seconds.', ['upper', 'torso', 'lower'], {
    where: 'apart',
  }),
  a('act-apart-countdown', 2, 'Countdown', 'Count down slowly from ten while you stroke {where}, then start over, for {secs} seconds.', ['face', 'upper', 'hands', 'torso', 'lower'], {
    where: 'apart',
  }),

  // ---- Apart: Heat 3 (Steamy), more ----
  a('act-apart-breath-moan', 3, 'Breath & moan', 'Let {b} hear every breath and moan as you touch {where} for {secs} seconds.', ['upper', 'torso', 'lower', 'intimate'], {
    where: 'apart',
  }),
  a('act-apart-instruct', 3, 'Instruct', 'Tell {b} exactly how to move {b:their} own hand, while you stroke {where}, for {secs} seconds.', ['upper', 'torso', 'lower'], {
    tags: ['dominance'],
    dir: { dominance: 'ab' },
    where: 'apart',
  }),
  a('act-apart-pillow-rock', 3, 'Pillow rock', 'Rock slowly against a pillow while your free hand grips {where} for {secs} seconds.', ['torso', 'lower'], {
    where: 'apart',
  }),
  a('act-apart-hand-under', 3, 'Hand under', 'Slide a hand under your clothes onto {where} and keep it there while you talk to {b} for {secs} seconds.', ['torso', 'lower', 'intimate'], {
    where: 'apart',
  }),
  a('act-apart-peel-layer', 3, 'Peel a layer', 'Peel off one layer and show {b} {where} bare on camera for {secs} seconds.', ['upper', 'torso', 'lower'], {
    tags: ['nudity', 'photos'],
    where: 'apart',
    needs: { a: ['hands'] },
  }),
  a('act-apart-mouth-fantasy', 3, 'Kiss-down fantasy', 'Describe how you would kiss your way down {b:their} body toward {b:their} hips while you touch {where}, for {secs} seconds.', ['upper', 'torso', 'lower'], {
    tags: ['dirty-talk', 'oral'],
    dir: { 'dirty-talk': 'ab', oral: 'talk' },
    where: 'apart',
  }),
  a('act-apart-squeeze-count', 3, 'Squeeze & count', 'Squeeze and rub {where} firmly while {b} counts out loud for {secs} seconds.', ['upper', 'torso', 'lower'], {
    needsMassageable: true,
    where: 'apart',
    needs: { a: ['hands'] },
  }),
  a('act-apart-camera-slide', 3, 'Camera slide', 'Angle the camera so {b} can see you slowly slide a hand over {where} for {secs} seconds.', ['upper', 'torso', 'lower'], {
    tags: ['photos'],
    where: 'apart',
  }),
  a('act-apart-breathless', 3, 'Breathless', 'Touch {where} until your breath audibly changes, then tell {b} what you feel, for {secs} seconds.', ['upper', 'torso', 'lower', 'intimate'], {
    where: 'apart',
  }),
  a('act-apart-one-word', 3, 'One-word orders', "Obey {b}'s one-word commands (slower, harder, stop) on {where} for {secs} seconds.", ['upper', 'torso', 'lower'], {
    tags: ['dominance'],
    dir: { dominance: 'ba' },
    where: 'apart',
  }),

  // ---- Apart: Heat 4 (Explicit), more ----
  a('act-apart-both-hands', 4, 'Both hands', 'Use both hands on {where} while {b} counts your breaths for {secs} seconds.', ['torso', 'lower', 'intimate'], {
    tags: ['nudity'],
    where: 'apart',
    needs: { a: ['hands'] },
  }),
  a('act-apart-beg', 4, 'Beg a little', 'Tell {b} what you need while you stroke {where}, begging a little if you want to, for {secs} seconds.', ['torso', 'lower', 'intimate'], {
    tags: ['dirty-talk', 'nudity'],
    dir: { 'dirty-talk': 'ab' },
    where: 'apart',
  }),
  a('act-apart-slow-start', 4, 'Slow start', 'Start impossibly slowly on {where}, speeding up only when {b} says so, for {secs} seconds.', ['torso', 'lower', 'intimate'], {
    tags: ['dominance', 'nudity'],
    dir: { dominance: 'ba' },
    minSecs: 30,
    where: 'apart',
  }),
  a('act-apart-say-name', 4, 'Say my name', "Say {b}'s name every time you touch {where} for {secs} seconds.", ['torso', 'lower', 'intimate'], {
    tags: ['nudity'],
    where: 'apart',
  }),
  a('act-apart-show-tell', 4, 'Show & tell', 'Show {b} what you do to {where} when you are alone, and explain every move, for {secs} seconds.', ['torso', 'lower', 'intimate'], {
    tags: ['photos', 'nudity'],
    minSecs: 20,
    where: 'apart',
  }),
  a('act-apart-pillow-grind', 4, 'Pillow grind', 'Grind against a pillow while one hand works {where} for {secs} seconds.', ['lower', 'intimate'], {
    tags: ['nudity'],
    where: 'apart',
    needs: { a: ['feel-lower'] },
  }),
  a('act-apart-stop-start', 4, 'Stop & start', 'Touch {where} until you are close, stop for five seconds, then start again for {secs} seconds.', ['lower', 'intimate'], {
    tags: ['climax', 'nudity'],
    minSecs: 30,
    where: 'apart',
    needs: { a: ['feel-lower'] },
  }),
  a('act-apart-mouth-wish', 4, 'Mouth wish', 'Describe exactly what you would do with your mouth to {b} if {b:they} were here while you stroke {where}, for {secs} seconds.', ['torso', 'lower', 'intimate'], {
    tags: ['dirty-talk', 'oral', 'nudity'],
    dir: { 'dirty-talk': 'ab', oral: 'talk' },
    where: 'apart',
  }),
  a('act-apart-follow-voice', 4, 'Follow my voice', "Follow {b}'s voice (faster, slower, harder, softer) as you touch {where} for {secs} seconds.", ['torso', 'lower', 'intimate'], {
    tags: ['dominance', 'nudity'],
    dir: { dominance: 'ba' },
    where: 'apart',
  }),
  a('act-apart-watch-self', 4, 'Watch yourself', 'Watch yourself in a mirror or on screen while you touch {where}, describing what you see to {b}, for {secs} seconds.', ['torso', 'lower', 'intimate'], {
    tags: ['nudity'],
    where: 'apart',
  }),

  // ---- Access-specific actions (shown only when the matching partner has that access need) ----
  a('act-seat-kiss', 1, 'Seat-height kiss', 'Bring your mouth down or up to {b:their} height and kiss {where} slowly for {secs} seconds.', ['face', 'upper', 'hands', 'torso'], {
    forAccess: { b: 'mobility' },
    mouth: true,
    where: 'together',
  }),
  a('act-warm-breath', 1, 'Warm breath', 'Breathe warm air and brush your lips over {where} while {b} says which spots feel strongest, for {secs} seconds.', ['face', 'upper', 'hands', 'torso'], {
    forAccess: { b: 'sensation' },
    mouth: true,
    tags: ['temperature'],
    where: 'together',
  }),
  a('act-lips-only', 1, 'Lips only', 'Use only your lips and cheek to trace {where} while {b} lies back and does nothing for {secs} seconds.', ['face', 'upper', 'hands', 'torso'], {
    forAccess: { b: 'hands' },
    mouth: true,
    where: 'together',
  }),
  a('act-rest-breathe', 1, 'Rest & breathe', 'Rest a hand on {where}, breathe together, and do nothing else until the {secs} seconds are up.', ['face', 'upper', 'hands', 'torso', 'lower'], {
    forAccess: { b: 'stamina' },
    maxSecs: 45,
    where: 'together',
  }),
  a('act-feel-zone', 1, 'Feel it', 'Touch {where} lightly and tell {b} exactly what you feel, and how much, for {secs} seconds.', ['face', 'upper', 'hands', 'torso'], {
    forAccess: { a: 'sensation' },
    where: 'apart',
  }),
  a('act-apart-seat-tease', 2, 'From my seat', 'From your chair or bed, touch {where} slowly while {b} watches or listens for {secs} seconds.', ['face', 'upper', 'hands', 'torso'], {
    forAccess: { a: 'mobility' },
    where: 'apart',
  }),
  a('act-guide-hand', 2, 'Tell me how', 'Tell {b} how to touch {where} in your own words, slowly, one instruction at a time, for {secs} seconds.', ['face', 'upper', 'hands', 'torso', 'lower'], {
    forAccess: { a: 'hands' },
    tags: ['dominance'],
    dir: { dominance: 'ba' },
    where: 'together',
  }),
  a('act-name-feels', 2, 'Name it', 'Touch {where} lightly and ask {b} to name what {b:they} feel: warm, cool, tingle, or pressure, for {secs} seconds.', ['face', 'upper', 'hands', 'torso'], {
    forAccess: { b: 'sensation' },
    where: 'together',
  }),
  a('act-breath-temp', 2, 'Warm and cool', 'Have {b} breathe warm, then cool, air over {where} while you say which you feel most, for {secs} seconds.', ['face', 'upper', 'hands', 'torso'], {
    forAccess: { a: 'sensation' },
    tags: ['temperature'],
    where: 'together',
  }),
  a('act-pillow-prop', 2, 'Pillow prop', 'Prop yourself on pillows and let {b} kiss and touch {where} slowly, with a pause every ten seconds, for {secs} seconds.', ['face', 'upper', 'hands', 'torso', 'lower'], {
    forAccess: { a: 'stamina' },
    maxSecs: 45,
    where: 'together',
  }),
  a('act-apart-slow-breath', 2, 'Slow breath', 'Lie back, rest a hand on {where}, and breathe slowly with {b} for {secs} seconds.', ['face', 'upper', 'hands', 'torso'], {
    forAccess: { a: 'stamina' },
    maxSecs: 45,
    where: 'apart',
  }),
  a('act-brake-straddle', 3, 'Brake & straddle', 'With the chair braked, straddle {b:their} lap and kiss {where} slowly for {secs} seconds.', ['face', 'upper', 'torso'], {
    forAccess: { b: 'mobility' },
    mouth: true,
    needs: { a: ['straddle'] },
    where: 'together',
  }),
  a('act-lap-welcome', 3, 'Welcome to my lap', 'Brake your chair, pull {b} onto your lap, and kiss {where} while you hold {b:them} close for {secs} seconds.', ['face', 'upper', 'torso'], {
    forAccess: { a: 'mobility' },
    mouth: true,
    needs: { b: ['straddle'] },
    where: 'together',
  }),
  a('act-kneel-at-seat', 3, 'Kneel at the seat', 'Kneel in front of {b:their} seat and kiss and nuzzle {where} for {secs} seconds.', ['upper', 'torso', 'lower'], {
    forAccess: { b: 'mobility' },
    mouth: true,
    needs: { a: ['kneel'] },
    where: 'together',
  }),
  a('act-side-lying', 3, 'Side by side', 'Lie side by side with pillows under {b:their} hips and knees, and kiss and touch {where} slowly for {secs} seconds.', ['upper', 'torso', 'lower'], {
    forAccess: { b: 'mobility' },
    where: 'together',
  }),
  a('act-thigh-press', 3, 'Press & rock', 'Press close and rock slowly against {where}, clothes or bare skin between you, for {secs} seconds.', ['torso', 'lower'], {
    forAccess: { b: 'noPenetration' },
    tags: ['nudity'],
    where: 'together',
  }),
  a('act-apart-chair-tease', 3, 'Camera on the seat', 'Angle the camera at you seated and touch {where} slowly through your clothes while {b} watches for {secs} seconds.', ['upper', 'torso', 'lower'], {
    forAccess: { a: 'mobility' },
    tags: ['photos'],
    where: 'apart',
  }),
  a('act-apart-feel-above', 3, 'Say what you feel', 'Touch {where} slowly and tell {b} each sensation in exact words, for {secs} seconds.', ['face', 'upper', 'torso'], {
    forAccess: { a: 'sensation' },
    where: 'apart',
  }),
  a('act-apart-voice-wish', 3, 'Say it for me', 'Describe to {b} exactly how you want {b:their} mouth on {where}, in your own words, for {secs} seconds.', ['upper', 'torso', 'lower'], {
    forAccess: { a: 'hands' },
    tags: ['dirty-talk', 'oral'],
    dir: { 'dirty-talk': 'ab', oral: 'talk' },
    where: 'apart',
  }),
  a('act-outer-tease', 4, 'Outside only', 'Tease {where} with fingertips, lips, and tongue, strictly outside and never in, for {secs} seconds.', ['lower', 'intimate'], {
    forAccess: { b: 'noPenetration' },
    mouth: true,
    tags: ['oral', 'nudity'],
    dir: { oral: 'ab' },
    needsLickable: true,
    needs: { b: ['feel-lower'] },
    minSecs: 20,
    where: 'together',
  }),
  a('act-voice-toy', 4, 'Voice-led toy', 'Run a vibrator over {where} and let {b} set the pace by voice alone, no hands needed, for {secs} seconds.', ['torso', 'lower', 'intimate'], {
    forAccess: { b: 'hands' },
    props: ['vibrator'],
    tags: ['toys', 'nudity'],
    dir: { toys: 'ab' },
    needs: { a: ['hands'], b: ['feel-lower'] },
    maxSecs: 60,
    where: 'together',
  }),
  a('act-frottage', 4, 'Grind skin to skin', 'Rub slowly against {where} with your hips, bare skin on skin, kissing as you go, for {secs} seconds.', ['lower', 'intimate'], {
    forAccess: { a: 'noPenetration' },
    tags: ['nudity'],
    minSecs: 20,
    where: 'together',
  }),
  a('act-apart-outer', 4, 'Outside only', 'Stroke {where} slowly, strictly outside, while telling {b} what you want, for {secs} seconds.', ['lower', 'intimate'], {
    forAccess: { a: 'noPenetration' },
    tags: ['nudity', 'dirty-talk'],
    dir: { 'dirty-talk': 'ab' },
    needs: { a: ['feel-lower'] },
    where: 'apart',
  }),
  a('act-apart-hands-free', 4, 'Hands-free toy', 'Let a hands-free or app-controlled toy rest against {where} while {b} narrates what comes next, for {secs} seconds.', ['lower', 'intimate'], {
    forAccess: { a: 'hands' },
    props: ['vibrator'],
    tags: ['toys', 'nudity'],
    dir: { toys: 'talk' },
    needs: { a: ['feel-lower'] },
    maxSecs: 60,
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
    needs: { b: ['feel-lower'] }, // receiver; rollDice flips this to the actor when apart
    belowWaist: true,
    lickable: true,
    suckable: true,
    massageable: true,
  }),
  w('wh-bum', 3, 'Bum', "{b}'s bum", 'your bum', 'lower', {
    needs: { b: ['roll'] }, // reachable face-down; the apart variant below needs nothing
    where: 'together',
    belowWaist: true,
    lickable: true,
    massageable: true,
    spankable: true,
  }),
  w('wh-bum-ap', 3, 'Bum', "{b}'s bum", 'your bum', 'lower', {
    where: 'apart',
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

  // ---- Heat 1 (Sweet), more ----
  w('wh-forehead', 1, 'Forehead', "{b}'s forehead", 'your forehead', 'face'),
  w('wh-nose', 1, 'Nose tip', "the tip of {b}'s nose", 'the tip of your nose', 'face'),
  w('wh-jaw', 1, 'Jawline', "{b}'s jawline", 'your jawline', 'face', { lickable: true }),
  w('wh-temples', 1, 'Temples', "{b}'s temples", 'your temples', 'face', { massageable: true }),
  w('wh-hair', 1, 'Hair', "{b}'s hair", 'your hair', 'face', { massageable: true }),
  w('wh-palms', 1, 'Palms', "{b}'s palms", 'your palms', 'hands', { lickable: true, massageable: true }),
  w('wh-forearms', 1, 'Forearms', "{b}'s forearms", 'your forearms', 'hands', { lickable: true, massageable: true }),
  w('wh-nape', 1, 'Nape', "the nape of {b}'s neck", 'the nape of your neck', 'upper', { lickable: true, suckable: true, massageable: true }),
  w('wh-shoulder-blades', 1, 'Shoulder blades', "{b}'s shoulder blades", 'your shoulder blades', 'upper', { massageable: true }),
  w('wh-upper-arms', 1, 'Upper arms', "{b}'s upper arms", 'your upper arms', 'upper', { massageable: true }),
  w('wh-calves', 1, 'Calves', "{b}'s calves", 'your calves', 'lower', { belowWaist: true, massageable: true }),
  w('wh-ankles', 1, 'Ankles', "{b}'s ankles", 'your ankles', 'feet', { belowWaist: true, lickable: true, massageable: true }),
  w('wh-behind-knees', 1, 'Behind the knees', "the backs of {b}'s knees", 'the backs of your knees', 'lower', { belowWaist: true, lickable: true }),

  // ---- Heat 2 (Flirty), more ----
  w('wh-ribs', 2, 'Ribs', "{b}'s ribs", 'your ribs', 'torso', { massageable: true }),
  w('wh-navel', 2, 'Belly button', "{b}'s belly button", 'your belly button', 'torso', { lickable: true }),
  w('wh-waist', 2, 'Waist', "{b}'s waist", 'your waist', 'torso', { massageable: true }),
  w('wh-spine', 2, 'Spine', 'the length of {b}\'s spine', 'the length of your spine', 'torso', { lickable: true, massageable: true }),
  w('wh-hip-bones', 2, 'Hip bones', "{b}'s hip bones", 'your hip bones', 'lower', { belowWaist: true, lickable: true }),
  w('wh-back-thighs', 2, 'Back of thighs', "the backs of {b}'s thighs", 'the backs of your thighs', 'lower', {
    belowWaist: true,
    lickable: true,
    massageable: true,
    spankable: true,
  }),
  w('wh-bum-clothed', 2, 'Bum, clothed', "{b}'s bum through {b:their} clothes", 'your bum through your clothes', 'lower', {
    belowWaist: true,
    massageable: true,
    spankable: true,
  }),
  w('wh-toes', 2, 'Toes', "{b}'s toes", 'your toes', 'feet', { belowWaist: true, lickable: true, suckable: true }),
  w('wh-soles', 2, 'Soles', "the soles of {b}'s feet", 'the soles of your feet', 'feet', { belowWaist: true, massageable: true }),
  w('wh-inner-arms', 2, 'Inner arms', "{b}'s inner arms", 'your inner arms', 'hands', { lickable: true, massageable: true }),
  w('wh-under-chin', 2, 'Under the chin', "the soft skin under {b}'s chin", 'the soft skin under your chin', 'face', { lickable: true }),
  w('wh-upper-chest', 2, 'Upper chest', "the top of {b}'s chest", 'the top of your chest', 'upper', { lickable: true, massageable: true }),
  w('wh-chest-curve', 2, 'Curve of {b:chest}', "the top curve of {b}'s {b:chest}", "the top curve of your {a:chest}", 'torso', {
    body: { b: 'vulva' },
    where: 'together',
    lickable: true,
    massageable: true,
  }),
  w('wh-chest-curve-ap', 2, 'Curve of {a:chest}', "the top curve of {b}'s {b:chest}", "the top curve of your {a:chest}", 'torso', {
    body: { a: 'vulva' },
    where: 'apart',
    lickable: true,
    massageable: true,
  }),

  // ---- Heat 3 (Steamy), more ----
  w('wh-belly-low', 3, 'Lower belly', "{b}'s bare lower belly", 'your bare lower belly', 'torso', { tags: ['nudity'], lickable: true, suckable: true, massageable: true }),
  w('wh-hips-bare', 3, 'Bare hips', "{b}'s bare hips", 'your bare hips', 'lower', { tags: ['nudity'], belowWaist: true, lickable: true, massageable: true }),
  w('wh-spine-bare', 3, 'Bare spine', "{b}'s bare spine", 'your bare spine', 'torso', { tags: ['nudity'], lickable: true, massageable: true }),
  w('wh-blades-bare', 3, 'Bare back', "{b}'s bare shoulders and back", 'your bare shoulders and back', 'upper', {
    tags: ['nudity'],
    lickable: true,
    suckable: true,
    massageable: true,
  }),
  w('wh-thigh-backs-bare', 3, 'Bare back thighs', "the backs of {b}'s bare thighs", 'the backs of your bare thighs', 'lower', {
    tags: ['nudity'],
    belowWaist: true,
    lickable: true,
    massageable: true,
    spankable: true,
  }),
  w('wh-ribs-bare', 3, 'Bare ribs', "{b}'s bare ribs and sides", 'your bare ribs and sides', 'torso', { tags: ['nudity'], lickable: true, massageable: true }),
  w('wh-small-back-bare', 3, 'Small of back', "the bare small of {b}'s back", 'the bare small of your back', 'torso', {
    tags: ['nudity'],
    lickable: true,
    massageable: true,
  }),
  w('wh-undies-front', 3, 'Front of undies', "the front of {b}'s underwear", 'the front of your underwear', 'intimate', {
    belowWaist: true,
    lickable: true,
    massageable: true,
  }),
  w('wh-undies-seat', 3, 'Seat of undies', "{b}'s bum through {b:their} underwear", 'your bum through your underwear', 'lower', {
    belowWaist: true,
    lickable: true,
    massageable: true,
    spankable: true,
  }),
  w('wh-thigh-tops', 3, 'Top of thighs', "the very top of {b}'s thighs", 'the very top of your thighs', 'lower', {
    belowWaist: true,
    lickable: true,
    suckable: true,
    massageable: true,
  }),
  w('wh-waistband', 3, 'Waistband line', "the skin just above {b}'s waistband", 'the skin just above your waistband', 'lower', {
    belowWaist: true,
    lickable: true,
    suckable: true,
    massageable: true,
  }),
  w('wh-hip-crease', 3, 'Hip crease', "the crease where {b}'s thigh meets {b:their} hip", 'the crease where your thigh meets your hip', 'lower', {
    belowWaist: true,
    lickable: true,
    suckable: true,
  }),
  w('wh-underarm-side', 3, 'Side & underarm', "{b}'s bare side, just under the arm", 'your bare side, just under the arm', 'upper', {
    tags: ['nudity'],
    lickable: true,
  }),
  w('wh-chest-bare-p', 3, 'Bare chest', "{b}'s bare chest", 'your bare chest', 'torso', {
    body: { b: 'penis' },
    where: 'together',
    tags: ['nudity'],
    lickable: true,
    suckable: true,
    massageable: true,
  }),
  w('wh-chest-bare-p-ap', 3, 'Bare chest', "{b}'s bare chest", 'your bare chest', 'torso', {
    body: { a: 'penis' },
    where: 'apart',
    tags: ['nudity'],
    lickable: true,
    suckable: true,
    massageable: true,
  }),

  // ---- Heat 4 (Explicit), more ----
  w('wh4-bum-bare', 4, 'Bare bum', "{b}'s bare bum", 'your bare bum', 'lower', {
    tags: ['nudity'],
    belowWaist: true,
    lickable: true,
    suckable: true,
    massageable: true,
    spankable: true,
  }),
  w('wh4-bum-crease', 4, 'Bum crease', "the crease of {b}'s bum", "the crease of {b}'s bum", 'lower', {
    tags: ['nudity', 'anal'],
    dir: { anal: 'ab' },
    belowWaist: true,
    lickable: true,
    massageable: true,
    where: 'together',
  }),
  // Apart: the actor touches their own body, so anal is talk-level (neither partner may be 'none').
  w('wh4-bum-crease-ap', 4, 'Bum crease', 'the crease of your bum', 'the crease of your bum', 'lower', {
    tags: ['nudity', 'anal'],
    dir: { anal: 'talk' },
    belowWaist: true,
    lickable: true,
    massageable: true,
    where: 'apart',
  }),
  w('wh4-thigh-crease', 4, 'Thigh crease', "the crease at the very top of {b}'s inner thighs", 'the crease at the very top of your inner thighs', 'intimate', {
    tags: ['nudity'],
    belowWaist: true,
    lickable: true,
    suckable: true,
    massageable: true,
  }),
  w('wh4-between-thighs', 4, 'Between thighs', "the bare skin between {b}'s thighs", 'the bare skin between your thighs', 'intimate', {
    tags: ['nudity'],
    belowWaist: true,
    lickable: true,
    massageable: true,
  }),
  w('wh4-perineum', 4, 'The in-between', "the sensitive spot between {b}'s legs, behind the {b:genitals}", "the sensitive spot between {b}'s legs, behind the {b:genitals}", 'intimate', {
    tags: ['nudity', 'anal'],
    dir: { anal: 'ab' },
    belowWaist: true,
    lickable: true,
    massageable: true,
    where: 'together',
  }),
  // Apart: the actor touches their own body, so anal is talk-level (neither partner may be 'none').
  w('wh4-perineum-ap', 4, 'The in-between', 'the sensitive spot between your legs, behind your {a:genitals}', 'the sensitive spot between your legs, behind your {a:genitals}', 'intimate', {
    tags: ['nudity', 'anal'],
    dir: { anal: 'talk' },
    belowWaist: true,
    lickable: true,
    massageable: true,
    where: 'apart',
  }),
  w('wh4-mound-belly', 4, 'Just above', "the bare skin just above {b}'s {b:genitals}", 'the bare skin just above your {a:genitals}', 'intimate', {
    tags: ['nudity'],
    belowWaist: true,
    lickable: true,
    suckable: true,
    massageable: true,
  }),
  w('wh4-tailbone', 4, 'Tailbone', "the base of {b}'s spine, right above the bum", 'the base of your spine, right above your bum', 'lower', {
    tags: ['nudity'],
    belowWaist: true,
    lickable: true,
    massageable: true,
  }),
  w('wh4-hips-grip', 4, 'Hips & waist', "{b}'s bare hips and waist", 'your bare hips and waist', 'torso', {
    tags: ['nudity'],
    lickable: true,
    suckable: true,
    massageable: true,
  }),
  w('wh4-bum-underside', 4, 'Under the bum', "the curve where {b}'s bum meets {b:their} thighs", 'the curve where your bum meets your thighs', 'lower', {
    tags: ['nudity'],
    belowWaist: true,
    lickable: true,
    suckable: true,
    massageable: true,
    spankable: true,
  }),
  w('wh4-navel-line', 4, 'Navel down', "the line from {b}'s navel downward", 'the line from your navel downward', 'torso', {
    tags: ['nudity'],
    lickable: true,
    suckable: true,
    massageable: true,
  }),
  w('wh4-ribs-skin', 4, 'Bare torso', "{b}'s whole bare torso", 'your whole bare torso', 'torso', {
    tags: ['nudity'],
    lickable: true,
    suckable: true,
    massageable: true,
  }),
  w('wh4-inner-thigh-all', 4, 'Inner thighs, bare', "the full length of {b}'s bare inner thighs", 'the full length of your bare inner thighs', 'lower', {
    tags: ['nudity'],
    belowWaist: true,
    lickable: true,
    suckable: true,
    massageable: true,
  }),
  ...wBody('wh4-shaft', 'Shaft', "the shaft of {x}'s {x:genitals}", 'penis', {}),
  ...wBody('wh4-tip', 'Tip', "the sensitive tip of {x}'s {x:genitals}", 'penis', {}),
  ...wBody('wh4-balls', 'Balls', "{x}'s balls", 'penis', { suckable: true }),
  ...wBody('wh4-chest-p', 'Bare chest', "{x}'s bare chest and nipples", 'penis', { torso: true }),
  ...wBody('wh4-folds', 'Outer folds', "the soft outer folds of {x}'s {x:genitals}", 'vulva', {}),
  ...wBody('wh4-mound', 'Mound', "the soft mound above {x}'s {x:genitals}", 'vulva', {}),
  ...wBody('wh4-breasts', 'Bare {x:chest}', "{x}'s bare {x:chest} and nipples", 'vulva', { torso: true }),
  ...wBody('wh4-underbreast', 'Under {x:chest}', 'the soft skin beneath {x:their} {x:chest}', 'vulva', { torso: true }),

  // ---- Access-friendly zones (written for an access need) ----
  w('wh-scalp', 1, 'Scalp & hair', "{b}'s scalp and hair", 'your scalp and hair', 'face', { massageable: true }),
  w('wh-line', 2, 'Where it changes', "the line where {b:their} feeling changes", 'the line where your feeling changes', 'torso', {
    forAccess: { b: 'sensation' },
    where: 'together',
    massageable: true,
  }),
  w('wh-line-ap', 2, 'Where it changes', "the line where {b:their} feeling changes", 'the line where your feeling changes', 'torso', {
    forAccess: { a: 'sensation' },
    where: 'apart',
    massageable: true,
  }),
  w('wh-toes-kneel', 2, 'Toes', "{b}'s toes, kneeling at the foot of the bed", 'your toes', 'feet', {
    forAccess: { b: 'mobility' },
    needs: { a: ['kneel'] },
    where: 'together',
    belowWaist: true,
    lickable: true,
    massageable: true,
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
  t('tm-90', 4, 90, { needs: { a: ['long'] } }),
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
  if (action.mouth && where.belowWaist && (couple.limits.includes('oral') || !dirAllowed('oral', 'ab', couple.partners[actor], couple.partners[actor === 0 ? 1 : 0]))) return false;

  // Note: apart bare-touch uses "your bare {where}", avoid doubling "bare" or awkwardness if needed — all apart zones are natural.
  return true;
}

/**
 * Weighted where-face draw. A where face's `needs.b` describes whoever receives the touch, so when apart the
 * actor touches themself and that need is read for the actor instead.
 */
function pickWhere(rng: Rng, wheres: readonly WhereFace[], couple: CoupleSetup, actor: 0 | 1): WhereFace {
  const ws = wheres.map((f) => {
    const needs = couple.apart && f.needs?.b ? { a: f.needs.b } : f.needs;
    return accessWeight({ needs, forAccess: f.forAccess }, couple, actor);
  });
  let r = rng.next() * ws.reduce((x, y) => x + y, 0);
  for (let i = 0; i < wheres.length; i++) {
    r -= ws[i]!;
    if (r < 0) return wheres[i]!;
  }
  return wheres[wheres.length - 1]!;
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
  const weighting = { couple, actor };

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
      const act = pickCard(rng, actions, [], weighting)!;
      const wh = pickWhere(rng, wheres, couple, actor);
      const tm = pickCard(rng, times, [], weighting)!;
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
  const raw = action.template.replace('{where}', wherePhrase).replace('{secs}', String(cardSecs(time.secs, couple)));
  return fill(raw, couple, actor);
}
