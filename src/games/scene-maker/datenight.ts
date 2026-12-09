import type { Card } from '../../couple/content';

export type DateSlotKey = 'warmup' | 'dinner' | 'activity' | 'gettingClose' | 'finale';

export interface DateStepCard extends Card {
  slot: DateSlotKey;
}

/**
 * WARM-UP (26 options):
 * Conversation starters or quick rounds of other Just Us games.
 * Heat 1 with no limits/props required; generous 'apart' and universal coverage.
 */
export const WARMUP_STEPS: readonly DateStepCard[] = [
  { id: 'sm-dn-wu-01', slot: 'warmup', heat: 1, text: 'Play 5 rounds of Closer (level 1 or 2) to ease into the evening together.' },
  { id: 'sm-dn-wu-02', slot: 'warmup', heat: 1, text: 'Play a quick 6-round game of Know Me to see how well you read each other tonight.' },
  { id: 'sm-dn-wu-03', slot: 'warmup', heat: 1, text: 'Run a round of Secret Yes to quietly discover what you are both curious about tonight.' },
  { id: 'sm-dn-wu-04', slot: 'warmup', heat: 1, text: 'Open Truth or Dare for 6 sweet-to-flirty turns just to spark a grin.' },
  { id: 'sm-dn-wu-05', slot: 'warmup', heat: 1, text: 'Spin Heat Dice once or twice on Sweet heat as a gentle icebreaker.' },
  { id: 'sm-dn-wu-06', slot: 'warmup', heat: 1, text: 'Tell each other three small things from this week that made you proud of the other.' },
  { id: 'sm-dn-wu-07', slot: 'warmup', heat: 1, text: 'Each pick one favourite memory from your first few months together and trade stories.' },
  { id: 'sm-dn-wu-08', slot: 'warmup', heat: 1, text: 'Put phones on Do Not Disturb (except for this app) and take five slow breaths together.' },
  { id: 'sm-dn-wu-09', slot: 'warmup', heat: 1, text: 'Answer together: "If tonight had a movie title, what would we call it?"' },
  { id: 'sm-dn-wu-10', slot: 'warmup', heat: 1, text: 'Share one thing you have been secretly looking forward to all day.' },
  { id: 'sm-dn-wu-11', slot: 'warmup', heat: 1, text: 'Each share two compliments: one about how {a} and {b} look tonight, and one about personality.' },
  { id: 'sm-dn-wu-12', slot: 'warmup', heat: 1, text: 'Describe your dream weekend getaway in 60 seconds each, no budget limits.' },
  { id: 'sm-dn-wu-13', slot: 'warmup', heat: 1, where: 'together', text: 'Sit knee-to-knee with no screens for three minutes and catch up properly.' },
  { id: 'sm-dn-wu-14', slot: 'warmup', heat: 1, where: 'together', text: 'Give each other a 2-minute neck and shoulder check-in to melt off the day.' },
  { id: 'sm-dn-wu-15', slot: 'warmup', heat: 1, where: 'together', text: 'Hold hands and share one tiny worry you want to leave outside the room tonight.' },
  { id: 'sm-dn-wu-16', slot: 'warmup', heat: 1, where: 'together', text: 'Dim the overhead lights, switch on one warm lamp, and sit close on the sofa.' },
  { id: 'sm-dn-wu-17', slot: 'warmup', heat: 1, where: 'apart', text: 'Start the video call by showing each other your cosiest corner and your outfit for tonight.' },
  { id: 'sm-dn-wu-18', slot: 'warmup', heat: 1, where: 'apart', text: 'Play a 5-round warm-up of Closer over voice or video to tune out the distance.' },
  { id: 'sm-dn-wu-19', slot: 'warmup', heat: 1, where: 'apart', text: 'Set your phones propped at eye level and hold a quiet 30-second smiling gaze across the screen.' },
  { id: 'sm-dn-wu-20', slot: 'warmup', heat: 1, where: 'apart', text: 'Both send one voice note saying what you missed most about {a} / {b} this week.' },
  { id: 'sm-dn-wu-21', slot: 'warmup', heat: 1, where: 'apart', text: 'Share the best photo on your camera roll from the last time you were in the same room.' },
  { id: 'sm-dn-wu-22', slot: 'warmup', heat: 1, where: 'apart', text: 'Take turns guessing three details about the room {a} and {b} are sitting in right now.' },
  { id: 'sm-dn-wu-23', slot: 'warmup', heat: 1, props: ['music'], text: 'Each queue up one song that puts you in a warm, romantic mood for the night.' },
  { id: 'sm-dn-wu-24', slot: 'warmup', heat: 1, props: ['candle'], text: 'Light a favourite candle together and set your shared intention for tonight.' },
  { id: 'sm-dn-wu-25', slot: 'warmup', heat: 1, text: 'Ask each other: "What kind of energy do you want tonight—playful, slow, or bold?"' },
  { id: 'sm-dn-wu-26', slot: 'warmup', heat: 1, text: 'Check in gently on boundaries and wishes so you both feel relaxed and completely open.' },
];

/**
 * DINNER / DRINK (26 options):
 * Culinary & non-intoxicating drink ideas. Honest tags; plenty of apart & universal options.
 */
export const DINNER_STEPS: readonly DateStepCard[] = [
  { id: 'sm-dn-dn-01', slot: 'dinner', heat: 1, text: 'Make homemade wood-fired-style flatbreads with your favourite toppings side by side.' },
  { id: 'sm-dn-dn-02', slot: 'dinner', heat: 1, text: 'Assemble a grazing board of cheeses, crisp fruit, warm bread, and olives to share.' },
  { id: 'sm-dn-dn-03', slot: 'dinner', heat: 1, text: 'Brew a pot of spiced chai, herbal tea, or decadent hot cocoa and share warm pastries.' },
  { id: 'sm-dn-dn-04', slot: 'dinner', heat: 1, text: 'Order takeout from a spot neither of you has tried before and plate it nicely.' },
  { id: 'sm-dn-dn-05', slot: 'dinner', heat: 1, text: 'Mix signature citrus-ginger mocktails (or sparkling spritzes) with fancy garnishes.' },
  { id: 'sm-dn-dn-06', slot: 'dinner', heat: 1, text: 'Cook a 20-minute garlic-herb pasta together with one person on sauce and one on music.' },
  { id: 'sm-dn-dn-07', slot: 'dinner', heat: 1, text: 'Do breakfast-for-dinner: golden pancakes, berries, and fresh coffee or juice.' },
  { id: 'sm-dn-dn-08', slot: 'dinner', heat: 1, text: 'Pick up sushi or dumplings and eat by candlelight instead of under bright kitchen bulbs.' },
  { id: 'sm-dn-dn-09', slot: 'dinner', heat: 1, text: 'Make toasted bruschetta or warm baguette slices with olive oil, sea salt, and tomatoes.' },
  { id: 'sm-dn-dn-10', slot: 'dinner', heat: 1, text: 'Share a warm bowl of ramen or soup noodles with soft-boiled eggs and crispy toppings.' },
  { id: 'sm-dn-dn-11', slot: 'dinner', heat: 1, text: 'Build a dessert-first tasting plate: dark chocolate squares, berries, and espresso.' },
  { id: 'sm-dn-dn-12', slot: 'dinner', heat: 1, where: 'together', text: 'Have a living-room floor picnic on a soft blanket with finger foods and zero clutter.' },
  { id: 'sm-dn-dn-13', slot: 'dinner', heat: 1, where: 'together', text: 'Blindfold taste-test three favourite snacks or chocolates and guess the flavour.' },
  { id: 'sm-dn-dn-14', slot: 'dinner', heat: 1, where: 'together', tags: ['food'], props: ['food'], text: 'Dip strawberries or fruit into melted chocolate and feed each other slowly.' },
  { id: 'sm-dn-dn-15', slot: 'dinner', heat: 1, where: 'apart', text: 'Surprise each other by ordering dinner delivery to the other person’s door and unbox on video.' },
  { id: 'sm-dn-dn-16', slot: 'dinner', heat: 1, where: 'apart', text: 'Cook the exact same simple recipe simultaneously on a video call and compare plating.' },
  { id: 'sm-dn-dn-17', slot: 'dinner', heat: 1, where: 'apart', text: 'Make the same signature mocktail or iced espresso tonic on camera and toast across the miles.' },
  { id: 'sm-dn-dn-18', slot: 'dinner', heat: 1, where: 'apart', text: 'Both grab your favourite late-night dessert and rate every bite like fancy food critics.' },
  { id: 'sm-dn-dn-19', slot: 'dinner', heat: 1, where: 'apart', text: 'Pick up the same takeout cuisine in both cities so it feels like sharing one table.' },
  { id: 'sm-dn-dn-20', slot: 'dinner', heat: 1, where: 'apart', text: 'Brew matching mugs of tea or hot chocolate and hold a cosy cafe-style video date.' },
  { id: 'sm-dn-dn-21', slot: 'dinner', heat: 1, where: 'apart', text: 'Build a mini snack board each and give each other a close-up "chef’s tour" on video.' },
  { id: 'sm-dn-dn-22', slot: 'dinner', heat: 1, text: 'Grill or toast gourmet paninis with melted cheese, pesto, and roasted veggies.' },
  { id: 'sm-dn-dn-23', slot: 'dinner', heat: 1, text: 'Make crispy tacos together and let each person design one mystery taco for the other.' },
  { id: 'sm-dn-dn-24', slot: 'dinner', heat: 1, props: ['candle'], text: 'Set the table properly with cloth napkins and a lit candle, even for simple food.' },
  { id: 'sm-dn-dn-25', slot: 'dinner', heat: 1, text: 'Share fresh fruit, warm croissants, or gelato spoons as an unhurried treat.' },
  { id: 'sm-dn-dn-26', slot: 'dinner', heat: 2, where: 'together', tags: ['food'], props: ['food'], text: 'Share whipped cream or honey spoons between kisses right in the kitchen.' },
];

/**
 * ACTIVITY (26 options):
 * Playful, romantic, or creative middle-of-the-night activities.
 */
export const ACTIVITY_STEPS: readonly DateStepCard[] = [
  { id: 'sm-dn-ac-01', slot: 'activity', heat: 1, text: 'Take turns queueing 3 songs each that remind you of the other person and explain why.' },
  { id: 'sm-dn-ac-02', slot: 'activity', heat: 1, text: 'Write each other a short postcard or note to be opened on a future rainy day.' },
  { id: 'sm-dn-ac-03', slot: 'activity', heat: 1, text: 'Watch a favourite 15-minute short film, comedy set, or travel clip snuggled up.' },
  { id: 'sm-dn-ac-04', slot: 'activity', heat: 1, text: 'Plan your dream 48-hour mini-trip together, right down to the morning coffee spot.' },
  { id: 'sm-dn-ac-05', slot: 'activity', heat: 1, text: 'Sketch quick, funny 60-second portraits of each other and reveal them at the same time.' },
  { id: 'sm-dn-ac-06', slot: 'activity', heat: 1, text: 'Scroll back through your shared photo album from a year ago and pick your top three.' },
  { id: 'sm-dn-ac-07', slot: 'activity', heat: 1, where: 'together', text: 'Put on one slow song and dance in the living room—no fancy steps required.' },
  { id: 'sm-dn-ac-08', slot: 'activity', heat: 1, where: 'together', tags: ['outside-bedroom'], text: 'Take a slow evening walk or step onto the balcony/porch wrapped in one blanket.' },
  { id: 'sm-dn-ac-09', slot: 'activity', heat: 1, where: 'together', text: 'Give each other a 10-minute hand, scalp, or foot massage while talking softly.' },
  { id: 'sm-dn-ac-10', slot: 'activity', heat: 1, where: 'together', text: 'Take turns brushing or gently playing with each other’s hair on the couch.' },
  { id: 'sm-dn-ac-11', slot: 'activity', heat: 1, where: 'apart', text: 'Synchronise play on a cosy movie or concert clip over watch-party / countdown.' },
  { id: 'sm-dn-ac-12', slot: 'activity', heat: 1, where: 'apart', text: 'Take a virtual museum tour or live city webcam stroll together on screen-share.' },
  { id: 'sm-dn-ac-13', slot: 'activity', heat: 1, where: 'apart', text: 'Build a shared 10-song playlist together live—one track at a time.' },
  { id: 'sm-dn-ac-14', slot: 'activity', heat: 1, where: 'apart', text: 'Play a round of Lovers’ Lane or Know Me online right from this app!' },
  { id: 'sm-dn-ac-15', slot: 'activity', heat: 1, where: 'apart', text: 'Both step to a window, look at the night sky at the same time, and describe the view.' },
  { id: 'sm-dn-ac-16', slot: 'activity', heat: 1, where: 'apart', text: 'Read each other a favourite poem, book passage, or saved love note aloud.' },
  { id: 'sm-dn-ac-17', slot: 'activity', heat: 2, text: 'Play 10 rounds of Truth or Dare on Flirty heat to nudge the sparks higher.' },
  { id: 'sm-dn-ac-18', slot: 'activity', heat: 2, where: 'together', props: ['music'], text: 'Slow-dance close enough that conversation turns into quiet whispers.' },
  { id: 'sm-dn-ac-19', slot: 'activity', heat: 2, where: 'together', props: ['oil'], text: 'Trade warm 5-minute shoulder and lower-back massages using scented oil.' },
  { id: 'sm-dn-ac-20', slot: 'activity', heat: 2, where: 'together', text: 'Play slow make-out roulette: 60 seconds of kissing, 10 seconds to catch your breath.' },
  { id: 'sm-dn-ac-21', slot: 'activity', heat: 2, where: 'apart', text: 'Do a mini fashion show on camera—try on two outfits and let {a} / {b} vote.' },
  { id: 'sm-dn-ac-22', slot: 'activity', heat: 2, where: 'apart', text: 'Take turns whispering one flirty memory from the last time you kissed.' },
  { id: 'sm-dn-ac-23', slot: 'activity', heat: 3, where: 'together', text: 'Play 8 rounds of Slow Burn to build delicious tension before touching.' },
  { id: 'sm-dn-ac-24', slot: 'activity', heat: 3, where: 'together', tags: ['outside-bedroom'], text: 'Share a warm shower together with zero rush—just soap, steam, and slow hands.' },
  { id: 'sm-dn-ac-25', slot: 'activity', heat: 3, where: 'apart', text: 'Play Heat Dice or Truth or Dare on Steamy heat across your video call.' },
  { id: 'sm-dn-ac-26', slot: 'activity', heat: 3, where: 'together', props: ['blindfold'], text: 'One partner slips on a blindfold while the other guides a sensory tour with soft touch.' },
];

/**
 * GETTING CLOSE (80 options — 20 per heat level 1..4):
 * Heat-scaled transition from evening activity into intimacy.
 * Each heat level includes >= 7 'apart' / universal no-prop no-limit items.
 */
export const GETTING_CLOSE_STEPS: readonly DateStepCard[] = [
  // Heat 1 (20)
  { id: 'sm-dn-gc1-01', slot: 'gettingClose', heat: 1, where: 'together', text: 'Curl up under one shared blanket, forehead to forehead, for three unhurried minutes.' },
  { id: 'sm-dn-gc1-02', slot: 'gettingClose', heat: 1, where: 'together', text: 'Trace gentle circles on each other’s palms and wrists while keeping voices soft.' },
  { id: 'sm-dn-gc1-03', slot: 'gettingClose', heat: 1, where: 'together', text: 'Trade slow, affectionate kisses on the cheek, temple, and forehead.' },
  { id: 'sm-dn-gc1-04', slot: 'gettingClose', heat: 1, where: 'together', text: 'Lie side by side with legs tangled and share three things you adore about tonight.' },
  { id: 'sm-dn-gc1-05', slot: 'gettingClose', heat: 1, where: 'together', text: 'Hold each other in a long two-minute hug and match your breathing.' },
  { id: 'sm-dn-gc1-06', slot: 'gettingClose', heat: 1, where: 'together', text: 'Let {a} rest {a:their} head in {b}’s lap while {b} strokes {a:their} hair softly.' },
  { id: 'sm-dn-gc1-07', slot: 'gettingClose', heat: 1, where: 'together', text: 'Warm each other’s hands between yours and kiss every fingertip slowly.' },
  { id: 'sm-dn-gc1-08', slot: 'gettingClose', heat: 1, where: 'together', text: 'Cuddle closely with lights low and whisper something you rarely say out loud.' },
  { id: 'sm-dn-gc1-09', slot: 'gettingClose', heat: 1, where: 'together', text: 'Sit back-to-chest on the sofa or bed and sway gently together.' },
  { id: 'sm-dn-gc1-10', slot: 'gettingClose', heat: 1, where: 'together', text: 'Trace gentle patterns along your partner’s back over their shirt for two minutes.' },
  { id: 'sm-dn-gc1-11', slot: 'gettingClose', heat: 1, where: 'apart', text: 'Move from desks or chairs into bed or onto cushions with soft bedside lighting.' },
  { id: 'sm-dn-gc1-12', slot: 'gettingClose', heat: 1, where: 'apart', text: 'Bring the phone close to your pillow and talk in hushed, affectionate voices.' },
  { id: 'sm-dn-gc1-13', slot: 'gettingClose', heat: 1, where: 'apart', text: 'Each wrap up in a warm blanket and tell the other what you love most about their voice.' },
  { id: 'sm-dn-gc1-14', slot: 'gettingClose', heat: 1, where: 'apart', text: 'Send a slow, sweet text message while still on video so it pops up like a secret note.' },
  { id: 'sm-dn-gc1-15', slot: 'gettingClose', heat: 1, where: 'apart', text: 'Close your eyes for 60 seconds and describe what holding {a} / {b} feels like.' },
  { id: 'sm-dn-gc1-16', slot: 'gettingClose', heat: 1, where: 'apart', text: 'Hold eye contact through the camera in comfortable silence for 45 seconds.' },
  { id: 'sm-dn-gc1-17', slot: 'gettingClose', heat: 1, text: 'Tell each other one small gesture from tonight that made you feel deeply loved.' },
  { id: 'sm-dn-gc1-18', slot: 'gettingClose', heat: 1, text: 'Trade three genuine things you find irresistible about your partner’s smile.' },
  { id: 'sm-dn-gc1-19', slot: 'gettingClose', heat: 1, props: ['candle'], text: 'Blow out extra lights until only one warm candle glows nearby.' },
  { id: 'sm-dn-gc1-20', slot: 'gettingClose', heat: 1, props: ['music'], text: 'Switch the playlist to your softest, slowest acoustic or R&B tracks.' },

  // Heat 2 (20)
  { id: 'sm-dn-gc2-01', slot: 'gettingClose', heat: 2, where: 'together', text: 'Share a slow, uninterrupted two-minute kiss without rushing anywhere else.' },
  { id: 'sm-dn-gc2-02', slot: 'gettingClose', heat: 2, where: 'together', text: 'Kiss gently along each other’s jawline, earlobes, and the side of the neck.' },
  { id: 'sm-dn-gc2-03', slot: 'gettingClose', heat: 2, where: 'together', text: 'Pull each other close by the waist and trace lightly along the small of the back.' },
  { id: 'sm-dn-gc2-04', slot: 'gettingClose', heat: 2, where: 'together', text: 'Take turns giving feathery kisses across collarbones and shoulders.' },
  { id: 'sm-dn-gc2-05', slot: 'gettingClose', heat: 2, where: 'together', text: 'Sit straddling or pressed closely together, trading soft bites on the lower lip.' },
  { id: 'sm-dn-gc2-06', slot: 'gettingClose', heat: 2, where: 'together', text: 'Run warm palms slowly up and down each other’s thighs and hips over clothes.' },
  { id: 'sm-dn-gc2-07', slot: 'gettingClose', heat: 2, where: 'together', text: 'Play "kiss freeze": kiss softly, pause millimetres apart for three breaths, repeat.' },
  { id: 'sm-dn-gc2-08', slot: 'gettingClose', heat: 2, where: 'together', text: 'Whisper what you want to do in the next step right into your partner’s ear.' },
  { id: 'sm-dn-gc2-09', slot: 'gettingClose', heat: 2, where: 'together', props: ['feather'], text: 'Use a soft feather or fingertips to tease along neck, arms, and ribs.' },
  { id: 'sm-dn-gc2-10', slot: 'gettingClose', heat: 2, where: 'together', props: ['blindfold'], text: 'Slip on a blindfold and receive two minutes of slow neck-and-hand kisses.' },
  { id: 'sm-dn-gc2-11', slot: 'gettingClose', heat: 2, where: 'apart', text: 'Get comfy on the bed and show a little collarbone or shoulder while teasing softly.' },
  { id: 'sm-dn-gc2-12', slot: 'gettingClose', heat: 2, where: 'apart', text: 'Describe in whispered detail exactly how you would kiss your partner’s neck tonight.' },
  { id: 'sm-dn-gc2-13', slot: 'gettingClose', heat: 2, where: 'apart', text: 'Press your lips close to the mic and send three slow, breathy compliments.' },
  { id: 'sm-dn-gc2-14', slot: 'gettingClose', heat: 2, where: 'apart', text: 'Let your hands trace lightly over your own collarbone and waist while locking eyes on camera.' },
  { id: 'sm-dn-gc2-15', slot: 'gettingClose', heat: 2, where: 'apart', text: 'Trade flirty "what if I were right next to you" scenarios for two minutes.' },
  { id: 'sm-dn-gc2-16', slot: 'gettingClose', heat: 2, where: 'apart', text: 'Slip off one cosy outer layer (sweater or shirt) slowly on video.' },
  { id: 'sm-dn-gc2-17', slot: 'gettingClose', heat: 2, where: 'apart', tags: ['photos'], text: 'Snap and send one playful, teasing selfie right before the finale.' },
  { id: 'sm-dn-gc2-18', slot: 'gettingClose', heat: 2, text: 'Confess the hottest non-explicit thing your partner did earlier tonight.' },
  { id: 'sm-dn-gc2-19', slot: 'gettingClose', heat: 2, props: ['lingerie'], text: 'Reveal or model your favourite underwear or loungewear slowly for each other.' },
  { id: 'sm-dn-gc2-20', slot: 'gettingClose', heat: 2, props: ['oil'], where: 'together', text: 'Warm a drop of massage oil and glide your hands slowly along shoulders and chest.' },

  // Heat 3 (20)
  { id: 'sm-dn-gc3-01', slot: 'gettingClose', heat: 3, where: 'together', text: 'Help each other slowly out of your tops and press warm skin against skin.' },
  { id: 'sm-dn-gc3-02', slot: 'gettingClose', heat: 3, where: 'together', text: 'Kiss and tease down from the collarbone across {b:chest} and stomach—no rushing south yet.' },
  { id: 'sm-dn-gc3-03', slot: 'gettingClose', heat: 3, where: 'together', text: 'Take turns tracing light fingertips along inner thighs and hips over underwear.' },
  { id: 'sm-dn-gc3-04', slot: 'gettingClose', heat: 3, where: 'together', text: 'Hold each other close while grinding slowly against hips and thighs.' },
  { id: 'sm-dn-gc3-05', slot: 'gettingClose', heat: 3, where: 'together', text: 'Spend three full minutes teasing everywhere except between the legs.' },
  { id: 'sm-dn-gc3-06', slot: 'gettingClose', heat: 3, where: 'together', text: 'Undress down to underwear slowly while trading heated eye contact and kisses.' },
  { id: 'sm-dn-gc3-07', slot: 'gettingClose', heat: 3, where: 'together', tags: ['spanking'], text: 'Slip a hand over hips and add a few playful, warm spanks between deep kisses.' },
  { id: 'sm-dn-gc3-08', slot: 'gettingClose', heat: 3, where: 'together', tags: ['restraint'], text: 'Pin your partner’s wrists softly above their head with your hands while kissing down their neck.' },
  { id: 'sm-dn-gc3-09', slot: 'gettingClose', heat: 3, where: 'together', props: ['ice'], tags: ['temperature'], text: 'Trace an ice cube down the chest and belly, following immediately with warm kisses.' },
  { id: 'sm-dn-gc3-10', slot: 'gettingClose', heat: 3, where: 'together', props: ['oil'], text: 'Drizzle warm massage oil over hips, thighs, and back for an unhurried sensual rubdown.' },
  { id: 'sm-dn-gc3-11', slot: 'gettingClose', heat: 3, where: 'apart', text: 'Undress down to underwear on camera while narrating what you wish your partner’s hands were doing.' },
  { id: 'sm-dn-gc3-12', slot: 'gettingClose', heat: 3, where: 'apart', text: 'Touch over your underwear slowly on video while watching your partner’s expression.' },
  { id: 'sm-dn-gc3-13', slot: 'gettingClose', heat: 3, where: 'apart', tags: ['dirty-talk'], text: 'Tell your partner step by step how you want to undress and pin them down next time.' },
  { id: 'sm-dn-gc3-14', slot: 'gettingClose', heat: 3, where: 'apart', text: 'Let {a} guide {b}’s hands over {b:chest} and waist for two breathless minutes.' },
  { id: 'sm-dn-gc3-15', slot: 'gettingClose', heat: 3, where: 'apart', text: 'Lie back, angle the camera flatteringly, and tease your thighs and stomach slowly.' },
  { id: 'sm-dn-gc3-16', slot: 'gettingClose', heat: 3, where: 'apart', props: ['lingerie'], text: 'Put on a slow striptease down to lingerie with your favourite song playing.' },
  { id: 'sm-dn-gc3-17', slot: 'gettingClose', heat: 3, where: 'apart', tags: ['dominance'], text: 'Give {b} three teasing rules for the next five minutes ("hands behind your back…").' },
  { id: 'sm-dn-gc3-18', slot: 'gettingClose', heat: 3, where: 'together', props: ['mirror'], text: 'Stand together in front of a mirror while kissing necks and undressing each other.' },
  { id: 'sm-dn-gc3-19', slot: 'gettingClose', heat: 3, where: 'together', tags: ['nudity'], text: 'Take off every remaining layer slowly and wrap up skin-to-skin under the sheets.' },
  { id: 'sm-dn-gc3-20', slot: 'gettingClose', heat: 3, where: 'apart', text: 'Keep the camera close as your breathing speeds up and tease right through your underwear.' },

  // Heat 4 (20)
  { id: 'sm-dn-gc4-01', slot: 'gettingClose', heat: 4, where: 'together', tags: ['nudity'], text: 'Undress completely and explore each other’s whole bodies with slow hands and mouths.' },
  { id: 'sm-dn-gc4-02', slot: 'gettingClose', heat: 4, where: 'together', tags: ['oral'], text: 'Take turns offering unhurried oral foreplay just to build intensity before the finale.' },
  { id: 'sm-dn-gc4-03', slot: 'gettingClose', heat: 4, where: 'together', text: 'Use slow, teasing strokes on {b:genitals} while kissing deeply and watching every reaction.' },
  { id: 'sm-dn-gc4-04', slot: 'gettingClose', heat: 4, where: 'together', text: 'Bring each other halfway up the mountain with hands and mouths, pausing right before the peak.' },
  { id: 'sm-dn-gc4-05', slot: 'gettingClose', heat: 4, where: 'together', tags: ['dirty-talk'], text: 'Tell each other explicitly how wet, hard, and ready you are right against each other’s ear.' },
  { id: 'sm-dn-gc4-06', slot: 'gettingClose', heat: 4, where: 'together', tags: ['dominance'], text: 'One partner takes full control of foreplay, guiding wrists, thighs, and rhythm.' },
  { id: 'sm-dn-gc4-07', slot: 'gettingClose', heat: 4, where: 'together', props: ['vibrator'], tags: ['toys'], text: 'Trace a low-setting vibrator over inner thighs and {b:genitals} while kissing slowly.' },
  { id: 'sm-dn-gc4-08', slot: 'gettingClose', heat: 4, where: 'together', props: ['restraints'], tags: ['restraint'], text: 'Tie wrists softly with a silk ribbon or cuffs and tease every inch below the waist.' },
  { id: 'sm-dn-gc4-09', slot: 'gettingClose', heat: 4, where: 'together', props: ['oil'], text: 'Slick both hands with warm oil or lube and give slow, thorough manual pleasure.' },
  { id: 'sm-dn-gc4-10', slot: 'gettingClose', heat: 4, where: 'together', tags: ['outside-bedroom'], text: 'Start explicit foreplay against the living room wall or couch before carrying it to bed.' },
  { id: 'sm-dn-gc4-11', slot: 'gettingClose', heat: 4, where: 'apart', tags: ['nudity'], text: 'Get completely naked on video and let your partner admire every angle slowly.' },
  { id: 'sm-dn-gc4-12', slot: 'gettingClose', heat: 4, where: 'apart', text: 'Begin touching {a:genitals} / {b:genitals} slowly on camera at the exact pace your partner asks for.' },
  { id: 'sm-dn-gc4-13', slot: 'gettingClose', heat: 4, where: 'apart', tags: ['dirty-talk'], text: 'Talk each other through every stroke and touch in graphic, affectionate detail.' },
  { id: 'sm-dn-gc4-14', slot: 'gettingClose', heat: 4, where: 'apart', tags: ['dominance'], text: 'Direct your partner on video: tell them when to speed up, slow down, or pause.' },
  { id: 'sm-dn-gc4-15', slot: 'gettingClose', heat: 4, where: 'apart', props: ['vibrator'], tags: ['toys'], text: 'Bring out a vibrator on camera and tease yourself on the lowest setting while your partner watches.' },
  { id: 'sm-dn-gc4-16', slot: 'gettingClose', heat: 4, where: 'apart', text: 'Edge yourself gently for three minutes while keeping eyes glued to the screen.' },
  { id: 'sm-dn-gc4-17', slot: 'gettingClose', heat: 4, where: 'apart', text: 'Take turns being "director" for 2 minutes of solo play—watch closely and cheer each other on.' },
  { id: 'sm-dn-gc4-18', slot: 'gettingClose', heat: 4, where: 'together', body: { b: 'vulva' }, text: 'Focus slow, rhythmic attention around {b}’s {b:clit} while {b} pulls you closer.' },
  { id: 'sm-dn-gc4-19', slot: 'gettingClose', heat: 4, where: 'together', tags: ['anal'], text: 'Include gentle, well-lubed outer anal teasing alongside your usual foreplay.' },
  { id: 'sm-dn-gc4-20', slot: 'gettingClose', heat: 4, where: 'apart', text: 'Show each other up close how turned on you are right before moving into the finale.' },
];

/**
 * FINALE (80 options — 20 per heat level 1..4):
 * Max-heat cap for the evening.
 * Each heat level includes >= 7 'apart' / universal no-prop no-limit items.
 */
export const FINALE_STEPS: readonly DateStepCard[] = [
  // Heat 1 (20)
  { id: 'sm-dn-fn1-01', slot: 'finale', heat: 1, where: 'together', text: 'Fall asleep (or drift off cuddling) spooned together with hands intertwined.' },
  { id: 'sm-dn-fn1-02', slot: 'finale', heat: 1, where: 'together', text: 'Exchange one slow, memorable goodnight kiss and whisper "I’m so glad it’s you."' },
  { id: 'sm-dn-fn1-03', slot: 'finale', heat: 1, where: 'together', text: 'Curl up chest-to-chest in complete quiet and just listen to each other’s heartbeat.' },
  { id: 'sm-dn-fn1-04', slot: 'finale', heat: 1, where: 'together', text: 'Give each other a tender forehead kiss and name one moment from tonight you want to repeat.' },
  { id: 'sm-dn-fn1-05', slot: 'finale', heat: 1, where: 'together', text: 'Tuck yourselves under fresh sheets with zero alarms set early if possible.' },
  { id: 'sm-dn-fn1-06', slot: 'finale', heat: 1, where: 'together', text: 'End with a five-minute back-rub and soft hair strokes until you are both melted.' },
  { id: 'sm-dn-fn1-07', slot: 'finale', heat: 1, where: 'together', text: 'Share one grateful kiss on each cheek and hold a tight embrace before lights out.' },
  { id: 'sm-dn-fn1-08', slot: 'finale', heat: 1, where: 'together', text: 'Play one final soothing song and stay wrapped around each other until the last note fades.' },
  { id: 'sm-dn-fn1-09', slot: 'finale', heat: 1, where: 'together', text: 'Tell each other what your favourite smile of the night was.' },
  { id: 'sm-dn-fn1-10', slot: 'finale', heat: 1, where: 'together', text: 'Make a date promise for next week while holding hands under the covers.' },
  { id: 'sm-dn-fn1-11', slot: 'finale', heat: 1, where: 'apart', text: 'Leave the call running softly while you both settle into pillows for sleep.' },
  { id: 'sm-dn-fn1-12', slot: 'finale', heat: 1, where: 'apart', text: 'Send each other a sweet "goodnight voice note" to replay tomorrow morning.' },
  { id: 'sm-dn-fn1-13', slot: 'finale', heat: 1, where: 'apart', text: 'Blow a slow kiss at the camera together on a 3-2-1 countdown before hanging up.' },
  { id: 'sm-dn-fn1-14', slot: 'finale', heat: 1, where: 'apart', text: 'Write a tender 3-sentence thank-you note in chat for tonight’s video date.' },
  { id: 'sm-dn-fn1-15', slot: 'finale', heat: 1, where: 'apart', text: 'Promise one real-life hug you owe each other the second you reunite.' },
  { id: 'sm-dn-fn1-16', slot: 'finale', heat: 1, where: 'apart', text: 'Pick the time for your next call and say goodnight without rushing to tap end.' },
  { id: 'sm-dn-fn1-17', slot: 'finale', heat: 1, text: 'Rate tonight’s date out of 10 with playful bonus points for the best laugh.' },
  { id: 'sm-dn-fn1-18', slot: 'finale', heat: 1, text: 'Name the single moment tonight when you felt closest to each other.' },
  { id: 'sm-dn-fn1-19', slot: 'finale', heat: 1, props: ['candle'], text: 'Blow out the evening candle together after making one shared wish.' },
  { id: 'sm-dn-fn1-20', slot: 'finale', heat: 1, props: ['music'], text: 'Let one last slow track carry you smoothly into rest.' },

  // Heat 2 (20)
  { id: 'sm-dn-fn2-01', slot: 'finale', heat: 2, where: 'together', text: 'End with a long, breathless make-out session on the bed until you are both smiling.' },
  { id: 'sm-dn-fn2-02', slot: 'finale', heat: 2, where: 'together', text: 'Pull each other close skin-against-shirt, kissing necks and lips, then cuddle into sleep.' },
  { id: 'sm-dn-fn2-03', slot: 'finale', heat: 2, where: 'together', text: 'Trade three slow kisses—each one a little deeper than the last—before lights out.' },
  { id: 'sm-dn-fn2-04', slot: 'finale', heat: 2, where: 'together', text: 'Spend five uninterrupted minutes kissing and holding each other with phones face-down.' },
  { id: 'sm-dn-fn2-05', slot: 'finale', heat: 2, where: 'together', text: 'Tangle up under the covers and tease each other softly until you drift into cuddling.' },
  { id: 'sm-dn-fn2-06', slot: 'finale', heat: 2, where: 'together', text: 'Kiss slowly from lips to shoulder blade, then curl up cheek-to-chest.' },
  { id: 'sm-dn-fn2-07', slot: 'finale', heat: 2, where: 'together', text: 'Finish with a playful "last kiss wins" contest—nobody loses.' },
  { id: 'sm-dn-fn2-08', slot: 'finale', heat: 2, where: 'together', props: ['blindfold'], text: 'One partner keeps a blindfold on for one final slow kiss and whispered secret.' },
  { id: 'sm-dn-fn2-09', slot: 'finale', heat: 2, where: 'together', props: ['oil'], text: 'End with a calming lavender or warm oil massage down arms and calves.' },
  { id: 'sm-dn-fn2-10', slot: 'finale', heat: 2, where: 'together', props: ['music'], text: 'Slow-dance barefoot in the bedroom for one final track before tumbling onto the bed.' },
  { id: 'sm-dn-fn2-11', slot: 'finale', heat: 2, where: 'apart', text: 'Send a breathless voice message whispering what you want to do the moment you meet.' },
  { id: 'sm-dn-fn2-12', slot: 'finale', heat: 2, where: 'apart', text: 'Stay on video tucked under sheets, flirting softly until you both fall asleep.' },
  { id: 'sm-dn-fn2-13', slot: 'finale', heat: 2, where: 'apart', text: 'Give your partner one last slow lip-bite smile on camera before saying goodnight.' },
  { id: 'sm-dn-fn2-14', slot: 'finale', heat: 2, where: 'apart', text: 'Trade three "next time we are together, I’m immediately…" promises.' },
  { id: 'sm-dn-fn2-15', slot: 'finale', heat: 2, where: 'apart', tags: ['photos'], text: 'Send one cosy "goodnight from bed" photo to wake up to tomorrow.' },
  { id: 'sm-dn-fn2-16', slot: 'finale', heat: 2, where: 'apart', text: 'Whisper goodnight right next to the microphone so it feels like breathing on their ear.' },
  { id: 'sm-dn-fn2-17', slot: 'finale', heat: 2, where: 'apart', text: 'Finish with a 60-second playful banter round about who teased whom harder tonight.' },
  { id: 'sm-dn-fn2-18', slot: 'finale', heat: 2, text: 'Leave one intriguing cliffhanger for your next date night.' },
  { id: 'sm-dn-fn2-19', slot: 'finale', heat: 2, where: 'together', text: 'Wrap legs together under the duvet and trade sleepy, flirty whispers.' },
  { id: 'sm-dn-fn2-20', slot: 'finale', heat: 2, where: 'apart', text: 'Keep audio on low as you drift off, knowing the other person is right there.' },

  // Heat 3 (20)
  { id: 'sm-dn-fn3-01', slot: 'finale', heat: 3, where: 'together', text: 'Stay wrapped up in heated foreplay and heavy petting until you are completely breathless.' },
  { id: 'sm-dn-fn3-02', slot: 'finale', heat: 3, where: 'together', text: 'Take turns giving each other intense, attentive sensual touch all over.' },
  { id: 'sm-dn-fn3-03', slot: 'finale', heat: 3, where: 'together', text: 'Explore each other’s favourite sensitive spots with lips, breath, and unhurried hands.' },
  { id: 'sm-dn-fn3-04', slot: 'finale', heat: 3, where: 'together', tags: ['nudity'], text: 'Get fully undressed and hold each other skin-to-skin through long, dizzying kisses.' },
  { id: 'sm-dn-fn3-05', slot: 'finale', heat: 3, where: 'together', text: 'Let {a} lead a slow 5-minute full-body tease that leaves {b} shivering.' },
  { id: 'sm-dn-fn3-06', slot: 'finale', heat: 3, where: 'together', text: 'Grind and kiss slowly under the covers until you melt into warm afterglow cuddles.' },
  { id: 'sm-dn-fn3-07', slot: 'finale', heat: 3, where: 'together', props: ['oil'], text: 'Turn the bedroom into a sensual massage table—long, slick strokes everywhere.' },
  { id: 'sm-dn-fn3-08', slot: 'finale', heat: 3, where: 'together', props: ['blindfold'], text: 'Keep one partner blindfolded for an intense 5-minute sensory finale.' },
  { id: 'sm-dn-fn3-09', slot: 'finale', heat: 3, where: 'together', tags: ['dominance'], text: 'One partner sets the tempo and asks for every kiss and touch exactly where they want it.' },
  { id: 'sm-dn-fn3-10', slot: 'finale', heat: 3, where: 'together', tags: ['outside-bedroom'], text: 'Finish with passionate making out and heavy teasing right on the living-room couch.' },
  { id: 'sm-dn-fn3-11', slot: 'finale', heat: 3, where: 'apart', text: 'Share a heated, breathless video session touching yourselves over underwear together.' },
  { id: 'sm-dn-fn3-12', slot: 'finale', heat: 3, where: 'apart', tags: ['dirty-talk'], text: 'Talk each other right to the brink with vivid, unfiltered bedtime fantasies.' },
  { id: 'sm-dn-fn3-13', slot: 'finale', heat: 3, where: 'apart', text: 'Stay on camera with soft lighting as you tease yourselves and watch every reaction.' },
  { id: 'sm-dn-fn3-14', slot: 'finale', heat: 3, where: 'apart', tags: ['dominance'], text: 'Let {a} talk {b} through every breath and touch for the last five minutes of the call.' },
  { id: 'sm-dn-fn3-15', slot: 'finale', heat: 3, where: 'apart', text: 'Show off your favourite lingering pose on video, then drift off warm and satisfied.' },
  { id: 'sm-dn-fn3-16', slot: 'finale', heat: 3, where: 'apart', props: ['lingerie'], text: 'End with a close-up slow reveal in lingerie before trading sleepy whispers.' },
  { id: 'sm-dn-fn3-17', slot: 'finale', heat: 3, where: 'apart', text: 'Take turns describing the exact moment tomorrow morning when you’ll still be thinking of tonight.' },
  { id: 'sm-dn-fn3-18', slot: 'finale', heat: 3, where: 'together', props: ['candle'], text: 'Let candlelight flicker over bare shoulders while you kiss everywhere slow.' },
  { id: 'sm-dn-fn3-19', slot: 'finale', heat: 3, where: 'together', tags: ['spanking'], text: 'Mix warm spanks with soft praise and deep kisses until you collapse laughing and breathless.' },
  { id: 'sm-dn-fn3-20', slot: 'finale', heat: 3, where: 'apart', text: 'Close the evening with five minutes of pure, focused audio-only whispered desire.' },

  // Heat 4 (20)
  { id: 'sm-dn-fn4-01', slot: 'finale', heat: 4, where: 'together', tags: ['nudity'], text: 'Make love slowly, staying locked in eye contact and taking your time with every stroke.' },
  { id: 'sm-dn-fn4-02', slot: 'finale', heat: 4, where: 'together', tags: ['climax'], text: 'Take turns focusing completely on bringing each other to a full, unhurried climax.' },
  { id: 'sm-dn-fn4-03', slot: 'finale', heat: 4, where: 'together', tags: ['oral', 'climax'], text: 'Give {b} attentive, generous oral sex all the way through—then trade places if you both want.' },
  { id: 'sm-dn-fn4-04', slot: 'finale', heat: 4, where: 'together', tags: ['nudity', 'climax'], text: 'Pick your favourite position for mutual pleasure and finish together at your own pace.' },
  { id: 'sm-dn-fn4-05', slot: 'finale', heat: 4, where: 'together', tags: ['nudity'], text: 'Start slow on your sides facing each other, letting intensity build naturally until you peak.' },
  { id: 'sm-dn-fn4-06', slot: 'finale', heat: 4, where: 'together', tags: ['dirty-talk', 'climax'], text: 'Keep talking explicitly right in each other’s ear until both of you finish.' },
  { id: 'sm-dn-fn4-07', slot: 'finale', heat: 4, where: 'together', props: ['vibrator'], tags: ['toys', 'climax'], text: 'Add a vibrator during sex or manual play so neither of you holds anything back.' },
  { id: 'sm-dn-fn4-08', slot: 'finale', heat: 4, where: 'together', tags: ['dominance', 'climax'], text: 'One partner rides or sets the exact rhythm until they get everything they came for.' },
  { id: 'sm-dn-fn4-09', slot: 'finale', heat: 4, where: 'together', props: ['mirror'], tags: ['nudity'], text: 'Move where you can watch yourselves in the mirror as things reach their peak.' },
  { id: 'sm-dn-fn4-10', slot: 'finale', heat: 4, where: 'together', props: ['restraints'], tags: ['restraint', 'climax'], text: 'Keep soft restraints on for the finale and take turns spoiling the bound partner.' },
  { id: 'sm-dn-fn4-11', slot: 'finale', heat: 4, where: 'together', tags: ['anal'], text: 'Incorporate unhurried, gentle, generously lubed anal play into your finale if both want it.' },
  { id: 'sm-dn-fn4-12', slot: 'finale', heat: 4, where: 'together', tags: ['outside-bedroom'], text: 'Have passionate, spontaneous sex right where the mood struck instead of walking to bed.' },
  { id: 'sm-dn-fn4-13', slot: 'finale', heat: 4, where: 'apart', tags: ['climax'], text: 'Finish together on video—touch yourselves openly and watch each other come.' },
  { id: 'sm-dn-fn4-14', slot: 'finale', heat: 4, where: 'apart', tags: ['dirty-talk', 'climax'], text: 'Stay on audio or video and talk each other right over the edge with zero holding back.' },
  { id: 'sm-dn-fn4-15', slot: 'finale', heat: 4, where: 'apart', tags: ['nudity', 'climax'], text: 'Put on a full, uninhibited solo show on camera until your partner finishes too.' },
  { id: 'sm-dn-fn4-16', slot: 'finale', heat: 4, where: 'apart', props: ['vibrator'], tags: ['toys', 'climax'], text: 'Use a vibrator on camera while your partner guides the speed and cheers you on to climax.' },
  { id: 'sm-dn-fn4-17', slot: 'finale', heat: 4, where: 'apart', tags: ['dominance', 'climax'], text: 'Wait for your partner’s explicit green light ("Now") on video before letting yourself finish.' },
  { id: 'sm-dn-fn4-18', slot: 'finale', heat: 4, where: 'apart', text: 'Try synchronized mutual masturbation with cameras propped close so you share the afterglow.' },
  { id: 'sm-dn-fn4-19', slot: 'finale', heat: 4, where: 'apart', text: 'Finish on your own terms while staying connected, then bask in lazy post-orgasm pillow talk.' },
  { id: 'sm-dn-fn4-20', slot: 'finale', heat: 4, where: 'together', tags: ['nudity'], text: 'Follow the finale with warm towels, water, and long skin-to-skin aftercare cuddles.' },
];

export const DATE_POOLS: Record<DateSlotKey, readonly DateStepCard[]> = {
  warmup: WARMUP_STEPS,
  dinner: DINNER_STEPS,
  activity: ACTIVITY_STEPS,
  gettingClose: GETTING_CLOSE_STEPS,
  finale: FINALE_STEPS,
};

export const ALL_DATE_STEPS: readonly DateStepCard[] = [
  ...WARMUP_STEPS,
  ...DINNER_STEPS,
  ...ACTIVITY_STEPS,
  ...GETTING_CLOSE_STEPS,
  ...FINALE_STEPS,
];

export const DATE_BY_ID = new Map<string, DateStepCard>(ALL_DATE_STEPS.map((c) => [c.id, c]));
