import type { Card } from '../../couple/content';
import type { Heat } from '../../couple/setup';

export type RoundType =
  | 'no-hands'
  | 'dont-react'
  | 'statue'
  | 'massage'
  | 'countdown-tease'
  | 'look-only';

export const ALL_ROUND_TYPES: readonly RoundType[] = [
  'no-hands',
  'dont-react',
  'statue',
  'massage',
  'countdown-tease',
  'look-only',
] as const;

export interface RoundTypeMeta {
  id: RoundType;
  label: string;
  icon: string;
  tagline: string;
}

export const ROUND_TYPES: Record<RoundType, RoundTypeMeta> = {
  'no-hands': {
    id: 'no-hands',
    label: 'No Hands',
    icon: '💋',
    tagline: 'Lips, breath, or one finger only — no touching back.',
  },
  'dont-react': {
    id: 'dont-react',
    label: "Don't React",
    icon: '😏',
    tagline: 'Stay completely composed while your partner tries to break you.',
  },
  statue: {
    id: 'statue',
    label: 'Statue',
    icon: '🗿',
    tagline: 'Hold perfectly still while your partner teases.',
  },
  massage: {
    id: 'massage',
    label: 'Massage',
    icon: '💆',
    tagline: 'Slow, guided touch that deepens step by step.',
  },
  'countdown-tease': {
    id: 'countdown-tease',
    label: 'Countdown Tease',
    icon: '⏳',
    tagline: 'Escalating every 30s — no going further until the timer ends.',
  },
  'look-only': {
    id: 'look-only',
    label: 'Look Only',
    icon: '👀',
    tagline: 'Sixty seconds of looking without touching, then share what you love.',
  },
};

export interface SlowBurnCard extends Card {
  deck: RoundType | 'reward';
  secs: number;
  steps?: readonly string[];
  followUp?: string;
}

type Extra = Omit<SlowBurnCard, 'id' | 'deck' | 'heat' | 'text' | 'secs'>;

const mk = (deck: RoundType | 'reward') =>
  (id: string, heat: Heat, secs: number, text: string, extra: Extra = {}): SlowBurnCard => ({
    id,
    deck,
    heat,
    secs,
    text,
    ...extra,
  });

const nh = mk('no-hands');
const dr = mk('dont-react');
const st = mk('statue');
const ms = mk('massage');
const ct = mk('countdown-tease');
const lo = mk('look-only');
const rw = mk('reward');

// ============================================================================
// 1. NO HANDS (21 per heat = 84 cards)
// ============================================================================

export const NO_HANDS_CARDS: readonly SlowBurnCard[] = [
  // Heat 1 (Sweet)
  nh('nh1-01', 1, 30, 'Keep both hands behind your back and kiss {b} gently across {b:their} cheeks, forehead, and nose. {b} cannot touch back.', { where: 'together' }),
  nh('nh1-02', 1, 35, 'Using only one fingertip, trace slow shapes across {b:their} palm and wrist while {b} keeps {b:their} hands still.', { where: 'together' }),
  nh('nh1-03', 1, 30, 'Give {b} soft, lingering lip-only kisses along {b:their} jawline while {b} rests {b:their} hands in {b:their} lap.', { where: 'together' }),
  nh('nh1-04', 1, 40, 'Brush your lips softly against {b:their} ear and whisper three sweet things you admire about {b:them}. Hands stay off!', { where: 'together' }),
  nh('nh1-05', 1, 30, 'Trace one finger gently along {b:their} collarbone from shoulder to shoulder while {b} resists reaching for you.', { where: 'together' }),
  nh('nh1-06', 1, 35, 'Press a single warm kiss to the tip of each of {b:their} fingers while {b} holds completely still.', { where: 'together' }),
  nh('nh1-07', 1, 45, 'With hands tucked away, breathe warm air lightly along {b:their} neck and place one slow kiss behind {b:their} ear.', { where: 'together', tags: ['temperature'] }),
  nh('nh1-08', 1, 30, 'Use only your nose and lips to nuzzle {b:their} cheek and temple gently. Neither of you may use hands.', { where: 'together' }),
  nh('nh1-09', 1, 40, 'Draw one fingertip down the back of {b:their} neck and across {b:their} shoulder blades as lightly as a feather.', { where: 'together' }),
  nh('nh1-10', 1, 35, 'Give {b} slow butterfly kisses on {b:their} cheek and brow while {b} keeps {b:their} arms at {b:their} sides.', { where: 'together' }),
  nh('nh1-11', 1, 40, 'Trace one finger around {b:their} lips without kissing yet—until the final five seconds. {b} cannot pull you in.', { where: 'together' }),
  nh('nh1-12', 1, 30, 'Hold hands behind your own back and plant tiny, affectionate kisses down {b:their} forearm to {b:their} wrist.', { where: 'together' }),
  nh('nh1-13', 1, 45, 'Use a soft feather or silk scarf held between your teeth or one finger to brush {b:their} face and neck.', { where: 'together', props: ['feather'] }),
  nh('nh1-14', 1, 40, 'Kiss only the corners of {b:their} mouth slowly while {b} keeps {b:their} hands folded behind {b:them}.', { where: 'together' }),
  nh('nh1-15', 1, 35, 'With {b:their} hands resting on {b:their} knees, trace one finger slowly along {b:their} eyebrow, cheek, and chin.', { where: 'apart' }),
  nh('nh1-16', 1, 35, 'On camera or voice, guide {b} to keep {b:their} hands behind {b:their} back while you blow slow kisses and describe exactly where each one lands.', { where: 'apart' }),
  nh('nh1-17', 1, 40, 'Have {b} sit on {b:their} hands while you trace slow, imaginary kisses across {b:their} face and neck with words.', { where: 'apart' }),
  nh('nh1-18', 1, 35, 'Tell {b} to close {b:their} eyes with hands in {b:their} lap while you softly describe tracing one finger along {b:their} collarbone.', { where: 'apart' }),
  nh('nh1-19', 1, 45, 'Keep {b} hands-free on video while you press your lips near the mic and whisper slow, sweet nothings to {b:them}.', { where: 'apart' }),
  nh('nh1-20', 1, 40, 'Have {b} rest {b:their} palms face-up on the table while you describe kissing every knuckle slowly.', { where: 'apart' }),
  nh('nh1-21', 1, 35, 'Ask {b} to tuck {b:their} hands under a pillow while you describe tracing the shape of a heart on {b:their} cheek with just your lips.', { where: 'apart' }),

  // Heat 2 (Flirty)
  nh('nh2-01', 2, 40, 'Hands behind your back! Kiss slowly down the side of {b:their} neck to {b:their} collarbone while {b} resists touching you.', { where: 'together' }),
  nh('nh2-02', 2, 45, 'Use one fingertip to trace slow teasing lines along {b:their} ribs over {b:their} shirt. {b} must keep hands off.', { where: 'together' }),
  nh('nh2-03', 2, 35, 'Hover your lips a hair away from {b:their} mouth, breathing softly without kissing until the last few seconds.', { where: 'together' }),
  nh('nh2-04', 2, 45, 'With only your lips, tease {b:their} earlobe and the hollow beneath {b:their} ear while {b} keeps {b:their} hands clasped.', { where: 'together' }),
  nh('nh2-05', 2, 40, 'Draw one fingertip slowly down {b:their} spine over {b:their} clothes, pausing every few inches. {b} cannot reach back.', { where: 'together' }),
  nh('nh2-06', 2, 45, 'Use only your lips and tongue to leave slow, teasing kisses from {b:their} wrist up to the crook of {b:their} elbow.', { where: 'together' }),
  nh('nh2-07', 2, 40, 'Trace one finger lightly along the waistband of {b:their} clothes without going underneath. {b} keeps hands behind {b:their} back.', { where: 'together' }),
  nh('nh2-08', 2, 45, 'Nibble gently on {b:their} lower lip, then pull back an inch and smile. {b} may not grab you.', { where: 'together' }),
  nh('nh2-09', 2, 45, 'With one finger only, circle slowly around the base of {b:their} throat and dip to {b:their} collarbone.', { where: 'together' }),
  nh('nh2-10', 2, 50, 'Whisper warm breath right over {b:their} closed eyelids, cheeks, and parted lips with zero hands allowed.', { where: 'together', tags: ['temperature'] }),
  nh('nh2-11', 2, 45, 'Keep your hands tucked in your pockets and kiss {b} deeply, pulling away every ten seconds to make {b} chase.', { where: 'together' }),
  nh('nh2-12', 2, 40, 'Use one fingertip to trace the curve of {b:their} hip and outer thigh over {b:their} clothes while {b} stays still.', { where: 'together' }),
  nh('nh2-13', 2, 45, 'Hold an ice cube between your lips or two fingers and glide it once along {b:their} collarbone, then follow with warm lips.', { where: 'together', props: ['ice'], tags: ['temperature'] }),
  nh('nh2-14', 2, 40, 'Let {b} wear a blindfold with hands in {b:their} lap while you place unpredictable soft kisses on {b:their} face and neck.', { where: 'together', props: ['blindfold'] }),
  nh('nh2-15', 2, 40, 'On video or call, {b} sits on {b:their} hands while you trace your own lips with one finger and describe kissing {b:their} neck.', { where: 'apart' }),
  nh('nh2-16', 2, 45, 'Tell {b} to keep {b:their} hands behind {b:their} head while you slowly describe where you want to kiss {b:them} tonight.', { where: 'apart' }),
  nh('nh2-17', 2, 45, '{b} keeps both hands visible and still while you lean close to the mic and whisper what {b:their} mouth does to you.', { where: 'apart', tags: ['dirty-talk'] }),
  nh('nh2-18', 2, 40, 'Have {b} press {b:their} back to the wall with hands down while you guide {b:them} through imagining your lips along {b:their} jaw.', { where: 'apart' }),
  nh('nh2-19', 2, 45, '{b} may only use one finger on {b:their} own collarbone as you direct the exact pace and path over voice.', { where: 'apart' }),
  nh('nh2-20', 2, 40, 'Ask {b} to hold {b:their} hands behind {b:their} back while you tease {b:them} with slow, flirty compliments on camera.', { where: 'apart' }),
  nh('nh2-21', 2, 45, 'Tell {b} to keep {b:their} hands flat on {b:their} thighs while you describe trailing one fingertip down {b:their} waist.', { where: 'apart' }),

  // Heat 3 (Steamy)
  nh('nh3-01', 3, 50, 'No hands! Use only your lips and warm breath along {b:their} bare stomach and hips while {b} keeps {b:their} hands above {b:their} head.', { where: 'together' }),
  nh('nh3-02', 3, 45, 'Trace one fingertip slowly around {b:their} {b:chest}, circling closer without touching the center until the last 10 seconds.', { where: 'together' }),
  nh('nh3-03', 3, 50, 'Kiss and softly lick from {b:their} collarbone down to {b:their} {b:chest} with your hands clasped behind your back.', { where: 'together' }),
  nh('nh3-04', 3, 45, 'Draw one fingertip lightly along {b:their} bare inner thigh, stopping just short of {b:their} {b:genitals}. {b} cannot touch you.', { where: 'together' }),
  nh('nh3-05', 3, 50, 'With hands behind your back, place slow open-mouthed kisses down {b:their} bare lower back and the top curve of {b:their} hips.', { where: 'together' }),
  nh('nh3-06', 3, 45, 'Use only your lips and breath right against {b:their} {b:chest} through thin fabric or bare skin while {b} holds back.', { where: 'together' }),
  nh('nh3-07', 3, 50, 'Glide a single fingertip up and down the crease where {b:their} thigh meets {b:their} hip, teasing without crossing over.', { where: 'together' }),
  nh('nh3-08', 3, 45, 'Keep your hands tucked under your thighs and kiss {b:their} neck, chest, and stomach slowly while {b} watches.', { where: 'together' }),
  nh('nh3-09', 3, 50, 'Hold {b} hands-free while you breathe warm air over {b:their} underwear or bare hips, grazing lightly with just your nose and lips.', { where: 'together', tags: ['temperature'] }),
  nh('nh3-10', 3, 50, 'Use one fingertip dipped in massage oil to trace slow figure-eights across {b:their} lower belly while {b} keeps hands off.', { where: 'together', props: ['oil'] }),
  nh('nh3-11', 3, 45, 'Nibble and kiss softly along {b:their} inner thigh, alternating sides slowly with no hands allowed on either side.', { where: 'together' }),
  nh('nh3-12', 3, 50, 'Take one finger and lightly trace the outline of {b:their} {b:genitals} over {b:their} underwear without pressing hard. {b} resists grabbing you.', { where: 'together' }),
  nh('nh3-13', 3, 45, 'Have {b} wear lingerie or underwear with hands on the headboard while you kiss every bare inch around {b:their} hips.', { where: 'together', props: ['lingerie'] }),
  nh('nh3-14', 3, 50, 'Trail a single drop of honey or chocolate across {b:their} collarbone and lick it off slowly with no hands.', { where: 'together', tags: ['food'], props: ['food'] }),
  nh('nh3-15', 3, 45, 'On camera or voice, {b} keeps {b:their} hands behind {b:their} head while {b} traces one finger across {b:their} own {b:chest} at your exact pace.', { where: 'apart' }),
  nh('nh3-16', 3, 50, '{b} must keep both hands off {b:their} body while you describe kissing {b:their} bare stomach and inner thighs in vivid detail.', { where: 'apart', tags: ['dirty-talk'] }),
  nh('nh3-17', 3, 45, 'Guide {b} to use just one finger along {b:their} own waistband and hips on video while resisting touching {b:their} {b:genitals}.', { where: 'apart' }),
  nh('nh3-18', 3, 50, 'Have {b} lie back with hands folded over {b:their} head while you whisper a slow play-by-play of teasing {b:their} {b:chest} with your lips.', { where: 'apart' }),
  nh('nh3-19', 3, 45, '{b} holds still with hands tucked under {b:their} thighs while you trace teasing circles around your own collarbone on video.', { where: 'apart' }),
  nh('nh3-20', 3, 50, 'Direct {b} to graze one fingertip down {b:their} bare ribs and lower belly—no going lower—while you watch or listen.', { where: 'apart' }),
  nh('nh3-21', 3, 45, '{b} keeps hands flat on the bed while you describe licking a slow line from {b:their} hipbone to {b:their} {b:chest}.', { where: 'apart', tags: ['dirty-talk'] }),

  // Heat 4 (Explicit)
  nh('nh4-01', 4, 60, 'With hands behind your back, use only your lips and tongue to tease around {b:their} {b:genitals}—getting oh-so close without full stimulation.', { where: 'together', tags: ['oral', 'nudity'] }),
  nh('nh4-02', 4, 50, 'Use a single fingertip to trace slow, wet circles around {b:their} {b:clit} while {b} grips the sheets and cannot touch back.', { where: 'together', body: { b: 'vulva' }, tags: ['nudity'] }),
  nh('nh4-03', 4, 50, 'Use one fingertip only to glide gently up and down {b:their} {b:genitals} from base to tip while {b} keeps hands above {b:their} head.', { where: 'together', body: { b: 'penis' }, tags: ['nudity'] }),
  nh('nh4-04', 4, 55, 'Use only your lips and breath right over {b:their} bare {b:genitals}, kissing {b:their} inner thighs in between. No hands on either side!', { where: 'together', tags: ['oral', 'nudity'] }),
  nh('nh4-05', 4, 50, 'With one finger only, lightly trace the sensitive groove along {b:their} {b:genitals} at a maddeningly slow rhythm. {b} resists grabbing your hips.', { where: 'together', tags: ['nudity'] }),
  nh('nh4-06', 4, 60, 'Tease {b:their} {b:genitals} with only soft, flat-tongued licks every few seconds, pausing to breathe warm air in between. Hands stay off!', { where: 'together', tags: ['oral', 'nudity'] }),
  nh('nh4-07', 4, 50, 'Use one lubricated fingertip to circle {b:their} {b:genitals} lazily while kissing {b:their} neck with your free hand tucked behind you.', { where: 'together', props: ['oil'], tags: ['nudity'] }),
  nh('nh4-08', 4, 55, 'Keep your hands clasped behind your back and alternate between kissing {b:their} mouth and gently sucking {b:their} {b:chest}.', { where: 'together', tags: ['nudity'] }),
  nh('nh4-09', 4, 50, 'With {b} naked and hands tied or tucked under a pillow, use only your lips to trace from {b:their} navel right down to {b:their} {b:genitals}.', { where: 'together', tags: ['nudity', 'oral', 'restraint'] }),
  nh('nh4-10', 4, 60, 'Use just the tip of your tongue to tease {b:their} {b:clit} in slow pulses—stopping for three seconds whenever {b:their} hips lift.', { where: 'together', body: { b: 'vulva' }, tags: ['oral', 'nudity'] }),
  nh('nh4-11', 4, 60, 'Use only your lips and tongue to kiss and tease the underside of {b:their} {b:genitals} slowly—no hands allowed.', { where: 'together', body: { b: 'penis' }, tags: ['oral', 'nudity'] }),
  nh('nh4-12', 4, 50, 'Hold a vibrator with one hand? No—hold it gently with just one fingertip resting on it against {b:their} inner thigh, edging closer.', { where: 'together', props: ['vibrator'], tags: ['toys', 'nudity'] }),
  nh('nh4-13', 4, 55, 'Kiss all around {b:their} bare backside and inner thighs with your hands behind your back while {b} stays completely still.', { where: 'together', tags: ['nudity'] }),
  nh('nh4-14', 4, 50, 'Using one finger only, draw slow figure-eights around {b:their} {b:genitals} and {b:their} perineum while watching {b:their} face.', { where: 'together', tags: ['nudity'] }),
  nh('nh4-15', 4, 55, 'On video or call, {b} keeps {b:their} hands behind {b:their} head while you describe using only your tongue on {b:their} {b:genitals}.', { where: 'apart', tags: ['oral', 'dirty-talk'] }),
  nh('nh4-16', 4, 50, 'Guide {b} to tease {b:their} own {b:genitals} with just a single fingertip at your exact spoken tempo—no full grip allowed.', { where: 'apart', tags: ['nudity', 'dirty-talk'] }),
  nh('nh4-17', 4, 50, '{b} keeps both hands off while you talk {b:them} through every second of how you want to taste {b:their} {b:genitals}.', { where: 'apart', tags: ['oral', 'dirty-talk'] }),
  nh('nh4-18', 4, 55, 'Have {b} rest hands behind {b:their} neck on video while you trace one finger slowly over your own {a:genitals} and hold eye contact.', { where: 'apart', tags: ['nudity'] }),
  nh('nh4-19', 4, 50, 'Direct {b} to use just one finger to trace slow circles around {b:their} {b:clit} without pressing—stopping whenever you say pause.', { where: 'apart', body: { b: 'vulva' }, tags: ['nudity'] }),
  nh('nh4-20', 4, 50, 'Direct {b} to use a single fingertip to trace from base to tip of {b:their} {b:genitals}—no stroking allowed—until the timer runs out.', { where: 'apart', body: { b: 'penis' }, tags: ['nudity'] }),
  nh('nh4-21', 4, 55, '{b} sits back with hands flat on the mattress while you give explicit, slow-paced dirty talk telling {b:them} what you would do with zero hands.', { where: 'apart', tags: ['dirty-talk'] }),
];

// ============================================================================
// 2. DON'T REACT (21 per heat = 84 cards)
// ============================================================================

export const DONT_REACT_CARDS: readonly SlowBurnCard[] = [
  // Heat 1 (Sweet)
  dr('dr1-01', 1, 30, 'Stare right into {b:their} eyes and give {b} your cheesiest, sweetest pickup line without smiling. {b} cannot laugh or look away!', { where: 'together' }),
  dr('dr1-02', 1, 35, 'Trace light tickly circles across the back of {b:their} hand and inner wrist. {b} must keep a straight, calm face.', { where: 'together' }),
  dr('dr1-03', 1, 30, 'Whisper dramatic, over-the-top romantic compliments right next to {b:their} ear while {b} tries not to smile or flinch.', { where: 'together' }),
  dr('dr1-04', 1, 35, 'Gently blow soft air across {b:their} neck and cheek while {b} tries not to shiver or giggle.', { where: 'together', tags: ['temperature'] }),
  dr('dr1-05', 1, 30, 'Slowly trace the side of {b:their} ribs with one light fingertip while {b} holds a completely poker face.', { where: 'together' }),
  dr('dr1-06', 1, 35, 'Lean in close and place tiny quick kisses on {b:their} nose, chin, and cheeks while {b} tries not to smile.', { where: 'together' }),
  dr('dr1-07', 1, 30, 'Hold {b:their} chin gently and gaze intensely at {b:their} lips as if about to kiss, without breaking character.', { where: 'together' }),
  dr('dr1-08', 1, 35, 'Run your fingertips lightly through {b:their} hair and down the back of {b:their} neck while {b} resists sighing or smiling.', { where: 'together' }),
  dr('dr1-09', 1, 30, 'Slowly trace the arch of {b:their} foot or ankle with one finger. No flinching or laughing allowed!', { where: 'together' }),
  dr('dr1-10', 1, 40, 'Tell {b} in a serious tone every tiny detail you find adorable about {b:them} while locking eyes.', { where: 'together' }),
  dr('dr1-11', 1, 35, 'Brush a feather or soft tissue lightly across {b:their} cheek and jawline. {b} cannot twitch or laugh.', { where: 'together', props: ['feather'] }),
  dr('dr1-12', 1, 30, 'Tap gently down {b:their} spine like raindrops while humming softly. {b} must stay stone-faced.', { where: 'together' }),
  dr('dr1-13', 1, 35, 'Cup {b:their} face in both hands and stay nose-to-nose, whispering sweet things until {b} blinks or laughs.', { where: 'together' }),
  dr('dr1-14', 1, 30, 'Draw invisible words on {b:their} forearm with your fingertip while staring deadpan into {b:their} eyes.', { where: 'together' }),
  dr('dr1-15', 1, 30, 'Hold serious eye contact on camera and deliver three wildly romantic compliments in a deep voice. No smiling from {b}!', { where: 'apart' }),
  dr('dr1-16', 1, 35, 'Serenade {b} dramatically with a love song lyric spoken—not sung—with total sincerity while {b} keeps a straight face.', { where: 'apart' }),
  dr('dr1-17', 1, 30, 'Do your best slow-motion wink and smolder into the camera for 30 seconds while {b} cannot smile or break gaze.', { where: 'apart' }),
  dr('dr1-18', 1, 35, 'Narrate your favourite cute memory of {b} in a dramatic movie-trailer voice. {b} loses if {b:they} smile or laugh.', { where: 'apart' }),
  dr('dr1-19', 1, 30, 'Lean close to the microphone and whisper sweet affectionate pet names slowly while {b} keeps a straight face.', { where: 'apart' }),
  dr('dr1-20', 1, 35, 'Maintain intense eye contact on video while reciting five reasons {b} is irresistible without cracking a grin.', { where: 'apart' }),
  dr('dr1-21', 1, 30, 'Pretend you are meeting {b} across a crowded cafe for the first time and give {b:them} a bold pickup line without laughing.', { where: 'apart', tags: ['roleplay'] }),

  // Heat 2 (Flirty)
  dr('dr2-01', 2, 40, 'Kiss softly along {b:their} sensitive neck spot while {b} tries not to sigh, shiver, or turn {b:their} head.', { where: 'together' }),
  dr('dr2-02', 2, 40, 'Drag your fingernails very lightly up and down {b:their} inner forearm and waist. {b} cannot flinch or gasp.', { where: 'together' }),
  dr('dr2-03', 2, 35, 'Bite {b:their} lower lip ever so gently and hold eye contact. {b} must not smile, moan, or lean forward.', { where: 'together' }),
  dr('dr2-04', 2, 45, 'Whisper exactly what you want to do to {b} later in a slow, husky voice while nibbling {b:their} earlobe.', { where: 'together' }),
  dr('dr2-05', 2, 40, 'Trail warm lips down {b:their} jawline and breathe across {b:their} throat while {b} tries to keep breathing steady.', { where: 'together', tags: ['temperature'] }),
  dr('dr2-06', 2, 40, 'Run one fingertip lightly under the edge of {b:their} shirt along {b:their} lower back. No squirming or sighing!', { where: 'together' }),
  dr('dr2-07', 2, 35, 'Straddle or sit right in {b:their} lap and rock your hips softly once or twice while locking eyes. {b} cannot react.', { where: 'together' }),
  dr('dr2-08', 2, 45, 'Kiss the inside of {b:their} wrist and slowly slide your lips up {b:their} arm while watching {b:their} eyes.', { where: 'together' }),
  dr('dr2-09', 2, 40, 'Press warm palms over {b:their} waist and pull {b:them} flush against you without kissing. {b} must stay completely calm.', { where: 'together' }),
  dr('dr2-10', 2, 40, 'Trace lightly behind {b:their} knee and up {b:their} calf while {b} tries not to jump or giggle.', { where: 'together' }),
  dr('dr2-11', 2, 45, 'Run an ice cube slowly down {b:their} neck and collarbone. {b} cannot gasp, shiver, or pull back!', { where: 'together', props: ['ice'], tags: ['temperature'] }),
  dr('dr2-12', 2, 40, 'Place {b} in a blindfold and whisper teasing promises from different sides before kissing {b:their} neck unexpectedly.', { where: 'together', props: ['blindfold'] }),
  dr('dr2-13', 2, 40, 'Trace the shape of {b:their} lips with your thumb, then slip your thumb lightly across {b:their} lower lip while staring deep.', { where: 'together' }),
  dr('dr2-14', 2, 45, 'Press your chest against {b:theirs} and breathe slowly together while whispering flirty dares into {b:their} ear.', { where: 'together' }),
  dr('dr2-15', 2, 40, 'On camera, slowly pull your collar down to bare your shoulder and trace your own neck while locking eyes. {b} cannot react!', { where: 'apart' }),
  dr('dr2-16', 2, 40, 'Tell {b} in a low, unhurried voice the sexiest dream or daydream you have had about {b:them} recently.', { where: 'apart' }),
  dr('dr2-17', 2, 45, 'Press close to the mic and slowly describe kissing {b} breathless—{b} loses if {b:they} smile, bite {b:their} lip, or sigh.', { where: 'apart' }),
  dr('dr2-18', 2, 40, 'Hold intense gaze on video while slowly biting your own lip and whispering a flirty command to {b}.', { where: 'apart', tags: ['dominance'] }),
  dr('dr2-19', 2, 45, 'Describe step by step how you would undress {b} slowly tonight while {b} tries to keep an unreadable face.', { where: 'apart' }),
  dr('dr2-20', 2, 40, 'Make soft, breathy teasing sounds close to the mic while {b} stares into the camera without flinching or smiling.', { where: 'apart' }),
  dr('dr2-21', 2, 45, 'Compliment {b:their} body with wicked, playful specificity while maintaining zero-blink eye contact.', { where: 'apart' }),

  // Heat 3 (Steamy)
  dr('dr3-01', 3, 45, 'Lick and kiss slowly along {b:their} bare collarbone and across {b:their} {b:chest}. {b} cannot moan, arch, or look away.', { where: 'together' }),
  dr('dr3-02', 3, 50, 'Glide your fingertips feather-light up and down {b:their} bare inner thighs while watching {b:their} face for any twitch.', { where: 'together' }),
  dr('dr3-03', 3, 45, 'Press your body flush against {b:theirs} in just underwear and grind slowly while {b} tries to stay silent and still.', { where: 'together' }),
  dr('dr3-04', 3, 50, 'Hold {b:their} hips gently and breathe hot air over {b:their} {b:genitals} through {b:their} underwear. No moaning or squirming!', { where: 'together', tags: ['temperature'] }),
  dr('dr3-05', 3, 45, 'Tease {b:their} {b:chest} with your tongue and lips while {b} must keep a completely relaxed, silent expression.', { where: 'together' }),
  dr('dr3-06', 3, 50, 'Trail light fingernails down {b:their} bare back and squeeze {b:their} backside firmly. {b} cannot gasp or shift.', { where: 'together' }),
  dr('dr3-07', 3, 45, 'Give {b} one playful, firm spank and immediately kiss {b:their} neck softly. {b} loses if {b:they} flinch or yelp!', { where: 'together', tags: ['spanking'] }),
  dr('dr3-08', 3, 50, 'Kiss slowly down {b:their} bare belly right to the waistband, lingering there with warm breath.', { where: 'together' }),
  dr('dr3-09', 3, 45, 'Pin {b:their} wrists gently above {b:their} head and tease {b:their} neck and chest with your mouth. {b} cannot make a sound.', { where: 'together', tags: ['restraint'] }),
  dr('dr3-10', 3, 50, 'Rub {b:their} {b:genitals} slowly over {b:their} underwear with steady rhythm while locking eyes. One moan and {b} breaks!', { where: 'together' }),
  dr('dr3-11', 3, 45, 'Circle an ice cube around {b:their} {b:chest} and down {b:their} belly while keeping eye contact. No gasping!', { where: 'together', props: ['ice'], tags: ['temperature'] }),
  dr('dr3-12', 3, 50, 'Touch a low-setting vibrator gently to {b:their} inner thigh, creeping closer to {b:their} {b:genitals}. {b} cannot flinch!', { where: 'together', props: ['vibrator'], tags: ['toys'] }),
  dr('dr3-13', 3, 45, 'Suck lightly on the side of {b:their} neck while pressing your palm flat over {b:their} {b:genitals} through fabric.', { where: 'together' }),
  dr('dr3-14', 3, 50, 'Slide your tongue slowly across {b:their} bare shoulder, down {b:their} sternum, and around {b:their} navel.', { where: 'together' }),
  dr('dr3-15', 3, 45, 'On video, touch your own {a:chest} slowly and hold eye contact while describing how hard you want {b}. {b} cannot react!', { where: 'apart', tags: ['dirty-talk'] }),
  dr('dr3-16', 3, 50, 'Whisper a vivid, steamy fantasy about tying {b} down and teasing {b:them} slowly. {b} loses for any sigh, squirm, or blush-smile.', { where: 'apart', tags: ['restraint', 'dirty-talk'] }),
  dr('dr3-17', 3, 45, 'On camera, slowly slip off one piece of clothing while staring straight at {b} without blinking. {b} must keep a stone face!', { where: 'apart' }),
  dr('dr3-18', 3, 50, 'Let {b} listen closely as you moan softly into the mic and whisper {b:their} name. {b} cannot swallow hard, smile, or groan.', { where: 'apart' }),
  dr('dr3-19', 3, 45, 'Talk {b} through touching {b:their} own bare chest and stomach over voice while {b} tries to keep {b:their} breathing dead flat.', { where: 'apart' }),
  dr('dr3-20', 3, 50, 'Tell {b} in explicit, teasing detail what you want to do to {b:their} {b:chest} and inner thighs right now.', { where: 'apart', tags: ['dirty-talk'] }),
  dr('dr3-21', 3, 45, 'Show {b} your favourite lingerie or bare skin on video for 45 seconds of silent eye contact. One grin or groan from {b} breaks {b:them}!', { where: 'apart', props: ['lingerie'] }),

  // Heat 4 (Explicit)
  dr('dr4-01', 4, 50, 'Slowly lick and kiss around {b:their} bare {b:genitals} and inner thighs while staring up into {b:their} eyes. {b} cannot moan or arch!', { where: 'together', tags: ['oral', 'nudity'] }),
  dr('dr4-02', 4, 55, 'Stroke {b:their} {b:genitals} slowly with warm oil or lube while whispering dirty things in {b:their} ear. {b} must stay silent and straight-faced.', { where: 'together', props: ['oil'], tags: ['nudity', 'dirty-talk'] }),
  dr('dr4-03', 4, 50, 'Tease {b:their} {b:clit} with soft, rhythmic flicks of your tongue while watching {b:their} face. One whimper or twitch loses!', { where: 'together', body: { b: 'vulva' }, tags: ['oral', 'nudity'] }),
  dr('dr4-04', 4, 50, 'Wrap your lips around the tip of {b:their} {b:genitals} and swirl your tongue slowly while maintaining eye contact. {b} cannot groan!', { where: 'together', body: { b: 'penis' }, tags: ['oral', 'nudity'] }),
  dr('dr4-05', 4, 55, 'Grind naked against {b:their} {b:genitals} without penetration, rolling your hips lazily. {b} must keep {b:their} face and voice calm.', { where: 'together', tags: ['nudity'] }),
  dr('dr4-06', 4, 50, 'Hold a vibrator right against {b:their} {b:genitals} on low, alternating on and off every 5 seconds. {b} cannot gasp or squirm!', { where: 'together', props: ['vibrator'], tags: ['toys', 'nudity'] }),
  dr('dr4-07', 4, 55, 'Slide two fingers gently across {b:their} wet {b:genitals} without entering, circling lazily while whispering filth in {b:their} ear.', { where: 'together', body: { b: 'vulva' }, tags: ['nudity', 'dirty-talk'] }),
  dr('dr4-08', 4, 55, 'Use a slow, teasing two-finger twist around the head of {b:their} {b:genitals} while kissing {b:their} neck. {b} cannot make a sound!', { where: 'together', body: { b: 'penis' }, tags: ['nudity'] }),
  dr('dr4-09', 4, 50, 'Give {b} two firm, rhythmic spanks on {b:their} bare backside, then immediately press a warm palm against {b:their} {b:genitals}.', { where: 'together', tags: ['spanking', 'nudity'] }),
  dr('dr4-10', 4, 55, 'Alternate soft kisses on {b:their} lips with slow, wet circles of your fingers over {b:their} {b:genitals}. {b} must keep composed!', { where: 'together', tags: ['nudity'] }),
  dr('dr4-11', 4, 50, 'Rest your mouth right over {b:their} {b:genitals} and hum softly against {b:them} without sucking. {b} cannot twitch or moan!', { where: 'together', tags: ['oral', 'nudity'] }),
  dr('dr4-12', 4, 55, 'Blindfold {b} and tease {b:their} naked {b:chest}, stomach, and {b:genitals} unpredictably. One gasp or shiver breaks {b:them}!', { where: 'together', props: ['blindfold'], tags: ['nudity'] }),
  dr('dr4-13', 4, 50, 'Gently press the tip of your {a:genitals} against {b:their} {b:genitals} and trace back and forth without entering. No groaning!', { where: 'together', body: { a: 'penis', b: 'vulva' }, tags: ['nudity'] }),
  dr('dr4-14', 4, 55, 'Slide your slick {a:genitals} slowly against {b:their} {b:genitals} skin-to-skin while kissing {b:their} jaw. {b} cannot make a peep!', { where: 'together', tags: ['nudity'] }),
  dr('dr4-15', 4, 55, 'On video, touch your own bare {a:genitals} slowly while locking eyes with {b} and telling {b:them} every dirty thought. {b} cannot react!', { where: 'apart', tags: ['nudity', 'dirty-talk'] }),
  dr('dr4-16', 4, 55, 'Give {b} raw, explicit audio-only dirty talk describing going down on {b:them} until {b:their} legs shake. {b} must stay stone-faced!', { where: 'apart', tags: ['oral', 'dirty-talk'] }),
  dr('dr4-17', 4, 50, 'On camera, show yourself teasing your {a:genitals} right to the edge of breathless while staring straight at {b}. {b} cannot break!', { where: 'apart', tags: ['nudity'] }),
  dr('dr4-18', 4, 55, 'Tell {b} to hold a toy or {b:their} own hand right against {b:their} {b:genitals} on low while you command the rhythm. No moaning!', { where: 'apart', tags: ['nudity', 'dominance'] }),
  dr('dr4-19', 4, 50, 'Record or speak a filthy, unhurried 50-second voice monologue right into {b:their} ear over the call. {b} loses for any smile or sigh.', { where: 'apart', tags: ['dirty-talk'] }),
  dr('dr4-20', 4, 55, 'On video, slowly arch your back and breathe hard while touching yourself, daring {b} not to swallow, smile, or move a muscle.', { where: 'apart', tags: ['nudity'] }),
  dr('dr4-21', 4, 50, 'Command {b} to stay silent and still on camera while you describe claiming {b:them} slowly when you are next together.', { where: 'apart', tags: ['dominance', 'dirty-talk'] }),
];

// ============================================================================
// 3. STATUE (21 per heat = 84 cards)
// ============================================================================

export const STATUE_CARDS: readonly SlowBurnCard[] = [
  // Heat 1 (Sweet)
  st('st1-01', 1, 30, '{b} stands or sits like a statue while you gently fix {b:their} hair, smooth {b:their} shoulders, and kiss {b:their} forehead.', { where: 'together' }),
  st('st1-02', 1, 35, '{b} holds perfectly still with arms at {b:their} sides while you trace slow circles around {b:their} palms and fingers.', { where: 'together' }),
  st('st1-03', 1, 30, 'Keep {b} frozen like a statue while you place three soft, unhurried kisses on {b:their} cheeks and chin.', { where: 'together' }),
  st('st1-04', 1, 35, '{b} must not move a muscle while you wrap your arms around {b:them} from behind and rest your chin on {b:their} shoulder.', { where: 'together' }),
  st('st1-05', 1, 30, '{b} stays still as marble while you trace the outline of {b:their} ears and jawline with one gentle fingertip.', { where: 'together' }),
  st('st1-06', 1, 40, 'Pose {b} comfortably on the couch; {b} stays frozen while you massage {b:their} hands and kiss every knuckle.', { where: 'together' }),
  st('st1-07', 1, 35, '{b} remains a statue while you circle around {b:them}, whispering one sweet memory from each side.', { where: 'together' }),
  st('st1-08', 1, 30, '{b} holds {b:their} arms out slightly and freezes while you draw a tiny heart on the inside of {b:their} wrist.', { where: 'together' }),
  st('st1-09', 1, 35, '{b} sits motionless while you brush your nose gently against {b:theirs} and rest forehead-to-forehead.', { where: 'together' }),
  st('st1-10', 1, 40, '{b} freezes like a gallery sculpture while you adjust {b:their} posture playfully and leave a sweet kiss on {b:their} collarbone.', { where: 'together' }),
  st('st1-11', 1, 35, 'With {b} holding still, lightly brush a soft feather or sleeve down both of {b:their} forearms.', { where: 'together', props: ['feather'] }),
  st('st1-12', 1, 30, '{b} freezes while you sit right next to {b:them} and softly trace along {b:their} eyebrows and temples.', { where: 'together' }),
  st('st1-13', 1, 35, '{b} holds a relaxed pose without shifting while you knead {b:their} shoulders softly and kiss the crown of {b:their} head.', { where: 'together' }),
  st('st1-14', 1, 40, '{b} stays completely still while you hold {b:their} gaze from two inches away and whisper why you love {b:them}.', { where: 'together' }),
  st('st1-15', 1, 30, 'On camera, {b} freezes like a statue in a pose you choose while you sketch out loud every detail you adore about {b:them}.', { where: 'apart' }),
  st('st1-16', 1, 35, '{b} sits completely still facing the camera while you give {b:them} a slow, affectionate countdown of sweet compliments.', { where: 'apart' }),
  st('st1-17', 1, 30, 'Ask {b} to tilt {b:their} chin up and freeze for 30 seconds while you tell {b:them} how good {b:they} look right now.', { where: 'apart' }),
  st('st1-18', 1, 35, '{b} holds a cosy statue pose with eyes closed while you softly narrate walking up and hugging {b:them} from behind.', { where: 'apart' }),
  st('st1-19', 1, 30, '{b} freezes on video while you frame {b:their} face with your hands on screen and blow three slow kisses.', { where: 'apart' }),
  st('st1-20', 1, 35, 'Have {b} rest {b:their} chin in one hand and stay motionless while you tell {b:them} a sweet story about your future together.', { where: 'apart' }),
  st('st1-21', 1, 30, '{b} holds completely still while you play your favourite song lyric or hum softly to {b:them}.', { where: 'apart' }),

  // Heat 2 (Flirty)
  st('st2-01', 2, 40, '{b} stands still as a statue while you unbutton or tug {b:their} collar slightly and kiss the hollow of {b:their} throat.', { where: 'together' }),
  st('st2-02', 2, 45, '{b} freezes with hands at {b:their} sides while you trace slow fingertips up {b:their} waist and across {b:their} ribs.', { where: 'together' }),
  st('st2-03', 2, 40, '{b} cannot move while you kneel or sit beside {b:them} and kiss slowly from {b:their} knee up {b:their} thigh over clothes.', { where: 'together' }),
  st('st2-04', 2, 45, '{b} holds completely still while you run your lips along {b:their} neck, pausing right by {b:their} pulse.', { where: 'together' }),
  st('st2-05', 2, 40, 'Have {b} stand against the wall like a statue while you press close and trace {b:their} jaw with your thumb.', { where: 'together' }),
  st('st2-06', 2, 45, '{b} freezes while you trail light kisses down the back of {b:their} neck and sweep {b:their} hair aside.', { where: 'together' }),
  st('st2-07', 2, 40, '{b} cannot shift or tilt {b:their} head while you hover your lips just millimeters from {b:theirs} and tease.', { where: 'together' }),
  st('st2-08', 2, 45, '{b} holds still on the edge of the bed while you slide your palms slowly down {b:their} hips and back up.', { where: 'together' }),
  st('st2-09', 2, 40, 'Put a blindfold on {b}; {b} stays frozen while you trace unpredictable light touches across {b:their} arms and neck.', { where: 'together', props: ['blindfold'] }),
  st('st2-10', 2, 45, '{b} holds still while you trace an ice cube along {b:their} jawline and wrist, warming each spot with a kiss.', { where: 'together', props: ['ice'], tags: ['temperature'] }),
  st('st2-11', 2, 40, '{b} sits motionless while you kiss {b:their} lips once, slowly pull back, and tease {b:their} lower lip with your thumb.', { where: 'together' }),
  st('st2-12', 2, 45, '{b} freezes with arms raised lightly while you slide warm hands up {b:their} sides underneath {b:their} shirt.', { where: 'together' }),
  st('st2-13', 2, 40, '{b} stays like marble while you trace slow patterns along {b:their} thighs and whisper a flirty secret.', { where: 'together' }),
  st('st2-14', 2, 45, '{b} holds completely still while you dance or sway slowly right in front of {b:them}, brushing {b:them} softly.', { where: 'together' }),
  st('st2-15', 2, 40, 'On camera, {b} freezes in a bold pose while you inspect {b:them} slowly and describe every spot you want to kiss.', { where: 'apart' }),
  st('st2-16', 2, 45, '{b} holds still with eyes half-closed while you narrate walking around {b:them} and sliding {b:their} shirt off {b:their} shoulders.', { where: 'apart' }),
  st('st2-17', 2, 40, 'Have {b} tilt {b:their} head back to bare {b:their} neck and freeze while you whisper what you would do to that throat.', { where: 'apart' }),
  st('st2-18', 2, 45, '{b} stays motionless on video while you trace your own lips and collarbone, teasing {b:them} with slow glances.', { where: 'apart' }),
  st('st2-19', 2, 40, '{b} sits frozen with hands behind {b:their} neck while you admire {b:them} aloud with flirty, lingering detail.', { where: 'apart' }),
  st('st2-20', 2, 45, 'Ask {b} to hold still in just a shirt or lingerie while you give {b:them} a slow, teasing verbal countdown.', { where: 'apart', props: ['lingerie'] }),
  st('st2-21', 2, 40, '{b} cannot move a finger while you lean into the mic and promise what happens the next time you are alone.', { where: 'apart' }),

  // Heat 3 (Steamy)
  st('st3-01', 3, 50, '{b} stands or kneels like a statue while you slowly undress {b:them} down to {b:their} underwear—no helping!', { where: 'together' }),
  st('st3-02', 3, 45, '{b} holds completely still while you kiss and softly suck along {b:their} bare {b:chest} and ribs.', { where: 'together' }),
  st('st3-03', 3, 50, '{b} freezes with hands resting on {b:their} head while you run your tongue down {b:their} bare torso to {b:their} hips.', { where: 'together' }),
  st('st3-04', 3, 50, '{b} cannot move while you knead {b:their} backside slowly and slide your thumbs along the edge of {b:their} underwear.', { where: 'together' }),
  st('st3-05', 3, 45, '{b} holds still on the bed while you trace light, teasing circles along {b:their} bare inner thighs.', { where: 'together' }),
  st('st3-06', 3, 50, 'Gently guide {b:their} wrists together above {b:their} head with a soft tie or grip while {b} freezes and takes slow kisses.', { where: 'together', tags: ['restraint'] }),
  st('st3-07', 3, 45, '{b} stays motionless while you stroke lightly over {b:their} {b:genitals} through {b:their} underwear without stopping.', { where: 'together' }),
  st('st3-08', 3, 50, '{b} freezes while you trail warm oil over {b:their} bare chest and stomach with slow, deliberate palms.', { where: 'together', props: ['oil'] }),
  st('st3-09', 3, 45, '{b} stands still in lingerie or underwear while you trace the lace and kiss every curve just beside it.', { where: 'together', props: ['lingerie'] }),
  st('st3-10', 3, 50, '{b} holds still while you trace a cold ice cube down {b:their} spine and follow immediately with warm lips.', { where: 'together', props: ['ice'], tags: ['temperature'] }),
  st('st3-11', 3, 45, '{b} cannot shift as you press your bare chest against {b:theirs} and kiss {b:their} neck, jaw, and {b:chest}.', { where: 'together' }),
  st('st3-12', 3, 50, '{b} holds still while you explore {b:their} bare hips and lower back with slow bites and warm breath.', { where: 'together' }),
  st('st3-13', 3, 45, 'Have {b} freeze sitting on the counter or couch in the living room while you tease {b:their} bare thighs.', { where: 'together', tags: ['outside-bedroom'] }),
  st('st3-14', 3, 50, '{b} stays frozen on all fours or leaning over the bed while you kiss slowly down {b:their} spine.', { where: 'together' }),
  st('st3-15', 3, 50, 'On video, {b} poses frozen in underwear while you direct {b:them} verbally—describing every kiss from {b:their} neck to {b:their} thighs.', { where: 'apart' }),
  st('st3-16', 3, 45, '{b} freezes bare-chested or in thin fabric on camera while you describe teasing {b:their} {b:chest} with your tongue.', { where: 'apart', tags: ['dirty-talk'] }),
  st('st3-17', 3, 50, 'Command {b} to hold still in one pose on screen while you tease yourself slowly just in frame.', { where: 'apart', tags: ['dominance'] }),
  st('st3-18', 3, 45, '{b} holds completely motionless while you narrate slowly sliding {b:their} underwear down inch by inch.', { where: 'apart' }),
  st('st3-19', 3, 50, '{b} freezes lying back with knees apart on video while you describe kneeling right between {b:them}.', { where: 'apart', tags: ['dirty-talk'] }),
  st('st3-20', 3, 45, 'Keep {b} locked in a statue pose while you whisper steamy instructions about what you want to taste.', { where: 'apart', tags: ['dominance', 'dirty-talk'] }),
  st('st3-21', 3, 50, '{b} holds still on camera while you play out a slow strip-tease of your own shirt.', { where: 'apart' }),

  // Heat 4 (Explicit)
  st('st4-01', 4, 55, '{b} lies completely naked and frozen like a statue while you kiss, lick, and tease around {b:their} {b:genitals} without full release.', { where: 'together', tags: ['oral', 'nudity'] }),
  st('st4-02', 4, 50, '{b} holds still with hands gripping the pillow while you stroke {b:their} bare {b:genitals} slowly and unevenly.', { where: 'together', tags: ['nudity'] }),
  st('st4-03', 4, 55, '{b} freezes on {b:their} back while you use your tongue gently around {b:their} {b:clit} and inner lips—no hip lifting allowed!', { where: 'together', body: { b: 'vulva' }, tags: ['oral', 'nudity'] }),
  st('st4-04', 4, 55, '{b} stays still as marble while you slide your lips slowly up and down {b:their} {b:genitals}, stopping every few seconds to kiss.', { where: 'together', body: { b: 'penis' }, tags: ['oral', 'nudity'] }),
  st('st4-05', 4, 50, 'With {b} frozen on the edge of the bed, gently tease {b:their} {b:genitals} with warm oil while watching {b:their} chest rise and fall.', { where: 'together', props: ['oil'], tags: ['nudity'] }),
  st('st4-06', 4, 55, '{b} holds still on hands and knees while you kiss {b:their} backside and tease {b:their} {b:genitals} from behind without entering.', { where: 'together', tags: ['nudity'] }),
  st('st4-07', 4, 50, 'Keep {b} still with soft ties or hands held down while you glide a vibrator slowly around {b:their} {b:genitals}.', { where: 'together', props: ['vibrator'], tags: ['restraint', 'toys', 'nudity'] }),
  st('st4-08', 4, 55, '{b} cannot thrust or move while you hover over {b:them} and rub {b:their} {b:genitals} gently with your bare body.', { where: 'together', tags: ['nudity'] }),
  st('st4-09', 4, 50, '{b} freezes standing against the wall naked while you kneel and trace slow wet kisses up {b:their} thighs to {b:their} {b:genitals}.', { where: 'together', tags: ['oral', 'nudity'] }),
  st('st4-10', 4, 55, '{b} stays completely still while you tease {b:their} {b:genitals} with two wet fingers, circling slower every time {b} breathes harder.', { where: 'together', tags: ['nudity'] }),
  st('st4-11', 4, 50, 'Put a blindfold on naked {b}; {b} remains frozen while you alternate warm mouth and cool fingertips on {b:their} {b:genitals}.', { where: 'together', props: ['blindfold'], tags: ['nudity', 'temperature'] }),
  st('st4-12', 4, 55, '{b} holds still in front of a mirror while you stand behind {b:them}, caressing {b:their} {b:chest} and {b:their} {b:genitals} slowly.', { where: 'together', props: ['mirror'], tags: ['nudity'] }),
  st('st4-13', 4, 50, '{b} stays motionless while you gently spank {b:their} thighs and tease {b:their} {b:genitals} right after.', { where: 'together', tags: ['spanking', 'nudity'] }),
  st('st4-14', 4, 55, 'With {b} frozen naked on {b:their} back, kiss and lick along {b:their} perineum and {b:their} backside gently.', { where: 'together', tags: ['anal', 'oral', 'nudity'] }),
  st('st4-15', 4, 55, 'On video, {b} poses naked and frozen while you verbally worship every inch of {b:their} body in explicit detail.', { where: 'apart', tags: ['nudity', 'dirty-talk'] }),
  st('st4-16', 4, 50, '{b} holds completely still on camera while you touch your own bare {a:genitals} and tell {b:them} how badly you want {b:them}.', { where: 'apart', tags: ['nudity', 'dirty-talk'] }),
  st('st4-17', 4, 55, '{b} freezes with hands behind {b:their} head while you use explicit dirty talk to describe edging {b:them} slowly.', { where: 'apart', tags: ['dirty-talk', 'climax'] }),
  st('st4-18', 4, 50, 'Keep {b} locked still in front of the camera while you slowly describe riding or taking {b:them} at agonizing speed.', { where: 'apart', tags: ['dirty-talk'] }),
  st('st4-19', 4, 55, '{b} sits naked and motionless while you guide {b:them} to imagine your mouth on {b:their} {b:genitals} for nearly a full minute.', { where: 'apart', tags: ['oral', 'nudity', 'dirty-talk'] }),
  st('st4-20', 4, 50, 'Command {b} not to move a finger while you hold your own {a:genitals} on camera and whisper filthy promises.', { where: 'apart', tags: ['dominance', 'nudity', 'dirty-talk'] }),
  st('st4-21', 4, 55, '{b} freezes lying back naked on video while you tell {b:them} every move you would make if you were there.', { where: 'apart', tags: ['nudity', 'dirty-talk'] }),
];

// ============================================================================
// 4. MASSAGE (21 per heat = 84 cards, all with guided auto-advancing steps)
// ============================================================================

export const MASSAGE_CARDS: readonly SlowBurnCard[] = [
  // Heat 1 (Sweet)
  ms('ms1-01', 1, 60, 'Give {b} a warm, calming shoulder and neck massage.', {
    where: 'together',
    steps: [
      'Start with warm hands resting gently on {b:their} shoulders.',
      'Knead slowly along the top of {b:their} shoulders with steady thumbs.',
      'Finish with soft upward strokes along the back of {b:their} neck.',
    ],
  }),
  ms('ms1-02', 1, 60, 'Give {b} an unhurried scalp and temple massage.', {
    where: 'together',
    steps: [
      'Place your fingertips gently at {b:their} temples in slow circles.',
      'Glide both hands through {b:their} hair, circling gently over the scalp.',
      'Sweep slowly down to the base of {b:their} skull and pause.',
    ],
  }),
  ms('ms1-03', 1, 60, 'Melt tension from {b:their} hands and forearms.', {
    where: 'together',
    steps: [
      'Hold {b:their} hand in both of yours and warm {b:their} palm.',
      'Press gentle thumb circles into the center of {b:their} palm.',
      'Stroke slowly down each finger and up {b:their} forearm.',
    ],
  }),
  ms('ms1-04', 1, 75, 'Guide {b} through a slow, grounding upper-back massage.', {
    where: 'together',
    steps: [
      'Rest flat, warm palms between {b:their} shoulder blades.',
      'Make wide, slow circles up toward the shoulders and back down.',
      'Walk gentle thumbs alongside {b:their} spine without pressing hard.',
    ],
  }),
  ms('ms1-05', 1, 60, 'Soothe {b:their} tired feet and ankles.', {
    where: 'together',
    steps: [
      'Cradle {b:their} ankle warmly and stretch {b:their} foot gently.',
      'Press slow thumb circles from {b:their} heel up through the arch.',
      'Wrap both palms smoothly around {b:their} foot to finish.',
    ],
  }),
  ms('ms1-06', 1, 60, 'Give {b} a soft facial and jaw-relaxing rub.', {
    where: 'together',
    steps: [
      'Trace lightly across {b:their} forehead from center to temples.',
      'Ease tension along {b:their} jawline with tiny circular fingertips.',
      'Frame {b:their} face with warm hands and finish with a gentle kiss.',
    ],
  }),
  ms('ms1-07', 1, 75, 'Unwind {b:their} calves and lower legs slowly.', {
    where: 'together',
    steps: [
      'Begin with long, warm strokes from ankle up to the knee.',
      'Knead the back of {b:their} calves gently with alternating thumbs.',
      'Finish with feather-light fingertips brushing down to {b:their} ankles.',
    ],
  }),
  ms('ms1-08', 1, 60, 'Give {b} a slow ear and neck-line caress.', {
    where: 'together',
    steps: [
      'Trace the outer curve of {b:their} ears gently with thumb and finger.',
      'Stroke softly behind {b:their} ears down the sides of {b:their} neck.',
      'Cup the nape of {b:their} neck warmly and hold still.',
    ],
  }),
  ms('ms1-09', 1, 75, 'Give {b} a comforting full-back rhythm rub over {b:their} clothes.', {
    where: 'together',
    steps: [
      'Start at the shoulders with smooth, rhythmic palms.',
      'Glide slowly down the spine toward {b:their} lower back.',
      'Sweep wide up the sides and rest your hands warmly on {b:their} waist.',
    ],
  }),
  ms('ms1-10', 1, 60, 'Give {b} a cosy shoulder-blade and upper-arm squeeze.', {
    where: 'together',
    steps: [
      'Squeeze gently from {b:their} shoulders down {b:their} upper arms.',
      'Trace slow circles around both shoulder blades.',
      'Pull {b} softly into a close embrace at the end.',
    ],
  }),
  ms('ms1-11', 1, 75, 'Offer {b} a warm-oil hand and wrist massage.', {
    where: 'together',
    props: ['oil'],
    steps: [
      'Warm a tiny drop of oil between your palms first.',
      'Glide slick thumbs slowly over {b:their} wrists and palms.',
      'Interlace your fingers with {b:theirs} and squeeze softly.',
    ],
  }),
  ms('ms1-12', 1, 60, 'Give {b} a gentle lower-back and hip-crest release.', {
    where: 'together',
    steps: [
      'Warm {b:their} lower back with steady, flat palms.',
      'Circle gently with the heels of your hands above {b:their} hips.',
      'Finish with long, reassuring strokes up the spine.',
    ],
  }),
  ms('ms1-13', 1, 60, 'Give {b} a gentle collarbone and upper-chest unwind.', {
    where: 'together',
    steps: [
      'Sweep light fingertips outward along {b:their} collarbone.',
      'Trace soft circles just beneath {b:their} shoulders.',
      'Rest one palm calmly over {b:their} heart to finish.',
    ],
  }),
  ms('ms1-14', 1, 75, 'Give {b} a slow seated back-and-head combo.', {
    where: 'together',
    steps: [
      'Have {b} lean back against your chest comfortably.',
      'Massage {b:their} shoulders slowly while rocking gently.',
      'Finish by cradling {b:their} head and stroking {b:their} temples.',
    ],
  }),
  ms('ms1-15', 1, 60, 'Guide {b} through a soothing self-massage for {b:their} neck and shoulders.', {
    where: 'apart',
    steps: [
      'Tell {b} to close {b:their} eyes and drop {b:their} shoulders away from {b:their} ears.',
      'Guide {b} to knead {b:their} own neck and trapezius slowly with opposite hands.',
      'Have {b} sweep warm palms down {b:their} arms and exhale slowly.',
    ],
  }),
  ms('ms1-16', 1, 60, 'Talk {b} through a calming scalp and face release.', {
    where: 'apart',
    steps: [
      'Direct {b} to circle {b:their} temples gently with both fingertips.',
      'Have {b} rake {b:their} fingers slowly back through {b:their} hair.',
      'Tell {b} to cup {b:their} own cheeks softly as if they were your hands.',
    ],
  }),
  ms('ms1-17', 1, 60, 'Lead {b} through a mindful palm and forearm rub.', {
    where: 'apart',
    steps: [
      'Ask {b} to warm both hands together slowly.',
      'Guide {b} to press firm, soothing thumb circles into each palm.',
      'Have {b} glide slowly up each forearm while you watch or listen.',
    ],
  }),
  ms('ms1-18', 1, 60, 'Guide {b} through relaxing {b:their} jaw and collarbone.', {
    where: 'apart',
    steps: [
      'Tell {b} to unclench {b:their} jaw and part {b:their} lips slightly.',
      'Guide {b:their} fingertips along {b:their} jawline down to {b:their} collarbone.',
      'Whisper where you would place a gentle kiss at the end.',
    ],
  }),
  ms('ms1-19', 1, 75, 'Walk {b} through a slow seated breath-and-shoulder unwind.', {
    where: 'apart',
    steps: [
      'Count slow shared breaths together over voice or video.',
      'Guide {b} to roll {b:their} shoulders back while tracing {b:their} own neck.',
      'Tell {b} three calming things you adore about {b:them}.',
    ],
  }),
  ms('ms1-20', 1, 60, 'Direct {b} through soothing {b:their} tired calves and feet.', {
    where: 'apart',
    steps: [
      'Ask {b} to pull one knee up comfortably.',
      'Guide {b} to knead slowly from ankle to calf at your pace.',
      'Have {b} switch legs and picture your hands doing the work.',
    ],
  }),
  ms('ms1-21', 1, 60, 'Guide {b} through a cosy chest-and-shoulder embrace.', {
    where: 'apart',
    steps: [
      'Have {b} cross {b:their} arms warmly over {b:their} chest.',
      'Guide {b} to stroke slowly down {b:their} own upper arms.',
      'Tell {b} to hold that hug while you whisper sweet words.',
    ],
  }),

  // Heat 2 (Flirty)
  ms('ms2-01', 2, 75, 'Give {b} a slow, teasing back massage that creeps lower.', {
    where: 'together',
    steps: [
      'Start at the shoulders with warm, unhurried thumbs.',
      'Trace slowly down along both sides of {b:their} spine.',
      'Linger at the dimples of {b:their} lower back and kiss {b:their} neck.',
    ],
  }),
  ms('ms2-02', 2, 75, 'Tease {b} with a light upper-thigh and hip rub.', {
    where: 'together',
    steps: [
      'Start just above {b:their} knees with smooth, warm palms.',
      'Work slowly upward along the outer and top curves of {b:their} thighs.',
      'Finish by tracing right along {b:their} hipbones without going further.',
    ],
  }),
  ms('ms2-03', 2, 60, 'Give {b} a flirty neck, collarbone, and upper-chest rub.', {
    where: 'together',
    steps: [
      'Stroke slowly down the sides of {b:their} neck with gentle thumbs.',
      'Glide outward along {b:their} collarbone with lingering fingertips.',
      'Trace softly over {b:their} upper chest and lean in to kiss {b:their} ear.',
    ],
  }),
  ms('ms2-04', 2, 75, 'Warm up {b:their} hips and sides with rhythmic hands.', {
    where: 'together',
    steps: [
      'Slide your hands slowly up {b:their} ribcage from waist to underarms.',
      'Knead {b:their} waist firmly and pause with thumbs near {b:their} belly.',
      'Trail feather-light fingertips back down to {b:their} hips.',
    ],
  }),
  ms('ms2-05', 2, 75, 'Give {b} a sensual oil shoulder-and-spine massage.', {
    where: 'together',
    props: ['oil'],
    steps: [
      'Drizzle a little warm oil across {b:their} shoulders.',
      'Glide long, slick palms smoothly down the length of {b:their} back.',
      'Circle softly at {b:their} lower back while brushing your lips across {b:their} shoulder.',
    ],
  }),
  ms('ms2-06', 2, 60, 'Tease {b:their} inner arms and ribs gently.', {
    where: 'together',
    steps: [
      'Stroke softly from {b:their} wrists up the sensitive inside of {b:their} arms.',
      'Walk slow fingertips down {b:their} sides and waist.',
      'Cup {b:their} face warmly and kiss {b:their} lips slowly.',
    ],
  }),
  ms('ms2-07', 2, 75, 'Give {b} a lingering lower-back and glute rub over clothes.', {
    where: 'together',
    steps: [
      'Warm {b:their} lower back with wide circular motions.',
      'Squeeze gently down over the curve of {b:their} hips and glutes.',
      'Finish with soft nails trailing up {b:their} spine.',
    ],
  }),
  ms('ms2-08', 2, 60, 'Tease {b:their} neck and jawline with fingertips and lips.', {
    where: 'together',
    steps: [
      'Knead the back of {b:their} neck softly to melt {b:them} into you.',
      'Trace your thumbs along {b:their} jaw toward {b:their} chin.',
      'Place slow, deliberate kisses where your thumbs just passed.',
    ],
  }),
  ms('ms2-09', 2, 75, 'Give {b} a slow leg massage from ankles up toward {b:their} thighs.', {
    where: 'together',
    steps: [
      'Wrap warm hands around {b:their} calves and glide upward.',
      'Trace softly behind {b:their} knees with light fingertips.',
      'Knead {b:their} thighs slowly while holding {b:their} eyes.',
    ],
  }),
  ms('ms2-10', 2, 60, 'Give {b} a tummy and waist rub that makes {b:them} squirm.', {
    where: 'together',
    steps: [
      'Rest warm palms lightly over {b:their} stomach.',
      'Draw slow, widening circles around {b:their} navel.',
      'Slide your hands around to {b:their} hips and pull {b:them} close.',
    ],
  }),
  ms('ms2-11', 2, 75, 'Pair music with a smooth, rhythmic torso massage.', {
    where: 'together',
    props: ['music'],
    steps: [
      'Match your hand pressure to the beat on {b:their} shoulders.',
      'Glide slowly down {b:their} back and waist on the slow notes.',
      'Whisper in {b:their} ear how good {b:they} feel under your hands.',
    ],
  }),
  ms('ms2-12', 2, 75, 'Give {b} a blindfolded neck-and-thigh contrast rub.', {
    where: 'together',
    props: ['blindfold'],
    steps: [
      'Touch {b:their} neck gently with warm palms so {b} relaxes.',
      'Shift unexpectedly to light fingertips sliding up {b:their} thighs.',
      'Alternate between firm hands and soft kisses.',
    ],
  }),
  ms('ms2-13', 2, 60, 'Give {b} a teasing scalp-to-spine trail.', {
    where: 'together',
    steps: [
      'Massage {b:their} scalp deeply until {b:their} eyes close.',
      'Trail slow fingernails down the nape of {b:their} neck.',
      'Trace down {b:their} spine and squeeze {b:their} hips gently.',
    ],
  }),
  ms('ms2-14', 2, 75, 'Warm {b:their} lower back with gentle kneading and breath.', {
    where: 'together',
    steps: [
      'Knead the tight muscles along {b:their} lower spine.',
      'Slide your thumbs gently under the hem of {b:their} shirt.',
      'Breathe warm air onto {b:their} bare back right where you touched.',
    ],
  }),
  ms('ms2-15', 2, 60, 'Direct {b} through a flirty neck and collarbone self-massage on video.', {
    where: 'apart',
    steps: [
      'Have {b} glide fingertips slowly down both sides of {b:their} neck.',
      'Tell {b} to trace across {b:their} collarbone with eyes locked on yours.',
      'Guide {b} to pause at the hollow of {b:their} throat while you bite your lip.',
    ],
  }),
  ms('ms2-16', 2, 75, 'Guide {b} through tracing {b:their} own waist and ribs slowly.', {
    where: 'apart',
    steps: [
      'Have {b} rest warm hands along {b:their} ribcage.',
      'Direct {b:their} palms slowly down {b:their} waist to {b:their} hips.',
      'Tell {b} to squeeze {b:their} own hips the way you wish you could right now.',
    ],
  }),
  ms('ms2-17', 2, 75, 'Lead {b} in a slow thigh-and-knee rub over camera or voice.', {
    where: 'apart',
    steps: [
      'Tell {b} to start with light fingertips right at {b:their} knees.',
      'Guide {b} slowly up the outside and top of {b:their} thighs.',
      'Pause high on {b:their} thighs while you whisper what comes next.',
    ],
  }),
  ms('ms2-18', 2, 60, 'Talk {b} through a slow stomach and hip-bone caress.', {
    where: 'apart',
    steps: [
      'Have {b} slide one hand under {b:their} shirt onto {b:their} bare stomach.',
      'Guide slow circles around {b:their} belly button at your spoken count.',
      'Tell {b} to trace along {b:their} waistband without dipping below.',
    ],
  }),
  ms('ms2-19', 2, 60, 'Guide {b} through a sensory lip-and-jaw touch while watching you.', {
    where: 'apart',
    steps: [
      'Have {b} trace {b:their} own jawline slowly with one thumb.',
      'Guide {b:their} fingertip softly across {b:their} lower lip.',
      'Tell {b} to part {b:their} lips slightly and hold your gaze.',
    ],
  }),
  ms('ms2-20', 2, 75, 'Direct {b} to massage {b:their} own upper chest slowly.', {
    where: 'apart',
    steps: [
      'Have {b} unbutton or loosen {b:their} collar slightly.',
      'Guide warm palms over {b:their} collarbone and upper chest.',
      'Describe kissing every inch {b:they} just touched.',
    ],
  }),
  ms('ms2-21', 2, 75, 'Talk {b} through using lotion or oil on {b:their} own neck and arms.', {
    where: 'apart',
    props: ['oil'],
    steps: [
      'Have {b} warm a drop of oil or lotion between {b:their} palms.',
      'Guide slow, glossy strokes down {b:their} neck and collarbone.',
      'Tell {b} to keep that slow rhythm going while you watch.',
    ],
  }),

  // Heat 3 (Steamy)
  ms('ms3-01', 3, 90, 'Give {b} a bare-skin back and hip massage that teases lower.', {
    where: 'together',
    steps: [
      'Start on {b:their} bare shoulders with slow, firm thumbs.',
      'Glide long palms down {b:their} bare back to {b:their} lower spine.',
      'Knead {b:their} bare glutes softly and trace along {b:their} underwear.',
    ],
  }),
  ms('ms3-02', 3, 90, 'Give {b} a sensual oil massage across {b:their} chest and torso.', {
    where: 'together',
    props: ['oil'],
    steps: [
      'Warm oil in your hands and smooth it over {b:their} bare ribs and chest.',
      'Circle gently around {b:their} {b:chest}, brushing lightly across the peaks.',
      'Glide down {b:their} stomach to {b:their} hipbones and pause.',
    ],
  }),
  ms('ms3-03', 3, 75, 'Tease {b:their} bare inner thighs with slow, building pressure.', {
    where: 'together',
    steps: [
      'Start near {b:their} knees with warm, full palms along {b:their} inner thighs.',
      'Work slowly higher with gentle squeezes and thumb circles.',
      'Hover right at the crease of {b:their} hips without touching {b:their} {b:genitals}.',
    ],
  }),
  ms('ms3-04', 3, 90, 'Give {b} an unhurried {b:chest} and ribcage caress.', {
    where: 'together',
    steps: [
      'Trace warm palms up {b:their} bare sides and ribcage.',
      'Cup and gently knead {b:their} {b:chest} with unhurried, steady pressure.',
      'Tease lightly around {b:their} nipples with your thumbs and lips.',
    ],
  }),
  ms('ms3-05', 3, 90, 'Give {b} a slow lower-belly and hip-crease tease.', {
    where: 'together',
    steps: [
      'Trace warm fingertips around {b:their} navel and lower stomach.',
      'Glide along both hip creases right beside {b:their} underwear.',
      'Press gentle warmth over {b:their} {b:genitals} through fabric—then stop.',
    ],
  }),
  ms('ms3-06', 3, 75, 'Knead {b:their} bare backside and upper thighs slowly.', {
    where: 'together',
    steps: [
      'Smooth warm hands over {b:their} bare lower back and glutes.',
      'Knead firmly, parting and squeezing gently with steady thumbs.',
      'Slide your fingertips lightly down the backs of {b:their} thighs.',
    ],
  }),
  ms('ms3-07', 3, 90, 'Use warm massage candle or oil along {b:their} bare spine and hips.', {
    where: 'together',
    props: ['oil'],
    steps: [
      'Pour a small pool of warm oil across {b:their} back.',
      'Spread it slowly from {b:their} nape down to {b:their} thighs.',
      'Use slick thumbs along {b:their} hips while kissing {b:their} ear.',
    ],
  }),
  ms('ms3-08', 3, 75, 'Alternate soft hands and warm mouth along {b:their} bare torso.', {
    where: 'together',
    steps: [
      'Massage {b:their} shoulders and chest slowly with both hands.',
      'Lean down to trail slow kisses down {b:their} sternum to {b:their} navel.',
      'Hold {b:their} hips tightly while breathing warmly against {b:their} skin.',
    ],
  }),
  ms('ms3-09', 3, 90, 'Give {b} a sensual massage in lingerie or underwear.', {
    where: 'together',
    props: ['lingerie'],
    steps: [
      'Trace over the straps and edges of {b:their} lingerie slowly.',
      'Massage the bare skin all around the fabric with warm palms.',
      'Slip one fingertip just under the waistband and pause there.',
    ],
  }),
  ms('ms3-10', 3, 75, 'Tease {b:their} bare legs from ankles all the way to the top of {b:their} thighs.', {
    where: 'together',
    steps: [
      'Work slowly up {b:their} calves and behind {b:their} knees.',
      'Knead the backs and insides of {b:their} bare thighs.',
      'Brush light fingertips near {b:their} {b:genitals} over {b:their} underwear.',
    ],
  }),
  ms('ms3-11', 3, 90, 'Give {b} a slow chest-to-hip massage while straddling {b:their} legs.', {
    where: 'together',
    steps: [
      'Sit lightly over {b:their} thighs and warm {b:their} chest with flat palms.',
      'Slide slowly down {b:their} ribs and stomach with steady pressure.',
      'Lean in and kiss {b:their} neck while pressing your hips lightly to {b:theirs}.',
    ],
  }),
  ms('ms3-12', 3, 75, 'Mix gentle hands with feather-light scratches along {b:their} bare back.', {
    where: 'together',
    steps: [
      'Trace light fingernails down {b:their} bare back from neck to hips.',
      'Follow immediately with soothing, warm palms over the same path.',
      'Squeeze {b:their} hips firmly and press your lips to {b:their} shoulder.',
    ],
  }),
  ms('ms3-13', 3, 90, 'Massage {b:their} shoulders, chest, and waist slowly in front of a mirror.', {
    where: 'together',
    props: ['mirror'],
    steps: [
      'Stand behind {b} facing the mirror and knead {b:their} bare shoulders.',
      'Slide your hands down to cup {b:their} {b:chest} while watching {b:their} eyes.',
      'Trace down to {b:their} hips and hold {b} tight against you.',
    ],
  }),
  ms('ms3-14', 3, 75, 'Give {b} a teasing torso rub ending right at {b:their} waistband.', {
    where: 'together',
    steps: [
      'Warm {b:their} ribs and sternum with long, overlapping strokes.',
      'Circle gently around {b:their} navel with both thumbs.',
      'Tuck your thumbs lightly into {b:their} waistband and hold still.',
    ],
  }),
  ms('ms3-15', 3, 75, 'Guide {b} through a bare-chest and stomach self-massage on video.', {
    where: 'apart',
    steps: [
      'Have {b} bare {b:their} torso on camera and warm {b:their} palms.',
      'Direct {b} to knead and circle {b:their} own {b:chest} at your exact pace.',
      'Guide {b:their} hands slowly down {b:their} stomach to {b:their} waistband.',
    ],
  }),
  ms('ms3-16', 3, 75, 'Direct {b} through a slow inner-thigh tease while watching.', {
    where: 'apart',
    steps: [
      'Have {b} recline comfortably with knees slightly open.',
      'Guide {b} to stroke slowly up {b:their} bare inner thighs.',
      'Tell {b} to hover right beside {b:their} underwear—no touching under it!',
    ],
  }),
  ms('ms3-17', 3, 75, 'Talk {b} through an oiled chest-and-hip rub over voice or video.', {
    where: 'apart',
    props: ['oil'],
    steps: [
      'Have {b} smooth oil over {b:their} collarbones and {b:their} {b:chest}.',
      'Direct slow, glistening strokes down {b:their} ribs and hips.',
      'Whisper what you want to lick off {b:their} skin.',
    ],
  }),
  ms('ms3-18', 3, 75, 'Guide {b} through a slow hip and backside caress on camera.', {
    where: 'apart',
    steps: [
      'Have {b} lie on {b:their} side facing the camera.',
      'Guide {b:their} hand slowly over the curve of {b:their} hip and glute.',
      'Tell {b} to squeeze gently while you describe pressing behind {b:them}.',
    ],
  }),
  ms('ms3-19', 3, 75, 'Lead {b} through teasing {b:their} own {b:chest} and waist.', {
    where: 'apart',
    steps: [
      'Tell {b} to trace soft circles around {b:their} {b:chest} without pinching.',
      'Have {b} pinch and roll gently for the middle step.',
      'Guide {b:their} hands slowly down to {b:their} hips to cool down.',
    ],
  }),
  ms('ms3-20', 3, 75, 'Direct {b} through tracing {b:their} own thighs and underwear.', {
    where: 'apart',
    steps: [
      'Have {b} glide fingertips up both thighs toward {b:their} hips.',
      'Guide {b} to press one warm palm flat over {b:their} underwear.',
      'Tell {b} to hold perfectly still and breathe while holding your gaze.',
    ],
  }),
  ms('ms3-21', 3, 75, 'Talk {b} through a full upper-body sensory touch while eyes are closed.', {
    where: 'apart',
    steps: [
      'Have {b} close {b:their} eyes and listen only to your voice.',
      'Guide {b:their} hands over {b:their} neck, {b:their} {b:chest}, and {b:their} lower belly.',
      'Describe in steamy detail what your mouth would be doing simultaneously.',
    ],
  }),

  // Heat 4 (Explicit)
  ms('ms4-01', 4, 90, 'Give {b} a naked, oiled inner-thigh and {b:genitals} tease massage.', {
    where: 'together',
    props: ['oil'],
    tags: ['nudity'],
    steps: [
      'Smooth warm oil along {b:their} bare inner thighs and hips.',
      'Glide your slick thumbs closer, circling around the base of {b:their} {b:genitals}.',
      'Stroke {b:their} {b:genitals} agonizingly slowly until the timer finishes.',
    ],
  }),
  ms('ms4-02', 4, 90, 'Give {b} a slow, intimate body-to-body and hand massage naked.', {
    where: 'together',
    tags: ['nudity'],
    steps: [
      'Knead {b:their} bare chest and stomach slowly with both palms.',
      'Slide one hand down to cradle and gently stroke {b:their} {b:genitals}.',
      'Alternate soft touches on {b:their} {b:genitals} with deep kisses.',
    ],
  }),
  ms('ms4-03', 4, 90, 'Tease {b:their} {b:clit} and inner thighs with slick, unhurried fingers.', {
    where: 'together',
    body: { b: 'vulva' },
    tags: ['nudity'],
    steps: [
      'Warm {b:their} inner thighs and hips with gentle, rhythmic strokes.',
      'Trace lazily up and down {b:their} labia without touching {b:their} {b:clit} directly yet.',
      'Circle softly around {b:their} {b:clit} at a steady, teasing tempo.',
    ],
  }),
  ms('ms4-04', 4, 90, 'Give {b} a maddeningly slow, slick {b:genitals} and thigh massage.', {
    where: 'together',
    body: { b: 'penis' },
    tags: ['nudity'],
    steps: [
      'Massage {b:their} lower belly and inner thighs warmly first.',
      'Wrap slick fingers loosely around {b:their} {b:genitals} and glide once every few seconds.',
      'Tease gently under the head and along the base without rushing.',
    ],
  }),
  ms('ms4-05', 4, 90, 'Massage {b:their} bare backside, thighs, and {b:genitals} from behind.', {
    where: 'together',
    tags: ['nudity'],
    steps: [
      'Knead {b:their} bare lower back and glutes deeply with both hands.',
      'Slide your fingers slowly between {b:their} thighs from behind.',
      'Tease {b:their} {b:genitals} lightly while kissing the nape of {b:their} neck.',
    ],
  }),
  ms('ms4-06', 4, 90, 'Pair slow hand stimulation with warm mouth kisses on {b:their} torso.', {
    where: 'together',
    tags: ['nudity'],
    steps: [
      'Stroke {b:their} {b:chest} and waist slowly while {b} relaxes.',
      'Move one hand smoothly onto {b:their} {b:genitals} at a steady pace.',
      'Pause touching whenever {b:their} breath hitches, kissing {b:their} belly instead.',
    ],
  }),
  ms('ms4-07', 4, 90, 'Give {b} a slow edging massage—building heat, then easing back.', {
    where: 'together',
    tags: ['nudity', 'climax'],
    steps: [
      'Warm {b:their} thighs and {b:genitals} with gentle, teasing strokes.',
      'Pick up a smooth rhythm that brings {b} noticeably closer.',
      'Pull back to light fingertip circles on {b:their} hips until the timer ends.',
    ],
  }),
  ms('ms4-08', 4, 90, 'Use a low-speed vibrator alongside your warm hands on {b:their} naked skin.', {
    where: 'together',
    props: ['vibrator'],
    tags: ['toys', 'nudity'],
    steps: [
      'Trace the vibrator over {b:their} stomach and bare inner thighs.',
      'Rest your free palm warmly over {b:their} {b:chest} while buzzing closer.',
      'Tease lightly right beside {b:their} {b:genitals} in slow pulses.',
    ],
  }),
  ms('ms4-09', 4, 90, 'Give {b} a naked oil rub down {b:their} chest, hips, and {b:genitals}.', {
    where: 'together',
    props: ['oil'],
    tags: ['nudity'],
    steps: [
      'Slick {b:their} {b:chest} and stomach with warm massage oil.',
      'Glide both hands all the way down {b:their} hips and inner thighs.',
      'Finish with slow, slick strokes around and over {b:their} {b:genitals}.',
    ],
  }),
  ms('ms4-10', 4, 90, 'Blindfold naked {b} and give an intense, teasing lower-body massage.', {
    where: 'together',
    props: ['blindfold'],
    tags: ['nudity'],
    steps: [
      'Start with long, soothing strokes up {b:their} bare legs.',
      'Trace unpredictably around {b:their} hips and inner thighs.',
      'Tease {b:their} {b:genitals} gently with soft circles, pausing unpredictably.',
    ],
  }),
  ms('ms4-11', 4, 90, 'Massage {b:their} bare hips and backside, dipping softly toward {b:their} sensitive crease.', {
    where: 'together',
    tags: ['anal', 'nudity'],
    steps: [
      'Knead {b:their} bare glutes warmly with oil or lotion.',
      'Part gently and trace soft thumbs along {b:their} inner crease.',
      'Tease lightly around {b:their} backside and {b:genitals} with soft pressure.',
    ],
  }),
  ms('ms4-12', 4, 90, 'Give {b} a slow chest-and-{b:genitals} two-handed rhythm.', {
    where: 'together',
    tags: ['nudity'],
    steps: [
      'Start with one hand on {b:their} {b:chest}, one hand on {b:their} belly.',
      'Slide your lower hand smoothly onto {b:their} bare {b:genitals}.',
      'Match both hands to one hypnotic, unhurried rhythm.',
    ],
  }),
  ms('ms4-13', 4, 90, 'Use your slick bare torso and hands together on {b}.', {
    where: 'together',
    props: ['oil'],
    tags: ['nudity'],
    steps: [
      'Oil both your torsos and press skin-to-skin slowly.',
      'Slide your hips and chest lazily against {b:theirs}.',
      'Reach down to stroke {b:their} {b:genitals} slowly between you.',
    ],
  }),
  ms('ms4-14', 4, 90, 'Give {b} a slow massage in front of a mirror watching every reaction.', {
    where: 'together',
    props: ['mirror'],
    tags: ['nudity'],
    steps: [
      'Stand or sit behind naked {b} facing the mirror.',
      'Cup and caress {b:their} {b:chest} while locking eyes in the glass.',
      'Slide one hand down to tease {b:their} {b:genitals} slowly as {b} watches.',
    ],
  }),
  ms('ms4-15', 4, 90, 'Guide {b} through a slow, explicit self-touch massage on video.', {
    where: 'apart',
    tags: ['nudity', 'dirty-talk'],
    steps: [
      'Have {b} stroke {b:their} bare stomach and inner thighs slowly.',
      'Direct {b} to trace lazily around {b:their} {b:genitals} without rushing.',
      'Control {b:their} speed verbally—slowing down whenever {b} gets close.',
    ],
  }),
  ms('ms4-16', 4, 90, 'Talk {b} through an oiled solo touch over voice or video.', {
    where: 'apart',
    props: ['oil'],
    tags: ['nudity', 'dirty-talk'],
    steps: [
      'Tell {b} to slick {b:their} fingers with oil or lube.',
      'Guide slow, glossy touches over {b:their} {b:chest} and {b:their} {b:genitals}.',
      'Command {b} to freeze hands off for the final ten seconds.',
    ],
  }),
  ms('ms4-17', 4, 90, 'Lead {b} through teasing {b:their} own {b:clit} at your exact spoken tempo.', {
    where: 'apart',
    body: { b: 'vulva' },
    tags: ['nudity', 'dirty-talk'],
    steps: [
      'Have {b} circle {b:their} inner thighs first to build anticipation.',
      'Guide light, rhythmic strokes over {b:their} {b:clit}.',
      'Tell {b} to ease off to feather-light touches just before the end.',
    ],
  }),
  ms('ms4-18', 4, 90, 'Lead {b} through slow, deliberate stroking on camera or voice.', {
    where: 'apart',
    body: { b: 'penis' },
    tags: ['nudity', 'dirty-talk'],
    steps: [
      'Have {b} wrap a loose, slow grip around {b:their} {b:genitals}.',
      'Count out agonizingly slow five-second strokes.',
      'Tell {b} to let go completely and breathe through the final 15 seconds.',
    ],
  }),
  ms('ms4-19', 4, 90, 'Guide {b} through combining {b:their} chest and {b:genitals} in one slow ritual.', {
    where: 'apart',
    tags: ['nudity', 'dirty-talk'],
    steps: [
      'Direct one hand onto {b:their} {b:chest} and one onto {b:their} inner thigh.',
      'Have {b} move {b:their} lower hand gently onto {b:their} {b:genitals}.',
      'Narrate exactly what you wish your mouth and hands were doing instead.',
    ],
  }),
  ms('ms4-20', 4, 90, 'Direct {b} through a slow edging-and-pause session over the call.', {
    where: 'apart',
    tags: ['nudity', 'climax', 'dirty-talk'],
    steps: [
      'Start {b} at a slow, steady pace on {b:their} {b:genitals}.',
      'Speed {b} up smoothly for the middle step until {b:their} breath deepens.',
      'Call "Pause" and guide {b} to rest warm hands on {b:their} thighs.',
    ],
  }),
  ms('ms4-21', 4, 90, 'Talk {b} through using a toy or fingers slowly while you watch.', {
    where: 'apart',
    tags: ['nudity', 'dirty-talk'],
    steps: [
      'Have {b} lie back naked and take two slow breaths.',
      'Guide gentle, unhurried stimulation around {b:their} {b:genitals}.',
      'Tell {b} every explicit detail of how good {b:they} look right now.',
    ],
  }),
];

// ============================================================================
// 5. COUNTDOWN TEASE (21 per heat = 84 cards; 2-3 min = 120-180s, 30s steps)
// ============================================================================

export const COUNTDOWN_TEASE_CARDS: readonly SlowBurnCard[] = [
  // Heat 1 (Sweet) — 120s (4 x 30s)
  ct('ct1-01', 1, 120, 'Build sweet closeness over 2 minutes — no kissing on the lips until the timer ends!', {
    where: 'together',
    steps: [
      'Sit face-to-face holding hands and locking eyes calmly.',
      'Slide closer so your knees touch; stroke {b:their} hair and cheeks.',
      'Kiss {b:their} forehead, temples, and hands—staying off {b:their} lips.',
      'Hover one inch from {b:their} lips and breathe softly until zero.',
    ],
  }),
  ct('ct1-02', 1, 120, 'Two minutes of slow, affectionate closeness — no cuddling tight until the bell.', {
    where: 'together',
    steps: [
      'Start a foot apart, sharing three things you appreciated about {b} this week.',
      'Move closer and trace {b:their} fingers and palms gently.',
      'Trace softly along {b:their} neck and jawline with fingertips.',
      'Rest forehead-to-forehead, waiting for zero to pull {b} into a hug.',
    ],
  }),
  ct('ct1-03', 1, 120, 'A gentle 2-minute touch buildup — no deep kisses until the timer ends.', {
    where: 'together',
    steps: [
      'Brush {b:their} hair back softly and compliment {b:their} eyes.',
      'Kiss the backs of both {b:their} hands slowly.',
      'Place soft kisses along {b:their} cheeks and jawline.',
      'Hold {b:their} face in both hands, waiting for the countdown to finish.',
    ],
  }),
  ct('ct1-04', 1, 120, 'Two minutes of slow-dance closeness — stay calm until the final chime.', {
    where: 'together',
    steps: [
      'Hold {b:their} hands lightly and sway slowly together.',
      'Bring {b} closer with one hand on {b:their} waist.',
      'Rest your cheek against {b:theirs} and whisper a sweet memory.',
      'Tilt {b:their} chin gently, hovering just before a kiss until zero.',
    ],
  }),
  ct('ct1-05', 1, 120, 'Escalating affectionate touches across 2 minutes — no rushing!', {
    where: 'together',
    steps: [
      'Sit side-by-side and link pinkies while watching {b} smile.',
      'Slide your arm around {b:their} shoulders and trace {b:their} arm.',
      'Kiss {b:their} temple and collarbone softly.',
      'Pause nose-to-nose, counting breaths together until zero.',
    ],
  }),
  ct('ct1-06', 1, 150, 'Two-and-a-half minutes of soft, building warmth — hold back until zero.', {
    where: 'together',
    steps: [
      'Look quietly into {b:their} eyes with soft smiles.',
      'Trace light hearts on {b:their} palm with one fingertip.',
      'Knead {b:their} shoulders gently and rest your chin there.',
      'Kiss the corner of {b:their} mouth lightly and pull back.',
      'Stay an inch apart, sharing what you love most about tonight.',
    ],
  }),
  ct('ct1-07', 1, 120, 'Build gentle anticipation with a blindfold — no lip kisses until the end!', {
    where: 'together',
    props: ['blindfold'],
    steps: [
      'Tie or place the blindfold softly over {b:their} eyes.',
      'Brush your fingertips across {b:their} hands and forearms.',
      'Place unpredictable gentle kisses on {b:their} cheeks and brow.',
      'Whisper right beside {b:their} lips until the timer finishes.',
    ],
  }),
  ct('ct1-08', 1, 120, 'Two minutes of candlelit or cosy closeness — wait for the bell to kiss.', {
    where: 'together',
    steps: [
      'Sit facing {b} and hold {b:their} wrists gently.',
      'Trace softly from {b:their} shoulders down to {b:their} elbows.',
      'Kiss {b:their} ear and whisper three sweet things.',
      'Cup {b:their} jaw gently and wait for zero.',
    ],
  }),
  ct('ct1-09', 1, 120, 'A quiet 2-minute fingertip escalation — keep {b} waiting for the hug.', {
    where: 'together',
    steps: [
      'Tap gentle raindrops across {b:their} shoulders.',
      'Trace circles around {b:their} palms and wrists.',
      'Brush softly along {b:their} neck and behind {b:their} ears.',
      'Hold both {b:their} hands over your heart until zero.',
    ],
  }),
  ct('ct1-10', 1, 120, 'Two minutes of feather-light affection — no full embrace until zero.', {
    where: 'together',
    props: ['feather'],
    steps: [
      'Brush the feather lightly across {b:their} hands.',
      'Sweep it slowly up {b:their} forearms and shoulders.',
      'Trail it softly along {b:their} cheek and jawline.',
      'Drop the feather and hover your lips near {b:theirs} until zero.',
    ],
  }),
  ct('ct1-11', 1, 120, 'Slow 2-minute couch buildup — stay patient until the timer ends.', {
    where: 'together',
    steps: [
      'Sit at opposite ends of the couch and just lock eyes.',
      'Slide halfway closer and rest your hand on {b:their} knee.',
      'Move right beside {b} and kiss {b:their} shoulder.',
      'Turn {b:their} chin gently toward you and hold until zero.',
    ],
  }),
  ct('ct1-12', 1, 120, 'Two minutes of warm palms and whispers — hold back the kiss.', {
    where: 'together',
    steps: [
      'Press your palms flat against {b:theirs} and match breathing.',
      'Interlace fingers and pull {b} an inch closer.',
      'Kiss {b:their} forehead and murmur what makes {b:them} special.',
      'Wait with your lips a breath apart until zero.',
    ],
  }),
  ct('ct1-13', 1, 120, 'Slow 2-minute back-to-front buildup — no turning around until zero.', {
    where: 'together',
    steps: [
      'Stand behind {b} and rest warm hands on {b:their} waist.',
      'Stroke slowly up {b:their} arms and across {b:their} shoulders.',
      'Press soft kisses along the back of {b:their} neck.',
      'Wrap your arms warmly around {b} and wait for the bell.',
    ],
  }),
  ct('ct1-14', 1, 120, 'Two minutes of quiet gratitude and touch — build to a kiss at zero.', {
    where: 'together',
    steps: [
      'Name one small thing {b} did lately that melted your heart.',
      'Stroke {b:their} hair back and trace {b:their} cheek.',
      'Kiss {b:their} nose and both cheeks softly.',
      'Stay cheek-to-cheek breathing slowly until zero.',
    ],
  }),
  ct('ct1-15', 1, 120, 'Two minutes of building sweet longing apart — no hanging up or looking away!', {
    where: 'apart',
    steps: [
      'Share the very first moment you knew you adored {b}.',
      'Move closer to the camera or mic and soften your voice.',
      'Describe in detail the first hug you will share next.',
      'Blow one long, slow kiss and hold eye contact until zero.',
    ],
  }),
  ct('ct1-16', 1, 120, 'A 2-minute long-distance countdown of sweet anticipation.', {
    where: 'apart',
    steps: [
      'Tell {b} what outfit or smile of {b:theirs} is stuck in your head.',
      'Ask {b} to close {b:their} eyes while you whisper a sweet wish.',
      'Describe kissing {b:their} forehead, cheeks, and hands slowly.',
      'Count down the final 30s sharing one thing you cannot wait to do together.',
    ],
  }),
  ct('ct1-17', 1, 120, 'Two minutes of voice-only tenderness — escalating warmth every 30s.', {
    where: 'apart',
    steps: [
      'Start by complimenting {b:their} voice and warmth.',
      'Drop your voice to a whisper and name three things you miss.',
      'Guide {b} to wrap {b:their} arms around {b:themself} like it is you.',
      'Speak softly about falling asleep next to {b} until zero.',
    ],
  }),
  ct('ct1-18', 1, 120, 'Build a cosy 2-minute date-night promise over video or call.', {
    where: 'apart',
    steps: [
      'Pick the setting for your ideal cosy evening together.',
      'Describe the music, lighting, and closeness.',
      'Talk through holding {b} close on the couch.',
      'Describe the slow kiss you end that night with until zero.',
    ],
  }),
  ct('ct1-19', 1, 120, 'Two minutes of unhurried eye contact and sweet confessions apart.', {
    where: 'apart',
    steps: [
      'Hold calm eye contact on screen with zero words.',
      'Give {b} two genuine compliments you have not said out loud lately.',
      'Tell {b} what part of {b:their} face you want to kiss first.',
      'Smile softly and blow kisses until the timer hits zero.',
    ],
  }),
  ct('ct1-20', 1, 120, 'Two-minute sweet sensory imagination — no touching back!', {
    where: 'apart',
    steps: [
      'Have {b} rest {b:their} hands in {b:their} lap and close {b:their} eyes.',
      'Describe brushing {b:their} hair back softly.',
      'Describe tracing {b:their} jawline and kissing {b:their} cheek.',
      'Whisper sweet nothings close to the mic until zero.',
    ],
  }),
  ct('ct1-21', 1, 120, 'Two minutes of romantic countdown — hold the tension smoothly.', {
    where: 'apart',
    steps: [
      'Tell {b} one small habit of {b:theirs} you secretly love.',
      'Lower your voice and tell {b} how safe {b:they} make you feel.',
      'Describe pulling {b} into a slow dance in the kitchen.',
      'End with a slow imaginary kiss right at the countdown finish.',
    ],
  }),

  // Heat 2 (Flirty) — 120s-150s
  ct('ct2-01', 2, 120, 'Two minutes of escalating kissing & teasing — no hands under clothes until zero!', {
    where: 'together',
    steps: [
      'Lock eyes and kiss {b} softly, pulling back after each touch.',
      'Move kisses slowly down {b:their} jaw and the side of {b:their} neck.',
      'Pull {b} tight by the waist and deepen the kisses.',
      'Hold {b} flush against you, kissing breathlessly—hands still outside clothes until zero.',
    ],
  }),
  ct('ct2-02', 2, 120, 'Two minutes of slow undressing tease — no taking anything off until the timer ends!', {
    where: 'together',
    steps: [
      'Trace the collar and buttons of {b:their} shirt without opening them.',
      'Tug {b:their} shirt gently and kiss the bare skin at {b:their} collarbone.',
      'Slide your hands up {b:their} sides over clothes and press close.',
      'Grip {b:their} waistband lightly—no further until the bell!',
    ],
  }),
  ct('ct2-03', 2, 150, 'Two-and-a-half minutes of neck-and-hip tension — wait for zero to go further.', {
    where: 'together',
    steps: [
      'Start with lingering eye contact and light fingertips on {b:their} wrists.',
      'Kiss softly behind {b:their} ear and breathe warm air on {b:their} neck.',
      'Slide your palms smoothly down {b:their} waist and thighs over fabric.',
      'Nibble {b:their} lower lip and pull {b} tight into your lap.',
      'Freeze on {b:their} neck with heavy breaths—no going further until zero!',
    ],
  }),
  ct('ct2-04', 2, 120, 'Two minutes of escalating lap-sitting tease — stay clothed until the end.', {
    where: 'together',
    steps: [
      'Have {b} sit still while you lean in and kiss {b:their} jaw.',
      'Climb lightly into {b:their} lap facing {b:them} without pressing hard.',
      'Kiss {b} deeply while grinding your hips very slowly.',
      'Hold {b:their} face and hover an inch from {b:their} lips until zero.',
    ],
  }),
  ct('ct2-05', 2, 120, 'Two minutes of blindfolded flirty anticipation — no touching below the waist.', {
    where: 'together',
    props: ['blindfold'],
    steps: [
      'Blindfold {b} and whisper a teasing rule in {b:their} ear.',
      'Brush fingertips down {b:their} arms and ribs unpredictably.',
      'Trail slow, wet kisses along {b:their} throat and collarbone.',
      'Press {b} gently back and breathe on {b:their} lips until zero.',
    ],
  }),
  ct('ct2-06', 2, 120, 'Two minutes of flirty ice-and-warmth buildup — hold back until zero.', {
    where: 'together',
    props: ['ice'],
    tags: ['temperature'],
    steps: [
      'Trace an ice cube lightly down {b:their} forearm.',
      'Glide it across {b:their} collarbone and chase it with warm lips.',
      'Press your warm cheek and mouth to {b:their} neck.',
      'Tease {b:their} lower lip with a cool fingertip until zero.',
    ],
  }),
  ct('ct2-07', 2, 120, 'Two minutes of wall-pressed tension — no going further until the timer ends.', {
    where: 'together',
    steps: [
      'Pin {b} playfully against a wall with just a look and one palm beside {b:them}.',
      'Lean in to kiss {b:their} neck slowly without using your other hand.',
      'Press your body gently against {b:theirs} and kiss {b:their} lips.',
      'Pull back an inch, breathing together, until the bell.',
    ],
  }),
  ct('ct2-08', 2, 120, 'Two minutes of slow thigh-and-collarbone escalation.', {
    where: 'together',
    steps: [
      'Rest one hand lightly on {b:their} knee while kissing {b:their} cheek.',
      'Slide that hand slowly up {b:their} thigh over {b:their} clothes.',
      'Kiss {b:their} neck deeply while squeezing {b:their} thigh.',
      'Pause right below {b:their} hip and hold steady until zero.',
    ],
  }),
  ct('ct2-09', 2, 150, 'Two-and-a-half minutes of slow make-out control — stop and start!', {
    where: 'together',
    steps: [
      'Give {b} one teasing, soft kiss and pull away.',
      'Kiss {b} for 15 seconds, then stop to whisper what you like about {b:their} mouth.',
      'Kiss {b:their} jawline and earlobe slowly.',
      'Pull {b} close by the waist and kiss deeply.',
      'Stop completely in the final 30s and just hold {b:their} gaze.',
    ],
  }),
  ct('ct2-10', 2, 120, 'Two minutes of flirty whispers and lingering touch — no rushing.', {
    where: 'together',
    steps: [
      'Trace {b:their} ribs softly over {b:their} shirt.',
      'Slide your fingers just under the hem at {b:their} lower back.',
      'Kiss {b:their} neck right where {b:their} pulse beats.',
      'Hold {b} tight against you, whispering what comes next until zero.',
    ],
  }),
  ct('ct2-11', 2, 120, 'Two minutes of rhythmic closeness — stay dressed until zero.', {
    where: 'together',
    steps: [
      'Sit knees-to-knees and trace {b:their} forearms slowly.',
      'Slide {b:their} hands onto your waist while you kiss {b:their} neck.',
      'Press your chest to {b:theirs} and breathe warm air on {b:their} ear.',
      'Tease {b:their} lips with light nibbles until the countdown finishes.',
    ],
  }),
  ct('ct2-12', 2, 120, 'Two minutes of slow tension in the kitchen or hallway — wait for zero.', {
    where: 'together',
    tags: ['outside-bedroom'],
    steps: [
      'Catch {b} by the waist and pull {b:them} close unexpectedly.',
      'Trace slow fingertips up {b:their} spine over {b:their} clothes.',
      'Kiss {b:their} neck and jaw in unhurried rhythm.',
      'Tell {b} what you want to do once you move to the bedroom.',
    ],
  }),
  ct('ct2-13', 2, 120, 'Two minutes of controlled make-out escalation — no hands below the ribs.', {
    where: 'together',
    steps: [
      'Frame {b:their} face and kiss {b:them} softly once.',
      'Deepen the kiss slowly while sliding thumbs along {b:their} jaw.',
      'Trace down {b:their} neck and collarbone with your lips.',
      'Hold {b:their} cheeks and tease {b:their} bottom lip until zero.',
    ],
  }),
  ct('ct2-14', 2, 120, 'Two minutes of music-guided tension — keep clothes on until the bell.', {
    where: 'together',
    props: ['music'],
    steps: [
      'Sway close to the rhythm with hands on {b:their} hips.',
      'Press {b:them} gently closer and kiss {b:their} shoulder and neck.',
      'Run your fingers through {b:their} hair and kiss deeply.',
      'Slow down to stillness, forehead-to-forehead, until zero.',
    ],
  }),
  ct('ct2-15', 2, 120, 'Two minutes of flirty long-distance tension — no touching yourself until zero!', {
    where: 'apart',
    steps: [
      'Tell {b} one thing {b:they} wore recently that drove you crazy.',
      'Describe slowly sliding {b:their} shirt off {b:their} shoulders.',
      'Guide {b} to trace {b:their} own neck and collarbone while watching you.',
      'Whisper what you want to do to {b:their} mouth until the timer ends.',
    ],
  }),
  ct('ct2-16', 2, 120, 'Two minutes of escalating voice tease — keep {b} wanting more.', {
    where: 'apart',
    steps: [
      'Tell {b} to lie back comfortably and keep hands visible.',
      'Describe kissing {b:them} against a wall breathlessly.',
      'Drop your voice low and detail pulling {b:their} hips into yours.',
      'Count down the last 30s describing the exact moment you kiss {b:them}.',
    ],
  }),
  ct('ct2-17', 2, 150, 'Two-and-a-half minutes of camera-on tease — stay clothed until the bell.', {
    where: 'apart',
    steps: [
      'Hold flirty eye contact on video with a slow smile.',
      'Trace your own collarbone and neck lazily for {b}.',
      'Describe unbuttoning or slipping off {b:their} top slowly.',
      'Bite your lip and tell {b} three places you want to leave marks or kisses.',
      'Lean close to the camera and whisper until zero.',
    ],
  }),
  ct('ct2-18', 2, 120, 'Two minutes of flirty "if I were there right now" escalation.', {
    where: 'apart',
    steps: [
      'Start with where you would walk up and stand behind {b}.',
      'Describe sliding your hands around {b:their} waist under {b:their} shirt.',
      'Describe kissing {b:their} neck and turning {b:them} around slowly.',
      'Hover in the story right before taking clothes off until zero.',
    ],
  }),
  ct('ct2-19', 2, 120, 'Two minutes of voice-and-breath tension apart.', {
    where: 'apart',
    steps: [
      'Have {b} put headphones in or turn the volume up.',
      'Speak slowly about how {b} tastes when you kiss deeply.',
      'Describe pressing {b} onto the bed and climbing over {b:them}.',
      'Let {b} listen to your slow breathing and whispers until zero.',
    ],
  }),
  ct('ct2-20', 2, 120, 'Two minutes of teasing strip-intent on video — wait for zero!', {
    where: 'apart',
    steps: [
      'Ask {b} what piece of clothing {b:they} would remove first.',
      'Unbutton or tug your own collar lazily on screen.',
      'Tell {b} to trace {b:their} own ribs over {b:their} shirt.',
      'Hold smoky eye contact and tease {b} with words until zero.',
    ],
  }),
  ct('ct2-21', 2, 120, 'Two minutes of longing and playful dominance apart.', {
    where: 'apart',
    tags: ['dominance'],
    steps: [
      'Tell {b} to sit upright and keep both hands flat on {b:their} knees.',
      'Give {b} flirty compliments while holding unblinking gaze.',
      'Command {b} to tilt {b:their} neck to the side for you.',
      'Tell {b} what reward {b:they} earn at zero.',
    ],
  }),

  // Heat 3 (Steamy) — 150s-180s
  ct('ct3-01', 3, 150, 'Two-and-a-half minutes of steamy buildup — no touching {b:genitals} until zero!', {
    where: 'together',
    steps: [
      'Kiss deeply while sliding your hands up {b:their} bare back.',
      'Remove one layer of clothing slowly—nothing more yet.',
      'Kiss and lick down {b:their} collarbone and across {b:their} {b:chest}.',
      'Glide warm palms down {b:their} bare torso and hips.',
      'Kiss {b:their} inner thighs—staying inches away from {b:their} {b:genitals} until zero!',
    ],
  }),
  ct('ct3-02', 3, 180, 'Three minutes of slow foreplay escalation — no going further until the timer ends!', {
    where: 'together',
    steps: [
      'Sit close in underwear and kiss {b:their} neck softly.',
      'Caress {b:their} {b:chest} gently with fingertips and warm breath.',
      'Suck lightly along {b:their} collarbone and {b:their} {b:chest}.',
      'Slide your hands over {b:their} bare thighs and squeeze {b:their} glutes.',
      'Grind slowly skin-to-skin through underwear.',
      'Freeze with your mouth on {b:their} neck, holding back until zero!',
    ],
  }),
  ct('ct3-03', 3, 150, 'Two-and-a-half minutes of undressing and teasing — underwear stays on until zero!', {
    where: 'together',
    steps: [
      'Slowly peel off {b:their} top while kissing {b:their} shoulders.',
      'Tease {b:their} bare {b:chest} with your tongue and thumbs.',
      'Unfasten or slide off {b:their} pants or skirt—leave underwear on.',
      'Trace fingertips all around the elastic of {b:their} underwear.',
      'Breathe hot air over {b:their} covered {b:genitals} until the bell!',
    ],
  }),
  ct('ct3-04', 3, 180, 'Three minutes of heavy kissing and body worship — hold off until zero.', {
    where: 'together',
    steps: [
      'Pull {b} onto the bed and kiss {b} slowly and deeply.',
      'Slide hands under clothes to knead {b:their} bare waist and hips.',
      'Kiss down {b:their} stomach to {b:their} hipbones.',
      'Tease {b:their} bare inner thighs with soft kisses and gentle nibbles.',
      'Trace lightly over {b:their} underwear without reaching inside.',
      'Climb back up to kiss {b:their} neck breathlessly until zero!',
    ],
  }),
  ct('ct3-05', 3, 150, 'Two-and-a-half minutes of blindfolded foreplay tension — no direct touch until zero!', {
    where: 'together',
    props: ['blindfold'],
    steps: [
      'Blindfold {b} and guide {b:their} hands above {b:their} head.',
      'Kiss {b:their} neck, chest, and stomach unpredictably.',
      'Trace warm oil or fingers around {b:their} {b:chest}.',
      'Glide nails lightly up {b:their} bare inner thighs.',
      'Whisper what you are about to do when the timer ends.',
    ],
  }),
  ct('ct3-06', 3, 150, 'Two-and-a-half minutes of oiled torso-to-thigh buildup.', {
    where: 'together',
    props: ['oil'],
    steps: [
      'Warm oil in your palms and smooth it across {b:their} {b:chest}.',
      'Knead {b:their} bare stomach and waist with slick hands.',
      'Trace slowly down {b:their} hip creases and inner thighs.',
      'Press your slick palm flat over {b:their} covered {b:genitals}.',
      'Hold steady pressure while kissing {b:their} mouth until zero.',
    ],
  }),
  ct('ct3-07', 3, 180, 'Three minutes of slow lingerie tease — no taking it off until zero!', {
    where: 'together',
    props: ['lingerie'],
    steps: [
      'Admire {b} slowly, tracing the straps and edges of {b:their} lingerie.',
      'Kiss every square inch of bare skin around the fabric.',
      'Caress {b:their} {b:chest} gently over and around the fabric.',
      'Press your hips warmly against {b:theirs} and rock slowly.',
      'Trace a fingertip along the edge at {b:their} inner thigh.',
      'Hold {b} tight, breathing hard, waiting for the bell.',
    ],
  }),
  ct('ct3-08', 3, 150, 'Two-and-a-half minutes of restraint-style teasing — {b} cannot touch back!', {
    where: 'together',
    tags: ['restraint'],
    steps: [
      'Hold {b:their} wrists pinned gently to the bed with one hand.',
      'Kiss down {b:their} neck and tease {b:their} {b:chest} with your mouth.',
      'Slide your free hand slowly down {b:their} bare waist and thigh.',
      'Press lightly over {b:their} underwear while holding {b:their} gaze.',
      'Keep {b:them} pinned softly and whisper dirty promises until zero.',
    ],
  }),
  ct('ct3-09', 3, 150, 'Two-and-a-half minutes of ice-and-tongue heat — hold off until zero.', {
    where: 'together',
    props: ['ice'],
    tags: ['temperature'],
    steps: [
      'Circle ice lightly around {b:their} bare {b:chest}.',
      'Replace the cold immediately with your warm mouth and tongue.',
      'Draw an icy line down {b:their} belly to {b:their} waistband.',
      'Kiss along {b:their} inner thighs while {b:their} skin tingles.',
      'Warm {b:their} covered hips with both hands until zero.',
    ],
  }),
  ct('ct3-10', 3, 150, 'Two-and-a-half minutes of teasing grind and whispers — stay in underwear until zero.', {
    where: 'together',
    steps: [
      'Get down to underwear together and tangle your legs.',
      'Kiss {b:their} neck and suck gently on {b:their} earlobe.',
      'Press your hips slowly together in a lazy, torturous rhythm.',
      'Trace {b:their} bare back and squeeze {b:their} backside firmly.',
      'Still your hips and just kiss {b:their} mouth slowly until zero.',
    ],
  }),
  ct('ct3-11', 3, 150, 'Two-and-a-half minutes of front-to-back steamy escalation.', {
    where: 'together',
    steps: [
      'Spoon close behind {b} in underwear and kiss {b:their} shoulder.',
      'Slide your hand around to cup {b:their} bare {b:chest}.',
      'Roll your hips gently against {b:their} backside.',
      'Trail your hand down {b:their} stomach to hover at {b:their} waistband.',
      'Hold {b} tight against you and breathe hotly on {b:their} neck until zero.',
    ],
  }),
  ct('ct3-12', 3, 150, 'Two-and-a-half minutes of sensual mirror buildup.', {
    where: 'together',
    props: ['mirror'],
    steps: [
      'Stand with {b} in front of a mirror in underwear.',
      'Stand behind {b} and kiss {b:their} neck while watching {b:their} eyes.',
      'Cup {b:their} {b:chest} and slowly trace down {b:their} stomach.',
      'Slide your hands down {b:their} bare thighs while {b} watches.',
      'Press your palm lightly over {b:their} front and hold until zero.',
    ],
  }),
  ct('ct3-13', 3, 150, 'Two-and-a-half minutes of spanking-and-soothing tease.', {
    where: 'together',
    tags: ['spanking'],
    steps: [
      'Have {b} lean over the edge of the bed in underwear.',
      'Trace warm palms across {b:their} bare lower back and glutes.',
      'Deliver two playful, light spanks and immediately rub the warmth in.',
      'Knead {b:their} inner thighs from behind—no further yet.',
      'Kiss slowly down {b:their} spine until the timer hits zero.',
    ],
  }),
  ct('ct3-14', 3, 150, 'Two-and-a-half minutes of sweet-and-hot food tease — no going further until zero.', {
    where: 'together',
    tags: ['food'],
    props: ['food'],
    steps: [
      'Dot a tiny taste of honey or syrup on {b:their} collarbone.',
      'Lick it off slowly while resting your hands on {b:their} waist.',
      'Place another drop near {b:their} {b:chest} and kiss it away.',
      'Trace one sticky drop along {b:their} lower belly.',
      'Kiss {b:their} lips sweetly and wait for the bell.',
    ],
  }),
  ct('ct3-15', 3, 150, 'Two-and-a-half minutes of steamy remote undressing — keep underwear on until zero!', {
    where: 'apart',
    steps: [
      'Tell {b} to take off {b:their} shirt slowly while locking eyes.',
      'Guide {b} to caress {b:their} own bare {b:chest} at your command.',
      'Have {b} slip off {b:their} pants, staying in underwear.',
      'Direct {b} to trace {b:their} own inner thighs without touching {b:their} {b:genitals}.',
      'Whisper what you would do the second you pull {b:their} underwear down.',
    ],
  }),
  ct('ct3-16', 3, 180, 'Three minutes of long-distance foreplay buildup — hands off {b:genitals} until zero!', {
    where: 'apart',
    tags: ['dirty-talk'],
    steps: [
      'Ask {b} to stretch out comfortably and listen to your voice.',
      'Describe peeling {b:their} clothes off slowly with your teeth and hands.',
      'Guide {b} to touch {b:their} own {b:chest} and stomach softly.',
      'Describe trailing wet kisses down {b:their} hips and thighs.',
      'Have {b} press a palm flat over {b:their} underwear without moving it.',
      'Hold {b} right there in the heat of your voice until zero.',
    ],
  }),
  ct('ct3-17', 3, 150, 'Two-and-a-half minutes of steamy video mirror/pose tease.', {
    where: 'apart',
    steps: [
      'Have {b} show {b:them}self in underwear on video.',
      'Give {b} slow poses that show off {b:their} curves and skin.',
      'Touch your own bare torso slowly as you watch {b}.',
      'Guide {b} to trace {b:their} own hipbones and lower belly.',
      'Tell {b} explicitly what comes next as the countdown ends.',
    ],
  }),
  ct('ct3-18', 3, 150, 'Two-and-a-half minutes of dominant remote instructions — wait for permission!', {
    where: 'apart',
    tags: ['dominance', 'dirty-talk'],
    steps: [
      'Command {b} to put {b:their} hands behind {b:their} head and obey your pace.',
      'Talk through pinning {b:their} wrists and kissing {b:their} neck.',
      'Allow {b} one hand to tease {b:their} own {b:chest} slowly.',
      'Have {b} drop that hand to {b:their} thigh—no higher!',
      'Count {b} down through the final 30s of longing.',
    ],
  }),
  ct('ct3-19', 3, 150, 'Two-and-a-half minutes of audio-only heat — hands stay off until the bell!', {
    where: 'apart',
    tags: ['dirty-talk'],
    steps: [
      'Both close your eyes and listen closely to each other breathe.',
      'Describe tasting {b:their} neck, {b:their} {b:chest}, and {b:their} ribs.',
      'Tell {b} how wet/hard {b:they} make you just thinking of {b:them}.',
      'Describe parting {b:their} thighs and hovering right over {b:them}.',
      'Whisper softly at the mic until the final chime.',
    ],
  }),
  ct('ct3-20', 3, 150, 'Two-and-a-half minutes of remote lingerie tease — keep it on until zero!', {
    where: 'apart',
    props: ['lingerie'],
    steps: [
      'Have {b} model {b:their} favourite lingerie slowly on video.',
      'Tell {b} to trace the lace or straps with one fingertip.',
      'Guide {b} to stroke {b:their} bare thighs right up to the edge.',
      'Describe slipping the fabric aside with your fingers.',
      'Keep {b} waiting hands-off through the last 30s.',
    ],
  }),
  ct('ct3-21', 3, 150, 'Two-and-a-half minutes of shared rhythm apart — stop just short until zero.', {
    where: 'apart',
    steps: [
      'Tell {b} to bare {b:their} chest and take deep, slow breaths.',
      'Guide {b} to match your hand pace across {b:their} own collarbone and waist.',
      'Have {b} roll {b:their} hips slowly into the mattress.',
      'Describe climbing on top of {b} and pinning {b:their} hands.',
      'Hold {b} breathless on the brink of permission until zero.',
    ],
  }),

  // Heat 4 (Explicit) — 180s (3 min = 6 x 30s steps)
  ct('ct4-01', 4, 180, 'Three minutes of agonizing edging — NO climax or full speed until the timer ends!', {
    where: 'together',
    tags: ['nudity', 'climax'],
    steps: [
      'Lie naked skin-to-skin and kiss deeply while pressing hips together.',
      'Slide your hand down to tease {b:their} {b:genitals} with slow, light strokes.',
      'Lower your mouth to kiss and lick {b:their} inner thighs right beside {b:their} {b:genitals}.',
      'Tease {b:their} {b:genitals} directly with your tongue or slick hand at a steady pace.',
      'Back off completely to soft kisses on {b:their} stomach to cool the edge.',
      'Resume teasing {b:their} {b:genitals} agonizingly slowly—no going further until zero!',
    ],
  }),
  ct('ct4-02', 4, 180, 'Three minutes of slow oral buildup — no finishing until the bell!', {
    where: 'together',
    tags: ['oral', 'nudity', 'climax'],
    steps: [
      'Kiss from {b:their} lips down {b:their} bare chest to {b:their} hips.',
      'Breathe hot air over {b:their} {b:genitals} and kiss {b:their} inner thighs.',
      'Use broad, slow licks up and down {b:their} {b:genitals}.',
      'Pick up a gentle, rhythmic oral pace that makes {b} gasp.',
      'Stop suddenly and soothe {b:their} thighs with warm palms for 30s.',
      'Hover right at {b:their} {b:genitals} with soft, shallow kisses until zero!',
    ],
  }),
  ct('ct4-03', 4, 180, 'Three minutes of slow manual control — no rushing or finishing until zero!', {
    where: 'together',
    tags: ['nudity', 'climax'],
    steps: [
      'Warm oil or lube in your hands while kissing {b:their} neck.',
      'Spread it slowly over {b:their} inner thighs and {b:their} {b:genitals}.',
      'Start with long, feather-light strokes over {b:their} {b:genitals}.',
      'Build into a firm, steady rhythm watching {b:their} face closely.',
      'Slow down to one-finger circles when {b:their} breath catches.',
      'Hold {b:their} {b:genitals} warmly in your palm without moving until zero!',
    ],
  }),
  ct('ct4-04', 4, 180, 'Three minutes of skin-to-skin grinding — NO penetration until the timer ends!', {
    where: 'together',
    tags: ['nudity'],
    steps: [
      'Press your naked bodies together and lock eyes.',
      'Slide your {a:genitals} lazily against {b:their} {b:genitals} without entering.',
      'Rock in slow, deliberate figure-eights while kissing {b:their} throat.',
      'Pin {b:their} hips lightly so neither of you speeds up.',
      'Pull back an inch so only warm breath and teasing contact remain.',
      'Press right at the brink—waiting for zero to go any further!',
    ],
  }),
  ct('ct4-05', 4, 180, 'Three minutes of blindfolded explicit teasing — {b} holds back until zero.', {
    where: 'together',
    props: ['blindfold'],
    tags: ['nudity', 'oral'],
    steps: [
      'Blindfold naked {b} and kiss {b:their} lips slowly.',
      'Trail your tongue down {b:their} {b:chest} and bare belly.',
      'Tease {b:their} {b:genitals} with two wet fingers at a slow rhythm.',
      'Switch unexpectedly to your mouth for 30 seconds of warm suction.',
      'Pull back and kiss {b:their} inner thighs only.',
      'Whisper dirty promises right against {b:their} {b:genitals} until zero.',
    ],
  }),
  ct('ct4-06', 4, 180, 'Three minutes of toy-assisted edging — hold off until the countdown ends!', {
    where: 'together',
    props: ['vibrator'],
    tags: ['toys', 'nudity', 'climax'],
    steps: [
      'Run the vibrator on low over {b:their} {b:chest} and lower belly.',
      'Press it gently along {b:their} inner thighs near {b:their} {b:genitals}.',
      'Rest the buzz softly against {b:their} {b:genitals} for 30s.',
      'Turn it off and trace {b:them} with slow fingertips instead.',
      'Turn it back on low while kissing {b:their} neck deeply.',
      'Lift it an inch away and tease with just your fingers until zero!',
    ],
  }),
  ct('ct4-07', 4, 180, 'Three minutes of vulva-focused oral & finger buildup — no climax until zero!', {
    where: 'together',
    body: { b: 'vulva' },
    tags: ['oral', 'nudity', 'climax'],
    steps: [
      'Part {b:their} thighs and kiss softly up to {b:their} wet {b:genitals}.',
      'Trace slow, flat-tongued strokes from bottom to top.',
      'Circle gently around {b:their} {b:clit} while sliding one finger inside.',
      'Keep a smooth, hypnotic rhythm that brings {b} near the edge.',
      'Pause inside with still fingers and kiss {b:their} hipbones.',
      'Tease {b:their} {b:clit} with tiny flicks until zero!',
    ],
  }),
  ct('ct4-08', 4, 180, 'Three minutes of penis-focused mouth & hand buildup — no finishing until zero!', {
    where: 'together',
    body: { b: 'penis' },
    tags: ['oral', 'nudity', 'climax'],
    steps: [
      'Kiss down {b:their} stomach and wrap one warm hand loosely around {b:their} {b:genitals}.',
      'Lick slowly up the underside from base to tip.',
      'Take just the head into your warm mouth and swirl your tongue.',
      'Combine slow, wet mouth strokes with a steady hand.',
      'Pull off completely and stroke {b:their} inner thighs to cool the edge.',
      'Hold eye contact and kiss the tip lightly until zero!',
    ],
  }),
  ct('ct4-09', 4, 180, 'Three minutes of dominant pacing — {b} stays still until permission at zero!', {
    where: 'together',
    tags: ['dominance', 'restraint', 'nudity'],
    steps: [
      'Tell naked {b} to grip the headboard and not let go.',
      'Knead {b:their} bare chest and inner thighs slowly.',
      'Tease {b:their} {b:genitals} with slick fingers at your chosen speed.',
      'Deliver one firm spank to {b:their} thigh if {b} squirms, then soothe.',
      'Use your mouth briefly on {b:their} {b:genitals} before pulling back.',
      'Order {b} to breathe through the final 30s without touching!',
    ],
  }),
  ct('ct4-10', 4, 180, 'Three minutes of slow oiled full-body & {b:genitals} escalation.', {
    where: 'together',
    props: ['oil'],
    tags: ['nudity'],
    steps: [
      'Pour warm oil down {b:their} bare spine and smooth it over {b:their} backside.',
      'Roll {b} over and coat {b:their} {b:chest} and stomach.',
      'Knead {b:their} inner thighs with slick palms.',
      'Stroke {b:their} {b:genitals} slowly with both slick hands.',
      'Slide your oiled body flat over {b:theirs} and grind gently.',
      'Hold {b} breathless beneath you until zero!',
    ],
  }),
  ct('ct4-11', 4, 180, 'Three minutes of mirror-front explicit buildup — watch every second!', {
    where: 'together',
    props: ['mirror'],
    tags: ['nudity'],
    steps: [
      'Stand naked together facing the mirror, your chest to {b:their} back.',
      'Caress {b:their} {b:chest} and kiss {b:their} neck while locking eyes in the glass.',
      'Reach down and stroke {b:their} {b:genitals} slowly in full view.',
      'Turn {b} gently to kiss {b:their} lips while keeping one hand between you.',
      'Back off to tracing {b:their} hips and backside.',
      'Press {b:their} {b:genitals} warmly against yours without entering until zero.',
    ],
  }),
  ct('ct4-12', 4, 180, 'Three minutes of mutual slow-burn — tease each other without finishing!', {
    where: 'together',
    tags: ['nudity', 'climax'],
    steps: [
      'Lie side-by-side naked and kiss deeply.',
      'Place one hand each on the other\'s {b:chest} and waist.',
      'Slide both hands gently onto each other\'s {b:genitals}.',
      'Match an agonizingly slow rhythm together.',
      'Stop hands completely for 30s while keeping eye contact.',
      'Resume feather-light circling until the bell!',
    ],
  }),
  ct('ct4-13', 4, 180, 'Three minutes of soft-restraint edging — wrists held, pace controlled!', {
    where: 'together',
    props: ['restraints'],
    tags: ['restraint', 'nudity', 'climax'],
    steps: [
      'Tie {b:their} wrists gently with soft silk ties.',
      'Kiss and lick from {b:their} {b:chest} down to {b:their} hipbones.',
      'Tease {b:their} {b:genitals} with slow fingers while {b} pulls against the ties.',
      'Use warm mouth suction for 30 seconds.',
      'Pull back and kiss {b:their} wrists and mouth softly.',
      'Trace one fingertip over {b:their} {b:genitals} until zero!',
    ],
  }),
  ct('ct4-14', 4, 180, 'Three minutes of dirty-talk & touch escalation — wait for zero!', {
    where: 'together',
    tags: ['dirty-talk', 'nudity'],
    steps: [
      'Whisper right into {b:their} ear exactly how badly you want {b:them}.',
      'Kiss {b:their} bare torso while describing every next move.',
      'Stroke {b:their} {b:genitals} slowly as you describe taking {b:them} hard.',
      'Ask {b} to tell you out loud what {b:they} want at zero.',
      'Ease your touch back to just {b:their} inner thighs.',
      'Hover skin-to-skin murmuring filthy promises until zero.',
    ],
  }),
  ct('ct4-15', 4, 180, 'Three minutes of remote edging on video — NO finishing until the timer ends!', {
    where: 'apart',
    tags: ['nudity', 'climax', 'dirty-talk'],
    steps: [
      'Have naked {b} stretch out on camera with hands resting on {b:their} thighs.',
      'Tell {b} to begin with slow, light strokes around {b:their} {b:genitals}.',
      'Increase {b:their} pace slightly as you talk {b:them} through a vivid fantasy.',
      'Command "Hands off!" for 30s to let the wave settle.',
      'Have {b} resume slow, wet circles while holding your eyes.',
      'Order {b} to hold both hands behind {b:their} head until zero!',
    ],
  }),
  ct('ct4-16', 4, 180, 'Three minutes of mutual camera-on slow-burn — hold off until zero!', {
    where: 'apart',
    tags: ['nudity', 'climax'],
    steps: [
      'Both get naked on camera and lock eyes without touching yet.',
      'Both begin tracing your own {a:chest} and stomachs slowly.',
      'Slide your hands down to start teasing your own {a:genitals} at one slow tempo.',
      'Keep matching each other\'s slow rhythm while whispering.',
      'Both lift hands completely off for 30s of heavy breathing.',
      'Resume gentle, agonizingly slow circling until zero!',
    ],
  }),
  ct('ct4-17', 4, 180, 'Three minutes of explicit audio edging — follow my voice only!', {
    where: 'apart',
    tags: ['nudity', 'dirty-talk', 'climax'],
    steps: [
      'Tell {b} to close {b:their} eyes and rest one hand near {b:their} {b:genitals}.',
      'Talk {b} through the first light touches over {b:their} {b:genitals}.',
      'Describe going down on {b} in filthy detail while {b} strokes slowly.',
      'Build the tempo up to the brink—then call "Stop!" for 30 seconds.',
      'Keep {b} aching with slow, teasing words while hands stay off.',
      'Give {b} gentle circling permission for the final 30s—no finishing until zero!',
    ],
  }),
  ct('ct4-18', 4, 180, 'Three minutes of remote toy or finger countdown — no climax until zero!', {
    where: 'apart',
    tags: ['nudity', 'climax', 'dirty-talk'],
    steps: [
      'Have {b} position {b:them}self clearly for you on video.',
      'Direct slow touches up {b:their} inner thighs onto {b:their} {b:genitals}.',
      'Set a steady, unhurried beat while describing watching {b} come undone.',
      'Tell {b} to pause and squeeze {b:their} {b:chest} instead for 30s.',
      'Resume direct stimulation on {b:their} {b:genitals} slowly.',
      'Have {b} stop at 30s left and beg or breathe until zero!',
    ],
  }),
  ct('ct4-19', 4, 180, 'Three minutes of dominant remote control — wait for zero to finish!', {
    where: 'apart',
    tags: ['dominance', 'nudity', 'dirty-talk', 'climax'],
    steps: [
      'Order naked {b} onto {b:their} knees or back on camera.',
      'Tell {b} to stroke {b:their} {b:chest} slowly while repeating what {b:they} want.',
      'Grant permission for two-finger teasing on {b:their} {b:genitals}.',
      'Command faster strokes for just 30 seconds—not enough to finish.',
      'Order "Hands behind your head!" and watch {b} squirm.',
      'Count down the final 30s slowly before granting release at zero.',
    ],
  }),
  ct('ct4-20', 4, 180, 'Three minutes of vulva-focused remote slow-burn — no finishing until zero!', {
    where: 'apart',
    body: { b: 'vulva' },
    tags: ['nudity', 'dirty-talk', 'climax'],
    steps: [
      'Have naked {b} part {b:their} thighs comfortably on camera.',
      'Guide {b} to trace slowly up and down {b:their} wet lips without touching {b:their} {b:clit}.',
      'Allow slow, slick circles directly on {b:their} {b:clit}.',
      'Tell {b} to slide one finger inside gently while circling slowly.',
      'Order hands off onto {b:their} hips for 30s to cool down.',
      'Guide feather-light circling on {b:their} {b:clit} until zero!',
    ],
  }),
  ct('ct4-21', 4, 180, 'Three minutes of penis-focused remote slow-burn — no finishing until zero!', {
    where: 'apart',
    body: { b: 'penis' },
    tags: ['nudity', 'dirty-talk', 'climax'],
    steps: [
      'Have naked {b} hold {b:their} {b:genitals} lightly at the base without stroking.',
      'Guide slow, dry-or-oiled glides from base to tip every four seconds.',
      'Tell {b} to focus only on teasing just under the head.',
      'Allow a steady, medium stroke while you talk dirty to {b:them}.',
      'Order "Hands off!" completely for 30s while {b} throbs.',
      'Permit slow, gentle tip-teasing only until zero!',
    ],
  }),
];

// ============================================================================
// 6. LOOK ONLY (21 per heat = 84 cards; 60s + followUp)
// ============================================================================

export const LOOK_ONLY_CARDS: readonly SlowBurnCard[] = [
  // Heat 1 (Sweet)
  lo('lo1-01', 1, 60, 'Sit face-to-face and hold calm, unbroken eye contact with {b} for 60 seconds—no touching, no talking yet.', {
    followUp: 'Now tell {b} one thing you noticed in {b:their} eyes that made you feel loved.',
  }),
  lo('lo1-02', 1, 60, 'Gaze at {b:their} smile, cheeks, and eyes for a full minute without reaching out.', {
    followUp: 'Describe aloud the tiny details of {b:their} face that you adore.',
  }),
  lo('lo1-03', 1, 60, 'Watch {b} calmly from a foot away, soaking in {b:their} expression and posture—hands to yourself!', {
    followUp: 'Tell {b} what makes you feel happiest just looking at {b:them}.',
  }),
  lo('lo1-04', 1, 60, 'Lock eyes with {b} and share quiet, steady breaths for 60 seconds without touching.', {
    followUp: 'Share one moment from your relationship you felt proud to be {b:theirs}.',
  }),
  lo('lo1-05', 1, 60, 'Study {b:their} hands and wrists while {b} rests them in {b:their} lap—look only, no touch.', {
    followUp: 'Tell {b} one thing you love about holding {b:their} hand.',
  }),
  lo('lo1-06', 1, 60, 'Look warmly at {b:their} face as if seeing {b:them} across a room for the first time.', {
    followUp: 'Tell {b} what drew you to {b:them} right from the beginning.',
  }),
  lo('lo1-07', 1, 60, 'Hold eye contact with {b} in complete silence for 60 seconds—smile softly if you want, no touch!', {
    followUp: 'Describe three affectionate words that came to mind while watching {b}.',
  }),
  lo('lo1-08', 1, 60, 'Watch {b} relax on the couch or bed for 60 seconds, admiring {b:them} quietly from nearby.', {
    followUp: 'Tell {b} what makes {b:them} look most peaceful and radiant to you.',
  }),
  lo('lo1-09', 1, 60, 'Hold soft eye contact with {b} while silently wishing {b:them} something wonderful.', {
    followUp: 'Tell {b} the wish you just made for the two of you.',
  }),
  lo('lo1-10', 1, 60, 'Look at {b:their} lips and eyes alternately for a full minute—resist leaning in!', {
    followUp: 'Describe what you love most about kissing {b}.',
  }),
  lo('lo1-11', 1, 60, 'Admire {b} slowly from head to shoulders for 60 seconds—no hands allowed.', {
    followUp: 'Give {b} a heartfelt compliment {b:they} rarely hear.',
  }),
  lo('lo1-12', 1, 60, 'Sit knees apart and hold unbroken eye contact with {b} for 60 calm seconds.', {
    followUp: 'Tell {b} what makes you feel closest to {b:them} on ordinary days.',
  }),
  lo('lo1-13', 1, 60, 'Look closely at {b} as soft music plays—no reaching out until the chime.', {
    props: ['music'],
    followUp: 'Tell {b} what memory or feeling the music and {b:their} eyes brought up.',
  }),
  lo('lo1-14', 1, 60, 'Admire {b} sitting in soft light for 60 seconds without speaking or touching.', {
    followUp: 'Describe the exact look on {b:their} face you want to remember tomorrow.',
  }),
  lo('lo1-15', 1, 60, 'On video, hold unbroken eye contact with {b} for 60 quiet seconds without reaching for the screen.', {
    where: 'apart',
    followUp: 'Tell {b} what you miss seeing in person most right now.',
  }),
  lo('lo1-16', 1, 60, 'Watch {b} quietly on camera as {b:they} breathe slowly—look only, no talking yet.', {
    where: 'apart',
    followUp: 'Describe three cute details you noticed on screen just now.',
  }),
  lo('lo1-17', 1, 60, 'Look closely at {b:their} eyes and smile over video for a full minute.', {
    where: 'apart',
    followUp: 'Tell {b} what your favourite smile of {b:theirs} means to you.',
  }),
  lo('lo1-18', 1, 60, 'Have {b} rest {b:their} chin in {b:their} hand on camera while you admire {b:them} silently for 60s.', {
    where: 'apart',
    followUp: 'Tell {b} one thing about {b:their} personality that makes you fall harder.',
  }),
  lo('lo1-19', 1, 60, 'Share 60 seconds of steady eye contact across the distance—no words until zero.', {
    where: 'apart',
    followUp: 'Tell {b} the very first hug or kiss you want when you reunite.',
  }),
  lo('lo1-20', 1, 60, 'Admire a favourite photo or live video frame of {b} for 60 calm seconds.', {
    where: 'apart',
    followUp: 'Describe aloud why {b} is your favourite person to look at.',
  }),
  lo('lo1-21', 1, 60, 'Lock eyes on video for 60 seconds while letting your expression show all your fondness.', {
    where: 'apart',
    followUp: 'Tell {b} something sweet you have been meaning to say all week.',
  }),

  // Heat 2 (Flirty)
  lo('lo2-01', 2, 60, 'Hold intense, flirty eye contact with {b} from just six inches away—no kissing or touching for 60 seconds!', {
    where: 'together',
    followUp: 'Tell {b} what was hardest to resist during those 60 seconds.',
  }),
  lo('lo2-02', 2, 60, 'Let your gaze travel slowly from {b:their} eyes down to {b:their} lips and neck—no touching!', {
    where: 'together',
    followUp: 'Tell {b} exactly where your eyes kept lingering and why.',
  }),
  lo('lo2-03', 2, 60, 'Watch {b} slowly unbutton or adjust {b:their} collar while keeping your hands off for 60 seconds.', {
    where: 'together',
    followUp: 'Describe what you love most about {b:their} neck, shoulders, and collarbones.',
  }),
  lo('lo2-04', 2, 60, 'Sit opposite {b} and hold sultry eye contact—no smiling away, no touching!', {
    where: 'together',
    followUp: 'Tell {b} which expression of {b:theirs} turns you on fastest.',
  }),
  lo('lo2-05', 2, 60, 'Look at {b} like you are deciding exactly how to kiss {b:them}—wait the full 60s!', {
    where: 'together',
    followUp: 'Describe the exact slow kiss you were picturing.',
  }),
  lo('lo2-06', 2, 60, 'Admire {b:their} body through {b:their} clothes for 60 seconds while {b} strikes a relaxed pose.', {
    where: 'together',
    followUp: 'Name three physical features of {b:theirs} you cannot keep your hands off normally.',
  }),
  lo('lo2-07', 2, 60, 'Stare into {b:their} eyes while {b} slowly bites {b:their} lower lip—hands off!', {
    where: 'together',
    followUp: 'Tell {b} what that look does to your willpower.',
  }),
  lo('lo2-08', 2, 60, 'Watch {b} stretch slowly on the bed or couch for 60 seconds—look only!', {
    where: 'together',
    followUp: 'Describe what you find sexiest about the way {b} moves.',
  }),
  lo('lo2-09', 2, 60, 'Lock eyes with {b} while kneeling or sitting close—no leaning in for 60s.', {
    where: 'together',
    followUp: 'Tell {b} one flirty compliment about {b:their} body you love.',
  }),
  lo('lo2-10', 2, 60, 'Look slowly over {b:their} arms, waist, and thighs for a full minute without touching.', {
    where: 'together',
    followUp: 'Describe the spot on {b} you want to kiss first.',
  }),
  lo('lo2-11', 2, 60, 'Hold eye contact with {b} in the mirror for 60 seconds—no touching!', {
    where: 'together',
    props: ['mirror'],
    followUp: 'Tell {b} what looked hottest watching the two of you together.',
  }),
  lo('lo2-12', 2, 60, 'Watch {b} slowly slip off {b:their} shoes and socks or outer layer—hands behind your back!', {
    where: 'together',
    followUp: 'Tell {b} what turns you on most about watching {b:them} undress.',
  }),
  lo('lo2-13', 2, 60, 'Gaze at {b:their} neck and pulse point for 60 seconds without kissing it.', {
    where: 'together',
    followUp: 'Describe what you love about {b:their} scent and skin.',
  }),
  lo('lo2-14', 2, 60, 'Watch {b} recline comfortably while you hold smoky eye contact for 60 seconds.', {
    where: 'together',
    followUp: 'Tell {b} one thing you want to tease {b:them} with next.',
  }),
  lo('lo2-15', 2, 60, 'On video, hold sultry, unblinking eye contact with {b} for 60 seconds—no talking yet!', {
    where: 'apart',
    followUp: 'Tell {b} what flirty thought ran through your head while staring.',
  }),
  lo('lo2-16', 2, 60, 'Watch {b} slowly bare one shoulder and tilt {b:their} head back on camera for 60s.', {
    where: 'apart',
    followUp: 'Describe exactly how you want to kiss {b:their} neck and shoulder.',
  }),
  lo('lo2-17', 2, 60, 'Admire {b} on video as {b:they} lean back comfortably—look only for a full minute!', {
    where: 'apart',
    followUp: 'Tell {b} three things about {b:their} body you crave right now.',
  }),
  lo('lo2-18', 2, 60, 'Watch {b} pose playfully in {b:their} favourite outfit or lingerie on screen for 60s.', {
    where: 'apart',
    props: ['lingerie'],
    followUp: 'Tell {b} what that look does to you from across the distance.',
  }),
  lo('lo2-19', 2, 60, 'Gaze closely at {b:their} lips and eyes on camera for 60 quiet seconds.', {
    where: 'apart',
    followUp: 'Describe the exact kind of kiss you owe {b} next time.',
  }),
  lo('lo2-20', 2, 60, 'Have {b} trace {b:their} own collarbone slowly while you only watch for 60 seconds.', {
    where: 'apart',
    followUp: 'Tell {b} what it felt like watching {b:their} hands where yours want to be.',
  }),
  lo('lo2-21', 2, 60, 'Hold intense video eye contact while {b} slowly runs fingers through {b:their} hair.', {
    where: 'apart',
    followUp: 'Tell {b} why you find {b:them} effortlessly magnetic.',
  }),

  // Heat 3 (Steamy)
  lo('lo3-01', 3, 60, 'Have {b} recline in just underwear while you look slowly over every inch—no touching for 60s!', {
    where: 'together',
    followUp: 'Describe in steamy detail what you love about {b:their} body right there.',
  }),
  lo('lo3-02', 3, 60, 'Watch {b} stand in underwear or lingerie and turn slowly once—hands strictly off!', {
    where: 'together',
    followUp: 'Tell {b} which curve or detail drove you wildest.',
  }),
  lo('lo3-03', 3, 60, 'Gaze at {b:their} bare {b:chest} and stomach from up close for 60 seconds without touching.', {
    where: 'together',
    followUp: 'Tell {b} exactly what you want to do to {b:their} {b:chest} with your mouth.',
  }),
  lo('lo3-04', 3, 60, 'Watch {b} slowly take off one piece of clothing down to underwear—no helping!', {
    where: 'together',
    followUp: 'Describe the moment in those 60 seconds that made your pulse jump.',
  }),
  lo('lo3-05', 3, 60, 'Admire {b:their} bare back, waist, and hips from behind for a full minute—hands behind your back!', {
    where: 'together',
    followUp: 'Tell {b} what you love most about touching and kissing {b:them} from behind.',
  }),
  lo('lo3-06', 3, 60, 'Look right at {b:their} inner thighs and hips in underwear while {b} holds eye contact—no touching!', {
    where: 'together',
    followUp: 'Describe how much you want to pull {b:their} underwear aside.',
  }),
  lo('lo3-07', 3, 60, 'Watch {b} slowly caress {b:their} own {b:chest} and waist for 60 seconds—you can only watch!', {
    where: 'together',
    followUp: 'Tell {b} what turned you on most about watching {b:their} own hands.',
  }),
  lo('lo3-08', 3, 60, 'Gaze at {b} in lingerie for 60 seconds from three feet away—zero touch!', {
    where: 'together',
    props: ['lingerie'],
    followUp: 'Tell {b} how irresistible {b:they} look in that.',
  }),
  lo('lo3-09', 3, 60, 'Watch {b} kneel on the bed bare-chested and hold your gaze for 60 seconds.', {
    where: 'together',
    followUp: 'Describe what you love most about {b:their} chest, shoulders, and eyes.',
  }),
  lo('lo3-10', 3, 60, 'Look closely at {b} lying on {b:their} side in underwear—memorise every curve without touching.', {
    where: 'together',
    followUp: 'Tell {b} three places on {b:their} body you adore kissing slowly.',
  }),
  lo('lo3-11', 3, 60, 'Have {b} stand before a mirror in underwear while you stand back and watch {b:them} for 60s.', {
    where: 'together',
    props: ['mirror'],
    followUp: 'Tell {b} what view in the mirror made your jaw drop.',
  }),
  lo('lo3-12', 3, 60, 'Watch {b} spread {b:their} thighs slightly while staying in underwear—look only for 60s!', {
    where: 'together',
    followUp: 'Tell {b} what you love about how {b} looks when {b:they} want you.',
  }),
  lo('lo3-13', 3, 60, 'Admire {b:their} bare skin right after a shower or in warm lighting for 60 seconds—no touching!', {
    where: 'together',
    tags: ['outside-bedroom'],
    followUp: 'Describe what you love about {b:their} bare skin and warmth.',
  }),
  lo('lo3-14', 3, 60, 'Lock eyes while {b} slowly slides {b:their} own hands down {b:their} hips—stay frozen!', {
    where: 'together',
    followUp: 'Tell {b} where you wanted to replace {b:their} hands with yours.',
  }),
  lo('lo3-15', 3, 60, 'On video, watch {b} bare {b:their} torso or pose in underwear for 60 silent seconds.', {
    where: 'apart',
    followUp: 'Tell {b} every steamy detail you loved seeing on camera.',
  }),
  lo('lo3-16', 3, 60, 'Watch {b} slowly trail {b:their} own fingertips over {b:their} {b:chest} and lower belly on camera.', {
    where: 'apart',
    followUp: 'Describe what you wanted to lick or kiss while watching.',
  }),
  lo('lo3-17', 3, 60, 'Admire {b} lying back in underwear on video for 60 seconds—no words until zero!', {
    where: 'apart',
    followUp: 'Tell {b} which part of {b:their} body looks hottest right now.',
  }),
  lo('lo3-18', 3, 60, 'Watch {b} slowly slip off {b:their} top on screen and hold eye contact for the full minute.', {
    where: 'apart',
    followUp: 'Tell {b} what you love most about {b:their} bare upper body.',
  }),
  lo('lo3-19', 3, 60, 'Have {b} show off {b:their} favourite lingerie slowly on video while you just watch.', {
    where: 'apart',
    props: ['lingerie'],
    followUp: 'Tell {b} how quickly that outfit would come off in person.',
  }),
  lo('lo3-20', 3, 60, 'Gaze at {b} posing on {b:their} side over video for 60s—hold back all comments until zero.', {
    where: 'apart',
    followUp: 'Describe the exact curve of {b:their} hips and waist you adore.',
  }),
  lo('lo3-21', 3, 60, 'Watch {b} trace along {b:their} own inner thighs on camera for 60s without touching underneath.', {
    where: 'apart',
    followUp: 'Tell {b} how badly you want to be between {b:their} thighs.',
  }),

  // Heat 4 (Explicit)
  lo('lo4-01', 4, 60, 'Have {b} lie completely naked in front of you while you look slowly over {b:their} whole body—no touching for 60s!', {
    where: 'together',
    tags: ['nudity'],
    followUp: 'Tell {b} explicitly what you love about {b:their} naked body and {b:their} {b:genitals}.',
  }),
  lo('lo4-02', 4, 60, 'Watch naked {b} slowly touch {b:their} own {b:genitals} for 60 seconds while you keep your hands behind your back.', {
    where: 'together',
    tags: ['nudity'],
    followUp: 'Describe what turned you on most watching {b} touch {b:themself}.',
  }),
  lo('lo4-03', 4, 60, 'Look closely at {b:their} bare {b:genitals} from inches away for 60 seconds—breathe gently, no mouth or hands!', {
    where: 'together',
    tags: ['nudity'],
    followUp: 'Tell {b} everything you love about the sight and scent of {b:their} {b:genitals}.',
  }),
  lo('lo4-04', 4, 60, 'Watch naked {b} pose on hands and knees or leaning over the bed for 60 seconds—look only!', {
    where: 'together',
    tags: ['nudity'],
    followUp: 'Tell {b} explicitly what that view makes you want to do to {b:them}.',
  }),
  lo('lo4-05', 4, 60, 'Admire naked {b} in front of a full-length mirror for 60 seconds without touching.', {
    where: 'together',
    props: ['mirror'],
    tags: ['nudity'],
    followUp: 'Describe your favourite part of seeing {b} completely bare.',
  }),
  lo('lo4-06', 4, 60, 'Watch {b} slowly spread {b:their} legs wide naked on the bed and hold your gaze for 60s.', {
    where: 'together',
    tags: ['nudity'],
    followUp: 'Tell {b} in frank detail what you love about {b:them} open like that for you.',
  }),
  lo('lo4-07', 4, 60, 'Watch {b} tease {b:their} own {b:clit} slowly for 60 seconds while you sit inches away hands-free.', {
    where: 'together',
    body: { b: 'vulva' },
    tags: ['nudity'],
    followUp: 'Describe how gorgeous {b} looks touching {b:their} {b:clit} right in front of you.',
  }),
  lo('lo4-08', 4, 60, 'Watch {b} stroke {b:their} own {b:genitals} slowly for 60 seconds while locking eyes—no helping!', {
    where: 'together',
    body: { b: 'penis' },
    tags: ['nudity'],
    followUp: 'Tell {b} what you love most about watching {b:their} {b:genitals} in {b:their} hand.',
  }),
  lo('lo4-09', 4, 60, 'Stand naked facing each other two feet apart—60 seconds of pure, raw looking without touch.', {
    where: 'together',
    tags: ['nudity'],
    followUp: 'Tell {b} what you love most about seeing {b:them} completely bare with you.',
  }),
  lo('lo4-10', 4, 60, 'Watch naked {b} glide oil slowly over {b:their} {b:chest}, thighs, and {b:genitals}—look only!', {
    where: 'together',
    props: ['oil'],
    tags: ['nudity'],
    followUp: 'Tell {b} where you want to put your mouth first on that glistening skin.',
  }),
  lo('lo4-11', 4, 60, 'Watch {b} use a vibrator lightly around {b:their} {b:genitals} for 60 seconds—you may only watch!', {
    where: 'together',
    props: ['vibrator'],
    tags: ['toys', 'nudity'],
    followUp: 'Tell {b} what makes watching {b} with a toy so hot to you.',
  }),
  lo('lo4-12', 4, 60, 'Look over naked {b} lying back with {b:their} hands pinned above {b:their} head—no touching for 60s!', {
    where: 'together',
    tags: ['nudity', 'restraint'],
    followUp: 'Describe every explicit thing you love about {b} spread open like that.',
  }),
  lo('lo4-13', 4, 60, 'Admire {b:their} bare backside and thighs from up close for 60 seconds without touching.', {
    where: 'together',
    tags: ['nudity'],
    followUp: 'Tell {b} why you love grabbing and tasting {b:them} there.',
  }),
  lo('lo4-14', 4, 60, 'Watch {b} slowly undress completely naked and stand still for the remaining seconds—hands off!', {
    where: 'together',
    tags: ['nudity'],
    followUp: 'Tell {b} the sexiest thing about seeing every inch of {b:them}.',
  }),
  lo('lo4-15', 4, 60, 'On video, watch {b} pose completely naked for 60 seconds while you only look—no touching yourself!', {
    where: 'apart',
    tags: ['nudity'],
    followUp: 'Tell {b} in explicit detail what you love about {b:their} naked body.',
  }),
  lo('lo4-16', 4, 60, 'Watch {b} slowly touch {b:their} own bare {b:genitals} on camera for 60s—hands off yourself!', {
    where: 'apart',
    tags: ['nudity'],
    followUp: 'Tell {b} every dirty thing that turned you on watching {b}.',
  }),
  lo('lo4-17', 4, 60, 'Watch {b} focus the camera up close on {b:their} bare {b:genitals} for 60 silent seconds.', {
    where: 'apart',
    tags: ['nudity'],
    followUp: 'Describe explicitly what you love about the way {b:their} {b:genitals} look and taste.',
  }),
  lo('lo4-18', 4, 60, 'Watch {b} tease {b:their} own {b:clit} gently on screen for 60s—look only!', {
    where: 'apart',
    body: { b: 'vulva' },
    tags: ['nudity'],
    followUp: 'Tell {b} what you love about watching {b:their} fingers on {b:their} {b:clit}.',
  }),
  lo('lo4-19', 4, 60, 'Watch {b} slowly stroke {b:their} {b:genitals} on video for 60 seconds while holding your eyes.', {
    where: 'apart',
    body: { b: 'penis' },
    tags: ['nudity'],
    followUp: 'Tell {b} how hot it is watching {b:them} stroke slowly just for you.',
  }),
  lo('lo4-20', 4, 60, 'Watch naked {b} arch {b:their} back and breathe hard on camera for 60 seconds—no touching!', {
    where: 'apart',
    tags: ['nudity'],
    followUp: 'Describe what you love most about {b:their} body in motion.',
  }),
  lo('lo4-21', 4, 60, 'Watch {b} spread {b:their} thighs bare on video for 60 seconds of intense gaze.', {
    where: 'apart',
    tags: ['nudity'],
    followUp: 'Tell {b} explicitly what you want to do the moment you are together.',
  }),
];

// ============================================================================
// 7. WINNER'S REQUEST REWARD DECK (12 per heat = 48 cards; {a} = winner, {b} = partner)
// ============================================================================

export const REWARD_CARDS: readonly SlowBurnCard[] = [
  // Heat 1 (Sweet)
  rw('rw1-01', 1, 60, "Winner's request: {b} gives {a} a slow, uninterrupted 60-second shoulder and scalp massage.", { where: 'together' }),
  rw('rw1-02', 1, 60, "Winner's request: {b} showers {a} with sweet kisses from forehead to lips for one full minute.", { where: 'together' }),
  rw('rw1-03', 1, 60, "Winner's request: {b} holds {a} in a warm, silent cuddle while whispering five things {b:they} adore about {a}.", { where: 'together' }),
  rw('rw1-04', 1, 60, "Winner's request: {b} traces {a:their} back and arms lightly while {a} relaxes completely.", { where: 'together' }),
  rw('rw1-05', 1, 60, "Winner's request: {b} gives {a} a cosy foot or hand rub with zero interruptions.", { where: 'together' }),
  rw('rw1-06', 1, 60, "Winner's request: {b} dances slowly with {a} and finishes with a long, sweet kiss.", { where: 'together' }),
  rw('rw1-07', 1, 60, "Winner's request: {b} gives {a} three heartfelt compliments and a gentle forehead-and-lips kiss.", { where: 'together' }),
  rw('rw1-08', 1, 60, "Winner's request: {a} picks any cosy cuddle position and {b} holds {a:them} there warmly.", { where: 'together' }),
  rw('rw1-09', 1, 60, "Winner's request: {b} records or speaks a 60-second sweet love note telling {a} everything {b:they} adore.", { where: 'apart' }),
  rw('rw1-10', 1, 60, "Winner's request: {b} plans {a}'s dream cosy date night out loud right now.", { where: 'apart' }),
  rw('rw1-11', 1, 60, "Winner's request: {b} gives {a} ten straight genuine compliments without repeating a single one.", { where: 'apart' }),
  rw('rw1-12', 1, 60, "Winner's request: {b} sends {a} a warm voice note or selfie {a} can keep for missing {b}.", { where: 'apart', tags: ['photos'] }),

  // Heat 2 (Flirty)
  rw('rw2-01', 2, 60, "Winner's request: {b} gives {a} a slow, deep make-out session—following {a}'s exact lead.", { where: 'together' }),
  rw('rw2-02', 2, 60, "Winner's request: {b} kisses and nibbles {a:their} neck and collarbone for one delicious minute.", { where: 'together' }),
  rw('rw2-03', 2, 60, "Winner's request: {b} gives {a} a slow lower-back and thigh massage wherever {a} points.", { where: 'together' }),
  rw('rw2-04', 2, 60, "Winner's request: {a} picks one piece of {b:their} clothing to remove slowly with {b}'s hands behind {b:their} back.", { where: 'together' }),
  rw('rw2-05', 2, 60, "Winner's request: {b} sits in {a}'s lap (or pulls {a} into {b:theirs}) and kisses {a} breathless.", { where: 'together' }),
  rw('rw2-06', 2, 60, "Winner's request: {b} whispers three flirty fantasies about {a} directly into {a:their} ear while kissing {a:their} jaw.", { where: 'together' }),
  rw('rw2-07', 2, 60, "Winner's request: {b} traces slow kisses from {a:their} wrist all the way to {a:their} neck.", { where: 'together' }),
  rw('rw2-08', 2, 60, "Winner's request: {a} blindfolds {b} (or closes eyes) and receives 60 seconds of uninterrupted kisses.", { where: 'together' }),
  rw('rw2-09', 2, 60, "Winner's request: {b} gives {a} a slow, flirty pose-and-compliment show on video for 60 seconds.", { where: 'apart' }),
  rw('rw2-10', 2, 60, "Winner's request: {b} whispers a detailed, steamy promise of what {b:they} will do to {a} next time.", { where: 'apart' }),
  rw('rw2-11', 2, 60, "Winner's request: {b} removes one layer slowly on camera for {a}'s eyes only.", { where: 'apart' }),
  rw('rw2-12', 2, 60, "Winner's request: {b} sends {a} a cheeky flirty photo or private voice teaser right now.", { where: 'apart', tags: ['photos'] }),

  // Heat 3 (Steamy)
  rw('rw3-01', 3, 90, "Winner's request: {b} uses hands and mouth on {a:their} bare chest, neck, and torso for 90 glorious seconds.", { where: 'together' }),
  rw('rw3-02', 3, 90, "Winner's request: {a} names any spot above or around {a:their} underwear and {b} worships it slowly.", { where: 'together' }),
  rw('rw3-03', 3, 90, "Winner's request: {b} gives {a} a slow, sensual inner-thigh and hip massage in underwear.", { where: 'together' }),
  rw('rw3-04', 3, 90, "Winner's request: {b} undresses {a} down to underwear slowly, kissing every newly bared inch.", { where: 'together' }),
  rw('rw3-05', 3, 90, "Winner's request: {b} lets {a} pin {b:their} wrists gently while {a} kisses {b:them} wherever {a} wants.", { where: 'together', tags: ['restraint'] }),
  rw('rw3-06', 3, 90, "Winner's request: {b} touches {a:their} {a:genitals} steadily over {a:their} underwear while kissing {a:their} neck.", { where: 'together' }),
  rw('rw3-07', 3, 90, "Winner's request: {b} grinds slowly against {a} in underwear until {a} says when.", { where: 'together' }),
  rw('rw3-08', 3, 90, "Winner's request: {b} gives {a} a warm oiled massage across {a:their} bare chest, stomach, and thighs.", { where: 'together', props: ['oil'] }),
  rw('rw3-09', 3, 90, "Winner's request: {b} puts on a steamy slow show in underwear on camera, following {a}'s exact directions.", { where: 'apart', tags: ['dominance'] }),
  rw('rw3-10', 3, 90, "Winner's request: {b} describes in vivid, breathless detail how {b:they} would pleasure {a} for 90 seconds.", { where: 'apart', tags: ['dirty-talk'] }),
  rw('rw3-11', 3, 90, "Winner's request: {b} sends {a} a private, steamy photo or video clip made just for {a}.", { where: 'apart', tags: ['photos'] }),
  rw('rw3-12', 3, 90, "Winner's request: {b} touches {b:their} own bare chest and thighs slowly on video while telling {a} how badly {b:they} want {a:them}.", { where: 'apart', tags: ['dirty-talk'] }),

  // Heat 4 (Explicit)
  rw('rw4-01', 4, 120, "Winner's request: {b} goes down on {a:their} {a:genitals} for two full, unhurried minutes—following {a}'s pace.", { where: 'together', tags: ['oral', 'nudity'] }),
  rw('rw4-02', 4, 120, "Winner's request: {a} chooses the position and {b} pleasures {a:their} {a:genitals} with mouth or hands—no holding back now!", { where: 'together', tags: ['nudity', 'climax'] }),
  rw('rw4-03', 4, 120, "Winner's request: {b} treats {a} to two minutes of uninterrupted oral focus on {a:their} {a:clit} and thighs.", { where: 'together', body: { a: 'vulva' }, tags: ['oral', 'nudity'] }),
  rw('rw4-04', 4, 120, "Winner's request: {b} treats {a} to two minutes of deep, unhurried oral and hand focus on {a:their} {a:genitals}.", { where: 'together', body: { a: 'penis' }, tags: ['oral', 'nudity'] }),
  rw('rw4-05', 4, 120, "Winner's request: {a} calls the exact tempo while {b} brings {a} all the way—or as close as {a} asks!", { where: 'together', tags: ['nudity', 'climax'] }),
  rw('rw4-06', 4, 120, "Winner's request: {b} uses oiled hands and mouth together on naked {a} wherever {a} points.", { where: 'together', props: ['oil'], tags: ['oral', 'nudity'] }),
  rw('rw4-07', 4, 120, "Winner's request: {b} uses a toy on {a:their} {a:genitals} while kissing {a:their} neck and chest.", { where: 'together', props: ['vibrator'], tags: ['toys', 'nudity'] }),
  rw('rw4-08', 4, 120, "Winner's request: {a} takes charge on top and sets the exact pace {a} has been craving all match.", { where: 'together', tags: ['nudity', 'dominance'] }),
  rw('rw4-09', 4, 120, "Winner's request: {b} pleasures {b:themself} naked on camera following {a}'s every command for two full minutes.", { where: 'apart', tags: ['nudity', 'dominance', 'dirty-talk'] }),
  rw('rw4-10', 4, 120, "Winner's request: {b} talks {a} all the way through touching {a:themself}—no holding back now!", { where: 'apart', tags: ['nudity', 'dirty-talk', 'climax'] }),
  rw('rw4-11', 4, 120, "Winner's request: {b} gives {a} an explicit, breathless two-minute audio fantasy made purely for {a}'s pleasure.", { where: 'apart', tags: ['dirty-talk'] }),
  rw('rw4-12', 4, 120, "Winner's request: {b} shares a private, explicit clip or live pose that {a} chooses on video.", { where: 'apart', tags: ['nudity', 'photos'] }),
];

export const DECKS: Record<RoundType, readonly SlowBurnCard[]> = {
  'no-hands': NO_HANDS_CARDS,
  'dont-react': DONT_REACT_CARDS,
  statue: STATUE_CARDS,
  massage: MASSAGE_CARDS,
  'countdown-tease': COUNTDOWN_TEASE_CARDS,
  'look-only': LOOK_ONLY_CARDS,
};

export const CARDS: readonly SlowBurnCard[] = [
  ...NO_HANDS_CARDS,
  ...DONT_REACT_CARDS,
  ...STATUE_CARDS,
  ...MASSAGE_CARDS,
  ...COUNTDOWN_TEASE_CARDS,
  ...LOOK_ONLY_CARDS,
  ...REWARD_CARDS,
];

export const CARD_BY_ID = new Map<string, SlowBurnCard>(CARDS.map((c) => [c.id, c]));
