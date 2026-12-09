import type { Card } from '../../couple/content';

export type KnowForfeit = Card;

type Extra = Omit<KnowForfeit, 'id' | 'heat' | 'text'>;

const f = (id: string, heat: 1 | 2 | 3 | 4, text: string, extra: Extra = {}): KnowForfeit => ({
  id,
  heat,
  text,
  ...extra,
});

// ============================================================================
// HEAT 1: SWEET (28 forfeits: 17 together, 11 apart)
// ============================================================================

export const FORFEITS_1: KnowForfeit[] = [
  f('f1-01', 1, 'Give {b} a warm 45-second shoulder and neck massage without saying a word.', { secs: 45, where: 'together' }),
  f('f1-02', 1, 'Look straight into {b:their} eyes for 30 seconds and tell {b:them} three things you adore about {b:them}.', { secs: 30, where: 'together' }),
  f('f1-03', 1, 'Give {b} five gentle kisses in five different places on {b:their} face and hands.', { where: 'together' }),
  f('f1-04', 1, 'Hold {b} in a slow, tight hug for 30 full seconds while swaying gently.', { secs: 30, where: 'together' }),
  f('f1-05', 1, 'Trace {b:their} palm and fingertips slowly with your fingers for 30 seconds.', { secs: 30, where: 'together' }),
  f('f1-06', 1, 'Whisper your favourite memory of the two of you directly into {b:their} ear.', { where: 'together' }),
  f('f1-07', 1, 'Let {b} rest {b:their} head in your lap while you stroke {b:their} hair for 45 seconds.', { secs: 45, where: 'together' }),
  f('f1-08', 1, 'Slow dance with {b} right where you are for 30 seconds — hum a tune if there is no music.', { secs: 30, where: 'together' }),
  f('f1-09', 1, 'Kiss {b} softly on the forehead, nose, both cheeks, and then a lingering kiss on the lips.', { where: 'together' }),
  f('f1-10', 1, 'Write a quick sweet compliment on {b:their} forearm with your fingertip and make {b:them} guess it.', { where: 'together' }),
  f('f1-11', 1, 'Make {b} a cosy drink or fetch {b:their} favourite snack right now with a bow.', { where: 'together' }),
  f('f1-12', 1, 'Let {b} pick any song and give {b:them} a dedicated 30-second foot or calf rub.', { props: ['music'], secs: 30, where: 'together' }),
  f('f1-13', 1, 'Give {b} an exaggeratedly dramatic romantic toast using three silly pet names.', { where: 'together' }),
  f('f1-14', 1, 'Sit pressed side-by-side and share one thing {b} did this week that made you proud.', { where: 'together' }),
  f('f1-15', 1, 'Gently rub {b:their} lower back in slow circles for 40 seconds.', { secs: 40, where: 'together' }),
  f('f1-16', 1, 'Take a sweet candid selfie together with {b} making your silliest couple grin.', { tags: ['photos'], where: 'together' }),
  f('f1-17', 1, 'Spend 30 seconds kissing just the back of {b:their} hands and wrists.', { secs: 30, where: 'together' }),
  // Apart (11)
  f('f1-18', 1, 'Record a 20-second voice note listing five small things you love about {b}.', { secs: 20, where: 'apart' }),
  f('f1-19', 1, 'Send {b} a sweet photo from your camera roll that reminds you of {b:them} and explain why.', { tags: ['photos'], where: 'apart' }),
  f('f1-20', 1, 'Tell {b} on call or in chat the story of the moment you knew you were falling for {b:them}.', { where: 'apart' }),
  f('f1-21', 1, 'Blow {b} a slow kiss on camera and hold eye contact for 20 silent seconds.', { secs: 20, where: 'apart' }),
  f('f1-22', 1, 'Write a three-sentence love note in chat that {b} can wake up and re-read tomorrow.', { where: 'apart' }),
  f('f1-23', 1, 'Queue up a song that reminds you of {b} and tell {b:them} the exact lyric that hits hardest.', { where: 'apart' }),
  f('f1-24', 1, 'Describe in warm detail the perfect Sunday morning you want to spend with {b} next.', { where: 'apart' }),
  f('f1-25', 1, 'Hold something of {b:theirs} (or hug a pillow) on camera for 20 seconds and tell {b:them} what you miss.', { secs: 20, where: 'apart' }),
  f('f1-26', 1, 'Give {b} a genuinely heartfelt 20-second compliment without breaking eye contact on video.', { secs: 20, where: 'apart' }),
  f('f1-27', 1, 'Promise {b} one thoughtful little treat or date you will plan the next time you reunite.', { where: 'apart' }),
  f('f1-28', 1, 'Send {b} a selfie giving your warmest smile right now.', { tags: ['photos'], where: 'apart' }),
];

// ============================================================================
// HEAT 2: FLIRTY (28 forfeits: 17 together, 11 apart)
// ============================================================================

export const FORFEITS_2: KnowForfeit[] = [
  f('f2-01', 2, 'Kiss {b} slowly down {b:their} neck from jawline to collarbone for 30 seconds.', { secs: 30, where: 'together' }),
  f('f2-02', 2, 'Give {b} a deep, unhurried French kiss for 20 full seconds.', { secs: 20, where: 'together' }),
  f('f2-03', 2, 'Keep your hands behind your back while kissing {b} softly for 25 seconds.', { secs: 25, where: 'together' }),
  f('f2-04', 2, 'Whisper a cheeky, flirty confession in {b:their} ear that makes {b:them} blush.', { where: 'together' }),
  f('f2-05', 2, 'Trace your fingertips gently under {b:their} shirt along {b:their} ribs and waist for 30 seconds.', { secs: 30, where: 'together' }),
  f('f2-06', 2, 'Slowly remove one piece of your own clothing while locking eyes with {b}.', { where: 'together' }),
  f('f2-07', 2, 'Hover your lips millimetres from {b:their} lips for 15 seconds before finally kissing {b:them}.', { secs: 15, where: 'together' }),
  f('f2-08', 2, 'Give {b} a playful smack on the butt followed by a slow, lingering squeeze.', { tags: ['spanking'], where: 'together' }),
  f('f2-09', 2, 'Sit in {b:their} lap facing {b:them} and kiss {b:their} neck and lips for 30 seconds.', { secs: 30, where: 'together' }),
  f('f2-10', 2, 'Gently nibble {b:their} earlobe and breathe warmly against {b:their} neck for 20 seconds.', { tags: ['temperature'], secs: 20, where: 'together' }),
  f('f2-11', 2, 'Let {b} take total control of your hands for 30 seconds — {b:they} put them wherever {b:they} want.', { tags: ['dominance'], secs: 30, where: 'together' }),
  f('f2-12', 2, 'Pin {b:their} wrists lightly above {b:their} head and kiss {b:them} deeply for 20 seconds.', { tags: ['restraint'], secs: 20, where: 'together' }),
  f('f2-13', 2, 'Take {b} to a doorway or hallway outside the bedroom for a secret 20-second make-out.', { tags: ['outside-bedroom'], secs: 20, where: 'together' }),
  f('f2-14', 2, 'Blindfold {b} and deliver three unpredictable slow kisses anywhere above the waist.', { props: ['blindfold'], tags: ['restraint'], where: 'together' }),
  f('f2-15', 2, 'Trace an ice cube briefly along {b:their} collarbone and chase the cold with warm kisses.', { props: ['ice'], tags: ['temperature'], where: 'together' }),
  f('f2-16', 2, 'Warm massage oil in your palms and knead {b:their} lower back and hips for 40 seconds.', { props: ['oil'], secs: 40, where: 'together' }),
  f('f2-17', 2, 'Lick a tiny dab of honey or chocolate off {b:their} wrist or collarbone.', { props: ['food'], tags: ['food'], where: 'together' }),
  // Apart (11)
  f('f2-18', 2, 'Send {b} a 20-second voice note describing exactly how you want to kiss {b:them} tonight.', { secs: 20, where: 'apart' }),
  f('f2-19', 2, 'Slowly slip off one layer (jacket, sweater, or shirt) on camera while smiling at {b}.', { where: 'apart' }),
  f('f2-20', 2, 'Trace your own neck and collarbone slowly on camera for 20 seconds while watching {b}.', { secs: 20, where: 'apart' }),
  f('f2-21', 2, 'Whisper a flirty secret right into the mic as if your lips were at {b:their} ear.', { tags: ['dirty-talk'], where: 'apart' }),
  f('f2-22', 2, 'Send {b} a teasing mirror photo or close-up selfie showing a hint of bare skin.', { tags: ['photos'], where: 'apart' }),
  f('f2-23', 2, 'Bite your bottom lip and tell {b} the exact spot on {b:their} body you crave kissing next.', { where: 'apart' }),
  f('f2-24', 2, 'Type a cheeky three-sentence fantasy of making out with {b} in chat right now.', { where: 'apart' }),
  f('f2-25', 2, 'Give {b} a bold 25-second flirt in character as a stranger meeting {b:them} at a hotel bar.', { tags: ['roleplay'], secs: 25, where: 'apart' }),
  f('f2-26', 2, 'Put on your favourite underwear or lingerie and give {b} a 15-second tease on video.', { props: ['lingerie'], secs: 15, where: 'apart' }),
  f('f2-27', 2, 'Follow one playful command from {b} on camera for 20 seconds.', { tags: ['dominance'], secs: 20, where: 'apart' }),
  f('f2-28', 2, 'Record a slow, low-voiced 15-second countdown telling {b} what happens when you meet.', { secs: 15, where: 'apart' }),
];

// ============================================================================
// HEAT 3: STEAMY (28 forfeits: 17 together, 11 apart)
// ============================================================================

export const FORFEITS_3: KnowForfeit[] = [
  f('f3-01', 3, 'Kiss and lick slowly down {b:their} bare {b:chest} and ribs for 30 seconds.', { tags: ['nudity'], secs: 30, where: 'together' }),
  f('f3-02', 3, 'Unclasp or slide off one more layer from {b} using only your teeth and hands.', { where: 'together' }),
  f('f3-03', 3, 'Tease {b:their} inner thighs with slow lips and warm breath for 30 seconds without touching {b:their} {b:genitals} yet.', { secs: 30, where: 'together' }),
  f('f3-04', 3, 'Grind slowly against {b:their} lap or thigh for 30 seconds while kissing {b:their} neck.', { secs: 30, where: 'together' }),
  f('f3-05', 3, 'Touch {b:their} {b:genitals} gently over underwear (or bare skin) for 30 seconds at {b:their} favourite pace.', { tags: ['nudity'], secs: 30, where: 'together' }),
  f('f3-06', 3, 'Let {b} strip off your shirt or underwear slowly while you hold your hands behind your head.', { tags: ['nudity'], where: 'together' }),
  f('f3-07', 3, 'Whisper three dirty, specific things you want {b} to do to you tonight.', { tags: ['dirty-talk'], where: 'together' }),
  f('f3-08', 3, 'Give {b} three firm playful spanks on bare skin, then soothe the spot with warm kisses.', { tags: ['spanking', 'nudity'], where: 'together' }),
  f('f3-09', 3, 'Kneel between {b:their} knees and kiss right up to the edge of {b:their} {b:genitals} for 25 seconds.', { tags: ['oral'], secs: 25, where: 'together' }),
  f('f3-10', 3, 'Blindfold {b} and tease {b:their} bare waist, {b:chest}, and hips with slow hands for 40 seconds.', { props: ['blindfold'], tags: ['restraint', 'nudity'], secs: 40, where: 'together' }),
  f('f3-11', 3, 'Pour warm massage oil over {b:their} back and thighs and rub skin-to-skin for 45 seconds.', { props: ['oil'], tags: ['nudity'], secs: 45, where: 'together' }),
  f('f3-12', 3, 'Tie {b:their} wrists gently with soft ties and kiss everywhere {b:they} cannot touch back for 30 seconds.', { props: ['restraints'], tags: ['restraint'], secs: 30, where: 'together' }),
  f('f3-13', 3, 'Let {b} use a vibrator lightly over your underwear or skin for 30 seconds while you try not to squirm.', { props: ['vibrator'], tags: ['toys'], secs: 30, where: 'together' }),
  f('f3-14', 3, 'Trace a cold ice cube down {b:their} bare stomach and inner thighs, warming each spot with your tongue.', { props: ['ice'], tags: ['temperature', 'nudity'], secs: 30, where: 'together' }),
  f('f3-15', 3, 'Pin {b} onto the bed and obey one steamy command from {b} for 30 seconds.', { tags: ['dominance'], secs: 30, where: 'together' }),
  f('f3-16', 3, 'Step into the shower or bathroom doorway together and kiss shirtless against the wall for 25 seconds.', { tags: ['outside-bedroom', 'nudity'], secs: 25, where: 'together' }),
  f('f3-17', 3, 'Hold eye contact in front of a mirror while {b} touches your bare {a:chest} and hips for 25 seconds.', { props: ['mirror'], tags: ['nudity'], secs: 25, where: 'together' }),
  // Apart (11)
  f('f3-18', 3, 'Take off your shirt (and bra if worn) on camera and slowly touch your bare {a:chest} for 25 seconds.', { tags: ['nudity'], secs: 25, where: 'apart' }),
  f('f3-19', 3, 'Record a 20-second voice note of heavy breathing and explicit dirty talk meant only for {b}.', { tags: ['dirty-talk'], secs: 20, where: 'apart' }),
  f('f3-20', 3, 'Show {b} your bare hips and waist on camera while slowly pulling down the edge of your underwear.', { tags: ['nudity'], where: 'apart' }),
  f('f3-21', 3, 'Touch your own inner thighs and over your underwear for 30 seconds while {b} guides your pace.', { tags: ['dominance'], secs: 30, where: 'apart' }),
  f('f3-22', 3, 'Send {b} a close-up cheeky photo of bare skin with a bold caption about tonight.', { tags: ['photos', 'nudity'], where: 'apart' }),
  f('f3-23', 3, 'Roleplay a steamy late-night "lock the door and strip" phone scenario for 30 seconds.', { tags: ['roleplay', 'dirty-talk'], secs: 30, where: 'apart' }),
  f('f3-24', 3, 'Touch your bare {a:clit} lightly through slow teasing circles while {b} counts 20 seconds.', { body: { a: 'vulva' }, tags: ['nudity'], secs: 20, where: 'apart' }),
  f('f3-25', 3, 'Stroke your {a:genitals} slowly over or out of your underwear on video while {b} watches for 20 seconds.', { body: { a: 'penis' }, tags: ['nudity'], secs: 20, where: 'apart' }),
  f('f3-26', 3, 'Rub warm oil or lotion over your own chest and stomach on camera for 25 seconds.', { props: ['oil'], tags: ['nudity'], secs: 25, where: 'apart' }),
  f('f3-27', 3, 'Show {b} your underwear or lingerie up close on camera and slip it off slowly.', { props: ['lingerie'], tags: ['nudity'], where: 'apart' }),
  f('f3-28', 3, 'Describe in vivid, heated detail what you wish {b:their} tongue was doing to you right now.', { tags: ['oral', 'dirty-talk'], where: 'apart' }),
];

// ============================================================================
// HEAT 4: EXPLICIT (28 forfeits: 17 together, 11 apart)
// ============================================================================

export const FORFEITS_4: KnowForfeit[] = [
  f('f4-01', 4, 'Go down on {b:their} {b:genitals} with slow, attentive oral for 60 full seconds.', { tags: ['oral', 'nudity'], secs: 60, where: 'together' }),
  f('f4-02', 4, 'Stroke or finger {b:their} {b:genitals} steadily while kissing {b:them} deeply for 60 seconds.', { tags: ['nudity'], secs: 60, where: 'together' }),
  f('f4-03', 4, 'Lick and suck {b:their} {b:clit} with steady rhythm for 45 seconds while watching {b:their} reaction.', { body: { b: 'vulva' }, tags: ['oral', 'nudity'], secs: 45, where: 'together' }),
  f('f4-04', 4, 'Take {b:their} {b:genitals} into your mouth slowly, alternating deep suction and tongue swirls for 45 seconds.', { body: { b: 'penis' }, tags: ['oral', 'nudity'], secs: 45, where: 'together' }),
  f('f4-05', 4, 'Climb on top (or position from behind) and move together slowly for 60 seconds — eyes locked.', { tags: ['nudity'], secs: 60, where: 'together' }),
  f('f4-06', 4, 'Slide your fingers inside and around {b:their} {b:genitals} while rubbing {b:their} {b:clit} for 60 seconds.', { body: { b: 'vulva' }, tags: ['nudity'], secs: 60, where: 'together' }),
  f('f4-07', 4, 'Oil your hands and give {b:their} {b:genitals} a slick, attentive handjob for 60 seconds.', { body: { b: 'penis' }, props: ['oil'], tags: ['nudity'], secs: 60, where: 'together' }),
  f('f4-08', 4, 'Get into 69 together and pleasure each other orally for 45 seconds.', { tags: ['oral', 'nudity'], secs: 45, where: 'together' }),
  f('f4-09', 4, 'Edge {b} manually or orally for 60 seconds — stopping right at the peak, then kissing slowly.', { tags: ['climax', 'nudity'], secs: 60, where: 'together' }),
  f('f4-10', 4, 'Masturbate right beside {b} for 45 seconds while maintaining eye contact and dirty-talking.', { tags: ['dirty-talk', 'nudity'], secs: 45, where: 'together' }),
  f('f4-11', 4, 'Bring {b} all the way to climax using your mouth, fingers, or toys — no rush.', { tags: ['climax', 'nudity'], where: 'together' }),
  f('f4-12', 4, 'Use a vibrator directly on {b:their} {b:clit} while kissing {b:their} thighs and {b:chest} for 45 seconds.', { body: { b: 'vulva' }, props: ['vibrator'], tags: ['toys', 'nudity'], secs: 45, where: 'together' }),
  f('f4-13', 4, 'Hold a vibrator against the base or tip of {b:their} {b:genitals} while stroking for 45 seconds.', { body: { b: 'penis' }, props: ['vibrator'], tags: ['toys', 'nudity'], secs: 45, where: 'together' }),
  f('f4-14', 4, 'Tie {b:their} wrists softly, blindfold {b:them}, and tease {b:their} {b:genitals} with your mouth for 45 seconds.', { props: ['restraints', 'blindfold'], tags: ['restraint', 'oral', 'nudity'], secs: 45, where: 'together' }),
  f('f4-15', 4, 'Deliver three firm spanks while holding {b:their} hips, then plunge or stroke deeply for 45 seconds.', { tags: ['spanking', 'nudity'], secs: 45, where: 'together' }),
  f('f4-16', 4, 'Bend {b} over a couch or table outside the bedroom and pleasure {b:them} from behind for 45 seconds.', { tags: ['outside-bedroom', 'nudity'], secs: 45, where: 'together' }),
  f('f4-17', 4, 'With plenty of lube/oil and gentle pace, tease around {b:their} anal rim while stroking {b:their} {b:genitals}.', { props: ['oil'], tags: ['anal', 'nudity'], secs: 45, where: 'together' }),
  // Apart (11)
  f('f4-18', 4, 'Get completely naked on camera and pleasure your {a:genitals} slowly for 45 seconds while {b} watches.', { tags: ['nudity'], secs: 45, where: 'apart' }),
  f('f4-19', 4, 'Let {b} control your exact pace and speed as you touch your {a:genitals} on video for 45 seconds.', { tags: ['dominance', 'nudity'], secs: 45, where: 'apart' }),
  f('f4-20', 4, 'Record a 25-second explicit audio clip of your real moans and dirty talk while touching yourself.', { tags: ['dirty-talk', 'nudity'], secs: 25, where: 'apart' }),
  f('f4-21', 4, 'Use a vibrator on your {a:clit} on camera for 45 seconds while {b} tells you what {b:they} wish {b:they} were doing.', { body: { a: 'vulva' }, props: ['vibrator'], tags: ['toys', 'nudity'], secs: 45, where: 'apart' }),
  f('f4-22', 4, 'Use lube or oil to stroke your {a:genitals} up close on camera for 45 seconds.', { body: { a: 'penis' }, props: ['oil'], tags: ['nudity'], secs: 45, where: 'apart' }),
  f('f4-23', 4, 'Edge yourself on video for 45 seconds and stop the moment {b} says "hands off."', { tags: ['climax', 'dominance', 'nudity'], secs: 45, where: 'apart' }),
  f('f4-24', 4, 'Send {b} a bold, explicit close-up photo of your bare body right now.', { tags: ['photos', 'nudity'], where: 'apart' }),
  f('f4-25', 4, 'Touch yourself all the way to climax on video (or audio) while keeping {b} on the line.', { tags: ['climax', 'nudity'], where: 'apart' }),
  f('f4-26', 4, 'Position a mirror behind you on camera so {b} gets a full view while you touch yourself for 30 seconds.', { props: ['mirror'], tags: ['nudity'], secs: 30, where: 'apart' }),
  f('f4-27', 4, 'Bring yourself right to the brink on call and beg {b} explicitly for permission to finish.', { tags: ['climax', 'dirty-talk', 'dominance'], where: 'apart' }),
  f('f4-28', 4, 'Describe in raw, explicit detail every step of how you would fuck {b} tonight.', { tags: ['dirty-talk'], where: 'apart' }),
];

export const FORFEITS: KnowForfeit[] = [
  ...FORFEITS_1,
  ...FORFEITS_2,
  ...FORFEITS_3,
  ...FORFEITS_4,
];

export const FORFEIT_BY_ID = new Map<string, KnowForfeit>(FORFEITS.map((item) => [item.id, item]));
