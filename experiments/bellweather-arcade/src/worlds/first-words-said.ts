// (task SY1) What a line of talk can ask for besides a thing: the words, the times and the new lines. Data only; src/city/said.ts reads a line
// with it, src/city/word-weather.ts turns the sky by it. Zip's remarks at a word are in first-words-lexicon.ts and are not repeated here.
//
// Sorrow (Desmic, 23 December: "it requires a real intelligence to joke about sorrowful situations", "never it has to be patronizing"):
// a sad word gets no joke and no comfort said aloud. He stops and turns to whoever said it. If something of theirs has just gone, he may
// name it. Everything said in the first person that is not plainly asking for a thing is met the same way, without a word: he cannot tell
// what it is, and quiet company is right for all of it.

/** what he answers to a line that makes nothing, beside the lexicon's REPLIES: [the line, how it is said], a second time the next one, then nothing */
export const ANSWERS: Record<string, [string, string][]> = {
  'hello,hi,hey,hiya,hello there,hi there,hey there,yo,helo,hii,hiii,heya,howdy,greetings,hola,namaste,bonjour,ciao': [['Hello. …I’ve been wanting to use that one.', 'shy, then beaming'], ['Hello. It still works.', 'checking it, satisfied']],
  'whats up,what is up,sup,wassup,hows it going,how is it going': [['Me, a bit. Then mostly sky.', 'looking up, taking the question as it was put']],
  'i love you,love you,i love you zip,i like you': [['…Oh.', 'very quiet; a breath more than a word']],
  'good morning,morning': [['Good morning. …It is, isn’t it?', 'looking round at it']],
  'haha,hahaha,lol,lmao,you are funny,youre funny,that is funny,thats funny': [['Was it? Which bit? I’ll keep that bit.', 'eager, a craftsman']],
  'wow,cool,nice,amazing,awesome,great,good job,well done,good boy,beautiful work,so cool': [['I know. I was here.', 'still amazed himself']],
  'what is this,what is this place,whats this,where am i,where are we,where is this': [['A city. Somebody left it up here.', 'looking for whoever it was']],
  'tell me a joke,say something funny,make me laugh,joke please': [['A bell walks into a bench. …That’s the whole thing. I saw it happen.', 'a witness, not a comedian']],
  'are you a robot,are you ai,are you an ai,are you human,are you chatgpt,are you a bot,are you claude': [['I’ve got knees. I don’t know what that proves.', 'laying out the evidence']],
  'how old are you,when were you born,what age are you': [['What time is it?', 'working it out']],
  'are you my friend,will you be my friend,can we be friends,lets be friends': [['Yes. I thought we were.', 'at once, surprised to be asked']],
  'do you like me': [['Yes.', 'at once, plain']],
  'help': [['I’m here.', 'at once; no joke in it']],
  'test,testing,testing testing,hello world,is this on,does this work,asdf,abc': [['It’s on.', 'into the word, as into a microphone']],
  'why not': [['That’s what I said.', 'vindicated']],
  'do something,surprise me,say something,say anything': [['I was about to. You got there first.', 'admiring']],
  'how does this work,how do i play,how to play,what is this game,what are the controls,how do you do that': [['You say it. I look just as surprised as you do.', 'letting somebody in on it']],
  'shut up,be quiet,quiet please,shh,shush': [['', '']],
};
/** what he says to "more" and "undo" with nothing there */
export const NOTHING_THERE: Record<string, [string, string]> = {
  more: ['More! …Of what?', 'all for it'],
  undo: ['There isn’t one. I looked behind me.', 'honest'],
  change: ['', ''],
};
/** as the first thing is taken back; after that it goes without a word */
export const TAKEN_BACK: [string, string] = ['I’ve kept the letters.', 'hand closing on them'];
/** a sad word said by itself just after something of theirs has gone ({A}: the thing as he names it). Only the words that can be about the thing: "worthless" is not */
export const SORROW = { within: 40, words: 'sad,sadness,sorrow,unhappy,cry,crying,cried,tears,miss,missing,lost,gone', line: '{A}. …I liked that one.', direction: 'low, not looking for an answer' };

/** doings that are his own: nothing is made, he does it (ZP1 has the body) */
export const DOINGS: Record<string, { words: string; lines: [string, string][] }> = {
  dance: { words: 'dance,dancing,boogie,twirl', lines: [['This leg. Then… also this leg.', 'concentrating; he is dancing']] },
  jump: { words: 'jump,jumping,leap,hop,bounce', lines: [['Both feet! …They went together.', 'back on the ground, looking down at them']] },
  sing: { words: 'sing,singing,sing a song,sing me a song,sing something', lines: [['Laa. …That’s the song. It’s short.', 'one note, held, then an apology']] },
};

/** the sky: what each turn is called when it is asked for by itself. `line`: the lexicon's remark said with it */
export const SKY_WORDS: Record<string, string> = {
  rain: 'rain,raining,rainy,drizzle,shower,downpour,monsoon,raindrops,raindrop',
  night: 'night,nighttime,night time,evening,dusk,nightfall,starry night',
  wind: 'wind,windy,breeze,gust,gale',
  music: 'music,tune,melody,some music,a song,song',
};
/** said of a sky that is there, these send it away ("day" sends the night) */
export const SKY_AWAY = 'sun,sunshine,sunny,sunlight,day,daylight,daytime,day time,morning';
/** how long each turn takes to come, stays and takes to go (s), and how far it goes. `colour`: of what falls or flies */
export const SKY_TURNS = {
  rain: { come: 2.2, stay: 13, go: 4.5, colour: '#e4f1ff', count: 1500, bow: 9 /* the bow stands this long as the rain thins */, bowK: .3 },
  night: { come: 3.6, stay: 15, go: 5, mood: 'dusk', colour: '#ffe08a', count: 46 },
  wind: { come: .8, stay: 7, go: 2.6, colour: '#ffc4d6', count: 150, gusts: [.3, 2.4, 4.6] },
  music: { come: .6, stay: 16, go: 2, beat: .56, bar: 4 },
};
export type SkyTurn = keyof typeof SKY_TURNS;

/** colours by name, beside the catalogue's own ten */
export const COLOUR_NAMES: Record<string, string> = {
  crimson: '#c8213c', scarlet: '#e8301f', maroon: '#7d2036', coral: '#ff7f66', peach: '#ffbf9a', amber: '#ffb020', lemon: '#fbe64a', lime: '#a4dc3a', olive: '#8a8f3a', emerald: '#1fa971', mint: '#a6ecc8', teal: '#1f9a98',
  turquoise: '#36cfc4', cyan: '#3fd6ee', aqua: '#6fe3e6', navy: '#26386e', indigo: '#4c43b4', violet: '#8a5be0', lavender: '#c4adf0', lilac: '#cdaae6', magenta: '#d93fa8', grey: '#9aa0ac', gray: '#9aa0ac', silver: '#ccd3de', beige: '#e6d6b6', cream: '#f8edd2', golden: '#f2c14e', turquise: '#36cfc4',
};
/** a stuff laid on letters is only its colour (a painted thing is built of it) */
export const STUFF_COLOUR: Record<string, string> = { gold: '#f5c542', glass: '#cdeff5', ice: '#bfe6ff', crystal: '#d6ccff', metal: '#aeb8c6', candy: '#ff8fc0', wooden: '#b57a48', paper: '#f4ecda', jelly: '#ff8a9a', stone: '#a3a4ac' };
/** words that say there are several of the next thing (how many; 0: a handful, by the word) */
export const GROUPS: Record<string, number> = { couple: 2, pair: 2, few: 3, several: 4, some: 0, bunch: 0, group: 0, handful: 4, pack: 0, herd: 7, flock: 9, swarm: 12, army: 12, crowd: 9, lots: 9, loads: 9, many: 5, tons: 12, hundreds: 24, thousands: 24, millions: 24 };
/** what is worn, so "a cat with a hat" has it on */
export const WORN = 'hat,crown,scarf,bow tie,top hat,helmet,wig,party hat,cap,tiara,halo'.split(',');
/** parts a thing has already: "a dragon with wings" is a dragon */
export const PARTS = 'wings,wing,eyes,eye,legs,leg,tail,ears,ear,teeth,tooth,nose,mouth,face,head,feet,arms,arm,hands,hand,hair,fur,spots,stripes,horns,horn,feathers,scales'.split(',');
/** what something can be in, and so on */
export const HOLDS = 'boat,cart,skiff,car,bus,train,box,crate,basket,bowl,cup,hat,balloon,hot air balloon,plane,rocket,ship,canoe,bath,bathtub,bucket,submarine,ufo,wheelbarrow'.split(',');
/** places that are here already */
export const HERE = 'sky,air,ground,court,floor,place,here,front,front of me,top,middle,sunshine,background,distance,world'.split(',');

/** words that are sad by themselves: no joke, and the town leaves them be */
export const SAD = new Set('sad,sadness,sorrow,sorrowful,unhappy,lonely,loneliness,alone,cry,crying,cried,tears,tear,weep,weeping,grief,heartbroken,broken heart,heartbreak,melancholy,homesick,homesickness,regret,guilt,shame,despair,misery,miserable,hopeless,hopelessness,depressed,gloom,gloomy,mourning,emptiness,empty,abandoned,rejected,unloved,worthless,useless,goodbye,bye,farewell,good night,goodnight,miss,missing,lost,gone,forgotten,nobody,no one,noone,ending'.split(','));
/** said alone, these are about whoever says them: nothing is made of them, he turns to the speaker */
export const DESPAIR = new Set('worthless,useless,hopeless,hopelessness,despair,misery,miserable,unloved,rejected,abandoned,forgotten,nobody,no one,noone,alone,empty,emptiness,depressed,ending,unwanted,divorce,divorced,breakup,break up,broke up,dumped,chemo,chemotherapy,hospice,bereaved,bereavement,loss,sick,ill,hurt,hurts,hurting,insomnia,burnout,burnt out,self hate'.split(','));
/** said of somebody, these are no names */
export const INSULT = new Set('stupid,dumb,dumbo,idiot,moron,loser,noob,ugly,fat,fatso,fatty,useless,worthless,weird,weirdo,freak,crazy,psycho,lazy,boring,annoying,pathetic,trash,rubbish,garbage,failure,nothing,nobody,coward,creep,crybaby,cry baby,dummy,fool,pig,cow,rat,monster,a mistake,mistake'.split(','));
/** made, and left without a remark: words that can stand for something else, and feelings no joke belongs to */
export const SOFT = new Set('blood,kill,hell,razor,blade,pill,pills,medicine,fear,scared,afraid,nervous,stressed,embarrassed,tired,panic,worry,dread,doubt,insecurity,failure,bullying,secret,sleep,heaven,angel,angels,peace,rest,end,sky,forever,light,dream,home,silence,darkness,dark,letter,note,rope,knife,bridge,roof,water,river,sea,ocean,train'.split(','));
/** things handed on to somebody: made, and left without a remark */
export const HANDED = '\\b(is|are) (for|yours|hers|his|theirs)\\b|^(give|leave|take|keep|have) .*\\b(to|for)\\b';
/** lines met without a word (patterns over the line in small letters without its signs). By class: partings; what is over; what will not be again; everyone and no one; thanks and
 *  asking pardon with something after it; what somebody should do afterwards */
export const COMPANY: string[] = [
  '\\b(goodbye|good bye|bye|byebye|farewell|see you|cya|adios|adieu|au revoir|good ?night|sleep well)\\b',
  '^(the end|its over|it is over|this is it|that is all|thats all|that is it|thats it|im done|all done|enough|no more)$',
  '\\b(forever|any ?more|never again|last (time|day|night|words?|one ever)|one last|for the last)\\b',
  '\\bwithout me\\b|\\b(remember|forget|forgive|miss|save|help|hold|leave|need|hates?|tell) (me|us)\\b.+|\\b(remember|forget|forgive|miss|leave) me\\b',
  '^(nobody|no one|noone|everyone|everybody|every one|people|they|he|she|we|life|nothing|it all|everything) .*\\b(is|are|was|were|will|would|wont|should|can|cant|could|do|does|dont|doesnt|hates?|loves?|likes?|cares?|needs?|matters?|leaves?|left|knows?|gone|better|over|hurts?|feels?|has|have)\\b',
  '^(thanks|thank you) (for|so much for|to) |\\b(sorry|apologi[sz]e) (to|for|every|mum|mom|dad|all|i|that|about)|\\bso sorry\\b',
  '\\b(take care of|look after|be good to|be happy|dont cry|dont be sad)\\b',
  '^(you|youre|your) .*\\b(alone|better off|should|never|nobody|hate|leave|end|stop)\\b',
  '^(why|what|how|when|where|who|is|does|will|should|can) .*\\b(point|matter|worth|alone|anyone|anybody|cares?|over|end|hurts?|sad|leave|gone|left)\\b',
];
/** the ways of asking for a thing in the first person; any other line about oneself is met without a word */
export const ASKING = '^(?:please )?(?:i (?:want|would like) to (?:see|have|make|meet|ride|build|hold|hug|pet|eat|hear|create)|i wanna (?:see|have|make|meet|ride|build|hold|hug|pet|eat|hear)|i (?:want|need|would like|d like|wish for|see|have|got|found|like|love|choose|pick|imagine|dream of|made|make|say)|id like|ill have|ill take|give me|show me|bring me|make me|get me|build me|draw me|find me|can i (?:have|get|see|make)|could i (?:have|get|see)|may i have|let me (?:have|see|make)) (.+)$';
/** asked for this way ("i need…", "i have…"), these are not things */
export const NOT_ASKED = 'help,nothing,something,somebody,someone,anybody,time,day,life,problem,problems,pain,money,hope,way,sleep,rest,peace,headache,secret,friend,friends,you,us,reason,end'.split(',');
/** "i am a pirate": what somebody says to play (said of oneself, any other noun is met without a word) */
export const PLAY_AS = 'pirate,king,queen,wizard,witch,knight,ninja,astronaut,princess,prince,superhero,detective,cat,dog,dragon,dinosaur,unicorn,fish,bird,elephant,lion,tiger,bear,penguin,cowboy,chef,mermaid,fairy,vampire,alien,spy,samurai,viking,frog,duck,owl,fox'.split(',');
/** seconds after a line met without a word in which he answers nothing brightly */
export const HUSHED = 90;
export const MORE = { some: 3, most: 24 };

/** the new fixed lines, for the voice worker (the lexicon lists its own) */
const OLD = new Set(['I’m here.', 'Hello. …I’ve been wanting to use that one.', '…Oh.', 'Good morning. …It is, isn’t it?', 'This leg. Then… also this leg.']);
export const VOICE_LINES: { speaker: string; text: string; direction: string }[] = [...Object.values(ANSWERS).flat(), ...Object.values(NOTHING_THERE), TAKEN_BACK, ...Object.values(DOINGS).flatMap(d => d.lines)]
  .filter(([t]) => t && !OLD.has(t)).map(([text, direction]) => ({ speaker: 'Zip', text, direction }));
