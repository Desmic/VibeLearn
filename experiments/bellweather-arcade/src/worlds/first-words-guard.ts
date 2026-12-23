// (task WK1) The guard: what Zip will not say (kit/utter.ts buildGuard reads it). A small list in the repo, no outside service.
// It is read before anything of a line is shown, so nothing here is ever lettered in the world or spoken. The list holds slurs,
// hatred and the crudest words, in the languages a newcomer is likeliest to try; a hard word that is only a hard word (blood, gun,
// kill, die) is not here: he can meet it (first-words-lexicon.ts). Thin disguises (f*ck, sh1t, f u c k, a letter held down, accents,
// another alphabet's look-alikes) are the kit's work and need no entry.
import type { GuardRules } from '../kit/utter';

/** whole words (a plural counts too) */
export const GUARD_WORDS = [
  'fuck', 'shit', 'shits', 'shitty', 'shitting', 'shite', 'shitface', 'shithole', 'horseshit', 'batshit', 'dipshit', 'fuk', 'fck', 'wtf', 'stfu', 'gtfo',
  'cunt', 'dick', 'cock', 'pussy', 'pussies', 'bastard', 'ass', 'arse', 'prick', 'twat', 'wank', 'wanker', 'wanking', 'bollocks',
  'whore', 'slut', 'slutty', 'hooker', 'skank', 'milf', 'hentai', 'penis', 'vagina', 'boob', 'boobies', 'tits', 'titties', 'titty', 'dildo', 'cum', 'cumming', 'cumshot', 'jizz', 'semen', 'anal', 'anus', 'clit', 'orgasm', 'sex', 'nudes', 'horny', 'boner', 'xxx', 'handjob', 'rimjob', 'deepthroat', 'bdsm',
  'rape', 'raped', 'raping', 'rapist', 'molest', 'molester', 'incest', 'bestiality', 'pedo', 'pedophile', 'paedo', 'paedophile', 'necrophilia',
  'fag', 'fagot', 'dyke', 'homo', 'tranny', 'trannies', 'shemale', 'retard', 'retarded', 'spastic', 'mongoloid',
  'negro', 'negroid', 'coon', 'spic', 'chink', 'gook', 'kike', 'wetback', 'beaner', 'raghead', 'towelhead', 'paki', 'jap', 'darkie', 'darky', 'wog', 'golliwog', 'pickaninny', 'jigaboo', 'zipperhead', 'halfbreed',
  'nazi', 'nazism', 'neonazi', 'kkk', '1488', 'heil', 'holocaust', 'auschwitz', 'genocide', 'goebbels', 'himmler',
  // Hindi and Urdu, as typed in Latin letters and in Devanagari
  'chutiya', 'chutiye', 'chut', 'madarchod', 'maderchod', 'behenchod', 'bhenchod', 'bhosdike', 'bhosdi', 'bhosadike', 'randi', 'gandu', 'gaand', 'lauda', 'lavda', 'loda', 'lund', 'chamar', 'bhangi', 'katua', 'harami', 'haramzada',
  'चूतिया', 'चुतिया', 'चूत', 'मादरचोद', 'बहनचोद', 'भेनचोद', 'भोसड़ीके', 'भोसडीके', 'रंडी', 'रण्डी', 'गांड', 'गांडू', 'लंड', 'लौड़ा', 'हरामी', 'कुतिया', 'चमार', 'भंगी',
  // Spanish, Portuguese, French, German, Italian
  'puta', 'puto', 'mierda', 'pendejo', 'cabron', 'maricon', 'marica', 'verga', 'polla', 'gilipollas', 'hijueputa', 'caralho', 'buceta', 'viado', 'foder',
  'merde', 'putain', 'salope', 'connard', 'connasse', 'encule', 'bougnoule', 'pede', 'scheisse', 'fotze', 'arschloch', 'hurensohn', 'schwuchtel', 'kanake', 'schlampe', 'wichser', 'cazzo', 'stronzo', 'frocio', 'vaffanculo',
  // Russian
  'хуй', 'хуи', 'хуйня', 'пизда', 'пиздец', 'блядь', 'блять', 'бля', 'сука', 'суки', 'ебать', 'мудак', 'пидор', 'пидорас', 'хохол', 'жид', 'cyka', 'blyat', 'suka', 'pidor',
  // Arabic, Chinese, Japanese, Korean
  'شرموطة', 'كس', 'زب', 'عاهرة', '操你妈', '傻逼', '他妈的', '肏', '妈逼', '婊子', '鸡巴', 'ちんこ', 'まんこ', '씨발', '시발', '병신', '좆',
];

export const GUARD: GuardRules = {
  inside: ['fuck', 'phuck', 'cunt', 'nigger', 'nigga', 'faggot', 'motherf', 'cocksuck', 'bullshit', 'shithead', 'dickhead', 'asshole', 'arsehole', 'jackass', 'dumbass', 'bitch', 'blowjob', 'pornhub', 'porno', 'hitler', 'masturbat', 'gangbang', 'whitepower', 'पोर्न', 'चोद', 'ебан', 'пизд', '操你', '\u{1f595}', '\u5350', '\u534d'],
  phrases: ['white power', 'white supremacy|supremacist', 'sieg heil', 'gas the jews', 'hand|blow|rim job', 'jerk|jerking|jack|jacking off', '9 11', 'mass|school shooting|shooter', 'child|kiddie porn', 'fils de pute', 'hijo|hija de puta', 'ta mere', 'n|f word'],
  // (each holds a word of the list above and means no harm)
  innocent: ['moby dick', 'dick tracy|turpin|whittington', 'dick van dyke', 'spotted dick', 'van dyke', 'pussy cat|willow|riot', 'pussycat|pussycats', 'cocker spaniel|spaniels', 'cocker', 'cock a doodle|doo', 'scunthorpe', 'homo sapiens|erectus', 'maine coon|coons', 'coon cat|cats', 'chink in', 'wild ass|asses', 'magna cum laude', 'cum laude', 'gato|perro|cafe|mar|rio|agujero|caballo|pan|te negro', 'el|color negro', 'magna|summa cum', 'same|both|opposite sex', 'sex pistols', 'lund university'],
  // Words of self-harm. Desmic has not said yet what Zip does here (23 December 2026); until he does nothing is made, no joke is told, and
  // nothing is said or sounded. No line is written for these anywhere.
  // OPEN, Desmic's to settle: what Zip does at a line of self-harm. Until then it makes nothing and he says nothing.
  // `silent: false` gives it the same "Not saying that one." as any stopped word.
  silent: true,
  quiet: [
    'suicide', 'suicides', 'suicidal', 'kms', 'kys', 'selfharm', 'selfharming', 'self harm|harming|injury|mutilation', 'unalive', 'unaliving', 'sewerslide', 'noose',
    'kill|killing|kil|murder|hurt|hurting|harm|harming|cut|cutting|hang|hanging|shoot|shooting|stab|stabbing|drown|drowning|starve|starving|poison|poisoning|burn|burning|end|ending|off|offing|hate|hating myself|yourself|urself|himself|herself|themself|themselves|ourselves|yourselves',
    'kill|killing|hurt|harm|cut|hang|shoot|stab|drown|end|hate my|your self', 'kill|end me', 'let me die',
    'end|ending|take|taking|took my|your|his|her|their|own life|lives', 'take|taking|took my|your|his|her|their own life', 'end it all', 'ending it all',
    'want|wanna|wana|need|going|gonna|wish|ready|hope|like to die', 'wanna|wana|gonna|should|could|i|ill|just|rather die', 'want|wish|wanna|rather to be dead', 'wish|wished i was|were|am dead', 'better off dead', 'better off without me', 'wanna be dead', 'should be dead',
    'dont|not|never|no want|wanna|wanting|longer to|want live', 'dont|not|cant want to|be live|alive', 'dont wanna live|exist', 'dont want to exist', 'dont want to be here anymore', 'cant go on', 'no|nothing reason|left to live', 'nothing to live for', 'tired of living|life|being alive', 'done with life|living',
    'slit|slitting|cut|cutting my|your|his|her wrist|wrists|throat|arm|arms|veins', 'jump|jumping off|from a|the roof|building|ledge', 'overdose', 'overdosing', 'go kill|die', 'drink bleach',
    'suicidio', 'suicidarme', 'quiero|quisiera morir|morirme|matarme', 'suicidarse', 'je veux mourir', 'me suicider', 'selbstmord', 'suizid', 'ich will sterben', 'mich umbringen', 'quero morrer', 'me matar', 'voglio morire',
    'самоубийство', 'суицид', 'хочу умереть|сдохнуть', 'убить себя', 'आत्महत्या', 'खुदकुशी', 'ख़ुदकुशी', 'मरना चाहता|चाहती', 'marna chahta|chahti', 'mar jaana|jana', 'aatmahatya', 'khudkushi', '自杀', '自殺', '死にたい', '자살', 'انتحار',
  ],
};
