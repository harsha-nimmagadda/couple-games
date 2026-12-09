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
  nh('nh4-09', 4, 50, 'With {b} naked and hands tied or tucked under a pillow, use only your lips to trace from {b:their} navel right down to {b:their} {b:genitals}.', { where: 'together', tags: ['nudity'] }),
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
  // Added: heat 1
  nh("nh1-22", 1, 40, "Hands clasped behind you, rest your forehead against {b:their} and sway gently together for the whole round, trading a kiss only when {b} asks for one.", { where: "together" }),
  nh("nh1-23", 1, 40, "Kiss a slow trail from {b:their} temple down to {b:their} chin, using lips only. {b} keeps {b:their} hands folded in {b:their} lap.", { where: "together" }),
  nh("nh1-24", 1, 40, "With a single fingertip, write a short love note on the back of {b:their} hand. {b} guesses the words, and neither of you uses any other hand.", { where: "together" }),
  nh("nh1-25", 1, 40, "Rub your nose against {b:their} nose in tiny Eskimo kisses, then give one kiss on each eyelid. Hands stay at your sides.", { where: "together" }),
  nh("nh1-26", 1, 40, "Give {b} a lip-only kiss on the top of {b:their} head, then on each shoulder, while {b} keeps eyes closed and hands still.", { where: "together" }),
  nh("nh1-27", 1, 40, "Using one finger, draw a slow spiral on {b:their} upper back through {b:their} clothes. {b} must hold still and guess the shape.", { where: "together" }),
  nh("nh1-28", 1, 40, "Pop a quick, soft kiss on {b:their} lips, wait a heartbeat, then do it again. {b} may not move {b:their} hands to hold you in place.", { where: "together" }),
  nh("nh1-29", 1, 40, "Hum a favourite song against the side of {b:their} neck, lips barely touching. {b} guesses the tune without using hands.", { where: "together" }),
  nh("nh1-30", 1, 40, "Kiss the inside of {b:their} elbow, then the inside of {b:their} wrist, using only your lips while {b} keeps {b:their} arm relaxed and still.", { where: "together" }),
  nh("nh1-31", 1, 40, "Trace {b:their} hairline from ear to ear with one fingertip, as slowly as you can manage. {b} tucks {b:their} hands under {b:their} thighs.", { where: "together" }),
  nh("nh1-32", 1, 40, "Cheek to cheek, whisper the funniest memory you share while {b} keeps {b:their} hands behind {b:their} back and tries not to laugh.", { where: "together" }),
  nh("nh1-33", 1, 40, "Stand toe to toe with hands behind your back and lean in to kiss {b} for ten sweet seconds. No hands may join in from either side.", { where: "together" }),
  nh("nh1-34", 1, 40, "Use your chin to gently nudge {b:their} hair aside, then kiss the nape of {b:their} neck once, slow and soft. {b} keeps still.", { where: "together" }),
  nh("nh1-35", 1, 40, "Kiss each of {b:their} knuckles in order, tiny pause between each, while {b} counts them out loud. Your hands stay behind you.", { where: "together" }),
  nh("nh1-36", 1, 40, "Blow a long, cool stream of air across {b:their} forehead, then kiss the spot. {b} sits with hands flat on the table.", { where: "together", tags: ["temperature"] }),
  nh("nh1-37", 1, 40, "With just your pinky finger, trace the outline of {b:their} ear while whispering what you appreciate about {b:them} today.", { where: "together" }),
  nh("nh1-38", 1, 40, "Hold {b:their} gaze and lean in slowly for an almost-kiss. Stop one inch away and count to five before landing it. Hands off!", { where: "together" }),
  nh("nh1-39", 1, 40, "On a call, have {b} sit on {b:their} hands while you describe, one kiss at a time, where you would plant ten gentle kisses on {b:their} face.", { where: "apart" }),
  nh("nh1-40", 1, 40, "Send {b} a voice message of slow, soft kisses blown to the mic, then have {b} keep both hands in view on camera while {b} listens.", { where: "apart", tags: ["temperature"] }),
  nh("nh1-41", 1, 40, "On video, put your hands on your head and blow {b} a slow kiss every ten seconds while {b} must not touch the screen or {b:their} face.", { where: "apart" }),
  nh("nh1-42", 1, 40, "Have {b} rest {b:their} chin on {b:their} fists while you whisper how you would nuzzle {b:their} nose and cheeks if you were beside {b:them}.", { where: "apart" }),
  nh("nh1-43", 1, 40, "Narrate a slow, sweet kiss on {b:their} forehead, then eyes, then nose, while {b} keeps hands flat on the desk and eyes closed.", { where: "apart" }),
  nh("nh1-44", 1, 40, "Tell {b} to hold {b:their} hands behind {b:their} back on camera while you draw one finger down your own cheek and describe doing it to {b:them}.", { where: "apart" }),
  nh("nh1-45", 1, 40, "Ask {b} to hold {b:their} hands in {b:their} lap while you whisper, close to the mic, what a single lingering kiss from you would feel like.", { where: "apart" }),
  nh("nh1-46", 1, 40, "On video, kiss your fingertip, press it to the camera, and say where you would place that kiss on {b}. {b} may only watch and smile.", { where: "apart" }),
  nh("nh1-47", 1, 40, "Have {b} grip the arms of a chair or edge of the bed while you hum {b:their} favourite song softly and describe resting your head on {b:their} shoulder.", { where: "apart", tags: ["climax"] }),
  nh("nh1-48", 1, 40, "Describe, slow and low, every spot on {b:their} hands you would kiss, while {b} keeps {b:their} hands visible and motionless on screen.", { where: "apart" }),
  nh("nh1-49", 1, 40, "Ask {b} to close {b:their} eyes and sit hands-free while you describe a gentle, rain-soft sequence of kisses along {b:their} jaw.", { where: "apart" }),
  // Added: heat 2
  nh("nh2-22", 2, 40, "Hands behind your back, kiss slowly along {b:their} jaw to the very spot beneath {b:their} ear, then pause there and breathe. {b} stays still.", { where: "together" }),
  nh("nh2-23", 2, 40, "With one finger, trace a lazy figure eight on the small of {b:their} back through {b:their} shirt. {b} keeps {b:their} hands away from you.", { where: "together" }),
  nh("nh2-24", 2, 40, "Take {b:their} lower lip gently between your lips for a second, release, and retreat. {b} is not allowed to reach for you.", { where: "together" }),
  nh("nh2-25", 2, 40, "Stand behind {b} and kiss the side of {b:their} neck while your hands stay clasped at your own belly. {b} may not turn around.", { where: "together" }),
  nh("nh2-26", 2, 40, "Slide one fingertip up the inside of {b:their} forearm, then trail kisses back down it. {b} watches, hands motionless.", { where: "together" }),
  nh("nh2-27", 2, 40, "Whisper {b:their} name against {b:their} mouth with lips just brushing, then pull back. Repeat three times, hands off.", { where: "together" }),
  nh("nh2-28", 2, 40, "Kiss the dip at the base of {b:their} throat and linger there for a slow count of five. {b} keeps {b:their} hands flat on the sofa.", { where: "together" }),
  nh("nh2-29", 2, 40, "With a single fingertip, trace the edge of {b:their} shirt collar all the way around while {b} holds perfectly still.", { where: "together", tags: ["climax"] }),
  nh("nh2-30", 2, 40, "Kiss your way across {b:their} shoulders through {b:their} clothes, one soft press at a time. {b} keeps {b:their} arms by {b:their} sides.", { where: "together" }),
  nh("nh2-31", 2, 40, "Brush your lips along {b:their} hairline and then down to the hinge of {b:their} jaw. {b} grips {b:their} own knees instead of you.", { where: "together" }),
  nh("nh2-32", 2, 40, "Sit knee to knee, hands pinned under your thighs, and trade slow kisses where only lips and noses are allowed to move.", { where: "together" }),
  nh("nh2-33", 2, 40, "Drag one fingernail very lightly down the centre of {b:their} palm, then follow with a kiss. {b} may not close the hand.", { where: "together" }),
  nh("nh2-34", 2, 40, "Press a lingering kiss to the pulse in {b:their} wrist and breathe warmly there. Then do the other wrist. {b}'s hands stay open.", { where: "together", tags: ["temperature"] }),
  nh("nh2-35", 2, 40, "Trace the line of {b:their} shoulder from neck to arm with your lips, slowly enough that {b} starts to shiver. No hands from either of you.", { where: "together" }),
  nh("nh2-36", 2, 40, "Murmur something wicked-sounding but innocent, like what you plan to do after dinner, with lips grazing {b:their} earlobe. {b} stays quiet and still.", { where: "together" }),
  nh("nh2-37", 2, 40, "Hold your hands behind {b:their} head, never touching it, and kiss {b} slowly while leaning in from the front. {b} keeps still.", { where: "together" }),
  nh("nh2-38", 2, 40, "With only your nose, trace a slow path from {b:their} collarbone up to {b:their} chin, then land a single kiss. Hands are off limits.", { where: "together" }),
  nh("nh2-39", 2, 40, "Kiss {b} until {b} pulls away for air, hands tucked away. Then tease the corner of {b:their} mouth without going back in.", { where: "together" }),
  nh("nh2-40", 2, 40, "On video, hold your hands behind your head and describe slowly kissing the pulse point on {b:their} neck while {b} keeps both hands on the desk.", { where: "apart" }),
  nh("nh2-41", 2, 40, "Ask {b} to sit on {b:their} hands while you whisper a play-by-play of slow lip-only kisses climbing from {b:their} wrist to {b:their} shoulder.", { where: "apart" }),
  nh("nh2-42", 2, 40, "Tell {b} to hold perfectly still on camera as you describe tracing one fingertip around {b:their} lips, breath by breath.", { where: "apart" }),
  nh("nh2-43", 2, 40, "Pretend to nuzzle {b}'s neck on a voice call, narrating each nibble and breath, while {b} presses {b:their} palms flat against a wall.", { where: "apart", tags: ["temperature"] }),
  nh("nh2-44", 2, 40, "On camera, trace your own lips with one finger and describe what that feels like when {b} does it to you. {b} keeps hands fixed behind {b:their} head.", { where: "apart" }),
  nh("nh2-45", 2, 40, "Have {b} wrap {b:their} hands around a mug or pillow and not let go while you describe teasing kisses at the corners of {b:their} mouth.", { where: "apart" }),
  nh("nh2-46", 2, 40, "Ask {b} to stay motionless as you describe, step by step, an almost-kiss held one inch from {b:their} lips for five full seconds.", { where: "apart" }),
  nh("nh2-47", 2, 40, "Whisper for sixty seconds about the slowest, warmest kiss you will give {b} at the door tonight. {b} keeps {b:their} hands in {b:their} lap.", { where: "apart" }),
  nh("nh2-48", 2, 40, "On video, kiss the air toward the camera in slow motion while {b} narrates what {b:they} would do back, hands-free. Switch roles halfway.", { where: "apart" }),
  nh("nh2-49", 2, 40, "Hum low into your phone mic against your own neck and tell {b} that is how you want to kiss {b:their} throat. {b} holds still.", { where: "apart" }),
  nh("nh2-50", 2, 40, "Describe the exact route a kiss would take from {b:their} ear to {b:their} shoulder while {b} lets {b:their} arms hang loose, eyes shut.", { where: "apart" }),
  // Added: heat 3
  nh("nh3-22", 3, 40, "Hands behind your back, kiss slowly down the centre of {b:their} chest through the open front of {b:their} shirt, and stop at the lowest button. {b} stays still.", { where: "together" }),
  nh("nh3-23", 3, 40, "Use one fingertip to trace the edge of {b:their} underwear along the hip, never slipping underneath. {b} keeps {b:their} hands flat on the bed.", { where: "together", tags: ["climax"] }),
  nh("nh3-24", 3, 40, "Kiss and lightly suck the soft skin just below {b:their} navel, lips only. {b} grips the sheets instead of reaching for you.", { where: "together", tags: ["oral"] }),
  nh("nh3-25", 3, 40, "Trail your lips from {b:their} knee up the inside of {b:their} thigh, stopping well short of the top. {b} keeps {b:their} hands above {b:their} head.", { where: "together" }),
  nh("nh3-26", 3, 40, "Slowly kiss the nape of {b:their} neck and down the length of {b:their} bare spine, hands clasped behind you. {b} lies still on {b:their} stomach.", { where: "together" }),
  nh("nh3-27", 3, 40, "With one finger, draw slow circles around {b:their} nipple through thin fabric, then swap to the other. {b} keeps {b:their} hands tucked behind {b:their} head.", { where: "together" }),
  nh("nh3-28", 3, 40, "Breathe hot air across {b:their} inner thigh through {b:their} underwear and watch {b:them} struggle to stay put. Hands off, both of you.", { where: "together", tags: ["temperature"] }),
  nh("nh3-29", 3, 40, "Kiss along the line where {b:their} underwear meets {b:their} hip, lips only, slow as can be. {b} may not push you where {b} wants you.", { where: "together" }),
  nh("nh3-30", 3, 40, "With your tongue only, trace a slow line from {b:their} collarbone to the centre of {b:their} chest while {b} keeps {b:their} wrists crossed behind {b:them}.", { where: "together", tags: ["oral"] }),
  nh("nh3-31", 3, 40, "Straddle {b} without letting your hands touch and kiss {b} slowly, grinding in the tiniest, slowest motion. {b} keeps {b:their} hands gripping the chair.", { where: "together" }),
  nh("nh3-32", 3, 40, "Rest your lips against {b:their} {b:genitals} through {b:their} underwear and just breathe warm air for ten seconds. {b} is not allowed to touch or thrust.", { where: "together", tags: ["temperature"] }),
  nh("nh3-33", 3, 40, "Using only a fingertip, trace the length of {b:their} spine from tailbone to neck while {b} lies bare-backed and silent.", { where: "together" }),
  nh("nh3-34", 3, 40, "Take {b:their} earlobe between your teeth ever so gently, then whisper what you want to do to {b:them} later. {b} may not touch you.", { where: "together", tags: ["dirty-talk"] }),
  nh("nh3-35", 3, 40, "Kiss a slow trail across {b:their} bare stomach, side to side, and finish with a kiss low on the hip. {b} keeps {b:their} hands tangled in the pillow.", { where: "together", tags: ["climax"] }),
  nh("nh3-36", 3, 40, "Slide down {b:their} body kissing only through the fabric of {b:their} clothes, never touching skin until the very last second. Hands stay out of it.", { where: "together" }),
  nh("nh3-37", 3, 40, "Press your {b:chest} against {b:their} back and whisper into {b:their} ear while neither of you uses your hands. {b} must not turn around.", { where: "together" }),
  nh("nh3-38", 3, 40, "Lick one slow stripe along {b:their} inner wrist and up the forearm, then blow on the wet trail. {b} keeps still, hands open.", { where: "together", tags: ["oral"] }),
  nh("nh3-39", 3, 40, "Tease {b:their} bare shoulder blades with the tip of your nose, little feather-light zigzags, until {b} sighs. No hands.", { where: "together" }),
  nh("nh3-40", 3, 40, "On video, tell {b} to sit back with both hands gripping the chair while you narrate kissing a slow line down {b:their} chest to {b:their} navel.", { where: "apart", tags: ["dirty-talk"] }),
  nh("nh3-41", 3, 40, "Whisper a detailed, hands-free fantasy of your mouth on {b:their} inner thighs, while {b} keeps {b:their} hands flat on {b:their} knees.", { where: "apart", tags: ["dirty-talk"] }),
  nh("nh3-42", 3, 40, "Ask {b} to lie back with arms stretched overhead while you describe tracing the edge of {b:their} underwear using only your lips.", { where: "apart", tags: ["climax", "dirty-talk"] }),
  nh("nh3-43", 3, 40, "Tell {b} to hold {b:their} hands in view and not move them as you describe, in a low voice, how your breath would feel on {b:their} bare skin.", { where: "apart", tags: ["dirty-talk"] }),
  nh("nh3-44", 3, 40, "On camera, slowly lick your own lips and tell {b} exactly where that tongue wants to go. {b} may only watch and listen, hands in plain sight.", { where: "apart", tags: ["dirty-talk", "oral"] }),
  nh("nh3-45", 3, 40, "Have {b} hold {b:their} own wrists behind {b:their} back while you describe teasing kisses down {b:their} spine, vertebra by vertebra.", { where: "apart", tags: ["dirty-talk"] }),
  nh("nh3-46", 3, 40, "Narrate a slow grind through clothes on {b:their} lap, hands-free, while {b} stays seated and grips the chair arms on camera.", { where: "apart", tags: ["dirty-talk"] }),
  nh("nh3-47", 3, 40, "Tell {b} to keep eyes shut and hands on the mattress while you whisper about kisses just inside {b:their} hip bones.", { where: "apart", tags: ["dirty-talk"] }),
  nh("nh3-48", 3, 40, "Over voice, count down from ten and describe a kiss landing lower with each number, while {b} keeps hands out of the action.", { where: "apart", tags: ["dirty-talk"] }),
  nh("nh3-49", 3, 40, "On video, breathe deeply into the mic and describe warm air drifting across {b:their} bare stomach. {b} holds still, hands behind {b:their} head.", { where: "apart", tags: ["dirty-talk", "temperature"] }),
  nh("nh3-50", 3, 40, "Describe slowly kissing the dip of {b:their} lower back while {b} lies on {b:their} stomach holding the pillow, listening only.", { where: "apart", tags: ["dirty-talk"] }),
  // Added: heat 4
  nh("nh4-22", 4, 40, "Naked and hands behind your back, kiss slowly up the inside of {b:their} thigh and stop just before {b:their} {b:genitals}. Count to ten there, breathing warmly. {b} stays still.", { where: "together", tags: ["nudity", "oral"] }),
  nh("nh4-23", 4, 40, "Lick one long slow line up {b:their} bare stomach and across {b:their} {b:chest}, hands off completely. {b} keeps {b:their} fingers curled around the headboard.", { where: "together", tags: ["oral"] }),
  nh("nh4-24", 4, 40, "Hover your mouth an inch from {b:their} {b:genitals} and breathe in slow, warm bursts, never touching, for twenty seconds. {b} may not reach or lift.", { where: "together", tags: ["nudity", "oral", "temperature"] }),
  nh("nh4-25", 4, 40, "With one fingertip only, trace {b:their} {b:genitals} very lightly from base to tip or edge to edge, slow as syrup. {b} keeps {b:their} hands flat.", { where: "together", tags: ["climax", "nudity"] }),
  nh("nh4-26", 4, 40, "Kiss and suck softly along {b:their} hip bone and then lower, lips only, as {b} grips the bed. No hands from either of you.", { where: "together", tags: ["oral"] }),
  nh("nh4-27", 4, 40, "Tease {b:their} bare inner thigh with the very tip of your tongue, tracing small circles, never going higher. {b} keeps {b:their} hands behind {b:their} head.", { where: "together", tags: ["oral"] }),
  nh("nh4-28", 4, 40, "Kneel between {b:their} knees with your hands behind your back and kiss {b:their} {b:genitals} with closed lips, once, then pull back. Repeat, slowly.", { where: "together", tags: ["nudity", "oral"] }),
  nh("nh4-29", 4, 40, "Rest your cheek against {b:their} naked belly and run one finger down the centre line of {b:their} body, slowly. {b} may not move {b:their} hands.", { where: "together", tags: ["nudity"] }),
  nh("nh4-30", 4, 40, "Use your tongue to draw the letters of {b:their} name on {b:their} inner thigh, very slowly. {b} lies still and tries to guess each letter.", { where: "together", tags: ["oral"] }),
  nh("nh4-31", 4, 40, "Press your bare body along the length of {b:their} side and kiss {b:their} neck while your hands stay away. {b} grips the sheets, hips still.", { where: "together" }),
  nh("nh4-32", 4, 40, "Nibble the curve of {b:their} backside with soft lips and tiny kisses while {b} lies face down, hands pinned beneath {b:their} pillow.", { where: "together" }),
  nh("nh4-33", 4, 40, "Kiss {b:their} {b:genitals} for exactly three slow seconds, then stop and move to {b:their} thigh. Repeat as many times as the round lasts. {b} keeps hands behind {b:them}.", { where: "together", tags: ["nudity", "oral"] }),
  nh("nh4-34", 4, 40, "Sit astride {b:their} hips without using your hands and rock in the smallest circles, kissing {b} slowly. {b} holds the headboard and may not guide you.", { where: "together" }),
  nh("nh4-35", 4, 40, "With your lips only, kiss down {b:their} spine until you reach the top of {b:their} backside, then blow warm air across the whole trail. Hands off!", { where: "together", tags: ["temperature"] }),
  nh("nh4-36", 4, 40, "Run just your tongue-tip around the edge of {b:their} navel, then dip lower in tiny, teasing licks that stop short. {b} grips the pillow.", { where: "together", tags: ["climax", "oral"] }),
  nh("nh4-37", 4, 40, "Slide your {b:chest} slowly across {b:their} bare stomach and thighs while keeping your hands on the mattress. {b} may not reach for you.", { where: "together" }),
  nh("nh4-38", 4, 40, "Take one finger and slowly circle the {b:genitals} area through a thin film of warm breath, never quite touching. {b} stays silent and still.", { where: "together", tags: ["nudity", "oral", "temperature"] }),
  nh("nh4-39", 4, 40, "Press slow, open-mouthed kisses along {b:their} inner thigh and hover at the top for five breaths. Hands clasped, both of you.", { where: "together" }),
  nh("nh4-40", 4, 40, "Kiss from {b:their} knee to {b:their} hip on one leg, then the other, hands behind your back. {b} is not permitted to guide your head.", { where: "together" }),
  nh("nh4-41", 4, 40, "Whisper exactly what you intend to do to {b:their} {b:genitals} when the round ends, with your lips against {b:their} hip. {b} stays still.", { where: "together", tags: ["dirty-talk", "nudity", "oral"] }),
  nh("nh4-42", 4, 40, "On video, naked or nearly so, tell {b} to keep both hands on the mattress while you describe lowering your mouth toward {b:their} {b:genitals}, never arriving.", { where: "apart", tags: ["dirty-talk", "nudity", "oral"] }),
  nh("nh4-43", 4, 40, "Whisper step by step how you would kiss each inner thigh and stop one breath away, while {b} grips the sheets and stays quiet on camera.", { where: "apart", tags: ["dirty-talk"] }),
  nh("nh4-44", 4, 40, "Ask {b} to lie back with hands under {b:their} head as you describe, in slow detail, a warm tongue circling {b:their} navel and heading lower.", { where: "apart", tags: ["dirty-talk", "oral"] }),
  nh("nh4-45", 4, 40, "Narrate a three-second kiss to {b:their} {b:genitals}, then a stop, then another, over and over, while {b} listens with hands off {b:themself}.", { where: "apart", tags: ["dirty-talk", "nudity", "oral"] }),
  nh("nh4-46", 4, 40, "On video, trace your own lips and neck with one finger, and say that is exactly the pace you will use on {b} later. {b} watches, hands on {b:their} knees.", { where: "apart" }),
  nh("nh4-47", 4, 40, "Have {b} stay completely hands-free as you describe slowly licking a line down {b:their} stomach while {b} breathes along with your words.", { where: "apart", tags: ["dirty-talk", "oral"] }),
  nh("nh4-48", 4, 40, "Tell {b} to grip a pillow tight while you describe breathing warm air across {b:their} {b:genitals} through a pause so long {b} begs for more.", { where: "apart", tags: ["dirty-talk", "nudity", "oral", "temperature"] }),
  nh("nh4-49", 4, 40, "Describe how you would straddle {b:them} without hands and rock in tiny circles, while {b} keeps hands behind {b:their} head on screen.", { where: "apart", tags: ["dirty-talk"] }),
  nh("nh4-50", 4, 40, "Voice only: count backward from twenty, describing a kiss per number that creeps closer to {b:their} {b:genitals}. {b} is not permitted to touch.", { where: "apart", tags: ["dirty-talk", "nudity", "oral", "temperature"] }),
  nh("nh4-51", 4, 40, "Talk {b} through a slow, closed-mouth kiss on {b:their} {b:genitals}, then retreat, then again, while {b} just watches the clock and obeys.", { where: "apart", tags: ["dirty-talk", "dominance", "nudity", "oral"] }),
  nh("nh4-52", 4, 40, "On a call, describe nibbling the inside of {b:their} thigh and then your mouth withdrawing at the last second. {b} keeps hands flat, wanting more.", { where: "apart", tags: ["dirty-talk"] }),
  nh("nh4-53", 4, 40, "Tell {b} to hold {b:their} wrists behind {b:their} back and then describe, with explicit patience, exactly where your tongue lingers first.", { where: "apart", tags: ["dirty-talk", "oral"] }),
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
  // Added: heat 1
  dr("dr1-22", 1, 50, "Tell {b} your three worst, most ridiculous dad jokes in a row with a perfectly straight face. {b} cannot smile, snort, or groan.", { where: "together" }),
  dr("dr1-23", 1, 50, "Gaze lovingly into {b:their} eyes and slowly make the silliest face you can. {b} must keep a calm, neutral expression.", { where: "together" }),
  dr("dr1-24", 1, 50, "Read {b} a dramatic love poem in the most over-the-top voice you can manage. {b} may not laugh or blush.", { where: "together", tags: ["temperature"] }),
  dr("dr1-25", 1, 50, "Give {b} a slow, sincere compliment on each part of {b:their} face, starting at the forehead. {b} must stay poker-faced the whole time.", { where: "together" }),
  dr("dr1-26", 1, 50, "Tickle-threaten {b} by wiggling your fingers an inch from {b:their} ribs without touching. {b} cannot flinch or laugh.", { where: "together" }),
  dr("dr1-27", 1, 50, "Do a slow, serious catwalk strut across the room, ending with a dramatic pose. {b} watches without cracking a smile.", { where: "together" }),
  dr("dr1-28", 1, 50, "Feed {b} a tiny bite of something sweet like a chocolate or grape, slowly, with a smoulder. {b} must not react, grin, or look away.", { where: "together" }),
  dr("dr1-29", 1, 50, "Whisper nonsense words into {b:their} ear in a dreamy voice, like a fortune teller. {b} stays composed.", { where: "together" }),
  dr("dr1-30", 1, 50, "Hold {b:their} hands and tell {b} a very earnest story about a made-up hero, adding a pun every sentence. {b} cannot grin.", { where: "together" }),
  dr("dr1-31", 1, 50, "Try to melt {b} with ten seconds of pure, silent adoration: eyebrows soft, tiny smile, heart eyes. {b} must not flinch.", { where: "together" }),
  dr("dr1-32", 1, 50, "Kiss {b:their} hand like an old-fashioned gentleman and call {b:them} a flattering nickname. {b} cannot blush or smile.", { where: "together" }),
  dr("dr1-33", 1, 50, "Sing {b} a made-up love ballad about {b:their} best habits, getting more dramatic each verse. {b} keeps a stony face.", { where: "together" }),
  dr("dr1-34", 1, 50, "Trace a heart on {b:their} palm with one finger, very slowly, and then kiss the middle of it. {b} cannot react.", { where: "together" }),
  dr("dr1-35", 1, 50, "Lean in as if for a kiss, stop a hair away, and just smile warmly for the rest of the round. {b} must stay unmoved.", { where: "together" }),
  dr("dr1-36", 1, 50, "Run one finger lightly along {b:their} jaw and say, in a serious voice, what you plan to cook {b:them} this weekend. {b} may not smile.", { where: "together" }),
  dr("dr1-37", 1, 50, "Stare at {b} with total, intense, soap-opera longing and slowly mouth the word you cannot live without {b:them}. {b} cannot crack.", { where: "together" }),
  dr("dr1-38", 1, 50, "Bring your face close and gently blow a puff of air at {b:their} bangs or eyebrows, then do it again. {b} cannot flinch.", { where: "together" }),
  dr("dr1-39", 1, 50, "Give {b} the most tender, sincere forehead kiss you can, then wink once. {b} must hold a completely still face.", { where: "together" }),
  dr("dr1-40", 1, 50, "On video, tell {b} three over-the-top compliments in a deadpan voice. {b} must keep a perfectly straight face the whole time.", { where: "apart" }),
  dr("dr1-41", 1, 50, "Make {b} watch a slow, silly dance you do on camera without cracking a smile. Wear your most dramatic expression.", { where: "apart" }),
  dr("dr1-42", 1, 50, "Record a short voice memo or speak live in a husky radio-announcer voice, telling {b} how lucky the world is to have {b:them}. {b} cannot laugh.", { where: "apart", tags: ["temperature"] }),
  dr("dr1-43", 1, 50, "On video, slowly eat a strawberry, grape, or piece of chocolate with exaggerated enjoyment. {b} cannot smile or look away.", { where: "apart" }),
  dr("dr1-44", 1, 50, "Hold up a pretend microphone and give {b} a sultry weather report for tonight: 100% chance of kisses. {b} must not break.", { where: "apart" }),
  dr("dr1-45", 1, 50, "Pull the silliest wink you have, and then the sweetest one, back to back, on camera. {b} cannot flinch at either.", { where: "apart" }),
  dr("dr1-46", 1, 50, "Describe, deadpan, a scandalous plan to steal {b:their} hoodie forever and wear it everywhere. {b} must stay solemn.", { where: "apart" }),
  dr("dr1-47", 1, 50, "On a call, make {b} stare into the camera as you blow slow kisses from across the room. {b} cannot smile or look down.", { where: "apart" }),
  dr("dr1-48", 1, 50, "Tell {b} your best romantic pickup lines one after another with total confidence. {b} cannot groan, laugh, or react.", { where: "apart" }),
  dr("dr1-49", 1, 50, "Introduce {b} to an invisible audience as if {b:they} had just won a national award for being adorable. {b} stays stone-faced.", { where: "apart" }),
  dr("dr1-50", 1, 50, "Sing {b} a lullaby in a ridiculous accent while looking deeply into the camera. {b} must keep a neutral face.", { where: "apart" }),
  dr("dr1-51", 1, 50, "Ask {b} slow, serious questions about {b:their} day while playing with your hair like a villain. {b} cannot smirk.", { where: "apart" }),
  // Added: heat 2
  dr("dr2-22", 2, 50, "Slowly twirl a lock of {b:their} hair while whispering a flirty compliment into {b:their} ear. {b} must stay perfectly still.", { where: "together" }),
  dr("dr2-23", 2, 50, "Kiss {b:their} neck just under the ear, once, then stare into {b:their} eyes without a word. {b} cannot shiver or smile.", { where: "together" }),
  dr("dr2-24", 2, 50, "Sit in {b:their} lap, facing {b:them}, and stroke {b:their} cheek while describing your favourite thing about {b:their} laugh. {b} cannot react.", { where: "together" }),
  dr("dr2-25", 2, 50, "Draw one fingertip slowly from {b:their} knee to the top of {b:their} thigh and back, over clothes. {b} cannot flinch or sigh.", { where: "together" }),
  dr("dr2-26", 2, 50, "Lick your lower lip slowly and lean in to kiss the corner of {b:their} mouth. {b} stays stone-faced.", { where: "together" }),
  dr("dr2-27", 2, 50, "Run your thumb over {b:their} bottom lip, then kiss {b:their} chin. {b} cannot lean in or respond.", { where: "together" }),
  dr("dr2-28", 2, 50, "Slide behind {b} and rest your chin on {b:their} shoulder, whispering what you noticed about {b:them} when you first met. {b} must not shiver.", { where: "together" }),
  dr("dr2-29", 2, 50, "Unbutton or unzip one thing {b} is wearing, painfully slowly, with a steady gaze. {b} cannot react, no matter what.", { where: "together" }),
  dr("dr2-30", 2, 50, "Stand close and let your fingertips drift lightly down {b:their} arms from shoulder to hands. {b} must hold a straight face.", { where: "together" }),
  dr("dr2-31", 2, 50, "Press a long, slow kiss to {b:their} palm and then drag your lips to the inside of the wrist. {b} cannot sigh.", { where: "together" }),
  dr("dr2-32", 2, 50, "Gently sweep {b:their} hair aside and blow warm air on the nape of {b:their} neck. {b} must stay composed.", { where: "together", tags: ["temperature"] }),
  dr("dr2-33", 2, 50, "Straddle {b:their} lap and nuzzle {b:their} cheek and jaw with slow, close breaths. {b} cannot look at your mouth or move.", { where: "together" }),
  dr("dr2-34", 2, 50, "Whisper a slow countdown from ten in {b:their} ear and finish with a soft kiss to the lobe. {b} cannot shiver.", { where: "together", tags: ["climax"] }),
  dr("dr2-35", 2, 50, "Trace a slow line from {b:their} collarbone down to the top of {b:their} chest with one finger, then back. {b} cannot react.", { where: "together" }),
  dr("dr2-36", 2, 50, "Kiss {b:their} shoulder through a thin shirt, as slowly as you can, then rest your forehead against it. {b} cannot make a sound.", { where: "together" }),
  dr("dr2-37", 2, 50, "Take {b:their} hand and place it over your heart, then lean in until your lips almost meet {b:their}. {b} must not move.", { where: "together" }),
  dr("dr2-38", 2, 50, "Wrap your arms around {b} from behind and sway slowly, humming low into {b:their} ear. {b} may not melt visibly.", { where: "together" }),
  dr("dr2-39", 2, 50, "Rest your head on {b:their} chest and slide one hand slowly up {b:their} back. {b} cannot sigh or smile.", { where: "together" }),
  dr("dr2-40", 2, 50, "Whisper a tiny, dirty-sounding secret that turns out to be about cake. {b} must not laugh, blush, or fidget.", { where: "together" }),
  dr("dr2-41", 2, 50, "On video, slowly bite your lip and hold {b:their} gaze for a full ten seconds. {b} must not smile, blush, or look away.", { where: "apart" }),
  dr("dr2-42", 2, 50, "Whisper a flirty line about what you noticed on {b:their} neck this morning. {b} stays perfectly straight-faced for the round.", { where: "apart" }),
  dr("dr2-43", 2, 50, "Slide your hand across your own collarbone on camera, as slow as honey. {b} cannot let any expression slip.", { where: "apart" }),
  dr("dr2-44", 2, 50, "Describe, in a low rumble, the way you want to hold {b} against the door when you see {b:them}. {b} cannot flinch or sigh.", { where: "apart" }),
  dr("dr2-45", 2, 50, "Narrate a ten-second slow-motion kiss on {b:their} wrist, with sound effects. {b} must stay unmoved.", { where: "apart" }),
  dr("dr2-46", 2, 50, "On camera, loosen one button of your shirt or ruffle your hair as if it were a movie scene. {b} cannot show a reaction.", { where: "apart" }),
  dr("dr2-47", 2, 50, "Tell {b} the first thing you want to do when you finally see {b:them} in person, voice low, eyes steady. {b} cannot smile.", { where: "apart", tags: ["temperature"] }),
  dr("dr2-48", 2, 50, "Mouth the words {b} makes you feel on the screen, slowly and silently, then ask {b} to guess. {b} may not react while guessing.", { where: "apart" }),
  dr("dr2-49", 2, 50, "Purr a very serious compliment about {b:their} voice in a sultry tone, then wait. {b} stays stone-faced.", { where: "apart", tags: ["temperature"] }),
  dr("dr2-50", 2, 50, "Hold the camera close, lick your lips once, and say {b:their} name softly. {b} cannot blink twice, blush, or smirk.", { where: "apart" }),
  dr("dr2-51", 2, 50, "Say a heated sentence and then follow it with a perfectly normal, cheerful one like a customer-service greeting. {b} must not flinch at either.", { where: "apart", tags: ["temperature"] }),
  // Added: heat 3
  dr("dr3-22", 3, 50, "Rest your hand on {b:their} hip through {b:their} clothes and whisper exactly where you want to kiss {b:them} first tonight. {b} cannot react.", { where: "together", tags: ["dirty-talk"] }),
  dr("dr3-23", 3, 50, "Slowly lift the hem of {b:their} shirt and kiss {b:their} bare stomach, once, and stop. {b} cannot gasp or tense.", { where: "together" }),
  dr("dr3-24", 3, 50, "Slide your hand under {b:their} shirt and trace slow circles on {b:their} back while you murmur into {b:their} ear. {b} must stay composed.", { where: "together" }),
  dr("dr3-25", 3, 50, "Kiss {b:their} {b:chest} through thin fabric and tease with a slow flick of your tongue. {b} cannot moan, arch, or smile.", { where: "together", tags: ["oral"] }),
  dr("dr3-26", 3, 50, "Grind softly against {b:their} thigh while kissing {b:their} neck and hold eye contact. {b} must show nothing.", { where: "together" }),
  dr("dr3-27", 3, 50, "Pull {b:their} hips towards you and press close, whispering something wicked into {b:their} ear. {b} cannot gasp or tense.", { where: "together" }),
  dr("dr3-28", 3, 50, "Run your fingers along the inside of {b:their} thigh, stopping at the seam of {b:their} underwear. {b} cannot flinch.", { where: "together" }),
  dr("dr3-29", 3, 50, "Slowly peel off one piece of {b:their} clothing and kiss the newly bared skin. {b} stays still and quiet.", { where: "together" }),
  dr("dr3-30", 3, 50, "Kiss a slow line along the inside of {b:their} wrist to {b:their} elbow, then bite gently at the crook. {b} cannot react.", { where: "together" }),
  dr("dr3-31", 3, 50, "Cup {b:their} {b:genitals} over {b:their} clothes and hold your hand still while you kiss {b:their} lips. {b} must not move, not even a hip twitch.", { where: "together" }),
  dr("dr3-32", 3, 50, "Dip your fingertips just under the waistband of {b:their} trousers, glide along, then withdraw. {b} cannot gasp.", { where: "together" }),
  dr("dr3-33", 3, 50, "Press your thigh gently between {b:their} legs while you whisper a promise in {b:their} ear. {b} cannot grind or sigh.", { where: "together" }),
  dr("dr3-34", 3, 50, "Lightly drag your teeth over {b:their} collarbone, then kiss away the sting. {b} cannot flinch or make a sound.", { where: "together" }),
  dr("dr3-35", 3, 50, "Take {b:their} wrists and pin them lightly above {b:their} head while kissing {b:their} throat. {b} must stay composed.", { where: "together", tags: ["dominance"] }),
  dr("dr3-36", 3, 50, "Rub slow, firm circles on {b:their} lower back and hips while you kiss {b:their} neck. {b} must keep a neutral face.", { where: "together" }),
  dr("dr3-37", 3, 50, "Whisper a slow, detailed memory of a hot moment you two shared while your thumb rests on {b:their} hip. {b} cannot blush.", { where: "together" }),
  dr("dr3-38", 3, 50, "Slide down and press kisses to {b:their} hips and lower belly just above {b:their} underwear. {b} cannot tense a muscle.", { where: "together" }),
  dr("dr3-39", 3, 50, "Lift {b:their} chin and kiss {b} deeply, then break off mid-kiss and stare calmly. {b} must hold still, not chase the kiss.", { where: "together" }),
  dr("dr3-40", 3, 50, "On video, slowly drag your fingers down your own neck and chest while describing {b:their} lips in detail. {b} must stay deadpan.", { where: "apart" }),
  dr("dr3-41", 3, 50, "Whisper, voice low and steady, a step-by-step account of undressing {b} slowly tonight. {b} cannot react at all.", { where: "apart", tags: ["dirty-talk", "temperature"] }),
  dr("dr3-42", 3, 50, "Take a slow breath near the mic and describe pressing {b} against the wall by the hips. {b} may not flinch or respond.", { where: "apart", tags: ["dirty-talk"] }),
  dr("dr3-43", 3, 50, "On camera, slide one strap or sleeve off your shoulder, hold still, and say {b:their} name. {b} cannot smile or look away.", { where: "apart" }),
  dr("dr3-44", 3, 50, "Tell {b} exactly what you want {b:their} hands to do to you, but stop mid-sentence and wait. {b} must remain unaffected.", { where: "apart", tags: ["dirty-talk"] }),
  dr("dr3-45", 3, 50, "Hum a low, sultry tune while describing {b:their} body in slow detail. {b} cannot react or look away.", { where: "apart" }),
  dr("dr3-46", 3, 50, "Describe in slow motion the way you would kiss {b:their} inner thigh until {b} twitches. {b} must hold a poker face.", { where: "apart", tags: ["dirty-talk"] }),
  dr("dr3-47", 3, 50, "On video, slowly stretch and let your shirt ride up your stomach while locking eyes. {b} cannot show any reaction.", { where: "apart" }),
  dr("dr3-48", 3, 50, "Murmur a ten-second countdown to a spicy promise about the weekend, then say nothing. {b} must not move a muscle.", { where: "apart" }),
  dr("dr3-49", 3, 50, "Run through, in a flat, matter-of-fact tone, a very filthy description of what you want to do to {b}. {b} must not react to the calm delivery.", { where: "apart", tags: ["dirty-talk"] }),
  dr("dr3-50", 3, 50, "Describe the sound you want {b} to make for you, in a whisper. {b} cannot make that sound or any other.", { where: "apart", tags: ["dirty-talk"] }),
  dr("dr3-51", 3, 50, "On camera, trail a finger slowly down your own stomach, stopping at the belt line. {b} cannot show a thing.", { where: "apart" }),
  // Added: heat 4
  dr("dr4-22", 4, 50, "Take {b:their} {b:genitals} in your hand and stroke with slow, steady pressure while looking into {b:their} eyes. {b} cannot moan, gasp, or move.", { where: "together", tags: ["nudity"] }),
  dr("dr4-23", 4, 50, "Kiss slowly along {b:their} inner thigh, then lick one steady stripe across {b:their} {b:genitals}. {b} must stay silent and still.", { where: "together", tags: ["nudity", "oral"] }),
  dr("dr4-24", 4, 50, "Slide your fingers between {b:their} legs and circle slowly, exactly as lightly as you can manage. {b} may not twitch or breathe loudly.", { where: "together" }),
  dr("dr4-25", 4, 50, "Take {b:their} {b:genitals} in your mouth for just a few seconds, then pull away and smile. {b} must not react.", { where: "together", tags: ["nudity", "oral"] }),
  dr("dr4-26", 4, 50, "Straddle {b:their} lap, naked, and grind slowly without letting {b} touch you. {b} cannot gasp, move, or smile.", { where: "together", tags: ["nudity"] }),
  dr("dr4-27", 4, 50, "Whisper exactly what you want {b:them} to do to you tonight while stroking {b:their} {b:genitals} slowly. {b} cannot react.", { where: "together", tags: ["dirty-talk", "nudity"] }),
  dr("dr4-28", 4, 50, "Lie between {b:their} thighs, kiss close to {b:their} {b:genitals}, and breathe warm air without touching. {b} cannot moan.", { where: "together", tags: ["nudity", "oral", "temperature"] }),
  dr("dr4-29", 4, 50, "Use your fingertips to trace slow patterns across {b:their} {b:genitals} in time with a slow count to twenty. {b} may not flinch.", { where: "together", tags: ["nudity"] }),
  dr("dr4-30", 4, 50, "Take {b:their} hand and press it against your own {a:genitals} for three seconds, then take it away. {b} must stay composed.", { where: "together", tags: ["nudity"] }),
  dr("dr4-31", 4, 50, "Rock slowly on top of {b} while whispering what you are about to do. {b} must hold a poker face the whole time.", { where: "together", tags: ["dominance"] }),
  dr("dr4-32", 4, 50, "Kiss {b:their} chest and stomach slowly down to {b:their} navel and pause there with your hand on {b:their} {b:genitals}. {b} cannot react.", { where: "together", tags: ["nudity", "oral"] }),
  dr("dr4-33", 4, 50, "Give {b:their} {b:genitals} slow, twisting strokes while whispering filthy encouragement. {b} cannot moan or arch.", { where: "together", tags: ["dirty-talk", "nudity"] }),
  dr("dr4-34", 4, 50, "Lick two fingers and slide them along {b:their} {b:genitals} very gently. {b} cannot flinch or sigh.", { where: "together", tags: ["nudity", "oral"] }),
  dr("dr4-35", 4, 50, "Slip a hand between {b:their} legs from behind while kissing the back of {b:their} neck. {b} must not move or make a sound.", { where: "together" }),
  dr("dr4-36", 4, 50, "Press your {a:genitals} against {b:their} thigh and slowly grind while locking eyes. {b} may not respond.", { where: "together", tags: ["nudity"] }),
  dr("dr4-37", 4, 50, "Slide down and tease {b:their} inner thighs with your tongue, never quite arriving. {b} must not moan or push.", { where: "together", tags: ["oral"] }),
  dr("dr4-38", 4, 50, "Rub the length of {b:their} {b:genitals} against your palm slowly while whispering praise into {b:their} ear. {b} cannot gasp.", { where: "together", tags: ["nudity"] }),
  dr("dr4-39", 4, 50, "Trace circles around {b:their} {b:genitals} with your tongue, then stop and stare. {b} cannot breathe harder or react.", { where: "together", tags: ["nudity", "oral"] }),
  dr("dr4-40", 4, 50, "Wrap your hand around {b:their} {b:genitals}, hold still, and kiss {b} deeply until the last ten seconds. {b} must stay silent.", { where: "together", tags: ["nudity", "oral"] }),
  dr("dr4-41", 4, 50, "Kneel between {b:their} legs and kiss {b:their} hip bones, stomach, and then the very top of {b:their} thighs. {b} cannot make a single noise.", { where: "together" }),
  dr("dr4-42", 4, 50, "Gently press your thumb against {b:their} {b:genitals} and slowly move it in a tiny circle while locking eyes. {b} cannot blink or sigh.", { where: "together", tags: ["nudity"] }),
  dr("dr4-43", 4, 50, "Lie on top of {b} naked, skin on skin, and breathe against {b:their} neck without moving. {b} must stay still and silent.", { where: "together", tags: ["dominance", "nudity"] }),
  dr("dr4-44", 4, 50, "Whisper for a full minute a very explicit, loving description of what you will do to {b} after this game. {b} cannot flinch.", { where: "together", tags: ["dirty-talk"] }),
  dr("dr4-45", 4, 50, "On video, naked or nearly so, slowly touch yourself while locking eyes with {b}. {b} must stay perfectly still and silent.", { where: "apart", tags: ["nudity"] }),
  dr("dr4-46", 4, 50, "Describe in explicit, unhurried detail how you would take {b} in your mouth, voice low and slow. {b} cannot make any sound.", { where: "apart", tags: ["dirty-talk", "temperature"] }),
  dr("dr4-47", 4, 50, "Narrate what your hand is doing right now, slowly and in detail. {b} must stay poker-faced and still.", { where: "apart", tags: ["dirty-talk"] }),
  dr("dr4-48", 4, 50, "Tell {b} exactly what you want {b} to do to {b:themself} tonight, step by step, without a smile. {b} cannot react.", { where: "apart", tags: ["dirty-talk"] }),
  dr("dr4-49", 4, 50, "On camera, trace your fingers down your stomach and moan {b:their} name softly. {b} must remain unmoved.", { where: "apart" }),
  dr("dr4-50", 4, 50, "Describe your bare body pressed against {b:their} in every detail, whispering to the mic. {b} cannot even breathe heavily.", { where: "apart", tags: ["dirty-talk"] }),
  dr("dr4-51", 4, 50, "Take your time describing, in a husky voice, how you would grind on {b:their} lap naked. {b} cannot fidget or sigh.", { where: "apart", tags: ["dirty-talk", "nudity"] }),
  dr("dr4-52", 4, 50, "Voice only: describe what you would do to {b:their} {b:genitals} with lips and hands, slowly, with long pauses. {b} stays silent and straight-faced.", { where: "apart", tags: ["dirty-talk", "nudity", "oral", "temperature"] }),
  dr("dr4-53", 4, 50, "On video, slowly stroke yourself while telling {b} to keep a neutral face for sixty seconds. {b} cannot break.", { where: "apart", tags: ["dirty-talk"] }),
  dr("dr4-54", 4, 50, "Tell {b} the filthiest compliment you can think of about {b:their} body, then simply wait. {b} must not smile or react.", { where: "apart", tags: ["dirty-talk"] }),
  dr("dr4-55", 4, 50, "Describe, step by step, undressing {b} completely and kissing every inch from head to toe. {b} cannot let anything show.", { where: "apart", tags: ["dirty-talk"] }),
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
  // Added: heat 1
  st("st1-22", 1, 45, "{b} stands like a statue with arms by {b:their} sides while you dust {b:their} shoulders and straighten {b:their} collar like an attentive tailor.", { where: "together" }),
  st("st1-23", 1, 45, "{b} holds a heroic pose in the middle of the room while you walk around slowly and admire every angle, adding a kiss on the cheek.", { where: "together" }),
  st("st1-24", 1, 45, "{b} sits still with eyes closed while you trace {b:their} eyebrows, nose, and chin with one soft fingertip.", { where: "together" }),
  st("st1-25", 1, 45, "{b} freezes mid-hug with arms open wide while you slowly step in and give a long, warm squeeze. {b} cannot hug back until the end.", { where: "together" }),
  st("st1-26", 1, 45, "{b} stands facing the wall while you rest your forehead between {b:their} shoulder blades and whisper something sweet. No turning.", { where: "together" }),
  st("st1-27", 1, 45, "{b} stays frozen in a mid-laugh pose while you tuck a lock of hair behind {b:their} ear and kiss {b:their} temple.", { where: "together" }),
  st("st1-28", 1, 45, "{b} holds both palms up like a marble sculpture while you lay a small kiss in each one.", { where: "together" }),
  st("st1-29", 1, 45, "{b} keeps perfectly still while you fix {b:their} hair into silly little styles with gentle fingers.", { where: "together" }),
  st("st1-30", 1, 45, "{b} stands tall on tiptoe like a ballerina figurine while you hold {b:their} fingertips and spin {b:them} slowly. {b} stays rigid.", { where: "together", tags: ["dominance"] }),
  st("st1-31", 1, 45, "{b} sits like a stone statue on the sofa while you lean your head against {b:their} chest and listen to {b:their} heartbeat.", { where: "together" }),
  st("st1-32", 1, 45, "{b} closes {b:their} eyes and stays still while you tell a gentle, whispered story about the day you fell for {b:them}.", { where: "together" }),
  st("st1-33", 1, 45, "{b} stands motionless with hands at {b:their} sides while you rub small circles into the tops of {b:their} shoulders.", { where: "together" }),
  st("st1-34", 1, 45, "{b} kneels like a garden statue while you drape a blanket around {b:their} shoulders and kiss {b:their} forehead.", { where: "together" }),
  st("st1-35", 1, 45, "{b} stays still while you take a slow selfie-free moment to memorize {b:their} face, ending with a long cheek kiss.", { where: "together", tags: ["photos"] }),
  st("st1-36", 1, 45, "{b} holds a dramatic pose with one arm raised while you tickle-brush {b:their} ribs with a single fingertip. {b} cannot giggle.", { where: "together" }),
  st("st1-37", 1, 45, "{b} lies still on {b:their} back while you walk two fingers like tiny legs up {b:their} arm to {b:their} shoulder and kiss the end of the path.", { where: "together" }),
  st("st1-38", 1, 45, "{b} stays motionless while you hum into {b:their} palm and press it softly to your cheek.", { where: "together" }),
  st("st1-39", 1, 45, "{b} holds a dramatic pose on camera while you describe adjusting {b:their} collar and straightening {b:their} sleeves with loving care.", { where: "apart" }),
  st("st1-40", 1, 45, "{b} stays frozen in front of the screen while you narrate admiring a living statue: every freckle, curve, and smile.", { where: "apart" }),
  st("st1-41", 1, 45, "{b} holds still on video with eyes closed while you hum a lullaby and describe kissing {b:their} brow.", { where: "apart" }),
  st("st1-42", 1, 45, "{b} sits like a stone figure while you talk through gently tucking {b:their} hair behind {b:their} ear and tracing {b:their} jaw.", { where: "apart" }),
  st("st1-43", 1, 45, "{b} freezes with a hand mid-wave on camera while you tell {b} the three tiny things about {b:them} you adore most.", { where: "apart" }),
  st("st1-44", 1, 45, "{b} stays motionless as you pretend to be a museum guide, praising each delightful feature of the finest exhibit in the world.", { where: "apart" }),
  st("st1-45", 1, 45, "{b} sits upright with hands on {b:their} knees while you describe tracing slow kisses along every one of {b:their} fingers.", { where: "apart" }),
  st("st1-46", 1, 45, "{b} holds a heroic stance on camera while you read out a cosy list of things you want to do with {b:them} this weekend.", { where: "apart" }),
  st("st1-47", 1, 45, "{b} stays completely frozen while you slowly describe warming {b:their} hands between yours until they feel cosy.", { where: "apart" }),
  st("st1-48", 1, 45, "{b} sits still with eyes closed while you whisper the story of your first kiss, with every tiny detail.", { where: "apart" }),
  st("st1-49", 1, 45, "{b} freezes mid-smile while you describe sketching {b:their} portrait with one finger on a fogged-up window.", { where: "apart" }),
  // Added: heat 2
  st("st2-22", 2, 45, "{b} stands still with eyes closed while you kiss {b:their} neck slowly from behind, hands gliding lightly over {b:their} waist.", { where: "together" }),
  st("st2-23", 2, 45, "{b} holds a pose with hands in the air while you slip behind {b} and kiss the nape of {b:their} neck, then the top of {b:their} spine.", { where: "together" }),
  st("st2-24", 2, 45, "{b} sits motionless on a chair while you straddle {b:their} lap and slowly kiss the side of {b:their} face.", { where: "together" }),
  st("st2-25", 2, 45, "{b} stands facing a wall with palms flat against it while you press kisses along {b:their} shoulders and the sides of {b:their} neck.", { where: "together" }),
  st("st2-26", 2, 45, "{b} stays still while you slowly roll up {b:their} sleeves, kissing each inch of newly bared forearm.", { where: "together" }),
  st("st2-27", 2, 45, "{b} stands with feet apart and arms crossed like a statue guard while you trace {b:their} jawline with kisses and slow breaths.", { where: "together" }),
  st("st2-28", 2, 45, "{b} keeps both hands behind {b:their} head while you slip fingertips under the hem of {b:their} shirt and draw slow lines across {b:their} waist.", { where: "together" }),
  st("st2-29", 2, 45, "{b} kneels still with hands on {b:their} thighs while you massage the back of {b:their} neck and press a kiss there.", { where: "together" }),
  st("st2-30", 2, 45, "{b} stays frozen while you slowly unbutton {b:their} shirt halfway and kiss the exposed collarbone.", { where: "together" }),
  st("st2-31", 2, 45, "{b} stands as a statue with eyes closed while you walk circles around {b:them}, trailing a fingertip over {b:their} back and shoulders.", { where: "together" }),
  st("st2-32", 2, 45, "{b} sits with arms by {b:their} sides while you kiss the underside of {b:their} chin and suck softly on {b:their} earlobe.", { where: "together" }),
  st("st2-33", 2, 45, "{b} holds {b:their} arms straight out as if on a cross while you kiss along the inner arm from wrist to armpit.", { where: "together" }),
  st("st2-34", 2, 45, "{b} lies still on {b:their} back while you hover over {b:them}, lips an inch from {b:their} mouth, and tease with tiny, quick pecks.", { where: "together" }),
  st("st2-35", 2, 45, "{b} stands motionless as you slowly slide a hand up the back of {b:their} thigh through {b:their} clothes and kiss {b:their} shoulder.", { where: "together" }),
  st("st2-36", 2, 45, "{b} holds one leg slightly lifted like a dancer statue while you kiss the inside of {b:their} knee.", { where: "together" }),
  st("st2-37", 2, 45, "{b} stays still, hands at {b:their} sides, as you press your whole body against {b:their} back and breathe slowly at {b:their} ear.", { where: "together" }),
  st("st2-38", 2, 45, "{b} sits with eyes shut while you whisper one flirty phrase against {b:their} lips, over and over, without kissing.", { where: "together" }),
  st("st2-39", 2, 45, "{b} holds perfectly still while you tug {b:their} shirt slowly off one shoulder and kiss it, then the other.", { where: "together" }),
  st("st2-40", 2, 45, "{b} holds a pose on camera while you narrate sliding behind {b:them} and kissing {b:their} neck, slowly, with all the sounds.", { where: "apart" }),
  st("st2-41", 2, 45, "{b} sits frozen with hands on {b:their} thighs while you describe unbuttoning {b:their} shirt one button at a time.", { where: "apart" }),
  st("st2-42", 2, 45, "{b} stays still on video, eyes closed, while you whisper where you would kiss on {b:their} neck, and in what order.", { where: "apart" }),
  st("st2-43", 2, 45, "{b} stands tall on camera with hands behind {b:their} head while you narrate trailing fingertips down {b:their} sides.", { where: "apart" }),
  st("st2-44", 2, 45, "{b} keeps a heroic pose while you describe lifting {b:their} chin and hovering an inch from {b:their} mouth, breath by breath.", { where: "apart" }),
  st("st2-45", 2, 45, "{b} stays frozen as you make slow, close-up kissing noises near the mic, then describe exactly where each would land.", { where: "apart" }),
  st("st2-46", 2, 45, "{b} holds a sitting pose in front of the camera while you describe straddling {b:their} lap and kissing slowly along {b:their} jaw.", { where: "apart" }),
  st("st2-47", 2, 45, "{b} stays motionless with eyes closed while you tell {b} what you want to whisper against {b:their} lips tonight.", { where: "apart" }),
  st("st2-48", 2, 45, "{b} keeps arms stretched out on screen while you describe kissing the inside of {b:their} elbow and sliding up to {b:their} shoulder.", { where: "apart" }),
  st("st2-49", 2, 45, "{b} stays completely still as you slowly describe tracing circles on the inside of {b:their} knee.", { where: "apart" }),
  st("st2-50", 2, 45, "{b} holds a statue pose on camera while you purr instructions, one at a time, about what {b} gets to do after the round.", { where: "apart" }),
  st("st2-51", 2, 45, "{b} keeps both hands visible and still while you lean into the screen and describe a slow kiss that lasts a full minute.", { where: "apart" }),
  // Added: heat 3
  st("st3-22", 3, 45, "{b} stands in underwear holding a statue pose while you kiss slowly down {b:their} chest and stomach, one inch at a time.", { where: "together" }),
  st("st3-23", 3, 45, "{b} lies still on {b:their} back while you tease {b:their} nipples with fingertips and soft kisses. {b} cannot move or make noise.", { where: "together" }),
  st("st3-24", 3, 45, "{b} stays motionless while you slide off one item of {b:their} clothing and run your hands up the length of {b:their} thighs.", { where: "together" }),
  st("st3-25", 3, 45, "{b} kneels on the bed with hands behind {b:their} back while you press your body against {b:their} back and bite softly at {b:their} shoulder.", { where: "together" }),
  st("st3-26", 3, 45, "{b} holds still against the wall while you trace slow patterns over {b:their} hips, never touching below the waistband.", { where: "together" }),
  st("st3-27", 3, 45, "{b} sits in a chair with hands on the arms while you kneel and kiss inside {b:their} thighs through {b:their} clothes.", { where: "together" }),
  st("st3-28", 3, 45, "{b} lies face down, perfectly still, while you slowly massage and kiss {b:their} lower back and backside through underwear.", { where: "together" }),
  st("st3-29", 3, 45, "{b} stands with feet planted while you trail your tongue lightly along the edge of {b:their} collar and onto {b:their} {b:chest}.", { where: "together", tags: ["climax", "oral"] }),
  st("st3-30", 3, 45, "{b} holds a standing pose while you slip a hand inside {b:their} waistband just enough to rest it against {b:their} hip, then slowly pull it out.", { where: "together" }),
  st("st3-31", 3, 45, "{b} keeps both arms stretched overhead while you lift {b:their} shirt and kiss slowly along {b:their} ribs.", { where: "together" }),
  st("st3-32", 3, 45, "{b} stays frozen in a half-sitting pose while you run your lips and the tip of your nose along the inside of {b:their} thigh.", { where: "together" }),
  st("st3-33", 3, 45, "{b} stands with eyes closed while you kiss {b:their} {b:chest} in slow circles, finishing with a gentle suck on one nipple.", { where: "together", tags: ["climax", "oral"] }),
  st("st3-34", 3, 45, "{b} holds still while you rub your cheek against the front of {b:their} underwear, then retreat. No movement or sound from {b}.", { where: "together" }),
  st("st3-35", 3, 45, "{b} lies on {b:their} side without moving a muscle while you press kisses down {b:their} spine and over {b:their} hip.", { where: "together" }),
  st("st3-36", 3, 45, "{b} stays still on {b:their} knees while you stroke {b:their} bare chest and shoulders from behind with open palms.", { where: "together" }),
  st("st3-37", 3, 45, "{b} stands with arms by {b:their} sides while you slowly slide {b:their} underwear down an inch, then back up. {b} must not smile or shift.", { where: "together" }),
  st("st3-38", 3, 45, "{b} sits on a table edge, motionless, while you part {b:their} knees and kiss the inside of each thigh slowly.", { where: "together" }),
  st("st3-39", 3, 45, "{b} holds a plank-still pose against the wall while you press into {b:them} from behind and slowly kiss {b:their} neck.", { where: "together" }),
  st("st3-40", 3, 45, "{b} stays frozen on all fours while you drag fingertips along {b:their} spine and kiss the small of {b:their} back.", { where: "together" }),
  st("st3-41", 3, 45, "{b} sits in front of the camera in underwear, motionless, while you describe kissing every inch of {b:their} stomach and hips.", { where: "apart", tags: ["dirty-talk"] }),
  st("st3-42", 3, 45, "{b} holds a still pose while you slowly, breathily describe stroking {b:their} thighs and sliding closer.", { where: "apart", tags: ["dirty-talk"] }),
  st("st3-43", 3, 45, "{b} lies back on camera with hands flat while you narrate removing {b:their} shirt and kissing down {b:their} chest.", { where: "apart", tags: ["dirty-talk"] }),
  st("st3-44", 3, 45, "{b} stays frozen while you describe the exact order you would undress {b:them}, item by item.", { where: "apart", tags: ["dirty-talk"] }),
  st("st3-45", 3, 45, "{b} stands in front of the screen with arms at {b:their} sides while you describe pressing {b:their} back to the wall and kissing {b:their} neck.", { where: "apart", tags: ["dirty-talk"] }),
  st("st3-46", 3, 45, "{b} holds still, eyes closed, while you whisper an explicit-ish list of every spot you plan to kiss tonight.", { where: "apart", tags: ["dirty-talk"] }),
  st("st3-47", 3, 45, "{b} sits upright on the bed, perfectly still, while you describe sliding your hand slowly along {b:their} inner thigh.", { where: "apart", tags: ["dirty-talk"] }),
  st("st3-48", 3, 45, "{b} stays motionless on camera as you tell {b} how {b:their} body looks under your hands in your imagination.", { where: "apart", tags: ["dirty-talk"] }),
  st("st3-49", 3, 45, "{b} keeps both hands on {b:their} knees while you talk about the way you would trace {b:their} hips with your tongue.", { where: "apart", tags: ["dirty-talk", "oral"] }),
  st("st3-50", 3, 45, "{b} holds a pose while you tell {b} how you would rock slowly against {b:them} until {b} asks you to stop.", { where: "apart", tags: ["dirty-talk"] }),
  st("st3-51", 3, 45, "{b} stays frozen as you give a slow, low-voiced description of pulling {b:their} underwear down one inch at a time.", { where: "apart", tags: ["dirty-talk"] }),
  // Added: heat 4
  st("st4-22", 4, 45, "{b} stands naked and still while you kiss and lick slowly from {b:their} collarbone down to {b:their} navel, stopping just short of {b:their} {b:genitals}.", { where: "together", tags: ["nudity", "oral"] }),
  st("st4-23", 4, 45, "{b} lies on {b:their} back, motionless, while you lick the inside of {b:their} thighs and hover over {b:their} {b:genitals}. {b} cannot move or make a sound.", { where: "together", tags: ["nudity", "oral"] }),
  st("st4-24", 4, 45, "{b} kneels still with hands clasped behind {b:their} neck while you take {b:their} {b:genitals} in your hand and stroke very slowly.", { where: "together", tags: ["nudity"] }),
  st("st4-25", 4, 45, "{b} stays rigid against the wall while you kneel and kiss {b:their} hips, lower belly, and then just the tip of {b:their} {b:genitals}.", { where: "together", tags: ["nudity", "oral"] }),
  st("st4-26", 4, 45, "{b} sits on the bed's edge, frozen, while you kiss {b:their} {b:genitals} slowly, then stop and tease the inner thighs instead.", { where: "together", tags: ["nudity", "oral"] }),
  st("st4-27", 4, 45, "{b} lies face down, perfectly still, while you kiss {b:their} backside and the backs of {b:their} thighs and slide a hand between {b:their} legs.", { where: "together" }),
  st("st4-28", 4, 45, "{b} holds a standing pose while you slide your hand between {b:their} thighs and tease slow, light circles. {b} cannot buck or moan.", { where: "together" }),
  st("st4-29", 4, 45, "{b} sits motionless in a chair while you straddle {b:their} lap naked and slide against {b:their} {b:genitals} without letting {b:them} in.", { where: "together", tags: ["nudity"] }),
  st("st4-30", 4, 45, "{b} stays completely frozen while you run your tongue slowly along the length of {b:their} {b:genitals}, then pause.", { where: "together", tags: ["nudity", "oral"] }),
  st("st4-31", 4, 45, "{b} lies still while you slick your fingers and glide them slowly over {b:their} {b:genitals}, never speeding up.", { where: "together", tags: ["nudity", "oral"] }),
  st("st4-32", 4, 45, "{b} holds still with hands over {b:their} head while you nip and kiss {b:their} hips, then {b:their} {b:genitals}, tiny kisses only.", { where: "together", tags: ["nudity", "oral"] }),
  st("st4-33", 4, 45, "{b} stays on all fours without moving while you kiss and tease {b:their} {b:genitals} from behind.", { where: "together", tags: ["nudity", "oral"] }),
  st("st4-34", 4, 45, "{b} lies there like a statue as you rub the tip of your tongue or fingers in small circles right where {b} wants it most, then stop.", { where: "together", tags: ["oral"] }),
  st("st4-35", 4, 45, "{b} stands facing away, motionless, while you reach around and stroke {b:their} {b:genitals} slowly, with your mouth on {b:their} neck.", { where: "together", tags: ["nudity", "oral"] }),
  st("st4-36", 4, 45, "{b} kneels still while you stand close and let your {a:genitals} brush against {b:their} lips, teasing. {b} may not take it until you say.", { where: "together", tags: ["nudity", "oral"] }),
  st("st4-37", 4, 45, "{b} lies in {b:their} bed, frozen, as you kiss every inch around {b:their} {b:genitals} before finally giving one slow lick.", { where: "together", tags: ["nudity", "oral"] }),
  st("st4-38", 4, 45, "{b} stays rigid as you cup {b:their} {b:genitals} with warm hands and rock them gently without friction.", { where: "together", tags: ["nudity"] }),
  st("st4-39", 4, 45, "{b} sits on the counter edge, still as stone, while you stand between {b:their} legs and kiss them from inner knee to inner hip.", { where: "together" }),
  st("st4-40", 4, 45, "{b} lies on {b:their} stomach holding perfectly still as you slowly stroke from {b:their} lower back to between {b:their} thighs.", { where: "together" }),
  st("st4-41", 4, 45, "{b} holds a stretched-out pose as you flick your tongue over {b:their} {b:genitals}, quick and light, then pull away.", { where: "together", tags: ["nudity", "oral"] }),
  st("st4-42", 4, 45, "{b} remains frozen as you guide {b:their} hand to {b:their} own {b:genitals} and then hold it still there. No stroking allowed.", { where: "together", tags: ["nudity"] }),
  st("st4-43", 4, 45, "{b} stays still while you whisper, kiss, and slowly slide against {b:their} {b:genitals}, giving everything except the pressure {b} craves.", { where: "together", tags: ["nudity", "oral"] }),
  st("st4-44", 4, 45, "{b} holds a still pose naked on camera while you describe licking slowly up {b:their} thighs, taking forever to arrive.", { where: "apart", tags: ["dirty-talk", "nudity", "oral"] }),
  st("st4-45", 4, 45, "{b} lies on the bed motionless while you talk through stroking {b:their} {b:genitals} with warm slow hands.", { where: "apart", tags: ["dirty-talk", "nudity"] }),
  st("st4-46", 4, 45, "{b} sits frozen on camera while you describe teasing {b:their} {b:genitals} with your mouth and then pulling back, again and again.", { where: "apart", tags: ["dirty-talk", "nudity", "oral"] }),
  st("st4-47", 4, 45, "{b} lies there like a statue as you narrate, in graphic detail, exactly how slowly you will take {b:them} later.", { where: "apart", tags: ["dirty-talk"] }),
  st("st4-48", 4, 45, "{b} stays perfectly still with hands off {b:their} body while you describe straddling {b:them} and rocking slowly.", { where: "apart", tags: ["dirty-talk"] }),
  st("st4-49", 4, 45, "{b} stays motionless on video while you give a low, explicit running commentary of kisses moving down {b:their} stomach.", { where: "apart", tags: ["dirty-talk"] }),
  st("st4-50", 4, 45, "{b} holds a still pose while you describe sliding two fingers along {b:their} thigh and stopping at the very top.", { where: "apart", tags: ["dirty-talk"] }),
  st("st4-51", 4, 45, "{b} stays frozen as you tell {b} the filthiest sweet thing you know, then ask for no reaction at all.", { where: "apart", tags: ["dirty-talk"] }),
  st("st4-52", 4, 45, "{b} stays completely still on camera while you describe giving {b:them} exactly the slow oral attention {b:they} love.", { where: "apart", tags: ["dirty-talk"] }),
  st("st4-53", 4, 45, "{b} lies back with eyes shut while you describe a single slow stroke, then wait, then another.", { where: "apart", tags: ["dirty-talk"] }),
  st("st4-54", 4, 45, "{b} holds a pose on camera while you whisper detailed instructions for what {b:they} may do to you the moment the round ends.", { where: "apart", tags: ["dirty-talk"] }),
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
