import { cardSecs, eligible, pickCard, type Card } from '../../couple/content';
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
  w('w1-02', 1, 'Slow dance', 'Stand close and slow-dance together with zero talking for 45 seconds.', { secs: 45, where: 'together', needs: { a: ['stand', 'move'], b: ['stand', 'move'] } }),
  w('w1-03', 1, 'Neck & shoulders', 'Give {b} a warm, unhurried neck and shoulder massage for 45 seconds.', { secs: 45, where: 'together', needs: { a: ['hands'] } }),
  w('w1-04', 1, 'Forehead kiss', 'Hold {b:their} face in both hands, kiss {b:their} forehead, then {b:their} lips.', { where: 'together' }),
  w('w1-05', 1, 'Eye contact', 'Lock eyes with {b} silently from inches away for 30 full seconds.', { secs: 30, where: 'together' }),
  w('w1-06', 1, 'Hand kisses', 'Kiss the palm and every knuckle of {b:their} hand slowly.', { where: 'together' }),
  w('w1-07', 1, 'Scalp rub', 'Run your fingers gently through {b:their} hair and massage {b:their} scalp for 40 seconds.', { secs: 40, where: 'together', needs: { a: ['hands'] } }),
  w('w1-08', 1, 'Three reasons', 'Whisper three specific things you adore about {b} right into {b:their} ear.', { where: 'together' }),
  w('w1-09', 1, 'Heart trace', 'Trace a slow heart on {b:their} back with your fingertip, then kiss where it ends.', { where: 'together' }),
  w('w1-10', 1, '30-sec hug', 'Wrap around {b} in a tight, warm hug and breathe together for 30 seconds.', { secs: 30, where: 'together' }),
  w('w1-11', 1, 'Music sway', 'Pick a favourite slow track and sway closely together for a minute.', { props: ['music'], secs: 60, where: 'together' }),
  w('w1-12', 1, 'Sweet bite', 'Feed {b} a small bite of a sweet treat slowly by hand.', { props: ['food'], tags: ['food'], where: 'together', needs: { a: ['hands'] } }),
  w('w1-13', 1, 'Wrist kiss', 'Press a slow, lingering kiss to the inside of {b:their} wrist.', { where: 'together' }),
  w('w1-14', 1, 'Cuddle switch', 'Pull {b} right into your lap or against your chest and hold {b:them} close for 40 seconds.', { secs: 40, where: 'together', needs: { a: ['carry'] } }),
  w('w1-15', 1, 'Feather touch', 'Brush a feather or soft cloth lightly along {b:their} arms and neck for 30 seconds.', { props: ['feather'], secs: 30, where: 'together', needs: { a: ['hands'] } }),
  w('w1-16', 1, 'Double spin', 'Bonus luck! Roll or spin twice in a row, or give {b} a sweet 15-second kiss first.', { secs: 15, where: 'together' }),
  w('w1-17', 1, 'Foot rub', 'Give {b} a warm, relaxing foot or calf rub for 45 seconds.', { secs: 45, where: 'together', needs: { a: ['hands'] } }),
  w('w1-18', 1, 'Nose kiss', 'Give {b} a soft nose-to-nose nose-rub kiss and stay close for 15 seconds.', { secs: 15, where: 'together' }),
  w('w1-19', 1, 'Mirror smile', 'Stand behind {b} in front of a mirror, wrap your arms around {b:them}, and list two things you love.', { props: ['mirror'], where: 'together', needs: { a: ['stand'], b: ['stand'] } }),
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

  // More together
  w('w1-33', 1, 'Compliment chain', 'Trade five compliments with {b}, each one more specific than the last.', { where: 'together' }),
  w('w1-34', 1, 'Shared breath', 'Rest your forehead against {b:theirs} and breathe in time together for 30 seconds.', { secs: 30, where: 'together' }),
  w('w1-35', 1, 'Cheek trail', 'Kiss a slow line from {b:their} cheek along the jaw to just below {b:their} ear.', { where: 'together' }),
  w('w1-36', 1, 'Back scratch', 'Give {b} a gentle, lazy back scratch through {b:their} shirt for 40 seconds.', { secs: 40, where: 'together' }),
  w('w1-37', 1, 'Twirl & dip', 'Take {b}\'s hand, spin {b:them} once, and finish with a soft dip and a kiss.', { where: 'together', needs: { a: ['stand', 'carry'], b: ['stand', 'move'] } }),
  w('w1-38', 1, 'Big spoon', 'Curl up behind {b} as the big spoon and hold {b:them} close for 45 seconds.', { secs: 45, where: 'together' }),
  w('w1-39', 1, 'Tiny secret', 'Whisper one small secret or silly dream you have never told {b}.', { where: 'together' }),
  w('w1-40', 1, 'Hair play', 'Smooth, comb, or gently braid {b:their} hair with your fingers for 40 seconds.', { secs: 40, where: 'together', needs: { a: ['hands'] } }),
  w('w1-41', 1, 'Palm fortune', 'Trace the lines of {b:their} palm and invent a ridiculously romantic fortune.', { where: 'together' }),
  w('w1-42', 1, 'Seven kisses', 'Give {b} seven kisses in seven different spots, saving the lips for last.', { where: 'together' }),
  w('w1-43', 1, 'Back to back', 'Sit back to back, lean into each other, and breathe together for 30 seconds.', { secs: 30, where: 'together' }),
  w('w1-44', 1, 'Good-morning kiss', 'Act out the sleepiest, sweetest good-morning kiss, complete with a stretch and a cuddle.', { where: 'together' }),
  w('w1-45', 1, 'Arm trace', 'Run your fingertips slowly from {b:their} shoulder to {b:their} fingertips, one arm then the other.', { where: 'together' }),
  w('w1-46', 1, 'Pinky promise', 'Hook pinkies with {b} and make one small, silly promise you will actually keep.', { where: 'together', needs: { a: ['hands'], b: ['hands'] } }),
  w('w1-47', 1, 'Thumb-war kiss', 'Thumb-wrestle {b}, and whoever wins collects a slow kiss on the cheek of their choice.', { where: 'together', needs: { a: ['hands'], b: ['hands'] } }),
  w('w1-48', 1, 'Favourite thing', 'Point to your favourite thing {b} is wearing and tell {b:them} why it suits {b:them}.', { where: 'together' }),
  w('w1-49', 1, 'First sight', 'Hold {b:their} face and tell {b:them} what you noticed first when you met.', { where: 'together' }),
  w('w1-50', 1, 'Hand massage', 'Massage each of {b:their} hands slowly, thumb pressing into the palm, for 40 seconds.', { secs: 40, where: 'together', needs: { a: ['hands'] } }),
  w('w1-51', 1, 'Dream question', 'Ask {b} a dreamy question (anywhere in the world, where would you go with me?) and listen for a full minute.', { secs: 60, where: 'together' }),
  w('w1-52', 1, 'Collar fix', 'Straighten {b:their} collar or hair tenderly, then kiss the spot you fixed.', { where: 'together' }),
  w('w1-53', 1, 'New pet name', 'Invent a brand-new silly pet name for {b} and use it in three sentences.', { where: 'together' }),
  w('w1-54', 1, 'Blanket wrap', 'Wrap {b} up in a blanket or your arms and hold {b:them} warm for 40 seconds.', { secs: 40, where: 'together' }),
  w('w1-55', 1, 'Shoulder rest', 'Lay your head on {b:their} shoulder and share one thing you are grateful for.', { where: 'together' }),
  w('w1-56', 1, 'Tickle truce', 'Have a 15-second gentle tickle fight with {b}, then make peace with a kiss.', { secs: 15, where: 'together' }),
  w('w1-57', 1, 'Face map', 'Trace {b:their} brows, nose, cheeks, and lips with one fingertip, memorising every curve.', { where: 'together' }),
  w('w1-58', 1, 'Heartbeat', 'Rest your ear on {b:their} chest and listen to {b:their} heartbeat for 30 seconds.', { secs: 30, where: 'together' }),
  w('w1-59', 1, 'Mini date plan', 'Plan your next date with {b}: pick the place, the food, and one small surprise.', { where: 'together' }),
  w('w1-60', 1, 'Thankful hug', 'Hug {b} and name one thing {b:they} did this week that you are thankful for.', { where: 'together' }),

  // More apart
  w('w1-61', 1, 'Good-night wish', 'Tell {b} your sweetest good-night wish, in your softest voice.', { where: 'apart' }),
  w('w1-62', 1, 'Photo memory', 'Pull up an old photo of the two of you, show or describe it, and tell {b} what you remember.', { tags: ['photos'], where: 'apart' }),
  w('w1-63', 1, 'Pretend hug', 'Wrap your own arms around yourself and tell {b} that this is your hug for {b:them}, held for 20 seconds.', { secs: 20, where: 'apart' }),
  w('w1-64', 1, 'Voice love', 'Tell {b} what you love about the sound of {b:their} voice and when it calms you most.', { where: 'apart' }),
  w('w1-65', 1, 'Dream weekend', 'Describe your perfect lazy weekend away together, hour by hour.', { where: 'apart' }),
  w('w1-66', 1, 'Pet name', 'Give {b} a new pet name for the rest of the call and use it at least three times.', { where: 'apart' }),
  w('w1-67', 1, 'Heartbeat count', 'Put a hand over your heart and count ten beats out loud for {b}, thinking of {b:them}.', { where: 'apart' }),
  w('w1-68', 1, 'Silly selfie', 'Send {b} the silliest, happiest face you can make, then explain what made you smile.', { tags: ['photos'], where: 'apart' }),
  w('w1-69', 1, 'Laugh love', "Tell {b} what you love about {b:their} laugh and the last time it made your day.", { where: 'apart' }),
  w('w1-70', 1, 'Full attention', 'Ask {b} about the best and hardest parts of the day and listen for a full minute without interrupting.', { secs: 60, where: 'apart' }),
  w('w1-71', 1, 'Cook together', 'Describe the meal you would cook together tonight if you were in the same kitchen.', { where: 'apart' }),
  w('w1-72', 1, 'Trip memory', 'Share your favourite memory from a trip or outing you took together and why it stayed with you.', { where: 'apart' }),
  w('w1-73', 1, 'Comfort scent', 'Tell {b} what {b:their} scent reminds you of and why it feels like home.', { where: 'apart' }),
  w('w1-74', 1, 'Poem line', 'Read {b} a line from a favourite poem, lyric, or book and say why it made you think of {b:them}.', { where: 'apart' }),
  w('w1-75', 1, 'Promise', 'Make {b} a small, sincere promise for the next time {b:they} are having a bad day.', { where: 'apart' }),
  w('w1-76', 1, 'Silly serenade', 'Sing {b} one line of any song, badly and proudly.', { where: 'apart' }),
  w('w1-77', 1, 'Lucky reasons', 'Tell {b} three reasons you feel lucky to be together, in your own words.', { where: 'apart' }),
];

// ============================================================================
// HEAT 2: FLIRTY (32 cards, 12 apart)
// ============================================================================

export const WHEEL_2: WheelCard[] = [
  w('w2-01', 2, 'Swap clothing', 'Swap one piece of clothing with {b} (shirt, socks, or accessory) and wear it for the next 3 rounds.', { where: 'together' }),
  w('w2-02', 2, "Partner's choice", '{b} gets a free pass to pick any flirty 30-second kiss or tease on you.', { secs: 30, where: 'together' }),
  w('w2-03', 2, 'Blindfold kiss', 'Put a blindfold on {b} and kiss three surprise spots from {b:their} collarbone up.', { props: ['blindfold'], where: 'together', needs: { a: ['hands'] } }),
  w('w2-04', 2, 'Make-out round', 'Share an unhurried, open-mouthed make-out session for 30 seconds — hands wandering.', { secs: 30, where: 'together' }),
  w('w2-05', 2, 'Neck nibbles', 'Trail slow kisses and gentle nibbles from {b:their} earlobe down to {b:their} collarbone for 30 seconds.', { secs: 30, where: 'together' }),
  w('w2-06', 2, 'No-hands kiss', 'Kiss {b} deeply for 20 seconds without letting your hands touch {b:them} at all.', { secs: 20, where: 'together' }),
  w('w2-07', 2, 'Lip tease', 'Brush your lips against {b:theirs} for 15 seconds without quite kissing until the timer hits zero.', { secs: 15, where: 'together' }),
  w('w2-08', 2, 'Lap sit', 'Sit straddling {b:their} lap and trace {b:their} shoulders and chest slowly for 30 seconds.', { secs: 30, where: 'together', needs: { a: ['straddle'] } }),
  w('w2-09', 2, 'Ice trace', 'Glide an ice cube slowly down {b:their} neck and collarbone, then kiss the chill away.', { props: ['ice'], tags: ['temperature'], secs: 25, where: 'together', needs: { a: ['hands'] } }),
  w('w2-10', 2, 'Warm breath', 'Breathe softly across {b:their} neck and behind {b:their} ear for 20 seconds.', { tags: ['temperature'], secs: 20, where: 'together' }),
  w('w2-11', 2, 'Hip & waist', 'Pull {b} close by the hips and kiss {b:them} slowly for 25 seconds.', { secs: 25, where: 'together' }),
  w('w2-12', 2, 'Playful smack', 'Give {b} a cheeky smack on the bum and follow it with a slow rub.', { tags: ['spanking'], dir: { spanking: 'ab' }, where: 'together' }),
  w('w2-13', 2, 'Oil hands', 'Warm a drop of massage oil and rub {b:their} shoulders and upper back for 45 seconds.', { props: ['oil'], secs: 45, where: 'together', needs: { a: ['hands'] } }),
  w('w2-14', 2, 'Shirt lift', 'Slide your hands slowly under {b:their} shirt and trace {b:their} waist and stomach for 30 seconds.', { secs: 30, where: 'together' }),
  w('w2-15', 2, 'Secret whisper', 'Whisper a flirty fantasy for later tonight straight into {b:their} ear.', { tags: ['dirty-talk'], dir: { 'dirty-talk': 'ab' }, where: 'together' }),
  w('w2-16', 2, 'Thigh squeeze', 'Massage and kiss along {b:their} thighs just above the knees for 30 seconds.', { secs: 30, where: 'together', needs: { a: ['hands'], b: ['feel-lower'] } }),
  w('w2-17', 2, 'Two-word tease', 'Put on a song and grind slowly together on the couch or bed for 30 seconds.', { props: ['music'], secs: 30, where: 'together' }),
  w('w2-18', 2, 'Wrist hold', 'Gently pin {b:their} hands above {b:their} head and steal a slow 20-second kiss.', { tags: ['restraint'], dir: { restraint: 'ab' }, secs: 20, where: 'together', needs: { a: ['hands'] } }),
  w('w2-19', 2, 'Lingerie peek', 'Show off or adjust your favourite underwear/lingerie for {b} with a teasing pose.', { props: ['lingerie'], where: 'together' }),
  w('w2-20', 2, 'Cheeky selfie', 'Take a flirty close-up kiss photo together just for the two of you.', { tags: ['photos'], where: 'together' }),

  // Apart (12)
  w('w2-21', 2, "Partner's choice", '{b} chooses one flirty dare or confession for you to perform over voice or cam.', { where: 'apart' }),
  w('w2-22', 2, 'Lip bite cam', 'Look into the camera, bite your lip slowly, and tell {b} what you want to kiss first.', { where: 'apart' }),
  w('w2-23', 2, 'Collarbone trace', 'Trace your fingers slowly down your own neck and collarbone while {b} watches or listens for 25 seconds.', { secs: 25, where: 'apart' }),
  w('w2-24', 2, 'Flirty selfie', 'Send {b} a teasing selfie showing just enough collarbone or leg to make {b:them} grin.', { tags: ['photos'], where: 'apart' }),
  w('w2-25', 2, 'Ear whisper', 'Lean right up to the mic and whisper a flirty secret you have been thinking about today.', { tags: ['dirty-talk'], dir: { 'dirty-talk': 'ab' }, where: 'apart' }),
  w('w2-26', 2, 'Layer off', 'Take off one outer layer (jacket, sweater, or shirt) slowly while keeping eyes on {b}.', { where: 'apart' }),
  w('w2-27', 2, 'Describe a kiss', 'Describe in vivid detail how you want to kiss {b} next time for 30 seconds.', { secs: 30, where: 'apart' }),
  w('w2-28', 2, 'Ice collarbone', 'Trace an ice cube along your neck and chest while describing the shivers to {b}.', { props: ['ice'], tags: ['temperature'], secs: 20, where: 'apart' }),
  w('w2-29', 2, 'Thigh tease', 'Run your hands slowly up and down your own thighs over your clothes for 25 seconds.', { secs: 25, where: 'apart', needs: { a: ['feel-lower'] } }),
  w('w2-30', 2, 'Outfit pose', 'Model what you are wearing right now with a slow turn and a wink for {b}.', { tags: ['photos'], where: 'apart' }),
  w('w2-31', 2, '3-word teaser', 'Text or tell {b} three words describing what you want to do tonight if you were together.', { where: 'apart' }),
  w('w2-32', 2, 'Blindfold guess', 'Close your eyes (or use a blindfold) while {b} talks you through an imaginary kiss for 30 seconds.', { secs: 30, where: 'apart' }),

  // More together
  w('w2-33', 2, 'Neck from behind', 'Stand behind {b}, slide your arms around {b:their} waist, and kiss the side of {b:their} neck for 30 seconds.', { secs: 30, where: 'together', needs: { a: ['stand'] } }),
  w('w2-34', 2, 'Poker face', 'Rest a hand high on {b:their} thigh and chat normally for 40 seconds while {b} tries not to react.', { secs: 40, where: 'together', needs: { b: ['feel-lower'] } }),
  w('w2-35', 2, 'Waistband trace', 'Trace the line of {b:their} waistband slowly with one fingertip for 30 seconds.', { secs: 30, where: 'together', needs: { b: ['feel-lower'] } }),
  w('w2-36', 2, 'Wall press', 'Gently press {b} against the nearest wall with your hips close and kiss {b:them} for 30 seconds.', { secs: 30, where: 'together', needs: { a: ['stand'], b: ['stand'] } }),
  w('w2-37', 2, 'Kiss me here', '{b} points to three places for you to kiss, one at a time, each a little more daring.', { where: 'together' }),
  w('w2-38', 2, 'Earlobe', 'Take {b:their} earlobe between your lips and tease it softly for 20 seconds.', { secs: 20, where: 'together' }),
  w('w2-39', 2, 'Slow buttons', 'Undo {b:their} shirt one button at a time and kiss each new inch of skin you reveal.', { tags: ['nudity'], where: 'together', needs: { a: ['hands'] } }),
  w('w2-40', 2, 'Hip dance', 'Dance close for 40 seconds with your hips pressed together and no words.', { secs: 40, where: 'together', needs: { a: ['stand', 'move'], b: ['stand', 'move'] } }),
  w('w2-41', 2, 'Jaw kisses', 'Leave five slow kisses along {b:their} jaw, ending exactly at the corner of {b:their} mouth.', { where: 'together' }),
  w('w2-42', 2, 'Spine & kiss', 'Run one fingertip slowly down {b:their} back over the clothes, then kiss the nape of {b:their} neck.', { where: 'together' }),
  w('w2-43', 2, 'Between my knees', 'Sit {b} between your knees and kiss and rub {b:their} shoulders and neck for 40 seconds.', { secs: 40, where: 'together' }),
  w('w2-44', 2, 'Praise & kiss', 'Give {b} four compliments, and after each one kiss a new spot on {b:their} body.', { where: 'together' }),
  w('w2-45', 2, 'Inner arm', 'Run your lips slowly along the inside of {b:their} arm from wrist to elbow for 25 seconds.', { secs: 25, where: 'together' }),
  w('w2-46', 2, 'Hair & neck', 'Slide your hand into {b:their} hair at the nape, tilt {b:their} head, and kiss along {b:their} neck for 25 seconds.', { secs: 25, where: 'together' }),
  w('w2-47', 2, 'Cheeky squeeze', 'Squeeze {b:their} bum through {b:their} clothes while you kiss {b:them} for 20 seconds.', { secs: 20, where: 'together' }),
  w('w2-48', 2, 'Ask for a kiss', 'Ask {b} to describe the exact kind of kiss {b:they} want right now, then give it.', { where: 'together' }),
  w('w2-49', 2, 'Standing make-out', 'Stay on your feet and make out slowly with your hands on {b:their} hips for 30 seconds.', { secs: 30, where: 'together', needs: { a: ['stand'], b: ['stand'] } }),
  w('w2-50', 2, 'Lap kisses', 'Pull {b} onto your lap and kiss {b:their} neck and shoulders for 35 seconds.', { secs: 35, where: 'together', needs: { a: ['carry'], b: ['straddle'] } }),
  w('w2-51', 2, 'Button dare', 'Undo one button or zip on {b:their} top, then slowly do it back up with a smile.', { where: 'together', needs: { a: ['hands'] } }),
  w('w2-52', 2, 'Heart racing', 'Rest a hand over {b:their} heart and kiss {b:them} until you feel it speed up.', { secs: 30, where: 'together' }),
  w('w2-53', 2, 'Almost touching', 'Hover your palm an inch above {b:their} arms and back without ever quite touching for 30 seconds.', { secs: 30, where: 'together' }),
  w('w2-54', 2, 'Footsie', 'Slide your foot slowly up {b:their} calf while holding eye contact for 20 seconds.', { secs: 20, where: 'together', needs: { b: ['feel-lower'] } }),
  w('w2-55', 2, 'First thing', 'Tell {b} the first thing you noticed on {b:them} today and kiss that exact spot.', { where: 'together' }),
  w('w2-56', 2, 'Lip trace', 'Lie face to face and trace {b:their} lips with one fingertip for 30 seconds before the kiss.', { secs: 30, where: 'together' }),
  w('w2-57', 2, 'Lower-back kisses', 'Lift the back of {b:their} shirt just enough to kiss {b:their} lower back for 25 seconds.', { secs: 25, where: 'together' }),
  w('w2-58', 2, 'Hold the pose', 'Choose a cuddle pose and stay in a slow, hot-and-heavy make-out hold for 45 seconds.', { secs: 45, where: 'together' }),
  w('w2-59', 2, 'Hip pull', 'Hook your fingers into {b:their} belt loops or hips, pull {b:them} close, and breathe on {b:their} lips.', { where: 'together', needs: { a: ['hands'] } }),
  w('w2-60', 2, 'Shirt sniff', 'Bury your face in {b:their} neck, breathe in deeply, and tell {b:them} what you smell and love.', { where: 'together' }),

  // More apart
  w('w2-61', 2, 'Neck reveal', 'Tilt your head slowly on camera to show {b} your neck, and tell {b:them} where you want a kiss.', { tags: ['photos'], where: 'apart' }),
  w('w2-62', 2, 'What I am wearing', 'Describe slowly what you are wearing right now, piece by piece, and what you would want {b} to do about it.', { where: 'apart' }),
  w('w2-63', 2, 'Text a tease', 'Send {b} one flirty line: one thing you want {b:their} hands on tonight.', { where: 'apart' }),
  w('w2-64', 2, 'Breath on mic', 'Hold the mic close and breathe slowly for 20 seconds, then tell {b} what you were thinking.', { secs: 20, where: 'apart' }),
  w('w2-65', 2, 'Hand on thigh', 'Rest a hand high on your own thigh and keep chatting as if nothing is happening for 30 seconds.', { secs: 30, where: 'apart' }),
  w('w2-66', 2, 'Body compliment', 'Name your favourite part of {b:their} body and tell {b:them} exactly why it drives you wild.', { where: 'apart' }),
  w('w2-67', 2, 'Three kisses', 'Tell {b} three places you want to be kissed tonight, in order.', { where: 'apart' }),
  w('w2-68', 2, 'Screen kiss', 'Press a slow kiss to your screen or phone and hold it there for 10 seconds.', { secs: 10, where: 'apart' }),
  w('w2-69', 2, 'Flirty date', 'Describe in detail the flirtiest evening out you would plan, including how it ends.', { where: 'apart' }),
  w('w2-70', 2, 'Slow buttons cam', 'Undo your top two buttons slowly on camera, then pause and ask {b} what happens next.', { tags: ['photos'], where: 'apart', needs: { a: ['hands'] } }),
  w('w2-71', 2, 'Stretch show', 'Stretch slowly on camera so {b} gets a long look at your arms and stomach.', { tags: ['photos'], where: 'apart' }),
  w('w2-72', 2, 'Sleepy voice', 'Record or speak a low, sleepy voice note telling {b} you wish {b:they} were beside you.', { where: 'apart' }),
  w('w2-73', 2, 'Skin report', 'Tell {b} how your skin feels right now and where it most wants to be touched.', { where: 'apart' }),
  w('w2-74', 2, 'Your turn to tell', 'Ask {b} to describe, in a low voice, what {b:they} would do to you tonight.', { tags: ['dirty-talk'], dir: { 'dirty-talk': 'ba' }, where: 'apart' }),
  w('w2-75', 2, 'Hair & neck', 'Run your own fingers through your hair and down your neck while telling {b} it is {b:their} hand.', { secs: 25, where: 'apart' }),
  w('w2-76', 2, 'Lip trace', 'Trace your own lips slowly with a fingertip on camera for 20 seconds without breaking eye contact.', { tags: ['photos'], secs: 20, where: 'apart' }),
];

// ============================================================================
// HEAT 3: STEAMY (32 cards, 12 apart)
// ============================================================================

export const WHEEL_3: WheelCard[] = [
  w('w3-01', 3, 'Lose a garment', 'Pick one piece of clothing on yourself or {b} and take it off slowly.', { tags: ['nudity'], where: 'together' }),
  w('w3-02', 3, 'Blindfold round', 'Blindfold {b} and spend 45 seconds kissing and teasing anywhere you like.', { props: ['blindfold'], secs: 45, where: 'together', needs: { a: ['hands'] } }),
  w('w3-03', 3, "Partner's choice", '{b} gets full choice of what you do with your hands or lips for the next 45 seconds.', { secs: 45, where: 'together' }),
  w('w3-04', 3, 'Inner thigh trail', 'Kiss and lick slowly up {b:their} inner thighs, stopping just inches shy for 35 seconds.', { tags: ['oral'], dir: { oral: 'ab' }, secs: 35, where: 'together', needs: { b: ['feel-lower'] } }),
  w('w3-05', 3, 'Over underwear', 'Press warm kisses and breath directly over {b:their} underwear covering {b:their} {b:genitals} for 30 seconds.', { tags: ['oral', 'temperature'], dir: { oral: 'ab' }, secs: 30, where: 'together', needs: { b: ['feel-lower'] } }),
  w('w3-06', 3, 'Oiled massage', 'Give {b} a slow, warm oiled massage across {b:their} bare back, bum, and thighs for 60 seconds.', { props: ['oil'], tags: ['nudity'], secs: 60, where: 'together', needs: { a: ['hands'], b: ['roll', 'feel-lower'] } }),
  w('w3-07', 3, 'Bare chest tease', 'Kiss, lick, and tease {b:their} bare {b:chest} and nipples for 40 seconds.', { tags: ['nudity'], secs: 40, where: 'together' }),
  w('w3-08', 3, 'Spank & soothe', 'Give {b} four playful spanks on {b:their} bare bum, then rub and kiss the warmth in.', { tags: ['spanking', 'nudity'], dir: { spanking: 'ab' }, where: 'together', needs: { b: ['roll'] } }),
  w('w3-09', 3, 'Hands tied', 'Use soft ties (or hold {b:their} wrists) while you kiss down {b:their} neck and torso for 40 seconds.', { tags: ['restraint'], dir: { restraint: 'ab' }, secs: 40, where: 'together', needs: { a: ['hands'] } }),
  w('w3-10', 3, 'Sweet treat', 'Dab honey or whipped cream on {b:their} bare {b:chest} or belly and lick it clean.', { props: ['food'], tags: ['food', 'nudity'], where: 'together' }),
  w('w3-11', 3, 'Ice & tongue', 'Trace an ice cube down {b:their} bare stomach and follow right behind it with your warm tongue.', { props: ['ice'], tags: ['temperature', 'nudity'], secs: 30, where: 'together', needs: { a: ['hands'] } }),
  w('w3-12', 3, 'Mirror touch', 'Stand in front of a mirror together while you touch {b:them} from behind for 35 seconds.', { props: ['mirror'], tags: ['nudity'], secs: 35, where: 'together', needs: { a: ['stand'], b: ['stand'] } }),
  w('w3-13', 3, 'Touch {b:genitals}', 'Hold and stroke {b:their} {b:genitals} gently through or beneath clothes for 35 seconds.', { secs: 35, where: 'together', needs: { b: ['feel-lower'] } }),
  w('w3-14', 3, 'Whisper explicit', 'Whisper into {b:their} ear in explicit detail what you want to do to {b:them} next.', { tags: ['dirty-talk'], dir: { 'dirty-talk': 'ab' }, where: 'together' }),
  w('w3-15', 3, 'Slow strip', 'Undress down to underwear (or bare) in 30 seconds without breaking eye contact with {b}.', { tags: ['nudity'], secs: 30, where: 'together', needs: { a: ['hands'] } }),
  w('w3-16', 3, 'Feather bare', 'Brush a feather softly over {b:their} bare stomach, hips, and inner thighs for 40 seconds.', { props: ['feather'], tags: ['nudity'], secs: 40, where: 'together', needs: { a: ['hands'], b: ['feel-lower'] } }),
  w('w3-17', 3, '60-sec grind', 'Press close skin-to-skin and grind slowly against {b} for 45 seconds.', { tags: ['nudity'], secs: 45, where: 'together' }),
  w('w3-18', 3, 'Navel to chest', 'Trail slow, wet kisses from {b:their} navel all the way up to {b:their} {b:chest} for 30 seconds.', { tags: ['nudity'], secs: 30, where: 'together' }),
  w('w3-19', 3, 'Underwear off', 'Slide {b:their} underwear off slowly with just your hands or teeth — no rushing.', { tags: ['nudity'], where: 'together', needs: { a: ['hands'] } }),
  w('w3-20', 3, 'No touching back', '{b} sits completely still with hands behind {b:their} back while you tease {b:them} for 45 seconds.', { secs: 45, where: 'together' }),

  // Apart (12)
  w('w3-21', 3, "Partner's choice", '{b} directs your hands for 45 seconds — tell {b:them} when you are ready and follow every word.', { tags: ['dominance'], dir: { dominance: 'ba' }, secs: 45, where: 'apart' }),
  w('w3-22', 3, 'Slow strip cam', 'Slip out of your top (or down to underwear) slowly on camera for {b}.', { tags: ['photos', 'nudity'], secs: 30, where: 'apart', needs: { a: ['hands'] } }),
  w('w3-23', 3, 'Underwear tease', 'Touch yourself slowly through your underwear while letting {b} watch or hear your breath for 40 seconds.', { secs: 40, where: 'apart', needs: { a: ['feel-lower'] } }),
  w('w3-24', 3, 'Dirty confession', 'Tell {b} explicitly one thing you are craving {b:them} to do to your body right now.', { tags: ['dirty-talk'], dir: { 'dirty-talk': 'ab' }, where: 'apart' }),
  w('w3-25', 3, 'Bare chest cam', 'Touch your bare {a:chest} slowly while {b} watches or listens for 35 seconds.', { tags: ['nudity'], secs: 35, where: 'apart' }),
  w('w3-26', 3, 'Guided hand', 'Let {b} tell you exactly where and how fast to touch your body for 45 seconds.', { tags: ['dominance'], dir: { dominance: 'ba' }, secs: 45, where: 'apart' }),
  w('w3-27', 3, 'Spicy mirror shot', 'Send {b} a steamy silhouette or underwear photo made just for tonight.', { tags: ['photos'], where: 'apart' }),
  w('w3-28', 3, 'Breath & moan', 'Keep the mic close and let {b} hear every breath as you touch your inner thighs for 40 seconds.', { secs: 40, where: 'apart', needs: { a: ['feel-lower'] } }),
  w('w3-29', 3, 'Oiled skin', 'Rub warm oil over your bare stomach and thighs slowly while {b} watches or listens.', { props: ['oil'], tags: ['nudity'], secs: 40, where: 'apart', needs: { a: ['hands'] } }),
  w('w3-30', 3, 'Spank on mic', 'Give your own bum three firm playful smacks while {b} counts, then rub it slowly.', { tags: ['spanking'], dir: { spanking: 'talk' }, where: 'apart' }),
  w('w3-31', 3, 'Lingerie show', 'Put on or model your sexiest underwear for {b} with a slow 30-second pose.', { props: ['lingerie'], tags: ['photos'], secs: 30, where: 'apart' }),
  w('w3-32', 3, 'Talk through it', 'Describe step by step how you would undress and tease {b} for 45 seconds.', { tags: ['dirty-talk'], dir: { 'dirty-talk': 'ab' }, secs: 45, where: 'apart' }),

  // More together
  w('w3-33', 3, 'Top off kisses', 'Slip {b:their} top off and kiss a slow line from {b:their} collarbone down to {b:their} {b:chest}.', { tags: ['nudity'], secs: 30, where: 'together' }),
  w('w3-34', 3, 'Lap roll', 'Straddle {b:their} lap and roll your hips slowly while kissing {b:their} neck for 40 seconds.', { secs: 40, where: 'together', needs: { a: ['straddle'] } }),
  w('w3-35', 3, 'Waistband slide', 'Slide a hand just inside the back of {b:their} waistband and squeeze while you kiss {b:them} for 30 seconds.', { secs: 30, where: 'together' }),
  w('w3-36', 3, 'Wall grind', 'Press {b} against a wall, hips tight to {b:theirs}, and kiss deeply for 40 seconds.', { secs: 40, where: 'together', needs: { a: ['stand'], b: ['stand'] } }),
  w('w3-37', 3, 'Neck suck', 'Kiss and gently suck the side of {b:their} neck at the spot {b:they} love most for 30 seconds, no marks.', { secs: 30, where: 'together' }),
  w('w3-38', 3, 'Thigh ride', 'Let {b} sit astride your thigh and move however feels good through your clothes for 40 seconds.', { secs: 40, where: 'together', needs: { b: ['straddle'] } }),
  w('w3-39', 3, 'Hip line kisses', 'Ease {b:their} waistband down a little and kiss slowly along {b:their} hip line and lower belly for 30 seconds.', { tags: ['oral', 'nudity'], dir: { oral: 'ab' }, secs: 30, where: 'together', needs: { a: ['hands'], b: ['feel-lower'] } }),
  w('w3-40', 3, 'Hands directions', 'Whisper exactly where you want {b:their} hands, then guide them there for 35 seconds.', { tags: ['dirty-talk'], dir: { 'dirty-talk': 'ab' }, secs: 35, where: 'together' }),
  w('w3-41', 3, 'Hands under shirt', 'Hug {b} from behind and slide both hands up under {b:their} shirt for 40 seconds.', { secs: 40, where: 'together' }),
  w('w3-42', 3, 'Undress turns', 'Take turns removing one item of the other\'s clothing, kissing every newly bare spot, until three items are off.', { tags: ['nudity'], where: 'together', needs: { a: ['hands'], b: ['hands'] } }),
  w('w3-43', 3, 'Hair & neck pin', 'Hold a gentle fistful of {b:their} hair, tilt {b:their} head, and kiss {b:their} neck for 30 seconds.', { tags: ['dominance'], dir: { dominance: 'ab' }, secs: 30, where: 'together', needs: { a: ['hands'] } }),
  w('w3-44', 3, 'Lip bites', 'Share a slow, deep kiss with tiny lip nips and a lot of tongue for 40 seconds.', { secs: 40, where: 'together' }),
  w('w3-45', 3, 'Hottest list', 'Tell {b}, in detail, the three hottest things about {b:their} body, touching each one as you name it.', { tags: ['dirty-talk'], dir: { 'dirty-talk': 'ab' }, where: 'together' }),
  w('w3-46', 3, 'Underwear line', 'Trace the edge of {b:their} underwear with your tongue, hip to hip, for 30 seconds.', { tags: ['oral', 'nudity'], dir: { oral: 'ab' }, secs: 30, where: 'together', needs: { b: ['feel-lower'] } }),
  w('w3-47', 3, 'Face-to-face roll', 'Sit astride {b} facing {b:them}, arms around {b:their} neck, and roll slowly together for 45 seconds.', { secs: 45, where: 'together', needs: { a: ['straddle'] } }),
  w('w3-48', 3, 'Make them sound', 'Tease {b} however you like until {b:they} make a sound, then stop and smile.', { where: 'together' }),
  w('w3-49', 3, 'Ankle to knee', 'Pull off {b:their} socks and kiss slowly from ankle to knee for 35 seconds.', { secs: 35, where: 'together', needs: { a: ['hands'] } }),
  w('w3-50', 3, 'Waistband rest', 'Slide a hand inside the front of {b:their} waistband and rest it there, perfectly still, for 20 seconds.', { tags: ['nudity'], secs: 20, where: 'together', needs: { b: ['feel-lower'] } }),
  w('w3-51', 3, 'Finger kiss', 'Let {b} slowly take your fingertip between {b:their} lips while you hold {b:their} gaze.', { where: 'together' }),
  w('w3-52', 3, 'Rock-paper control', 'Play rock-paper-scissors; the winner decides everything for the next 45 seconds.', { tags: ['dominance'], dir: { dominance: 'mutual' }, secs: 45, where: 'together' }),
  w('w3-53', 3, 'Wrists held', 'Hold both of {b:their} wrists in one hand above {b:their} head and kiss {b:them} everywhere you can reach for 30 seconds.', { tags: ['dominance'], dir: { dominance: 'ab' }, secs: 30, where: 'together', needs: { a: ['hands'] } }),
  w('w3-54', 3, 'Spoon grind', 'Spoon up close behind {b}, hips pressed in, kissing {b:their} neck and shoulder for 45 seconds.', { secs: 45, where: 'together' }),
  w('w3-55', 3, 'Wet & warm', 'Kiss {b:their} neck, then blow gently over the wet skin and watch the shivers for 30 seconds.', { tags: ['temperature'], secs: 30, where: 'together' }),
  w('w3-56', 3, 'Strip for me', 'Ask {b} to undress you slowly, one item at a time, while you tell {b:them} what each touch does to you.', { tags: ['nudity', 'dirty-talk'], dir: { 'dirty-talk': 'ab' }, where: 'together', needs: { b: ['hands'] } }),
  w('w3-57', 3, 'Bare back', 'Kiss and trace down the whole length of {b:their} bare back for 40 seconds.', { tags: ['nudity'], secs: 40, where: 'together' }),
  w('w3-58', 3, 'Back of thighs', 'Kiss and caress the backs of {b:their} bare thighs and the curve of {b:their} bum for 35 seconds.', { tags: ['nudity'], secs: 35, where: 'together', needs: { b: ['roll'] } }),
  w('w3-59', 3, 'Teasing through', 'Rub {b:their} {b:genitals} slowly through {b:their} underwear while kissing {b:their} neck for 40 seconds.', { tags: ['nudity'], secs: 40, where: 'together', needs: { b: ['feel-lower'] } }),
  w('w3-60', 3, 'Take your time', 'Take 60 slow seconds to undress {b} down to underwear or bare, kissing as you go.', { tags: ['nudity'], secs: 60, where: 'together', needs: { a: ['hands'] } }),

  // More apart
  w('w3-61', 3, 'Under the shirt', 'Slide your hands slowly under your shirt and describe your own skin to {b} for 30 seconds.', { secs: 30, where: 'apart' }),
  w('w3-62', 3, 'Nipple tease', 'Tease your {a:chest} lightly through your top while {b} listens to your breathing for 30 seconds.', { secs: 30, where: 'apart' }),
  w('w3-63', 3, 'Neck whisper', 'Whisper to {b} exactly how you would kiss and suck {b:their} neck if you were there.', { tags: ['dirty-talk'], dir: { 'dirty-talk': 'ab' }, where: 'apart' }),
  w('w3-64', 3, 'Waistband still', 'Slide a hand inside your waistband, hold perfectly still, and describe what you feel for 20 seconds.', { tags: ['nudity'], secs: 20, where: 'apart', needs: { a: ['feel-lower'] } }),
  w('w3-65', 3, 'Steamy text', 'Send {b} a steamy text describing exactly what you would do the second you are alone together.', { tags: ['dirty-talk'], dir: { 'dirty-talk': 'ab' }, where: 'apart' }),
  w('w3-66', 3, 'Pillow rock', 'Hug a pillow between your legs and rock slowly against it for 30 seconds while {b} listens.', { secs: 30, where: 'apart', needs: { a: ['feel-lower'] } }),
  w('w3-67', 3, 'Obey the word', 'Follow {b}\'s one-word commands (slower, softer, stop) as you touch yourself over your clothes for 40 seconds.', { tags: ['dominance'], dir: { dominance: 'ba' }, secs: 40, where: 'apart' }),
  w('w3-68', 3, 'Hip sway', 'Sway and roll your hips slowly on camera for {b} for 20 seconds.', { tags: ['photos'], secs: 20, where: 'apart' }),
  w('w3-69', 3, 'Where I ache', 'Tell {b} exactly where your body is aching to be touched right now, in your own words.', { tags: ['dirty-talk'], dir: { 'dirty-talk': 'ab' }, where: 'apart' }),
  w('w3-70', 3, 'Countdown strip', 'Count down from five and remove one item of clothing on each number, keeping your eyes on {b}.', { tags: ['nudity', 'photos'], where: 'apart', needs: { a: ['hands'] } }),
  w('w3-71', 3, 'Honest arousal', 'Describe honestly to {b} how your body is reacting to this call right now.', { tags: ['dirty-talk'], dir: { 'dirty-talk': 'ab' }, where: 'apart' }),
  w('w3-72', 3, 'Bare skin shot', 'Send {b} a tasteful photo of your bare shoulder, stomach, or thigh that is meant just for {b:them}.', { tags: ['photos', 'nudity'], where: 'apart' }),
  w('w3-73', 3, 'Turn-on', 'Tell {b} the one thing {b:they} do that turns you on most and exactly why.', { tags: ['dirty-talk'], dir: { 'dirty-talk': 'ab' }, where: 'apart' }),
  w('w3-74', 3, 'Guided breath', 'Follow {b}\'s slow count of breath in and out while you stroke your inner thighs for 40 seconds.', { secs: 40, where: 'apart', needs: { a: ['feel-lower'] } }),
  w('w3-75', 3, 'Memory replay', 'Retell your steamiest memory together in slow detail, and let {b} add the parts you forgot.', { tags: ['dirty-talk'], dir: { 'dirty-talk': 'mutual' }, where: 'apart' }),
  w('w3-76', 3, 'Mic close', 'Hold the phone close and let {b} hear you slowly rub your hands over your thighs and hips for 30 seconds.', { secs: 30, where: 'apart', needs: { a: ['feel-lower'] } }),
];

// ============================================================================
// HEAT 4: EXPLICIT (32 cards, 12 apart)
// ============================================================================

export const WHEEL_4: WheelCard[] = [
  w('w4-01', 4, 'Position choice', 'Move into a position of {b:their} choice and spend 60 seconds exploring it together.', { tags: ['nudity'], secs: 60, where: 'together' }),
  w('w4-02', 4, "Partner's choice", '{b} commands the next 60 seconds completely — any consensual touch, pace, or position.', { tags: ['dominance', 'nudity'], dir: { dominance: 'ba' }, secs: 60, where: 'together' }),
  w('w4-03', 4, '60-sec oral', 'Go down on {b} and give {b:them} slow, attentive oral pleasure on {b:their} {b:genitals} for 60 seconds.', { tags: ['oral', 'nudity'], dir: { oral: 'ab' }, secs: 60, where: 'together', needs: { b: ['feel-lower'] } }),
  w('w4-04', 4, 'Clit focus', 'Focus entirely on {b:their} {b:clit} with tongue or fingers at {b:their} favourite pace for 60 seconds.', { body: { b: 'vulva' }, tags: ['nudity', 'oral'], dir: { oral: 'ab' }, secs: 60, where: 'together', needs: { b: ['feel-lower'] } }),
  w('w4-05', 4, 'Hand pleasure', 'Stroke and pleasure {b:their} {b:genitals} firmly while maintaining close eye contact for 60 seconds.', { tags: ['nudity'], secs: 60, where: 'together', needs: { b: ['feel-lower'] } }),
  w('w4-06', 4, 'Blindfold oral', 'Put a blindfold on {b} and tease {b:their} {b:genitals} with your mouth for 45 seconds.', { props: ['blindfold'], tags: ['oral', 'nudity'], dir: { oral: 'ab' }, secs: 45, where: 'together', needs: { b: ['feel-lower'] } }),
  w('w4-07', 4, 'Mutual touch', 'Touch each other’s bare {a:genitals} and {b:genitals} side by side for 60 seconds.', { tags: ['nudity'], secs: 60, where: 'together', needs: { a: ['feel-lower'], b: ['feel-lower'] } }),
  w('w4-08', 4, 'Vibrator round', 'Use a vibrator directly on {b:their} {b:genitals} while kissing {b:their} neck for 60 seconds.', { props: ['vibrator'], tags: ['toys', 'nudity'], dir: { toys: 'ab' }, secs: 60, where: 'together', needs: { a: ['hands'], b: ['feel-lower'] } }),
  w('w4-09', 4, '69 tease', 'Settle into 69 and take turns teasing each other slowly for 60 seconds.', { tags: ['oral', 'nudity'], dir: { oral: 'mutual' }, secs: 60, where: 'together', needs: { a: ['straddle', 'feel-lower'], b: ['feel-lower'] } }),
  w('w4-10', 4, 'Edge round', 'Bring {b} right toward climax for 60 seconds, then pause and hold {b:them} for five seconds.', { tags: ['climax', 'nudity'], secs: 60, where: 'together', needs: { b: ['feel-lower'] } }),
  w('w4-11', 4, 'Behind touch', 'Spoon or kneel behind {b} and pleasure {b:their} {b:genitals} while kissing {b:their} back.', { tags: ['nudity'], secs: 60, where: 'together', needs: { b: ['feel-lower'] } }),
  w('w4-12', 4, 'Dirty narration', 'Tell {b} explicitly what feels hottest while stroking {b:their} {b:genitals} for 45 seconds.', { tags: ['dirty-talk', 'nudity'], dir: { 'dirty-talk': 'ab' }, secs: 45, where: 'together', needs: { b: ['feel-lower'] } }),
  w('w4-13', 4, 'Anal tease', 'Lube up gently and tease around {b:their} ass with slow circular fingertip strokes for 45 seconds.', { props: ['oil'], tags: ['anal', 'nudity'], dir: { anal: 'ab' }, secs: 45, where: 'together', needs: { b: ['roll'], a: ['hands'] } }),
  w('w4-14', 4, 'Mirror sex/touch', 'Face a mirror while {b} touches or enters you from behind for 60 seconds.', { props: ['mirror'], tags: ['nudity'], secs: 60, where: 'together', needs: { a: ['stand', 'penetration'], b: ['stand', 'penetration'] } }),
  w('w4-15', 4, 'Restrained tease', 'Bind {b:their} wrists softly and pleasure {b:their} {b:genitals} at your own pace for 60 seconds.', { props: ['restraints'], tags: ['restraint', 'nudity'], dir: { restraint: 'ab' }, secs: 60, where: 'together', needs: { a: ['hands'], b: ['feel-lower'] } }),
  w('w4-16', 4, 'Finish round', 'Keep going on {b} — or let {b} take over — with full permission to climax if you both want.', { tags: ['climax', 'nudity'], secs: 90, where: 'together', needs: { a: ['long'], b: ['feel-lower'] } }),
  w('w4-17', 4, 'Spank & touch', 'Alternate light spanks on {b:their} bare bum with slow strokes between {b:their} thighs for 45 seconds.', { tags: ['spanking', 'nudity'], dir: { spanking: 'ab' }, secs: 45, where: 'together', needs: { b: ['roll', 'feel-lower'] } }),
  w('w4-18', 4, 'All hands', 'Straddle {b} bare skin-to-skin and grind slowly until the 60-second timer finishes.', { tags: ['nudity'], secs: 60, where: 'together', needs: { a: ['straddle'] } }),
  w('w4-19', 4, 'Show me', 'Touch your own {a:genitals} while {b} watches from inches away and guides your rhythm for 45 seconds.', { tags: ['nudity'], secs: 45, where: 'together', needs: { a: ['feel-lower'] } }),
  w('w4-20', 4, 'Outside bed', 'Move off the bed — stand against a wall or chair — and kiss and touch passionately for 60 seconds.', { tags: ['outside-bedroom', 'nudity'], secs: 60, where: 'together', needs: { a: ['stand'], b: ['stand'] } }),

  // Apart (12)
  w('w4-21', 4, "Partner's choice", '{b} commands your hands for 60 seconds — speed up, slow down, or pause strictly on {b:their} cue.', { tags: ['dominance', 'nudity'], dir: { dominance: 'ba' }, secs: 60, where: 'apart' }),
  w('w4-22', 4, 'Solo pleasure', 'Touch your {a:genitals} openly while {b} watches or listens closely for 60 seconds.', { tags: ['nudity'], secs: 60, where: 'apart', needs: { a: ['feel-lower'] } }),
  w('w4-23', 4, 'Clit cam/voice', 'Focus slowly on your {a:clit} while telling {b} every sensation out loud for 60 seconds.', { body: { a: 'vulva' }, tags: ['nudity', 'dirty-talk'], dir: { 'dirty-talk': 'ab' }, secs: 60, where: 'apart', needs: { a: ['feel-lower'] } }),
  w('w4-24', 4, 'Close-up show', 'Give {b} a close-up view on camera as you stroke your {a:genitals} for 45 seconds.', { tags: ['photos', 'nudity'], secs: 45, where: 'apart', needs: { a: ['feel-lower'] } }),
  w('w4-25', 4, 'Vibrator solo', 'Use your vibrator on your {a:genitals} while keeping the mic close for {b} for 60 seconds.', { props: ['vibrator'], tags: ['toys', 'nudity'], dir: { toys: 'talk' }, secs: 60, where: 'apart', needs: { a: ['hands', 'feel-lower'] } }),
  w('w4-26', 4, 'Edge on call', 'Bring yourself right up to the edge over 60 seconds, then pull your hand away and breathe.', { tags: ['climax', 'nudity'], secs: 60, where: 'apart', needs: { a: ['feel-lower'] } }),
  w('w4-27', 4, 'Mutual solo', 'Touch yourselves at the same time on camera or voice, matching each other’s pace for 60 seconds.', { tags: ['nudity'], secs: 60, where: 'apart', needs: { a: ['feel-lower'] } }),
  w('w4-28', 4, 'Explicit story', 'Narrate in explicit detail a scene you want to live out together in bed for 60 seconds.', { tags: ['dirty-talk'], dir: { 'dirty-talk': 'ab' }, secs: 60, where: 'apart' }),
  w('w4-29', 4, 'Countdown finish', 'Keep going until {b} gives you permission to finish — or ride out the full 90 seconds.', { tags: ['climax', 'nudity'], secs: 90, where: 'apart', needs: { a: ['feel-lower', 'long'] } }),
  w('w4-30', 4, 'Blindfold solo', 'Put on a blindfold so you only have {b:their} voice while touching your {a:genitals} for 45 seconds.', { props: ['blindfold'], tags: ['nudity'], secs: 45, where: 'apart', needs: { a: ['feel-lower'] } }),
  w('w4-31', 4, 'Oiled touch', 'Slick your hands with oil or lube and pleasure your {a:genitals} slowly for 60 seconds.', { props: ['oil'], tags: ['nudity'], secs: 60, where: 'apart', needs: { a: ['hands', 'feel-lower'] } }),
  w('w4-32', 4, 'Position pitch', 'Show or describe the exact position you want {b} in first when you reunite, and act out the rhythm.', { tags: ['dirty-talk'], dir: { 'dirty-talk': 'ab' }, secs: 45, where: 'apart' }),

  // More together
  w('w4-33', 4, 'You on top', 'Climb on top of {b} and set the pace yourself, slow and deep, for 60 seconds.', { tags: ['nudity'], secs: 60, where: 'together', needs: { a: ['straddle', 'penetration'], b: ['penetration'] } }),
  w('w4-34', 4, 'Spoon slow', 'Spoon behind {b} and make love in slow, lazy rolls of the hips for 60 seconds.', { tags: ['nudity'], secs: 60, where: 'together', needs: { a: ['penetration'], b: ['penetration'] } }),
  w('w4-35', 4, 'Kiss & touch', 'Kiss {b} deeply the whole time while one hand pleasures {b:their} {b:genitals} for 60 seconds.', { tags: ['nudity'], secs: 60, where: 'together', needs: { b: ['feel-lower'] } }),
  w('w4-36', 4, 'Eye-contact oral', 'Go down on {b} and keep your eyes on {b:theirs} as long as you can for 45 seconds.', { tags: ['oral', 'nudity'], dir: { oral: 'ab' }, secs: 45, where: 'together', needs: { b: ['feel-lower'] } }),
  w('w4-37', 4, 'Show me how', 'Place {b:their} hand where you want it, show the pace you love, and keep it there for 45 seconds.', { tags: ['nudity'], secs: 45, where: 'together', needs: { a: ['feel-lower'] } }),
  w('w4-38', 4, 'Wait for please', 'Tease {b} slowly and do not go further until {b:they} ask for more, for 60 seconds.', { tags: ['dominance', 'nudity'], dir: { dominance: 'ab' }, secs: 60, where: 'together' }),
  w('w4-39', 4, 'Face to face', 'Make love face to face with eye contact and slow, deep movements for 60 seconds.', { tags: ['nudity'], secs: 60, where: 'together', needs: { a: ['penetration'], b: ['penetration'] } }),
  w('w4-40', 4, 'From behind', 'Take things slowly from behind, one hand on {b:their} hip and one in {b:their} hair, for 60 seconds.', { tags: ['nudity'], secs: 60, where: 'together', needs: { a: ['penetration'], b: ['roll', 'penetration'] } }),
  w('w4-41', 4, 'Shower heat', 'Move to the shower or bath and spend 60 seconds slick, close, and exploring each other.', { tags: ['outside-bedroom', 'nudity', 'temperature'], secs: 60, where: 'together', needs: { a: ['stand', 'move'], b: ['stand', 'move'] } }),
  w('w4-42', 4, 'Role swap', 'Take 30 seconds each to lead: whoever leads second does exactly what the first one just did, only slower.', { tags: ['nudity'], secs: 60, where: 'together' }),
  w('w4-43', 4, 'Almost there', 'Whisper to {b} exactly how close you are, or how close you want {b:them} to be, and keep going for 45 seconds.', { tags: ['dirty-talk', 'climax', 'nudity'], dir: { 'dirty-talk': 'ab' }, secs: 45, where: 'together' }),
  w('w4-44', 4, 'Make them finish', 'Spend 90 seconds focused entirely on bringing {b} to climax however {b:they} like best.', { tags: ['climax', 'nudity'], secs: 90, where: 'together', needs: { a: ['long'], b: ['feel-lower'] } }),
  w('w4-45', 4, 'Take turns', 'Give {b} 30 seconds of oral, then swap and receive 30 seconds in return.', { tags: ['oral', 'nudity'], dir: { oral: 'mutual' }, secs: 60, where: 'together', needs: { a: ['feel-lower'], b: ['feel-lower'] } }),
  w('w4-46', 4, 'Grind through', 'Press {b} down and grind firmly against {b:their} {b:genitals} through your underwear for 45 seconds.', { tags: ['nudity'], secs: 45, where: 'together', needs: { b: ['feel-lower'] } }),
  w('w4-47', 4, 'Say stop or go', 'Let {b} give one-word orders (slower, harder, stop, more) for the next 60 seconds, and obey them all.', { tags: ['dominance', 'nudity'], dir: { dominance: 'ba' }, secs: 60, where: 'together' }),
  w('w4-48', 4, 'Chest focus', 'Spend 45 seconds worshipping {b:their} bare {b:chest} and nipples with lips, tongue, and hands.', { tags: ['nudity'], secs: 45, where: 'together' }),
  w('w4-49', 4, 'Thigh kisses', 'Kiss and caress both of {b:their} inner thighs up to the very top, then start touching {b:their} {b:genitals} with your hand.', { tags: ['oral', 'nudity'], dir: { oral: 'ab' }, secs: 45, where: 'together', needs: { b: ['feel-lower'] } }),
  w('w4-50', 4, 'Aftercare cuddle', 'Hold {b} skin to skin for 60 seconds and tell {b:them} what felt best tonight.', { tags: ['nudity'], secs: 60, where: 'together' }),
  w('w4-51', 4, 'Lazy morning', 'Lie face to face and touch each other slowly, no rush and no goal, for 60 seconds.', { tags: ['nudity'], secs: 60, where: 'together' }),
  w('w4-52', 4, 'Pillow angle', 'Slide a pillow under {b:their} hips and explore the new angle slowly for 60 seconds.', { tags: ['nudity'], secs: 60, where: 'together' }),
  w('w4-53', 4, 'Lead the follower', 'Whoever usually takes the lead lets the other drive this round, for 60 seconds.', { tags: ['nudity'], secs: 60, where: 'together' }),
  w('w4-54', 4, 'Share a fantasy', 'Whisper one fantasy to {b} and act out the safest, sweetest part of it right now.', { tags: ['dirty-talk', 'roleplay', 'nudity'], dir: { 'dirty-talk': 'ab' }, where: 'together' }),
  w('w4-55', 4, 'Reverse straddle', 'Straddle {b} facing away and move slowly while {b} holds your hips, for 60 seconds.', { tags: ['nudity'], secs: 60, where: 'together', needs: { a: ['straddle', 'penetration'], b: ['penetration'] } }),
  w('w4-56', 4, 'Slow motion', 'Make every touch on {b} last five full seconds for 60 seconds.', { tags: ['nudity'], secs: 60, where: 'together' }),
  w('w4-57', 4, 'Kneel & kiss', 'Kneel in front of {b} and kiss and lick slowly from {b:their} lower belly downward for 45 seconds.', { tags: ['oral', 'nudity'], dir: { oral: 'ab' }, secs: 45, where: 'together', needs: { a: ['kneel'], b: ['feel-lower'] } }),
  w('w4-58', 4, 'Edge of the seat', 'Sit {b} on the edge of the bed or a chair and spend 60 seconds between {b:their} legs with your mouth or hands.', { tags: ['oral', 'nudity'], dir: { oral: 'ab' }, secs: 60, where: 'together', needs: { a: ['kneel'], b: ['feel-lower'] } }),
  w('w4-59', 4, 'Hot hands', 'Rub warm hands over every inch of {b:their} bare body, saving {b:their} {b:genitals} for the last 20 seconds.', { tags: ['nudity'], secs: 60, where: 'together', needs: { b: ['feel-lower'] } }),
  w('w4-60', 4, 'Choose together', 'Each name one thing you want right now, and do both, one after the other, for 30 seconds each.', { tags: ['nudity'], secs: 60, where: 'together' }),

  // More apart
  w('w4-61', 4, 'Moan it out', 'Touch yourself slowly and let {b} hear every sound you make for 60 seconds.', { tags: ['nudity'], secs: 60, where: 'apart' }),
  w('w4-62', 4, 'Breathe together', 'Match your breath and pace to {b} on the call, and keep it up for 60 seconds.', { tags: ['nudity'], secs: 60, where: 'apart' }),
  w('w4-63', 4, 'Fantasy aloud', 'Narrate a fantasy about the two of you, slowly and in detail, while you touch yourself for 60 seconds.', { tags: ['dirty-talk', 'nudity'], dir: { 'dirty-talk': 'ab' }, secs: 60, where: 'apart' }),
  w('w4-64', 4, 'Describe the heat', 'Stroke your {a:genitals} slowly and tell {b} exactly how it feels, over and over, for 45 seconds.', { tags: ['dirty-talk', 'nudity'], dir: { 'dirty-talk': 'ab' }, secs: 45, where: 'apart', needs: { a: ['feel-lower'] } }),
  w('w4-65', 4, 'Lay back', 'Lie back on camera and show {b} your whole bare body for 30 seconds before touching anything.', { tags: ['photos', 'nudity'], secs: 30, where: 'apart' }),
  w('w4-66', 4, 'Pillow ride', 'Straddle a pillow on camera and ride it slowly while {b} watches for 45 seconds.', { tags: ['nudity'], secs: 45, where: 'apart', needs: { a: ['straddle'] } }),
  w('w4-67', 4, 'Hands on command', 'Place your hands exactly where {b} tells you, one command at a time, for 60 seconds.', { tags: ['dominance', 'nudity'], dir: { dominance: 'ba' }, secs: 60, where: 'apart' }),
  w('w4-68', 4, 'Voice only', 'Turn the camera off, close your eyes, and listen to {b}\'s voice while you touch yourself for 45 seconds.', { tags: ['nudity'], secs: 45, where: 'apart' }),
  w('w4-69', 4, 'Ten to finish', 'Count slowly down from ten while you touch yourself, and finish on zero if you both want.', { tags: ['climax', 'nudity'], secs: 60, where: 'apart', needs: { a: ['feel-lower'] } }),
  w('w4-70', 4, 'If I were there', 'Tell {b}, step by step, everything you would do the moment you got your hands on {b:them}.', { tags: ['dirty-talk', 'nudity'], dir: { 'dirty-talk': 'ab' }, where: 'apart' }),
  w('w4-71', 4, 'Copy me', 'Ask {b} to describe how {b:they} touch {b:themself} and copy every move exactly, for 60 seconds.', { tags: ['nudity', 'dominance'], dir: { dominance: 'ba' }, secs: 60, where: 'apart' }),
  w('w4-72', 4, 'Show the glow', 'Show {b} your hands after touching yourself and describe what you want {b:them} to do with them.', { tags: ['dirty-talk', 'photos', 'nudity'], dir: { 'dirty-talk': 'ab' }, where: 'apart' }),
  w('w4-73', 4, 'Together on three', 'Tease yourself toward the edge, and on a count of three both stop and breathe, then start again.', { tags: ['climax', 'nudity'], secs: 60, where: 'apart', needs: { a: ['feel-lower'] } }),
  w('w4-74', 4, 'Five-second touches', 'Make every stroke last five full seconds as you touch yourself for 60 seconds.', { tags: ['nudity'], secs: 60, where: 'apart' }),
  w('w4-75', 4, 'Through underwear', 'Rub slowly over your underwear first, then go bare only when {b} says so, for 45 seconds.', { tags: ['dominance', 'nudity'], dir: { dominance: 'ba' }, secs: 45, where: 'apart' }),
  w('w4-76', 4, 'Aftercare call', 'Stay on the call afterwards and tell {b} the three things you loved most about tonight.', { where: 'apart' }),
  w('w4-77', 4, 'Name on lips', 'Say {b}\'s name slowly each time you move your hand, for 45 seconds.', { tags: ['nudity'], secs: 45, where: 'apart' }),
];


// ============================================================================
// ACCESS-SPECIFIC CARDS (written for a partner with a physical access need; shown only when it applies)
// ============================================================================

export const WHEEL_ACCESS: WheelCard[] = [
  // ---- Heat 1 ----
  w('w1-78', 1, 'Eye level', 'Bring your face to {b:their} height, from the chair, sofa, or edge of the bed, and share a slow kiss for 30 seconds.', { forAccess: { b: 'mobility' }, secs: 30, where: 'together' }),
  w('w1-79', 1, 'Come to me', 'Hold your arms out and let {b} come to you for a slow hug and a kiss that lasts 30 seconds.', { forAccess: { a: 'mobility' }, secs: 30, where: 'together' }),
  w('w1-80', 1, 'Beside the chair', 'Settle beside {b:their} chair or on the sofa next to {b:them} and rest your head on {b:their} shoulder for 40 seconds.', { forAccess: { b: 'mobility' }, secs: 40, where: 'together' }),
  w('w1-81', 1, 'Warm spots', 'Brush one fingertip along {b:their} arms, neck, and shoulders and ask where it feels strongest, for 40 seconds.', { forAccess: { b: 'sensation' }, secs: 40, where: 'together' }),
  w('w1-82', 1, 'Show me where', 'Guide {b}\'s hand to the places on you that feel best and tell {b:them} what each one does for you, for 40 seconds.', { forAccess: { a: 'sensation' }, secs: 40, where: 'together' }),
  w('w1-83', 1, 'Lips and cheek', 'Use only your lips, nose, and cheek to caress {b:their} face and neck slowly for 40 seconds.', { forAccess: { a: 'hands' }, secs: 40, where: 'together' }),
  w('w1-84', 1, 'Forearm kisses', 'Kiss slowly along {b:their} forearms and shoulders while {b:they} lie back and do nothing at all, for 40 seconds.', { forAccess: { b: 'hands' }, secs: 40, where: 'together' }),
  w('w1-85', 1, 'Lazy spoon', 'Lie on your sides, spoon close, and breathe together with no goal for 45 seconds.', { forAccess: { b: 'stamina' }, secs: 45, where: 'together' }),
  w('w1-86', 1, 'Rest and praise', 'Lie down with {b} and tell {b:them} three things you love about {b:them}, resting for a breath between each.', { forAccess: { a: 'stamina' }, where: 'together' }),
  w('w1-87', 1, 'Pillow nest', 'Build a nest of pillows around {b:them} so every part of {b:their} body is supported, then cuddle in for 45 seconds.', { forAccess: { b: 'stamina' }, secs: 45, where: 'together' }),
  w('w1-88', 1, 'Seat selfie', 'Send {b} a warm, smiling photo of you in your favourite spot to sit or lie, with one thing you want to do together.', { forAccess: { a: 'mobility' }, tags: ['photos'], where: 'apart' }),
  w('w1-89', 1, 'Three favourite spots', 'Tell {b} the three places on your body you most love being touched, and why.', { forAccess: { a: 'sensation' }, where: 'apart' }),
  w('w1-90', 1, 'Slow kiss story', 'Lie down, close your eyes, and let {b} describe a gentle kiss in slow motion for 45 seconds.', { forAccess: { a: 'stamina' }, secs: 45, where: 'apart' }),
  w('w1-91', 1, 'Your level', 'Describe how you will meet {b:their} eyes and mouth at {b:their} height when you next see each other, and what you will kiss first.', { forAccess: { b: 'mobility' }, where: 'apart' }),

  // ---- Heat 2 ----
  w('w2-77', 2, 'Lap and lock', 'With the chair braked, sit astride {b:their} lap if it is safe and wanted, and kiss {b:their} neck and shoulders for 40 seconds.', { forAccess: { b: 'mobility' }, needs: { a: ['straddle'] }, secs: 40, where: 'together' }),
  w('w2-78', 2, 'Sit on me', 'Brake your chair, invite {b} onto your lap facing you, and kiss slowly for 40 seconds.', { forAccess: { a: 'mobility' }, needs: { b: ['straddle'] }, secs: 40, where: 'together' }),
  w('w2-79', 2, 'Kneel at the chair', 'Kneel in front of {b:their} seat and kiss {b:their} hands, wrists, and inner arms, working up to {b:their} lips, for 35 seconds.', { forAccess: { b: 'mobility' }, needs: { a: ['kneel'] }, secs: 35, where: 'together' }),
  w('w2-80', 2, 'Everything to you', 'Bring a drink and a blanket to {b:their} chair or the edge of the bed, then kiss {b:them} as thanks for 30 seconds.', { forAccess: { b: 'mobility' }, needs: { a: ['move'] }, secs: 30, where: 'together' }),
  w('w2-81', 2, 'Pulled in', 'Sit on the edge of the bed or in your chair and pull {b} close by the shirt for a slow, hot kiss lasting 30 seconds.', { forAccess: { a: 'mobility' }, secs: 30, where: 'together' }),
  w('w2-82', 2, 'Neck map', 'Kiss and breathe warm air over {b:their} neck, ears, and shoulders and ask {b:them} to rate each spot out of ten, for 40 seconds.', { forAccess: { b: 'sensation' }, tags: ['temperature'], secs: 40, where: 'together' }),
  w('w2-83', 2, 'Rate me', 'Have {b} kiss and nuzzle your neck, ears, and collarbone and rate every spot out of ten as {b:they} go, for 45 seconds.', { forAccess: { a: 'sensation' }, secs: 45, where: 'together' }),
  w('w2-84', 2, 'Mouth only', 'Use only your lips, cheek, and hair to tease {b} for 40 seconds while {b:they} lie back and enjoy it.', { forAccess: { b: 'hands' }, secs: 40, where: 'together' }),
  w('w2-85', 2, 'Voice-led', 'Tell {b} exactly where and how to touch you, slowly, one instruction at a time, for 40 seconds.', { forAccess: { a: 'hands' }, tags: ['dominance'], dir: { dominance: 'ba' }, secs: 40, where: 'together' }),
  w('w2-86', 2, 'Short and sweet', 'Share three slow, deep kisses lying down, with a long pause and a breath between each, for 30 seconds.', { forAccess: { b: 'stamina' }, secs: 30, where: 'together' }),
  w('w2-87', 2, 'Pause and breathe', 'Trade a kiss, rest ten seconds with your foreheads together, and repeat, lying down, for 45 seconds.', { forAccess: { a: 'stamina' }, secs: 45, where: 'together' }),
  w('w2-88', 2, 'Seated striptease', 'Slowly take off one layer from where you are sitting, on camera, and tell {b} what you want {b:them} to do about it.', { forAccess: { a: 'mobility' }, tags: ['photos'], where: 'apart' }),
  w('w2-89', 2, 'Mouth wish', 'Describe in a low voice how you would tease {b} with your mouth if you were there, for 30 seconds.', { forAccess: { b: 'hands' }, tags: ['dirty-talk'], dir: { 'dirty-talk': 'ab' }, secs: 30, where: 'apart' }),
  w('w2-90', 2, 'Where it hums', 'Tell {b} which parts of your body hum when you imagine {b:their} touch, and describe each one, for 40 seconds.', { forAccess: { a: 'sensation' }, secs: 40, where: 'apart' }),
  w('w2-91', 2, 'Lazy call', 'Lie down comfortably and tell {b} a slow, flirty story in a low voice, resting between sentences, for 45 seconds.', { forAccess: { a: 'stamina' }, secs: 45, where: 'apart' }),

  // ---- Heat 3 ----
  w('w3-77', 3, 'Straddle the chair', 'Brake {b:their} chair, straddle {b:their} lap facing {b:them}, and grind slowly while kissing {b:their} neck for 45 seconds.', { forAccess: { b: 'mobility' }, needs: { a: ['straddle'] }, secs: 45, where: 'together' }),
  w('w3-78', 3, 'Lap ride', 'Brake your chair, let {b} straddle your lap, and hold {b:their} hips while you kiss {b:their} chest and neck for 45 seconds.', { forAccess: { a: 'mobility' }, needs: { b: ['straddle'] }, secs: 45, where: 'together' }),
  w('w3-79', 3, 'Slow transfer', 'Help {b} transfer to the bed or sofa as foreplay, slow and close, with a kiss at every step, for 60 seconds.', { forAccess: { b: 'mobility' }, needs: { a: ['carry'] }, secs: 60, where: 'together' }),
  w('w3-80', 3, 'Side-lying heat', 'Lie on your sides facing each other with pillows under your hips and between your knees, and kiss and touch for 45 seconds.', { forAccess: { a: 'mobility' }, tags: ['nudity'], secs: 45, where: 'together' }),
  w('w3-81', 3, 'Kneel and kiss', 'Kneel in front of {b} while {b:they} stay seated, and kiss and caress {b:their} inner arms, stomach, and hips for 40 seconds.', { forAccess: { b: 'mobility' }, needs: { a: ['kneel'] }, secs: 40, where: 'together' }),
  w('w3-82', 3, 'Above the line', 'Find where sensation changes on {b:their} body and spend 45 seconds kissing, breathing on, and teasing everything above it.', { forAccess: { b: 'sensation' }, tags: ['nudity'], secs: 45, where: 'together' }),
  w('w3-83', 3, 'Neck, ears, lips', 'Have {b} spend 45 seconds on your neck, ears, lips, and nipples, nothing below the waist, and say when it sings.', { forAccess: { a: 'sensation' }, tags: ['nudity'], secs: 45, where: 'together' }),
  w('w3-84', 3, 'Narrate it', 'Describe aloud, in explicit detail, what you are doing to {b:their} body as you do it, because watching and hearing is half the fun, for 40 seconds.', { forAccess: { b: 'sensation' }, tags: ['dirty-talk'], dir: { 'dirty-talk': 'ab' }, secs: 40, where: 'together' }),
  w('w3-85', 3, 'Lie back and lead', 'Lie back and tell {b} to use mouth, breath, and body weight on you while your hands rest wherever is comfortable, for 45 seconds.', { forAccess: { a: 'hands' }, tags: ['dominance'], dir: { dominance: 'ba' }, secs: 45, where: 'together' }),
  w('w3-86', 3, 'Hand over hand', 'Slide your hand under {b:theirs} and guide it slowly over your own body so {b} feels everything you do, for 40 seconds.', { forAccess: { b: 'hands' }, secs: 40, where: 'together' }),
  w('w3-87', 3, 'Spoon heat', 'Spoon behind {b} with your hips pressed in and kiss {b:their} neck and shoulder in slow, lazy breaths for 45 seconds.', { forAccess: { b: 'stamina' }, secs: 45, where: 'together' }),
  w('w3-88', 3, 'Pillow support', 'Prop yourself on pillows so nothing aches and tell {b} to touch you slowly, with breaks, for 45 seconds.', { forAccess: { a: 'stamina' }, tags: ['nudity'], secs: 45, where: 'together' }),
  w('w3-89', 3, 'Rub, no entry', 'Grind slowly against {b} through your underwear, hips together, kissing deeply, for 45 seconds.', { forAccess: { b: 'noPenetration' }, tags: ['nudity'], secs: 45, where: 'together' }),
  w('w3-90', 3, 'Thigh squeeze', 'Press your thighs together around {b:their} hand or hip and rock slowly while kissing {b:their} mouth for 45 seconds.', { forAccess: { a: 'noPenetration' }, tags: ['nudity'], secs: 45, where: 'together' }),
  w('w3-91', 3, 'Seat and neck', 'Settle comfortably in your chair or bed and slowly touch your neck, ears, and chest while {b} describes what {b:they} would do, for 40 seconds.', { forAccess: { a: 'mobility' }, secs: 40, where: 'apart' }),
  w('w3-92', 3, 'Above the waist', 'Tell {b} how it feels when you touch your lips, neck, and chest, and ask {b:them} what {b:they} would add, for 40 seconds.', { forAccess: { a: 'sensation' }, secs: 40, where: 'apart' }),
  w('w3-93', 3, 'Voice only', 'Use only your voice to guide {b} for 45 seconds: say slowly where to touch and how, and what you will do next.', { forAccess: { b: 'hands' }, tags: ['dominance'], dir: { dominance: 'ab' }, secs: 45, where: 'apart' }),

  // ---- Heat 4 ----
  w('w4-78', 4, 'Ride slowly', 'With the chair braked and {b:their} back supported, straddle {b:them} facing {b:them} and move slowly, holding {b:their} face, for 60 seconds.', { forAccess: { b: 'mobility' }, needs: { a: ['straddle', 'penetration'], b: ['penetration'] }, tags: ['nudity'], secs: 60, where: 'together' }),
  w('w4-79', 4, 'Grind on the chair', 'Brake {b:their} chair, straddle {b:their} lap, and grind slowly with skin or underwear between you, kissing deeply, for 60 seconds.', { forAccess: { b: 'mobility' }, needs: { a: ['straddle'] }, tags: ['nudity'], secs: 60, where: 'together' }),
  w('w4-80', 4, 'You on my lap', 'Brake your chair and let {b} straddle your lap, facing you, to grind and kiss for 60 seconds while you hold {b:their} hips.', { forAccess: { a: 'mobility' }, needs: { b: ['straddle'] }, tags: ['nudity'], secs: 60, where: 'together' }),
  w('w4-81', 4, 'Bed-edge oral', 'Sit on the edge of the bed or in your chair and let {b} kneel between your knees and go down on you for 60 seconds.', { forAccess: { a: 'mobility' }, needs: { a: ['feel-lower'], b: ['kneel'] }, tags: ['oral', 'nudity'], dir: { oral: 'ba' }, secs: 60, where: 'together' }),
  w('w4-82', 4, 'Side by side', 'Lie side by side with a pillow between {b:their} knees and touch each other slowly, front to front, for 60 seconds.', { forAccess: { b: 'mobility' }, tags: ['nudity'], secs: 60, where: 'together' }),
  w('w4-83', 4, 'Down on you', 'Kneel at the edge of the bed where {b} sits and go down on {b:them} slowly with tongue and lips for 60 seconds.', { forAccess: { b: 'mobility' }, needs: { a: ['kneel'], b: ['feel-lower'] }, tags: ['oral', 'nudity'], dir: { oral: 'ab' }, secs: 60, where: 'together' }),
  w('w4-84', 4, 'Everywhere else', 'Spend 60 seconds on everything above {b:their} waist, neck, ears, nipples, lips, and inner arms, with tongue, breath, and hands, until {b:they} are flushed.', { forAccess: { b: 'sensation' }, tags: ['nudity'], secs: 60, where: 'together' }),
  w('w4-85', 4, 'New hot spot', 'Spend 60 seconds finding a new erogenous spot on your body: have {b} try your scalp, ears, lips, and fingertips, and say which one makes you gasp.', { forAccess: { a: 'sensation' }, tags: ['nudity'], secs: 60, where: 'together' }),
  w('w4-86', 4, 'Watch and tell', 'Pleasure {b} however feels good for 60 seconds while telling {b:them} in explicit detail what you are doing, because hearing it is part of it.', { forAccess: { b: 'sensation' }, tags: ['dirty-talk', 'nudity'], dir: { 'dirty-talk': 'ab' }, secs: 60, where: 'together' }),
  w('w4-87', 4, 'Toy, no hands', 'Lie back and let {b} use a vibrator on you while you tell {b:them} when to speed up or ease off, for 60 seconds.', { forAccess: { a: 'hands' }, needs: { a: ['feel-lower'] }, props: ['vibrator'], tags: ['toys', 'nudity'], dir: { toys: 'ba' }, secs: 60, where: 'together' }),
  w('w4-88', 4, 'Mouth and hips', 'Use your mouth, hips, and body weight on {b} for 60 seconds while {b:they} rest their hands; no grip needed.', { forAccess: { b: 'hands' }, tags: ['nudity'], secs: 60, where: 'together' }),
  w('w4-89', 4, 'Low-effort heat', 'Lie back on pillows while {b} does all the work with slow touch and kisses, and say when to pause, for 45 seconds.', { forAccess: { a: 'stamina' }, tags: ['nudity'], secs: 45, where: 'together' }),
  w('w4-90', 4, 'Slow and held', 'Lie side by side and bring {b} toward the edge one slow stroke at a time, resting between each, over 45 seconds.', { forAccess: { b: 'stamina' }, needs: { b: ['feel-lower'] }, tags: ['climax', 'nudity'], secs: 45, where: 'together' }),
  w('w4-91', 4, 'Thigh sex', 'Press {b} close, slide between {b:their} thighs, and move slowly together, kissing, for 60 seconds.', { forAccess: { a: 'noPenetration' }, tags: ['nudity'], secs: 60, where: 'together' }),
  w('w4-92', 4, 'Skin on skin', 'Lie face to face, bare, and rub slowly against each other, bellies and hips together, with deep kisses, for 60 seconds.', { forAccess: { b: 'noPenetration' }, tags: ['nudity'], secs: 60, where: 'together' }),
  w('w4-93', 4, 'Toy, outside only', 'Use a vibrator on {b:their} outer {b:genitals} and thighs only, nothing inside, for 60 seconds.', { forAccess: { b: 'noPenetration' }, needs: { a: ['hands'], b: ['feel-lower'] }, props: ['vibrator'], tags: ['toys', 'nudity'], dir: { toys: 'ab' }, secs: 60, where: 'together' }),
  w('w4-94', 4, 'Edge, no entry', 'Tell {b} to edge you with hands and mouth only, stopping whenever you ask, for 60 seconds.', { forAccess: { a: 'noPenetration' }, needs: { a: ['feel-lower'] }, tags: ['climax', 'dominance', 'nudity'], dir: { dominance: 'ba' }, secs: 60, where: 'together' }),
  w('w4-95', 4, 'Seated show', 'Prop the camera so {b} sees you seated or lying back, and touch yourself slowly while telling {b} what you want, for 60 seconds.', { forAccess: { a: 'mobility' }, tags: ['photos', 'nudity'], secs: 60, where: 'apart' }),
  w('w4-96', 4, 'Shiver spots', 'Touch your nipples, neck, lips, and inner arms slowly and tell {b} which spot makes you shiver most, for 60 seconds.', { forAccess: { a: 'sensation' }, tags: ['nudity'], secs: 60, where: 'apart' }),
  w('w4-97', 4, 'Hands-free voice', 'Let {b} drive a hands-free or app-controlled toy on you, and describe every sensation as it changes, for 60 seconds.', { forAccess: { a: 'hands' }, props: ['vibrator'], tags: ['toys', 'nudity'], dir: { toys: 'talk' }, secs: 60, where: 'apart' }),
  w('w4-98', 4, 'Slow pauses', 'Lie back on pillows and touch yourself in slow strokes with long pauses while {b} counts your breaths, for 45 seconds.', { forAccess: { a: 'stamina' }, tags: ['nudity'], secs: 45, where: 'apart' }),
  w('w4-99', 4, 'Outer only', 'Stroke your outer {a:genitals} and thighs slowly while telling {b} what you want, nothing inside, for 60 seconds.', { forAccess: { a: 'noPenetration' }, tags: ['nudity', 'dirty-talk'], dir: { 'dirty-talk': 'ab' }, secs: 60, where: 'apart' }),
];

export const WHEEL_CARDS: readonly WheelCard[] = [...WHEEL_1, ...WHEEL_2, ...WHEEL_3, ...WHEEL_4, ...WHEEL_ACCESS];
export const WHEEL_BY_ID = new Map<string, WheelCard>(WHEEL_CARDS.map((c) => [c.id, c]));

export const WHEEL_SIZE = 12;

/** Timer length for a wheel card, shortened for low stamina. */
export const wheelSecs = (card: WheelCard, couple: CoupleSetup): number | null => (card.secs ? cardSecs(card.secs, couple) : null);

/** Card text with its own timer length restated for low-stamina couples (other numbers stay as written). */
export function wheelText(card: WheelCard, couple: CoupleSetup): string {
  const secs = wheelSecs(card, couple);
  if (!card.secs || secs === card.secs) return card.text;
  return card.text.replace(/\b(\d+)( full)? seconds/g, (m, n: string, full: string | undefined) => (Number(n) === card.secs ? `${secs}${full ?? ''} seconds` : m));
}

/** Weighted random ordering (access weighting: lower-body-feeling cards later, cards written for you earlier). */
function weightedOrder(rng: Rng, pool: readonly WheelCard[], couple: CoupleSetup, actor: 0 | 1): WheelCard[] {
  const left = [...pool];
  const out: WheelCard[] = [];
  while (left.length) {
    const c = pickCard(rng, left, [], { couple, actor })!;
    out.push(c);
    left.splice(left.indexOf(c), 1);
  }
  return out;
}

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
    const pool = weightedOrder(rng, eligible(WHEEL_CARDS, couple, actor, { heat: h, minHeat: h }), couple, actor);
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
    const pool = weightedOrder(rng, eligible(WHEEL_CARDS, couple, actor, { heat: h, minHeat: h }), couple, actor);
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
      const next = pickCard(rng, allElig, [], { couple, actor }) ?? picked[picked.length % picked.length]!;
      picked.push(next);
    }
  }

  return shuffle(picked, rng);
}
