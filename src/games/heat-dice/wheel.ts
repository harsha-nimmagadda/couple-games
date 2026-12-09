import { eligible, pickCard, type Card } from '../../couple/content';
import type { CoupleSetup, Heat } from '../../couple/setup';
import { shuffle } from '../rng';
import type { Rng } from '../types';

export interface WheelCard extends Card {
  /** Short 2–4 word label rendered on the wheel wedge. */
  label: string;
}

const w = (
  id: string,
  heat: Heat,
  label: string,
  text: string,
  extra: Omit<WheelCard, 'id' | 'heat' | 'label' | 'text'> = {},
): WheelCard => ({
  id,
  heat,
  label,
  text,
  ...extra,
});

// ============================================================================
// HEAT 1: SWEET (32 cards, 12 apart)
// ============================================================================

export const WHEEL_1: WheelCard[] = [
  w('w1-01', 1, "Partner's choice", "{b} chooses any sweet 30-second touch or compliment for you to do right now.", { secs: 30, where: 'together' }),
  w('w1-02', 1, 'Slow dance', 'Stand close and slow-dance together with zero talking for 45 seconds.', { secs: 45, where: 'together' }),
  w('w1-03', 1, 'Neck & shoulders', 'Give {b} a warm, unhurried neck and shoulder massage for 45 seconds.', { secs: 45, where: 'together' }),
  w('w1-04', 1, 'Forehead kiss', 'Hold {b:their} face in both hands, kiss {b:their} forehead, then {b:their} lips.', { where: 'together' }),
  w('w1-05', 1, 'Eye contact', 'Lock eyes with {b} silently from inches away for 30 full seconds.', { secs: 30, where: 'together' }),
  w('w1-06', 1, 'Hand kisses', 'Kiss the palm and every knuckle of {b:their} hand slowly.', { where: 'together' }),
  w('w1-07', 1, 'Scalp rub', 'Run your fingers gently through {b:their} hair and massage {b:their} scalp for 40 seconds.', { secs: 40, where: 'together' }),
  w('w1-08', 1, 'Three reasons', 'Whisper three specific things you adore about {b} right into {b:their} ear.', { where: 'together' }),
  w('w1-09', 1, 'Heart trace', 'Trace a slow heart on {b:their} back with your fingertip, then kiss where it ends.', { where: 'together' }),
  w('w1-10', 1, '30-sec hug', 'Wrap around {b} in a tight, warm hug and breathe together for 30 seconds.', { secs: 30, where: 'together' }),
  w('w1-11', 1, 'Music sway', 'Pick a favourite slow track and sway closely together for a minute.', { props: ['music'], secs: 60, where: 'together' }),
  w('w1-12', 1, 'Sweet bite', 'Feed {b} a small bite of a sweet treat slowly by hand.', { props: ['food'], tags: ['food'], where: 'together' }),
  w('w1-13', 1, 'Wrist kiss', 'Press a slow, lingering kiss to the inside of {b:their} wrist.', { where: 'together' }),
  w('w1-14', 1, 'Cuddle switch', 'Pull {b} right into your lap or against your chest and hold {b:them} close for 40 seconds.', { secs: 40, where: 'together' }),
  w('w1-15', 1, 'Feather touch', 'Brush a feather or soft cloth lightly along {b:their} arms and neck for 30 seconds.', { props: ['feather'], secs: 30, where: 'together' }),
  w('w1-16', 1, 'Double spin', 'Bonus luck! Roll or spin twice in a row, or give {b} a sweet 15-second kiss first.', { secs: 15, where: 'together' }),
  w('w1-17', 1, 'Foot rub', 'Give {b} a warm, relaxing foot or calf rub for 45 seconds.', { secs: 45, where: 'together' }),
  w('w1-18', 1, 'Nose kiss', 'Give {b} a soft nose-to-nose Eskimo kiss and stay close for 15 seconds.', { secs: 15, where: 'together' }),
  w('w1-19', 1, 'Mirror smile', 'Stand behind {b} in front of a mirror, wrap your arms around {b:them}, and list two things you love.', { props: ['mirror'], where: 'together' }),
  w('w1-20', 1, 'Candlelight wish', 'Hold hands by candlelight and share one date-night wish for this month.', { props: ['candle'], where: 'together' }),

  // Apart (12)
  w('w1-21', 1, "Partner's choice", '{b} picks any sweet compliment, memory, or promise for you to share right now.', { where: 'apart' }),
  w('w1-22', 1, 'Voice note', 'Record or speak a 20-second sweet message telling {b} why you missed {b:them} today.', { secs: 20, where: 'apart' }),
  w('w1-23', 1, 'Blow a kiss', 'Look into the camera or close your eyes and send {b} three slow blown kisses.', { where: 'apart' }),
  w('w1-24', 1, 'Smiling selfie', 'Snap and send {b} a genuine smiling selfie right from where you are sitting.', { tags: ['photos'], where: 'apart' }),
  w('w1-25', 1, 'First memory', 'Tell {b} the exact moment you knew you wanted to be yours together for 30 seconds.', { secs: 30, where: 'apart' }),
  w('w1-26', 1, 'Next-time plan', 'Describe the very first hug and kiss you want when you next meet in person.', { where: 'apart' }),
  w('w1-27', 1, 'Song share', 'Play 30 seconds of a song that reminds you of {b} and tell {b:them} why.', { props: ['music'], secs: 30, where: 'apart' }),
  w('w1-28', 1, 'Three words', 'Describe {b} in three affectionate words and explain each one.', { where: 'apart' }),
  w('w1-29', 1, 'Gentle trace', 'Trace your own wrist and collarbone lightly while telling {b} you wish it were {b:their} hand.', { secs: 20, where: 'apart' }),
  w('w1-30', 1, 'Eye gaze cam', 'Hold steady, affectionate eye contact with {b} on video for 25 seconds without speaking.', { secs: 25, where: 'apart' }),
  w('w1-31', 1, 'Sweet snack', 'Describe your ideal cosy dinner or dessert date with {b} from start to finish.', { where: 'apart' }),
  w('w1-32', 1, 'Gratitude', 'Thank {b} out loud for one tiny thing {b:they} did recently that meant a lot.', { where: 'apart' }),
];

// ============================================================================
// HEAT 2: FLIRTY (32 cards, 12 apart)
// ============================================================================

export const WHEEL_2: WheelCard[] = [
  w('w2-01', 2, 'Swap clothing', 'Swap one piece of clothing with {b} (shirt, socks, or accessory) and wear it for the next 3 rounds.', { where: 'together' }),
  w('w2-02', 2, "Partner's choice", '{b} gets a free pass to pick any flirty 30-second kiss or tease on you.', { secs: 30, where: 'together' }),
  w('w2-03', 2, 'Blindfold kiss', 'Put a blindfold on {b} and kiss three surprise spots from {b:their} collarbone up.', { props: ['blindfold'], where: 'together' }),
  w('w2-04', 2, 'Make-out round', 'Share an unhurried, open-mouthed make-out session for 30 seconds — hands wandering.', { secs: 30, where: 'together' }),
  w('w2-05', 2, 'Neck nibbles', 'Trail slow kisses and gentle nibbles from {b:their} earlobe down to {b:their} collarbone for 30 seconds.', { secs: 30, where: 'together' }),
  w('w2-06', 2, 'No-hands kiss', 'Kiss {b} deeply for 20 seconds without letting your hands touch {b:them} at all.', { secs: 20, where: 'together' }),
  w('w2-07', 2, 'Lip tease', 'Brush your lips against {b:theirs} for 15 seconds without quite kissing until the timer hits zero.', { secs: 15, where: 'together' }),
  w('w2-08', 2, 'Lap sit', 'Sit straddling {b:their} lap and trace {b:their} shoulders and chest slowly for 30 seconds.', { secs: 30, where: 'together' }),
  w('w2-09', 2, 'Ice trace', 'Glide an ice cube slowly down {b:their} neck and collarbone, then kiss the chill away.', { props: ['ice'], tags: ['temperature'], secs: 25, where: 'together' }),
  w('w2-10', 2, 'Warm breath', 'Breathe softly across {b:their} neck and behind {b:their} ear for 20 seconds.', { tags: ['temperature'], secs: 20, where: 'together' }),
  w('w2-11', 2, 'Hip & waist', 'Pull {b} close by the hips and kiss {b:them} slowly for 25 seconds.', { secs: 25, where: 'together' }),
  w('w2-12', 2, 'Playful smack', 'Give {b} a cheeky smack on the bum and follow it with a slow rub.', { tags: ['spanking'], where: 'together' }),
  w('w2-13', 2, 'Oil hands', 'Warm a drop of massage oil and rub {b:their} shoulders and upper back for 45 seconds.', { props: ['oil'], secs: 45, where: 'together' }),
  w('w2-14', 2, 'Shirt lift', 'Slide your hands slowly under {b:their} shirt and trace {b:their} waist and stomach for 30 seconds.', { secs: 30, where: 'together' }),
  w('w2-15', 2, 'Secret whisper', 'Whisper a flirty fantasy for later tonight straight into {b:their} ear.', { tags: ['dirty-talk'], where: 'together' }),
  w('w2-16', 2, 'Thigh squeeze', 'Massage and kiss along {b:their} thighs just above the knees for 30 seconds.', { secs: 30, where: 'together' }),
  w('w2-17', 2, 'Two-word tease', 'Put on a song and grind slowly together on the couch or bed for 30 seconds.', { props: ['music'], secs: 30, where: 'together' }),
  w('w2-18', 2, 'Wrist hold', 'Gently pin {b:their} hands above {b:their} head and steal a slow 20-second kiss.', { tags: ['restraint'], secs: 20, where: 'together' }),
  w('w2-19', 2, 'Lingerie peek', 'Show off or adjust your favourite underwear/lingerie for {b} with a teasing pose.', { props: ['lingerie'], where: 'together' }),
  w('w2-20', 2, 'Cheeky selfie', 'Take a flirty close-up kiss photo together just for the two of you.', { tags: ['photos'], where: 'together' }),

  // Apart (12)
  w('w2-21', 2, "Partner's choice", '{b} chooses one flirty dare or confession for you to perform over voice or cam.', { where: 'apart' }),
  w('w2-22', 2, 'Lip bite cam', 'Look into the camera, bite your lip slowly, and tell {b} what you want to kiss first.', { where: 'apart' }),
  w('w2-23', 2, 'Collarbone trace', 'Trace your fingers slowly down your own neck and collarbone while {b} watches or listens for 25 seconds.', { secs: 25, where: 'apart' }),
  w('w2-24', 2, 'Flirty selfie', 'Send {b} a teasing selfie showing just enough collarbone or leg to make {b:them} grin.', { tags: ['photos'], where: 'apart' }),
  w('w2-25', 2, 'Ear whisper', 'Lean right up to the mic and whisper a flirty secret you have been thinking about today.', { tags: ['dirty-talk'], where: 'apart' }),
  w('w2-26', 2, 'Layer off', 'Take off one outer layer (jacket, sweater, or shirt) slowly while keeping eyes on {b}.', { where: 'apart' }),
  w('w2-27', 2, 'Describe a kiss', 'Describe in vivid detail how you want to kiss {b} next time for 30 seconds.', { secs: 30, where: 'apart' }),
  w('w2-28', 2, 'Ice collarbone', 'Trace an ice cube along your neck and chest while describing the shivers to {b}.', { props: ['ice'], tags: ['temperature'], secs: 20, where: 'apart' }),
  w('w2-29', 2, 'Thigh tease', 'Run your hands slowly up and down your own thighs over your clothes for 25 seconds.', { secs: 25, where: 'apart' }),
  w('w2-30', 2, 'Outfit pose', 'Model what you are wearing right now with a slow turn and a wink for {b}.', { tags: ['photos'], where: 'apart' }),
  w('w2-31', 2, '3-word teaser', 'Text or tell {b} three words describing what you want to do tonight if you were together.', { where: 'apart' }),
  w('w2-32', 2, 'Blindfold guess', 'Close your eyes (or use a blindfold) while {b} talks you through an imaginary kiss for 30 seconds.', { secs: 30, where: 'apart' }),
];

// ============================================================================
// HEAT 3: STEAMY (32 cards, 12 apart)
// ============================================================================

export const WHEEL_3: WheelCard[] = [
  w('w3-01', 3, 'Lose a garment', 'Pick one piece of clothing on yourself or {b} and take it off slowly.', { tags: ['nudity'], where: 'together' }),
  w('w3-02', 3, 'Blindfold round', 'Blindfold {b} and spend 45 seconds kissing and teasing anywhere you like.', { props: ['blindfold'], secs: 45, where: 'together' }),
  w('w3-03', 3, "Partner's choice", '{b} gets full choice of what you do with your hands or lips for the next 45 seconds.', { secs: 45, where: 'together' }),
  w('w3-04', 3, 'Inner thigh trail', 'Kiss and lick slowly up {b:their} inner thighs, stopping just inches shy for 35 seconds.', { tags: ['oral'], secs: 35, where: 'together' }),
  w('w3-05', 3, 'Over underwear', 'Press warm kisses and breath directly over {b:their} underwear covering {b:their} {b:genitals} for 30 seconds.', { tags: ['oral', 'temperature'], secs: 30, where: 'together' }),
  w('w3-06', 3, 'Oiled massage', 'Give {b} a slow, warm oiled massage across {b:their} bare back, bum, and thighs for 60 seconds.', { props: ['oil'], tags: ['nudity'], secs: 60, where: 'together' }),
  w('w3-07', 3, 'Bare chest tease', 'Kiss, lick, and tease {b:their} bare {b:chest} and nipples for 40 seconds.', { tags: ['nudity'], secs: 40, where: 'together' }),
  w('w3-08', 3, 'Spank & soothe', 'Give {b} four playful spanks on {b:their} bare bum, then rub and kiss the warmth in.', { tags: ['spanking', 'nudity'], where: 'together' }),
  w('w3-09', 3, 'Hands tied', 'Use soft ties (or hold {b:their} wrists) while you kiss down {b:their} neck and torso for 40 seconds.', { tags: ['restraint'], secs: 40, where: 'together' }),
  w('w3-10', 3, 'Sweet treat', 'Dab honey or whipped cream on {b:their} bare {b:chest} or belly and lick it clean.', { props: ['food'], tags: ['food', 'nudity'], where: 'together' }),
  w('w3-11', 3, 'Ice & tongue', 'Trace an ice cube down {b:their} bare stomach and follow right behind it with your warm tongue.', { props: ['ice'], tags: ['temperature', 'nudity'], secs: 30, where: 'together' }),
  w('w3-12', 3, 'Mirror touch', 'Stand in front of a mirror together while you touch {b:them} from behind for 35 seconds.', { props: ['mirror'], tags: ['nudity'], secs: 35, where: 'together' }),
  w('w3-13', 3, 'Touch {b:genitals}', 'Hold and stroke {b:their} {b:genitals} gently through or beneath clothes for 35 seconds.', { secs: 35, where: 'together' }),
  w('w3-14', 3, 'Whisper explicit', 'Whisper into {b:their} ear in explicit detail what you want to do to {b:them} next.', { tags: ['dirty-talk'], where: 'together' }),
  w('w3-15', 3, 'Slow strip', 'Undress down to underwear (or bare) in 30 seconds without breaking eye contact with {b}.', { tags: ['nudity'], secs: 30, where: 'together' }),
  w('w3-16', 3, 'Feather bare', 'Brush a feather softly over {b:their} bare stomach, hips, and inner thighs for 40 seconds.', { props: ['feather'], tags: ['nudity'], secs: 40, where: 'together' }),
  w('w3-17', 3, '60-sec grind', 'Press close skin-to-skin and grind slowly against {b} for 45 seconds.', { tags: ['nudity'], secs: 45, where: 'together' }),
  w('w3-18', 3, 'Navel to chest', 'Trail slow, wet kisses from {b:their} navel all the way up to {b:their} {b:chest} for 30 seconds.', { tags: ['nudity'], secs: 30, where: 'together' }),
  w('w3-19', 3, 'Underwear off', 'Slide {b:their} underwear off slowly with just your hands or teeth — no rushing.', { tags: ['nudity'], where: 'together' }),
  w('w3-20', 3, 'No touching back', '{b} sits completely still with hands behind {b:their} back while you tease {b:them} for 45 seconds.', { secs: 45, where: 'together' }),

  // Apart (12)
  w('w3-21', 3, "Partner's choice", '{b} directs your hands for 45 seconds — tell {b:them} when you are ready and follow every word.', { secs: 45, where: 'apart' }),
  w('w3-22', 3, 'Slow strip cam', 'Slip out of your top (or down to underwear) slowly on camera for {b}.', { tags: ['photos', 'nudity'], secs: 30, where: 'apart' }),
  w('w3-23', 3, 'Underwear tease', 'Touch yourself slowly through your underwear while letting {b} watch or hear your breath for 40 seconds.', { secs: 40, where: 'apart' }),
  w('w3-24', 3, 'Dirty confession', 'Tell {b} explicitly one thing you are craving {b:them} to do to your body right now.', { tags: ['dirty-talk'], where: 'apart' }),
  w('w3-25', 3, 'Bare chest cam', 'Touch your bare {a:chest} slowly while {b} watches or listens for 35 seconds.', { tags: ['nudity'], secs: 35, where: 'apart' }),
  w('w3-26', 3, 'Guided hand', 'Let {b} tell you exactly where and how fast to touch your body for 45 seconds.', { secs: 45, where: 'apart' }),
  w('w3-27', 3, 'Spicy mirror shot', 'Send {b} a steamy silhouette or underwear photo made just for tonight.', { tags: ['photos'], where: 'apart' }),
  w('w3-28', 3, 'Breath & moan', 'Keep the mic close and let {b} hear every breath as you touch your inner thighs for 40 seconds.', { secs: 40, where: 'apart' }),
  w('w3-29', 3, 'Oiled skin', 'Rub warm oil over your bare stomach and thighs slowly while {b} watches or listens.', { props: ['oil'], tags: ['nudity'], secs: 40, where: 'apart' }),
  w('w3-30', 3, 'Spank on mic', 'Give your own bum three firm playful smacks while {b} counts, then rub it slowly.', { tags: ['spanking'], where: 'apart' }),
  w('w3-31', 3, 'Lingerie show', 'Put on or model your sexiest underwear for {b} with a slow 30-second pose.', { props: ['lingerie'], tags: ['photos'], secs: 30, where: 'apart' }),
  w('w3-32', 3, 'Talk through it', 'Describe step by step how you would undress and tease {b} for 45 seconds.', { tags: ['dirty-talk'], secs: 45, where: 'apart' }),
];

// ============================================================================
// HEAT 4: EXPLICIT (32 cards, 12 apart)
// ============================================================================

export const WHEEL_4: WheelCard[] = [
  w('w4-01', 4, 'Position choice', 'Move into a position of {b:their} choice and spend 60 seconds exploring it together.', { tags: ['nudity'], secs: 60, where: 'together' }),
  w('w4-02', 4, "Partner's choice", '{b} commands the next 60 seconds completely — any consensual touch, pace, or position.', { tags: ['dominance', 'nudity'], secs: 60, where: 'together' }),
  w('w4-03', 4, '60-sec oral', 'Go down on {b} and give {b:them} slow, attentive oral pleasure on {b:their} {b:genitals} for 60 seconds.', { tags: ['oral', 'nudity'], secs: 60, where: 'together' }),
  w('w4-04', 4, 'Clit focus', 'Focus entirely on {b:their} {b:clit} with tongue or fingers at {b:their} favourite pace for 60 seconds.', { body: { b: 'vulva' }, tags: ['nudity'], secs: 60, where: 'together' }),
  w('w4-05', 4, 'Hand pleasure', 'Stroke and pleasure {b:their} {b:genitals} firmly while maintaining close eye contact for 60 seconds.', { tags: ['nudity'], secs: 60, where: 'together' }),
  w('w4-06', 4, 'Blindfold oral', 'Put a blindfold on {b} and tease {b:their} {b:genitals} with your mouth for 45 seconds.', { props: ['blindfold'], tags: ['oral', 'nudity'], secs: 45, where: 'together' }),
  w('w4-07', 4, 'Mutual touch', 'Touch each other’s bare {a:genitals} and {b:genitals} side by side for 60 seconds.', { tags: ['nudity'], secs: 60, where: 'together' }),
  w('w4-08', 4, 'Vibrator round', 'Use a vibrator directly on {b:their} {b:genitals} while kissing {b:their} neck for 60 seconds.', { props: ['vibrator'], tags: ['toys', 'nudity'], secs: 60, where: 'together' }),
  w('w4-09', 4, '69 tease', 'Settle into 69 and take turns teasing each other slowly for 60 seconds.', { tags: ['oral', 'nudity'], secs: 60, where: 'together' }),
  w('w4-10', 4, 'Edge round', 'Bring {b} right toward climax for 60 seconds, then pause and hold {b:them} for five seconds.', { tags: ['climax', 'nudity'], secs: 60, where: 'together' }),
  w('w4-11', 4, 'Behind touch', 'Spoon or kneel behind {b} and pleasure {b:their} {b:genitals} while kissing {b:their} back.', { tags: ['nudity'], secs: 60, where: 'together' }),
  w('w4-12', 4, 'Dirty narration', 'Tell {b} explicitly what feels hottest while stroking {b:their} {b:genitals} for 45 seconds.', { tags: ['dirty-talk', 'nudity'], secs: 45, where: 'together' }),
  w('w4-13', 4, 'Anal tease', 'Lube up gently and tease around {b:their} ass with slow circular fingertip strokes for 45 seconds.', { props: ['oil'], tags: ['anal', 'nudity'], secs: 45, where: 'together' }),
  w('w4-14', 4, 'Mirror sex/touch', 'Face a mirror while {b} touches or enters you from behind for 60 seconds.', { props: ['mirror'], tags: ['nudity'], secs: 60, where: 'together' }),
  w('w4-15', 4, 'Restrained tease', 'Bind {b:their} wrists softly and pleasure {b:their} {b:genitals} at your own pace for 60 seconds.', { props: ['restraints'], tags: ['restraint', 'nudity'], secs: 60, where: 'together' }),
  w('w4-16', 4, 'Finish round', 'Keep going on {b} — or let {b} take over — with full permission to climax if you both want.', { tags: ['climax', 'nudity'], secs: 90, where: 'together' }),
  w('w4-17', 4, 'Spank & touch', 'Alternate light spanks on {b:their} bare bum with slow strokes between {b:their} thighs for 45 seconds.', { tags: ['spanking', 'nudity'], secs: 45, where: 'together' }),
  w('w4-18', 4, 'All hands', 'Straddle {b} bare skin-to-skin and grind slowly until the 60-second timer finishes.', { tags: ['nudity'], secs: 60, where: 'together' }),
  w('w4-19', 4, 'Show me', 'Touch your own {a:genitals} while {b} watches from inches away and guides your rhythm for 45 seconds.', { tags: ['nudity'], secs: 45, where: 'together' }),
  w('w4-20', 4, 'Outside bed', 'Move off the bed — stand against a wall or chair — and kiss and touch passionately for 60 seconds.', { tags: ['outside-bedroom', 'nudity'], secs: 60, where: 'together' }),

  // Apart (12)
  w('w4-21', 4, "Partner's choice", '{b} commands your hands for 60 seconds — speed up, slow down, or pause strictly on {b:their} cue.', { tags: ['dominance', 'nudity'], secs: 60, where: 'apart' }),
  w('w4-22', 4, 'Solo pleasure', 'Touch your {a:genitals} openly while {b} watches or listens closely for 60 seconds.', { tags: ['nudity'], secs: 60, where: 'apart' }),
  w('w4-23', 4, 'Clit cam/voice', 'Focus slowly on your {a:clit} while telling {b} every sensation out loud for 60 seconds.', { body: { a: 'vulva' }, tags: ['nudity', 'dirty-talk'], secs: 60, where: 'apart' }),
  w('w4-24', 4, 'Close-up show', 'Give {b} a close-up view on camera as you stroke your {a:genitals} for 45 seconds.', { tags: ['photos', 'nudity'], secs: 45, where: 'apart' }),
  w('w4-25', 4, 'Vibrator solo', 'Use your vibrator on your {a:genitals} while keeping the mic close for {b} for 60 seconds.', { props: ['vibrator'], tags: ['toys', 'nudity'], secs: 60, where: 'apart' }),
  w('w4-26', 4, 'Edge on call', 'Bring yourself right up to the edge over 60 seconds, then pull your hand away and breathe.', { tags: ['climax', 'nudity'], secs: 60, where: 'apart' }),
  w('w4-27', 4, 'Mutual solo', 'Touch yourselves at the same time on camera or voice, matching each other’s pace for 60 seconds.', { tags: ['nudity'], secs: 60, where: 'apart' }),
  w('w4-28', 4, 'Explicit story', 'Narrate in explicit detail a scene you want to live out together in bed for 60 seconds.', { tags: ['dirty-talk'], secs: 60, where: 'apart' }),
  w('w4-29', 4, 'Countdown finish', 'Keep going until {b} gives you permission to finish — or ride out the full 90 seconds.', { tags: ['climax', 'nudity'], secs: 90, where: 'apart' }),
  w('w4-30', 4, 'Blindfold solo', 'Put on a blindfold so you only have {b:their} voice while touching your {a:genitals} for 45 seconds.', { props: ['blindfold'], tags: ['nudity'], secs: 45, where: 'apart' }),
  w('w4-31', 4, 'Oiled touch', 'Slick your hands with oil or lube and pleasure your {a:genitals} slowly for 60 seconds.', { props: ['oil'], tags: ['nudity'], secs: 60, where: 'apart' }),
  w('w4-32', 4, 'Position pitch', 'Show or describe the exact position you want {b} in first when you reunite, and act out the rhythm.', { tags: ['dirty-talk'], secs: 45, where: 'apart' }),
];

export const WHEEL_CARDS: readonly WheelCard[] = [...WHEEL_1, ...WHEEL_2, ...WHEEL_3, ...WHEEL_4];
export const WHEEL_BY_ID = new Map<string, WheelCard>(WHEEL_CARDS.map((c) => [c.id, c]));

export const WHEEL_SIZE = 12;

/**
 * Deterministically select 12 eligible wedges for the wheel at `targetHeat` (expanding across heats <= couple.heat
 * and repeating only if < 12 unique eligible cards exist under tight limits).
 */
export function buildWheelWedges(
  rng: Rng,
  couple: CoupleSetup,
  actor: 0 | 1,
  targetHeat: Heat,
  usedIds: readonly string[],
): WheelCard[] {
  const picked: WheelCard[] = [];
  const pickedIds = new Set<string>();
  const used = new Set(usedIds);

  // Prefer cards at targetHeat first, then step down to 1, then step up to couple.heat.
  const heatOrder: Heat[] = [targetHeat];
  for (let h = targetHeat - 1; h >= 1; h--) heatOrder.push(h as Heat);
  for (let h = targetHeat + 1; h <= couple.heat; h++) heatOrder.push(h as Heat);

  // Pass 1: fresh cards (not recently used)
  for (const h of heatOrder) {
    if (picked.length >= WHEEL_SIZE) break;
    const pool = shuffle(eligible(WHEEL_CARDS, couple, actor, { heat: h, minHeat: h }), rng);
    for (const c of pool) {
      if (picked.length >= WHEEL_SIZE) break;
      if (!used.has(c.id) && !pickedIds.has(c.id)) {
        picked.push(c);
        pickedIds.add(c.id);
      }
    }
  }

  // Pass 2: allow previously used cards if needed to reach 12 unique wedges
  for (const h of heatOrder) {
    if (picked.length >= WHEEL_SIZE) break;
    const pool = shuffle(eligible(WHEEL_CARDS, couple, actor, { heat: h, minHeat: h }), rng);
    for (const c of pool) {
      if (picked.length >= WHEEL_SIZE) break;
      if (!pickedIds.has(c.id)) {
        picked.push(c);
        pickedIds.add(c.id);
      }
    }
  }

  // Pass 3: extreme-limit fallback (duplicate from all eligible cards <= couple.heat if < 12 exist)
  if (picked.length > 0 && picked.length < WHEEL_SIZE) {
    const allElig = eligible(WHEEL_CARDS, couple, actor);
    while (picked.length < WHEEL_SIZE) {
      const next = pickCard(rng, allElig) ?? picked[picked.length % picked.length]!;
      picked.push(next);
    }
  }

  return shuffle(picked, rng);
}
