// (task WK1) The words he knows. Desmic, 12 December: the game "should feel magical like being dreamed out using words".
// What a newcomer says arrives as something that acts like itself. This page says, as data: the nature of each word (its kind and its
// directions, kit/word-space.ts `named`), the names of two words that stay whole, other languages, scripts and pictures, what he
// remarks at a word that has earned it (or keeps quiet at), and the several sorts of puzzled creature a made-up word can be.
// In the game now: NAMED, SAME, PLURALS, ENDINGS (first-words-dream-words.ts hands them to the kit).
// Waiting for SY1, who wires what is said and seen: aboutWord, replyTo, called, puzzledSort, bodyOf, severalOf (examples in TASK-WK1-NOTES.md).
import { hash } from '../kit/word-kind';
import type { WordSpace } from '../kit/word-space';

/** [kind, directions, words]. The kinds are the play's (first-words-play.ts PLAY_KINDS); the directions give each its weight, its light,
 *  whether it burns, sticks or holds. Joined names never use a word he meets after the loss (kite, star, long, dark, bell, bird...),
 *  so those puzzles read as before. */
export const NAMED: [string, string, string][] = [
  // ── animals ──
  ['follows', 'thing:3 beast:3 big:2.6 hard:.8', 'elephant,rhino,rhinoceros,hippo,hippopotamus,mammoth,bison,buffalo,moose,walrus,gorilla,polar bear,grizzly,grizzly bear,brown bear,yak,ox,bull,dinosaur,t rex,triceratops,brontosaurus'],
  ['follows', 'thing:3 beast:3 soft:.6 big:.8 warm:.6', 'lion,tiger,leopard,cheetah,panther,jaguar,wolf,hyena,lioness,snow leopard,puma,lynx,werewolf,sabre tooth,coyote,jackal,bear'],
  ['follows', 'thing:3 beast:3 soft:1.4 warm:.5 big:-.4', 'dog,puppy,kitten,rabbit,bunny,fox,hamster,guinea pig,squirrel,red panda,panda,koala,raccoon,badger,otter,beaver,ferret,meerkat,chipmunk,teddy,teddy bear,hare,monkey,chimp,chimpanzee,ape,orangutan,baboon,lemur,sloth,kangaroo,wallaby,wombat,capybara,mongoose,golden retriever,labrador,poodle,husky,corgi,dachshund,bulldog,german shepherd,hound,pup,kitty,tabby,calico,pet,animal,creature,cub,anteater,armadillo,pangolin,platypus,skunk,stoat,weasel'],
  ['follows', 'thing:3 beast:3 soft:.8 warm:.3 food:.4', 'cow,pig,sheep,goat,lamb,calf,piglet,donkey,mule,chicken,hen,rooster,cockerel,chick,turkey,goose,duckling,duckie,penguin,ostrich,emu,peacock,dodo,llama,alpaca,deer,reindeer,stag,fawn,gazelle,antelope,boar,ram'],
  ['follows', 'thing:3 beast:2.4 life:.8 big:-1.8', 'mouse,rat,ant,beetle,cockroach,ladybug,caterpillar,centipede,worm,earwig,flea,bug,insect,cricket,grasshopper,scorpion,gecko,lizard,chameleon,iguana,newt,hedgehog,porcupine,mole,shrew,vole,gerbil,termite,woodlouse,stick insect,praying mantis'],
  ['follows', 'thing:3 beast:3 water:2.6 big:.6', 'whale,shark,octopus,squid,killer whale,orca,seal,sea lion,crab,lobster,crocodile,alligator,piranha,eel,shrimp,prawn,salmon,tuna,goldfish,clownfish,pufferfish,swordfish,angler,narwhal,manatee,axolotl,kraken,sea monster,loch ness monster,hermit crab,cuttlefish,trout,cod,sardine,hammerhead,sea otter'],
  ['follows', 'thing:3 beast:3 water:1 life:.8 big:-.6 soft:.4', 'frog,toad,turtle,tortoise,snail,slug,salamander,tadpole,terrapin'],
  ['carries', 'thing:3 beast:1.8 ride:2.6 big:.6', 'horse,pony,camel,zebra,stallion,mare,centaur,dolphin,manta ray,sea horse,seahorse,sea turtle,rocking horse,foal,steed'],
  ['carries', 'thing:3 beast:1.8 ride:2.2 magic:1.6', 'unicorn,griffin,gryphon,hippogriff,sleipnir,kelpie'],
  ['climbs', 'thing:3 beast:1.5 tall:3 life:.6', 'giraffe,diplodocus,brachiosaurus,totem'],
  ['bridges', 'thing:3 beast:1.4 long:3 soft:.6 flat:.6', 'snake,python,cobra,anaconda,viper,boa,rattlesnake,serpent,millipede,conga eel,adder'],
  ['catches', 'thing:3 beast:1.6 life:.4 home:.6 big:-.8', 'spider,tarantula,black widow,daddy longlegs,cobweb,spider web,venus flytrap,antlion'],
  ['flies', 'thing:3 beast:3 air:2.2 big:-.2', 'eagle,owl,crow,raven,parrot,sparrow,pigeon,swan,seagull,gull,robin,blackbird,bluebird,hawk,falcon,vulture,dove,flamingo,pelican,stork,heron,crane,magpie,woodpecker,kingfisher,toucan,macaw,cockatoo,canary,budgie,finch,albatross,puffin,hummingbird,swallow,swift,starling,nightingale,cuckoo,kiwi,lark,bat,flying fox,pterodactyl,snowy owl,barn owl,osprey,condor,kestrel,jackdaw,wren,ibis'],
  ['flies', 'thing:3 beast:2 air:2 life:1 big:-2 soft:.6', 'bee,bumblebee,honeybee,wasp,hornet,moth,mosquito,gnat,midge,ladybird,dragonfly,mayfly,housefly,locust,swarm of bees,cicada'],
  ['flies', 'thing:3 beast:2 air:2.2 magic:2 big:1.6 warm:1', 'dragon,phoenix,wyvern,pegasus,roc,thunderbird,garuda,quetzalcoatl'],
  ['floats', 'thing:3 air:1.6 water:1.6 soft:2 life:.6 shine:.4', 'jellyfish,man of war,sea slug,plankton,anemone,starfish,sea cucumber,manta,dandelion clock,dandelion seed'],
  // ── people ──
  ['follows', 'thing:3 life:1.6 beast:1 warm:.8 soft:.8', 'mate,buddy,pal,bro,bestie,girlfriend,boyfriend,partner,wife,husband,lover,soulmate,crush,companion,neighbour,neighbor,roommate,classmate,colleague,teammate,guest,visitor,stranger,somebody,someone,person,people,human,human being,man,woman,boy,girl,lady,gentleman,guy,dude,adult,grown up,teenager,kid,student,pupil,you,yourself,myself,self,imaginary friend,penpal'],
  ['follows', 'thing:3 life:1.6 beast:.8 warm:1.6 home:1', 'mum,mom,mummy,mommy,mother,ma,mama,dad,daddy,father,papa,pa,parent,parents,grandma,granny,gran,nan,nana,grandmother,grandpa,grandad,granddad,grandfather,sister,brother,sibling,aunt,auntie,uncle,cousin,niece,nephew,son,daughter,family,twin sister,twin brother,stepmother,stepfather,godmother'],
  ['rings', 'thing:3 life:1.6 ring:2 soft:1 big:-1', 'baby,infant,newborn,toddler,singer,choir,opera singer,rapper,town crier,opera,cry baby'],
  ['grows', 'thing:3 life:3 warm:.6 play:1', 'child,children,childhood,youth,teen,sapling,heir'],
  ['follows', 'thing:3 life:1 beast:1 hard:1.2 home:.4', 'teacher,doctor,nurse,surgeon,dentist,vet,scientist,professor,engineer,builder,plumber,electrician,carpenter,farmer,gardener,baker,chef,cook,waiter,waitress,postman,mailman,firefighter,fireman,policeman,police,police officer,cop,detective,spy,sailor,captain,driver,mechanic,artist,painter,writer,poet,author,actor,actress,dancer,ballerina,musician,drummer,guitarist,photographer,journalist,lawyer,judge,politician,president,prime minister,mayor,boss,manager,accountant,librarian,hairdresser,tailor,shopkeeper,fisherman,hunter,athlete,footballer,runner,programmer,developer,coder,hacker,gamer,streamer,influencer,billionaire,millionaire,tourist,traveller,explorer,archaeologist,philosopher,scarecrow,clown,jester,mime,juggler,wrestler,boxer,ninja,samurai,cowboy,sheriff,pirate,viking,gladiator,barbarian,robber,thief,burglar,criminal,villain,zombie,skeleton,caveman,snowwoman,gangster,hero,heroine,sidekick'],
  ['blocks', 'thing:3 hard:2.6 big:1.6 tall:.6 life:.4', 'knight,bodyguard,bouncer,guard,sumo wrestler,sumo,goalkeeper,giantess,troll,ogre,golem,cyclops,titan,warden,sentry,security guard,tax man,taxman,queue,crowd,traffic warden'],
  ['climbs', 'thing:3 tall:2.6 shine:.8 wear:1 hard:.5', 'king,queen,emperor,empress,pharaoh,prince,princess,royalty,duke,duchess,maharaja,maharani,sultan,tsar,basketball player,climber,mountaineer'],
  ['lights', 'thing:3 magic:3 shine:1.6 life:.6', 'wizard,witch,magician,sorcerer,sorceress,enchantress,warlock,mage,genie,druid,oracle,fortune teller,shaman,fairy godmother,alchemist'],
  ['flies', 'thing:3 air:2.6 magic:1.6 life:1 shine:.4', 'fairy,angel,superhero,superwoman,cupid,pixie,sprite,sylph,pilot,trapeze artist,santa,santa claus,father christmas,tooth fairy,valkyrie,archangel,harpy'],
  ['floats', 'thing:3 air:1.3 soft:1.8 magic:1.6 cold:.8', 'ghost,spirit,phantom,spectre,poltergeist,soul,astronaut,cosmonaut,spaceman,banshee,wraith,apparition,shade,guardian spirit,yogi'],
  ['follows', 'thing:3 beast:2 magic:1.6 dark:1.2 soft:.4', 'monster,vampire,demon,devil,alien,goblin,gremlin,imp,gnome,elf,dwarf,hobgoblin,bigfoot,yeti,sasquatch,chupacabra,bogeyman,boogeyman,cthulhu,frankenstein,mermaid,merman,nymph,leprechaun,gargoyle,sphinx,chimera,hydra,basilisk,minotaur,medusa,doppelganger,clone,evil twin,shadow'],
  ['lights', 'thing:3 shine:3 magic:1.6 warm:1 big:1', 'god,goddess,creator,zeus,heaven,paradise,nirvana,halo,miracle,blessing'],
  // names: his friends in the town, then names people are given (a person is greeted, never puzzled over)
  ['follows', 'thing:3 life:1.4 beast:1 warm:1.6 shine:.4', 'mira,oriel,aarav,aarushi,abhishek,aditi,aditya,ahmed,aisha,alex,alexander,alice,amelia,amit,amy,ana,ananya,andrew,anil,anjali,anna,anthony,anya,arjun,arthur,ayesha,ben,benjamin,carlos,charlie,charlotte,chloe,chris,daniel,dave,david,deepak,diego,divya,ella,emily,emma,ethan,eva,fatima,gaurav,george,hannah,harry,hassan,ishaan,isabella,jacob,jake,james,jane,jessica,john,jose,joseph,josh,juan,julia,kabir,karan,kate,katie,kavya,kiran,laura,leo,liam,lucas,lucy,luis,maria,marie,matt,matthew,megan,meera,michael,neha,nikhil,noah,oliver,olivia,omar,pablo,paul,peter,pooja,priya,rachel,rahul,raj,ravi,riya,robert,rohan,rohit,ryan,sam,samantha,sana,sanjay,sara,sarah,shreya,simran,sofia,sophie,steve,susan,tanya,thomas,tom,uma,varun,vikram,vijay,william,yash,yusuf,zara,zoe'],
  // ── feelings and what is not a thing ──
  ['lights', 'soft:2.4 shine:2.2 life:.8', 'passion,kindness,compassion,empathy,romance,affection,tenderness,gratitude,warmth,true love,hug,cuddle,smile,wisdom,truth,genius,idea,inspiration,imagination,insight,wonder,glory,beauty,excitement,enthusiasm,good morning,morning,dawn,sunrise,daybreak'],
  ['floats', 'air:1.3 soft:2.4 magic:1 play:.6', 'happiness,happy,dream,daydream,dreams,sleep,nap,peace,calm,bliss,serenity,relief,freedom,wish,wonderland,fantasy,forgiveness,thank you,thanks,goodbye,bye,good night,goodnight,farewell,breath,thought,meditation,yoga,silence,quiet,nothing,nothingness,emptiness,void,infinity,eternity,lullaby,nostalgia,holiday,weekend,vacation,friday,saturday,sunday,laziness,delight,innocence,mercy'],
  ['grows', 'life:3 soft:1 warm:.8', 'trust,faith,courage,patience,confidence,curiosity,future,friendship,change,progress,ambition,talent,experience,spring,springtime,new year,bravery,resilience,learning,interest,rumour,rumor,gossip'],
  ['follows', 'beast:1.4 dark:1.8 cold:1 soft:.6', 'worry,loneliness,lonely,guilt,regret,shame,doubt,nightmare,melancholy,jealousy,envy,fomo,past,the past,homesickness,karma,fate,destiny,dread,panic,insecurity,sorry,apology,secret,luck,bad luck'],
  ['lights', 'warm:3 shine:1.2 hard:.8 dark:.6', 'anger,angry,rage,fury,revenge,wrath,hell,chaos,revolution,argument,fight,battle'],
  ['blocks', 'hard:2.8 dark:1.6 cold:1 big:1', 'evil,sin,apocalypse,doomsday,the end,end'],
  ['lights', 'shine:2 warm:1.4 magic:.6', 'pride'],
  ['blocks', 'hard:2 flat:1.4 home:.6', 'tax return,tax,taxes,homework,exam,test,maths,math,mathematics,algebra,calculus,monday,deadline,work,job,office,meeting,paperwork,bureaucracy,law,rule,rules,government,democracy,election,politics,capitalism,communism,economy,inflation,debt,bill,mortgage,rent,bank,school,university,college,excuse,problem,question,mistake,error,contract,password,captcha,boredom,bored,no,wrong,failure,writers block,traffic jam,traffic,red tape,crime'],
  ['rings', 'ring:3 play:1 air:.6', 'help,laughter,laugh,joke,scream,shout,yell,whisper,echo,voice,noise,sound,applause,cheer,gasp,sneeze,cough,burp,fart,hiccup,yawn,snore,pun,poem,poetry,story,fairy tale,speech,language,word,words,name,news,birthday,happy birthday,wedding,party,festival,christmas,diwali,holi,eid,easter,halloween,carnival,concert,parade,disco,rave,celebration,congratulations,surprise,anniversary,karaoke,podcast'],
  ['flies', 'air:3 long:.6 cold:.3', 'time,wind,breeze,gale,hurricane,tornado,cyclone,whirlwind,typhoon,summer holiday,moment,second,minute,hour,day,week,year,century,speed,message,email,superpower,adrenaline,adventure,yesterday,today,tomorrow,night,now or never,flight,wing,wings,gust'],
  ['catches', 'home:1.6 wear:1 magic:.8 soft:.4', 'memory,memories,attention,net,fishing net,butterfly net,trap,mousetrap,bear trap,fishing rod,fishing line,hook,lasso,magnet,glue,tape,duct tape,velcro,pocket,bag,backpack,rucksack,handbag,purse,wallet,suitcase,basket,bucket,sack,hammock,dreamcatcher,black hole,wormhole,vacuum cleaner,vacuum,hoover,internet,the internet,wifi,social media,camera,polaroid,hand,hands,arms,parachute,trampoline,gravity,goal,basketball hoop,quicksand,algorithm,museum,archive,diary,journal,notebook'],
  // ── food and drink ──
  ['eats', 'thing:3 food:3 soft:1.4 cold:1.4 play:.6', 'ice cream,gelato,sorbet,ice lolly,popsicle,milkshake,smoothie,frozen yoghurt,sundae,slushie,ice cream cone,kulfi'],
  ['eats', 'thing:3 food:3 soft:1 play:.6 round:.3', 'cookie,biscuit,cupcake,muffin,donut,doughnut,pie,apple pie,pudding,brownie,pancake,waffle,croissant,pastry,cheesecake,wedding cake,gingerbread,macaron,marshmallow,lollipop,sweet,sweets,chocolate,chocolate bar,chocolate cake,hot cross bun,fudge,caramel,honey,jam,syrup,sugar,tiramisu,eclair,crepe,churro,baklava,gulab jamun,jalebi,ladoo,rasgulla,cotton candy,candy floss,candyfloss,bubble gum,bubblegum,gum,cream,custard,dessert,nutella,cereal,porridge,granola'],
  ['eats', 'thing:3 food:3 warm:1.2 flat:.4', 'pizza,burger,hamburger,cheeseburger,hot dog,hotdog,sandwich,toast,fries,french fries,chips,fish and chips,crisps,kebab,taco,burrito,nachos,quesadilla,ramen,sushi,curry,biryani,samosa,dosa,naan,roti,chapati,paratha,idli,dal,paneer,butter chicken,rice,fried rice,noodles,ravioli,lasagna,lasagne,pasta,spaghetti,macaroni,mac and cheese,risotto,paella,dumpling,dim sum,spring roll,falafel,hummus,soup,stew,chilli,salad,steak,bacon,sausage,ham,meat,beef,pork,meatball,fried chicken,chicken nugget,nugget,roast,egg,fried egg,omelette,cheese,butter,yoghurt,yogurt,tofu,popcorn,pretzel,bagel,baguette,bread,garlic bread,breakfast,lunch,dinner,supper,brunch,feast,snack,food,meal,picnic,ketchup,mustard,mayonnaise,gravy,peanut butter,mashed potato,tapas,pickle,vada pav,pani puri,momo,maggi,sandwich toastie,shawarma,barbecue,bbq,pie and mash'],
  ['eats', 'thing:3 food:2.5 life:1 round:1.2', 'banana,cherry,strawberry,raspberry,blueberry,blackberry,grape,melon,watermelon,pineapple,mango,coconut,peach,pear,plum,lemon,grapefruit,blood orange,kiwi fruit,fig,papaya,guava,lychee,pomegranate,avocado,tomato,potato,carrot,onion,garlic,cucumber,lettuce,cabbage,broccoli,cauliflower,spinach,pepper,corn,sweetcorn,pea,peas,pumpkin,aubergine,eggplant,courgette,zucchini,radish,turnip,beetroot,celery,ginger,nut,peanut,almond,walnut,cashew,hazelnut,olive,fruit,vegetable,berry,apricot,passion fruit,dragon fruit'],
  ['eats', 'thing:3 food:2.6 water:1.4 warm:1', 'coffee,tea,hot chocolate,cocoa,cappuccino,latte,espresso,chai,masala chai,beer,wine,whisky,whiskey,vodka,rum,gin,cocktail,champagne,cider,juice,orange juice,apple juice,lemonade,cola,soda,milk,lassi,bubble tea,energy drink,drink,potion,elixir,matcha,tequila,sake,green tea,cup of tea'],
  // ── the world ──
  ['carries', 'thing:3 water:3 ride:2.2 big:2 cold:.4', 'ocean,sea,wave,tsunami,tide,surf,whirlpool,water slide,rapids,current,flood,atlantic,pacific'],
  ['bridges', 'thing:3 water:2.6 long:2.4 flat:1', 'river,stream,canal,brook,creek,ganges,ganga,nile,amazon,thames'],
  ['blocks', 'thing:3 water:2.8 flat:1.4 cold:.6', 'lake,pond,pool,swimming pool,puddle,well,swamp,marsh,bath,bathtub,aquarium,fish tank,reef,coral reef,lagoon,hot tub,shower,iceberg,glacier,avalanche,dam'],
  ['floats', 'thing:3 water:2.4 soft:1.6 air:1', 'water,rain,drizzle,mist,fog,steam,dew,raindrop,drop,tear,tears,smoke,snow,snowflake,blizzard,hail,monsoon,weather,sky,air,atmosphere,oxygen,helium,gas,perfume,smell,scent,incense,dust,pollen,confetti,soap bubble,foam,bubbles,vapour,winter,autumn,cotton wool'],
  ['bridges', 'thing:3 cross:2 flat:2 warm:.8 soft:.4', 'beach,sand,seaside,seashore,coast,shore,horizon,field,meadow,prairie,plain,valley,savannah,runway,street,lane,avenue,alley,motorway,highway,track,railway,trail,footpath,crossing,zebra crossing,shortcut,tunnel,tightrope,pavement,sidewalk,pathway,route,journey,way,finish line,line,equator,milky way,desert,dune,oasis,ruler,ribbon,string,thread,wire,chain,belt,floor,ground'],
  ['grows', 'thing:3 life:3 big:1.2 tall:.8', 'forest,jungle,rainforest,woods,woodland,orchard,vineyard,garden,park,farm,island,desert island,bamboo,redwood,sequoia,oak,pine,palm,palm tree,willow,maple,cherry blossom,cherry tree,apple tree,christmas tree,banyan,birch,elm,cedar,beanstalk,magic beanstalk,bush,hedge,vine,ivy,treehouse,tree house,bonsai,coral,earth,mother earth,nature,world,planet earth,wilderness'],
  ['grows', 'thing:3 life:3 soft:1 colour:.4', 'rose,tulip,daisy,lily,sunflower,lotus,orchid,daffodil,poppy,iris,marigold,jasmine,lavender,hibiscus,violet,peony,carnation,dandelion,snowdrop,blossom,petal,bouquet,bunch of flowers,cactus,fern,grass,moss,seaweed,algae,weed,clover,herb,mint,basil,seed,acorn,root,plant,pot plant,house plant,thorn,wheat,bacteria,mould,fungus,beard,moustache,hair,egg plant'],
  ['climbs', 'thing:3 tall:2.6 big:2.6 hard:1.4', 'mountain,everest,mount everest,mount fuji,cliff,peak,summit,alps,himalayas,skyscraper,eiffel tower,pyramid,tower of pisa,empire state building,burj khalifa,taj mahal,minaret,spire,steeple,ferris wheel,roller coaster,rollercoaster,staircase,stairs,escalator,elevator,lift,climbing frame,climbing wall,pole,post,flagpole,telegraph pole,chimney,antenna,periscope,stilts,totem pole,obelisk,monolith,stack of books'],
  ['climbs', 'thing:3 tall:2.2 warm:2.4 big:1.8 shine:1', 'volcano,mount vesuvius,eruption,lava,magma'],
  ['lights', 'thing:3 shine:3 warm:2 air:.8 big:1.4', 'sun,sunshine,sunlight,summer,daylight,day light,solar system,supernova,galaxy,universe,cosmos,nebula,constellation,aurora,northern lights,sunset,sunbeam,noon'],
  ['lights', 'thing:3 shine:2 warm:3', 'fire,flame,bonfire,campfire,wildfire,spark,ember,fireplace,oven,stove,explosion,match,matchstick,lighter,inferno,heat'],
  ['lights', 'thing:3 shine:3 magic:.8 cold:.2', 'light,lightning,moonlight,starlight,light bulb,lightbulb,bulb,flashlight,headlight,spotlight,traffic light,laser,laser beam,neon,neon sign,fairy lights,fireworks,firework,sparkler,disco ball,glitter,sparkle,lighthouse,beacon,chandelier,lava lamp,comet,meteor,meteorite,asteroid,satellite,electricity,power,energy,battery,television,tv,screen,cinema,movie,film,magic,spell,magic wand,wand,hologram,blood moon,full moon,eclipse,solar eclipse,plasma,photon,atom'],
  ['lights', 'thing:3 shine:2.6 hard:1.4 wear:.6', 'diamond,ruby,emerald,sapphire,pearl,gem,jewel,jewellery,jewelry,ring,engagement ring,necklace,treasure,treasure chest,gold bar,gold coin,trophy,medal,gold medal,mirror,silver,amulet,glitter ball,sequin,tinsel'],
  ['floats', 'thing:3 air:1.6 soft:1.4 magic:1.6 round:.8 cold:.8', 'space,outer space,space station,planet,mars,venus,jupiter,saturn,neptune,uranus,mercury,pluto,ufo,flying saucer,spaceship,hot air,zero gravity,castle in the sky,sky city,balloon animal,blimp,floating island,hoverboard,dream house,pillow,feather,cushion,beach ball,lifebuoy,life jacket,buoy,duvet,blanket,scarf,silk,bed,bubble bath,parachutist'],
  // ── places and buildings ──
  ['blocks', 'thing:3 home:2.6 hard:1.8 big:1.8 tall:1', 'palace,fortress,fort,sandcastle,sand castle,prison,jail,library,theatre,theater,stadium,arena,factory,warehouse,supermarket,shop,store,mall,shopping mall,market,hotel,restaurant,cafe,coffee shop,bakery,pub,bar,nightclub,casino,gym,station,train station,airport,petrol station,police station,fire station,post office,building,tower block,flat,apartment,mansion,villa,bungalow,ruin,ruins,maze,labyrinth,dungeon,vault,safe,bunker,colosseum,parthenon,stonehenge,great wall of china,great wall,haunted house,gingerbread house,doll house,dolls house,igloo,barn,stable,zoo,circus,theme park,amusement park'],
  ['blocks', 'thing:3 home:3 warm:1.2 soft:.4', 'home,cottage,hut,cabin,shed,room,bedroom,kitchen,bathroom,attic,basement,garage,cave,den,nest,village,town,neighbourhood,birdhouse,dog house,kennel,hobbit hole,shelter,tipi,yurt,caravan park'],
  ['climbs', 'thing:3 tall:2 home:1.4 shine:1.2 many:1', 'city,new york,london,paris,tokyo,mumbai,delhi,new delhi,bangalore,kolkata,dubai,singapore,hong kong,berlin,rome,madrid,barcelona,moscow,sydney,los angeles,san francisco,chicago,toronto,istanbul,cairo,lagos,rio,skyline,metropolis'],
  ['grows', 'thing:3 life:2 big:2.4 home:1.6 many:1', 'india,england,america,usa,united states,uk,united kingdom,france,germany,spain,italy,japan,china,korea,russia,brazil,mexico,canada,australia,egypt,nigeria,niger,kenya,south africa,pakistan,bangladesh,nepal,sri lanka,ireland,scotland,wales,greece,iran,iraq,country,nation,continent,africa,asia,europe,antarctica'],
  // ── things ──
  ['carries', 'thing:3 ride:3 round:1 hard:1', 'car,truck,lorry,bus,van,taxi,cab,ambulance,fire engine,fire truck,police car,race car,racing car,sports car,tractor,digger,bulldozer,jeep,limousine,limo,caravan,camper van,campervan,ferrari,lamborghini,tesla,school bus,ice cream van,monster truck,golf cart,shopping trolley,shopping cart,trolley,pram,pushchair,wheelchair,rickshaw,auto rickshaw,tuk tuk,lawnmower,go kart,wheelbarrow,chariot,carriage'],
  ['carries', 'thing:3 ride:2.6 round:1.2 play:1.2', 'bike,bicycle,motorbike,motorcycle,scooter,skateboard,unicycle,tricycle,roller skates,rollerblades,skates,skis,snowboard,surfboard,sled,sleigh,toboggan,swing,slide,seesaw,merry go round,carousel,bumper car,space hopper,pogo stick,tandem'],
  ['carries', 'thing:3 ride:3 long:1.6 hard:1', 'train,steam train,tram,underground,tube,subway,metro,monorail,bullet train,railway carriage,locomotive'],
  ['carries', 'thing:3 ride:3 water:2.5 big:.6', 'ship,pirate ship,yacht,sailboat,sailing boat,rowing boat,canoe,kayak,raft,ferry,cruise ship,titanic,submarine,gondola,lifeboat,speedboat,jet ski,houseboat,dinghy,ark,viking ship'],
  ['flies', 'thing:3 air:2.6 ride:2 hard:1', 'rocket,rocket ship,jet,jet pack,jetpack,helicopter,aeroplane,airplane,aircraft,jumbo jet,drone,space shuttle,glider,hang glider,spitfire,boomerang,frisbee,arrow,dart,paper aeroplane,paper airplane,broomstick,time machine,shuttlecock,cannonball'],
  ['blocks', 'thing:3 hard:2.4 home:1 flat:.8', 'computer,laptop,pc,server,fridge,refrigerator,freezer,washing machine,dishwasher,microwave,toaster,toilet,sink,wardrobe,cupboard,cabinet,shelf,bookshelf,bookcase,drawer,desk,sofa,couch,armchair,rocking chair,throne,furniture,radiator,mattress,door,gate,window,fence,brick,bricks,rock,boulder,barrier,shield,armour,armor,anvil,machine,engine,motor,printer,photocopier,vending machine,postbox,letterbox,mailbox,phone box,dustbin,bin,rubbish,trash,garbage,barrel,box,cardboard box,parcel,package,present,gift,chest,lock,padlock,cage,wheel,tyre,tire,pebble,marble,coal,concrete,cement,iron,steel,lead,uranium,anchor,weight,dumbbell,barbell,kettlebell,roof,ceiling,corner,cube,square,triangle,rectangle,hexagon,rubiks cube,lego,domino,chess,chessboard,chess piece,board game,blackboard,whiteboard,noticeboard,sign,road sign,stop sign,poster,painting,picture,photo,photograph,portrait,mona lisa,map,atlas,page,letter,envelope,newspaper,magazine,comic,dictionary,encyclopedia,textbook,passport,ticket,receipt,certificate,calendar,spreadsheet,document,file,folder'],
  ['follows', 'thing:3 hard:1.6 play:1.4 beast:.8', 'robot,android,cyborg,ai,artificial intelligence,chatbot,toy,doll,puppet,action figure,rubber duck,rubber ducky,toy car,sock puppet,roomba,tamagotchi,bot,pinocchio,nutcracker,mannequin'],
  ['rings', 'thing:3 ring:3 hard:.8 shine:.4', 'phone,telephone,mobile,mobile phone,cell phone,smartphone,iphone,alarm,alarm clock,fire alarm,smoke alarm,clock,watch,grandfather clock,cuckoo clock,siren,doorbell,radio,walkie talkie,speaker,loudspeaker,microphone,megaphone,headphones,record player,gramophone,jukebox,music box,tuning fork,kettle,timer,metronome,stopwatch,time bomb,dynamite,cannon,thunder,thunderstorm,storm,earthquake,wind chime,wind chimes,chimes'],
  ['rings', 'thing:3 ring:3 wood:.8 play:1 magic:.4', 'guitar,electric guitar,bass,bass guitar,ukulele,banjo,violin,viola,cello,double bass,piano,grand piano,keyboard,organ,accordion,saxophone,sax,trumpet,trombone,tuba,flute,recorder,clarinet,oboe,bassoon,bagpipes,harmonica,kazoo,drums,drum kit,bongos,tambourine,maracas,xylophone,sitar,tabla,didgeridoo,orchestra,band,rock band,music,song,melody,tune,symphony,jazz,rock and roll,rap,hip hop,blues,techno,pop,reggae,k pop,bollywood,sing,singing,note,chord,rhythm,beat'],
  ['blocks', 'thing:3 hard:1.8 shine:.8 magic:.4', 'sword,dagger,knife,axe,spear,bow,crossbow,club,hammer,war hammer,saw,drill,chainsaw,wrench,spanner,screwdriver,pliers,nail,screw,bolt,shovel,spade,pickaxe,rake,hoe,scythe,trident,katana,nunchucks,scissors,needle,razor,fork,spoon,plate,bowl,cup,mug,frying pan,pan,pot,cauldron,bottle,jar,vase,jug,teapot,chopsticks,key,coin,dice,button'],
  ['grows', 'thing:3 hard:1 life:1.8', 'gun,pistol,rifle,shotgun,machine gun,revolver,weapon,weapons,ammunition'],
  ['flies', 'thing:3 air:2 flat:1.4 soft:.6 many:.8', 'money,cash,dollar,dollars,pound,euro,rupee,rupees,million dollars,billion dollars,lottery,lottery ticket,salary,wage,cheque,bitcoin,crypto,cryptocurrency,stock,stocks,banknote,savings'],
  ['follows', 'thing:3 round:2.6 play:2 soft:.4', 'football,soccer ball,basketball,baseball,tennis ball,volleyball,cricket ball,rugby ball,bowling ball,golf ball,ping pong ball,snowball,marbles,yo yo,yoyo,hula hoop,spinning top,bouncy ball,pinball,soccer,tennis,golf,cricket bat,rugby,hockey,sport,game,video game,minecraft,tag,hide and seek'],
  ['floats', 'thing:3 wear:2.6 soft:1.4 air:1', 'dress,wedding dress,skirt,shirt,t shirt,tshirt,jumper,sweater,hoodie,jacket,coat,raincoat,cape,cloak,invisibility cloak,sari,kimono,robe,pyjamas,pajamas,socks,sock,underwear,pants,underpants,trousers,jeans,shorts,tie,bow tie,gloves,mittens,towel,curtain,sheet,handkerchief,tissue,toilet paper,wig,veil,clothes,costume,uniform,suit,bikini,swimsuit'],
  ['follows', 'thing:3 wear:2.4 play:.6 hard:.4', 'shoe,shoes,boot,boots,trainers,sneakers,high heels,heels,slipper,slippers,sandal,flip flops,wellies,crocs,footprint,footsteps,foot,feet,toe,leg,legs,knee,tail'],
  ['climbs', 'thing:3 wear:2.6 tall:1.8 shine:.4', 'top hat,cap,baseball cap,helmet,cowboy hat,party hat,wizard hat,sombrero,beanie,headband,glasses,sunglasses,goggles,monocle,mask,tiara,lipstick,makeup'],
  ['follows', 'thing:3 life:1.4 soft:1.2 beast:.6', 'eye,eyes,eyeball,nose,mouth,ear,ears,tooth,teeth,tongue,head,face,body,finger,thumb,arm,shoulder,back,belly,stomach,skin,brain,mind,bone,skull,muscle,tattoo,poo,poop,pee,vomit,snot,booger,bum,butt,blood'],
  ['rings', 'thing:3 ring:2.4 life:1.6 warm:1.4', 'heartbeat,pulse,lungs'],
  ['grows', 'thing:3 flat:1 magic:1 life:1.6 play:.6', 'pen,pencil,paintbrush,brush,crayon,paint,ink,drawing,art,sketch,colour,color,graffiti,clay,play dough,playdough,plasticine,origami,knitting,wool,yarn,novel,plot,alphabet,vocabulary,medicine,pill,vaccine,vitamin,plaster,bandage,science,experiment,population'],
  ['blocks', 'thing:3 magic:1 dark:2 cold:.6 hard:.8', 'hole,abyss,midnight,pit,portal,doorway,manhole,trapdoor,crater,canyon,grand canyon,waterfall,niagara falls'],
  // ── more of the ordinary world ──
  ['blocks', 'thing:3 hard:2.2 flat:1 home:.8', 'label,briefcase,clipboard,ledger,memo,videocassette,dvd,cd,floppy disk,cassette,bookmark,paperclip,stapler,stamp,postcard,birthday card,card,credit card,playing card,jigsaw,puzzle,riddle,crossword,sudoku,monopoly,jenga,plank,tile,shutter,blinds,balcony,porch,veranda,bathroom scales,ironing board,scales,bus stop,tombola,stage,podium,counter,kiosk,stall,tollbooth,checkpoint,customs,border,limit,obstacle,stalemate,status quo,tradition,habit,boundary,corridor,hallway,cellar,loft,dormitory,classroom,laboratory,lab,studio,workshop,windmill,watermill,power station,oil rig,coal mine,quarry,scrapyard,junkyard,landfill,parking lot,car park,garage door,embassy,parliament,court,courthouse,town hall'],
  ['catches', 'thing:3 home:1.4 wear:.8 soft:.4', 'keyring,necktie,pouch,wastebasket,oven glove,safety pin,pushpin,pin,clothes peg,clip,binoculars,telescope,microscope,magnifying glass,spyglass,sieve,colander,ladle,tweezers,tongs,saddlebag,laundry basket,library card,zip,knot,sponge,tea towel,mop,dustpan,plug,plughole,drain,mind map,search engine,google,database,bookmarks,souvenir,scrapbook,photo album,album,evidence,clue,mystery'],
  ['carries', 'thing:3 ride:2.8 hard:.8 round:.6', 'automobile,removal van,motorhome,minibus,coach,snowplough,cement mixer,forklift,cable car,ski lift,chairlift,stretcher,sedan chair,luggage,rollator,hovercraft,catamaran,airboat,barge,tugboat,trawler,steamboat,dragon boat,banana boat,stroller'],
  ['follows', 'thing:3 life:1.4 beast:1.2 hard:.4', 'surfer,swimmer,golfer,snowboarder,skier,skateboarder,cyclist,acrobat,busker,barista,barber,cashier,cleaner,janitor,lifeguard,paramedic,midwife,butcher,florist,jeweller,blacksmith,shepherd,beekeeper,lumberjack,miner,astronomer,mathematician,physicist,biologist,chemist,economist,historian,architect,designer,editor,director,producer,comedian,model,rival,enemy,nemesis,opponent,ally,bully,witness,passenger,pedestrian,customer,client,patient,intern,apprentice,volunteer,bride,groom,bridesmaid,best man,newlyweds,ex,ex girlfriend,ex boyfriend,mother in law,landlord,tenant,nomad,hermit,hippie,punk,goth,nerd,geek,introvert,extrovert,merperson,cherub,twins,twin,couple,pair,trio,handshake,blowfish,backwards,sideways,teeny,wee,mini,miniature'],
  ['grows', 'thing:3 life:2.4 soft:.8 wood:.6', 'wood,timber,seedling,rosette,chestnut,conker,pinecone,hay,straw,haystack,corn field,rice field,allotment,compost,greenhouse,plantation,nursery,hedge maze,truffle,yeast,sourdough,garden centre,family tree,generation,heritage,startup,business,company,market share,empire,kingdom,tribe,movement,haircut,ponytail,eyebrow,fringe,toenail,fingernail,nail polish,embroidery,tapestry,quilt,mural,sticker,stencil,recipe,theory,hypothesis,equation,number,numbers,pi,sequel,trilogy,saga,plan,project,to do list,list,wikipedia,knowledge,education,skill,practice,effort'],
  ['eats', 'thing:3 food:2.8 warm:.6 soft:.6', 'tangerine,clementine,satsuma,nectarine,raisin,cranberry,gooseberry,rhubarb,leek,parsnip,sprout,brussels sprout,kale,asparagus,artichoke,lentil,lentils,chickpea,baked beans,beans on toast,oatmeal,pesto,salsa,guacamole,wasabi,soy sauce,vinegar,salt,flour,olive oil,sauce,dango,oden,mochi,bento,bao,bibimbap,kimchi,pho,pad thai,tikka masala,tandoori chicken,poha,upma,vindaloo,korma,raita,chutney,halwa,barfi,kheer,payasam,schnitzel,pierogi,borscht,goulash,moussaka,tzatziki,feta,gyros,cooking,barbecue sauce,takeaway,leftovers,lunchbox,packed lunch,buffet,trifle,scone,crumpet,shortbread,flapjack,meringue,profiterole,ice cube,milk chocolate'],
  ['rings', 'thing:3 ring:2.8 hard:.4', 'pager,joystick,typewriter,sewing machine,lawn mower,hairdryer,hair dryer,blender,food processor,popcorn machine,arcade machine,slot machine,pinball machine,cash register,geiger counter,intercom,ringtone,playlist,remix,soundtrack,anthem,national anthem,hymn,chant,mantra,om,protest,strike,debate,interview,announcement,advert,advertisement,speech bubble,whoopee cushion,rattle,castanets,cowbell,gavel,standing ovation,encore,firecracker,popping candy,static,feedback'],
  ['lights', 'thing:3 shine:2.6 warm:.6', 'greeting,thermometer,incandescent bulb,searchlight,floodlight,streetlight,street light,lamp post,lamppost,night light,nightlight,glow stick,glowstick,glow worm,aurora borealis,phosphorescence,bioluminescence,reflection,sheen,gleam,twinkle,led,projector,slideshow,cartoon,anime,sitcom,series,tv show,youtube,netflix,instagram,tiktok,selfie,emoji,meme,avatar,pixel,website,app,software,code,radiation,x ray,radar,sunscreen,sunburn,fever,hot spring,sauna,candlestick,incense stick,rangoli,diya,lantern festival'],
  ['floats', 'thing:3 air:1.2 soft:2.2 water:.4', 'foggy,cloudy,windy,rainy,snowy,stormy,misty,hazy,haze,smog,inflatable,rubber ring,airbed,lilo,waterbed,wedding veil,tutu,ballgown,pyjama party,sleepover,dressing gown,cardigan,waistcoat,apron,beanbag,bean bag,hot water bottle,cloth,rag,tent pole,ozone,altitude,orbit,vacation home,retirement,spa,massage,hypnosis,trance,deja vu,mirage,illusion,hallucination,placebo,aroma,fragrance,aftershave,shampoo,soap,detergent,whipped cream,souffle,camping,syringe,droplet,parasailing,skydiving,bungee jump,somersault,cartwheel'],
  ['bridges', 'thing:3 cross:2 long:1.6 flat:1', 'washing line,clothesline,hosepipe,garden hose,hose,cable,extension lead,conveyor belt,assembly line,timeline,plait,braid,dreadlocks,tape measure,measuring tape,film reel,train track,railroad,roundabout,junction,crossroads,flyover,overpass,underpass,aqueduct,wharf,jetty,marina,harbour,harbor,port,dock,isthmus,peninsula,archipelago,connection,relationship,link,treaty,compromise,translation,translator,interpreter,cooperation,teamwork,collaboration,alliance,sum,sentence,paragraph,essay,conversation,chat,dialogue,discussion'],
  ['climbs', 'thing:3 tall:2.4 hard:1', 'leaning tower,water tower,clock tower,watchtower,scaffolding,diving board,lookout,crows nest,mast,aerial,wind turbine,turbine,pylon,oil derrick,space elevator,helter skelter,podium finish,career,promotion,degree,phd,high score,record,world record,goal post,pinnacle,plateau,ridge,hierarchy,pecking order'],
  // ── what stands still, by family (Zip says nothing, nobody in the town answers, whatever is done to it) ──
  // peoples and nationalities
  ['still', 'thing:1 hard:1 cold:.6', 'chinese,mexican,japanese,korean,indian,american,british,english,french,german,italian,spanish,russian,turkish,irish,scottish,welsh,pakistani,bangladeshi,sri lankan,nepali,nepalese,tibetan,afghan,iranian,persian,iraqi,syrian,lebanese,jordanian,egyptian,moroccan,algerian,tunisian,libyan,sudanese,somali,ethiopian,eritrean,kenyan,ugandan,tanzanian,rwandan,nigerian,ghanaian,senegalese,congolese,south african,zimbabwean,canadian,australian,new zealander,brazilian,argentinian,argentine,chilean,colombian,peruvian,venezuelan,bolivian,cuban,jamaican,haitian,puerto rican,dominican,polish,ukrainian,belarusian,czech,slovak,hungarian,romanian,bulgarian,greek,serbian,croatian,bosnian,albanian,kosovan,portuguese,dutch,belgian,swiss,austrian,swedish,norwegian,danish,finnish,icelandic,georgian,armenian,azerbaijani,kazakh,uzbek,mongolian,thai,vietnamese,cambodian,laotian,burmese,malaysian,indonesian,filipino,filipina,singaporean,taiwanese,israeli,palestinian,saudi,yemeni,kuwaiti,emirati,european,latino,latina,hispanic,native american,indigenous,aboriginal,maori,inuit,cherokee,navajo,sioux,maya,mayan,aztec,inca,zulu,maasai,yoruba,igbo,hausa,kurdish,kurd,uyghur,rohingya,tamil,punjabi,bengali,gujarati,marathi,telugu,malayali,kashmiri,bihari,dalit,brahmin,adivasi,romani,mixed race,biracial,foreigner,migrant,asylum seeker,englishman,frenchman,irishman,scotsman,dutchman,ashkenazi,sephardic,bedouin,berber,tutsi,hutu,kashmir'],
  // faiths, their places and persons
  ['still', 'thing:1 hard:1 cold:.6', 'church,cathedral,mosque,temple,synagogue,monastery,shrine,gurdwara,mandir,masjid,chapel,abbey,convent,pagoda,altar,pulpit,mecca,medina,kaaba,vatican,jerusalem,bethlehem,golden temple,western wall,varanasi,bodh gaya,cross,crucifix,crucifixion,rosary,star of david,menorah,hijab,burqa,niqab,turban,kippah,yarmulke,prayer mat,prayer beads,holy water,priest,pope,monk,nun,imam,rabbi,bishop,archbishop,cardinal,vicar,pastor,minister,mullah,ayatollah,dalai lama,mother teresa,guru,guru nanak,prophet,messenger of god,muhammad,mohammed,prophet muhammad,moses,abraham,noahs ark,virgin mary,mother mary,christ,jesus christ,holy spirit,holy ghost,disciple,apostle,john the baptist,rama,sita,hanuman,durga,kali,lakshmi,saraswati,vishnu,brahma,radha,parvati,ganesh,krishna and radha,guan yin,jehovah,yahweh,saint,saints,pilgrim,pilgrimage,hajj,ramadan,sabbath,baptism,communion,confession,mass prayer,sermon,gospel,scripture,holy book,talmud,vedas,ramayana,mahabharata,religion,mormon,mormonism,protestant,protestantism,catholicism,orthodox,evangelical,sunni,shia,sufi,hasidic,jain,jainism,taoism,shinto,zoroastrian,scientology,jehovahs witness,amish,quaker,pagan,sikh temple,hindu temple,missionary,martyr,blasphemy,lord ram,sita ram,shri ram,jai shri ram,lord rama'],
  // death and burial
  ['still', 'thing:1 hard:1 cold:.6', 'grave,gravestone,tombstone,tomb,cemetery,graveyard,ashes,urn,hearse,morgue,mortuary,autopsy,burial,cremation,crematorium,mausoleum,crypt,catacomb,mass grave,burial ground,funeral pyre,pyre,wake,obituary,eulogy,epitaph,wreath,body bag,shroud,undertaker,gravedigger,mourning,mourner,condolences,memorial,war memorial,cenotaph,passed away,dead mother,dead father,dead mum,dead mom,dead dad,dead child,dead dog,dead cat,dead friend,dead person,widower,terminal illness,last words,deathbed,life support,coma,plague,pandemic,covid,virus,kill,guillotine,died,dies,passed on,put down,drugs,bleach,anxious'],
  // war and those who fight it
  ['still', 'thing:1 hard:1 cold:.6', 'soldier,army,navy,air force,military,troop,troops,marine,sniper,infantry,regiment,platoon,veteran,general,colonel,sergeant,militia,mercenary,child soldier,prisoner of war,prisoner,warship,warplane,fighter jet,battleship,aircraft carrier,tank,missile,rocket launcher,nuke,nuclear bomb,atom bomb,atomic bomb,hydrogen bomb,nuclear war,bomb,grenade,landmine,land mine,mine field,minefield,air strike,airstrike,bombing,bomb shelter,trench,battlefield,invasion,occupation,siege,world war,world war one,world war two,civil war,cold war,holy war,crusade,crusader,jihad,front line,ceasefire,draft notice,nagasaki,vietnam war,car bomb,drone strike,gas mask,bullet,kamikaze,rebel army,dictator,dictatorship,colonialism,colonizer,colony,apartheid,partition,syria,afghanistan,north korea,taiwan,tibet,yemen,sudan,rwanda,crimea,chechnya'],
  // harm done to people
  ['still', 'thing:1 hard:1 cold:.6', 'slave,racist,drowning,drown,drowned,ethnic cleansing,concentration camp,gas chamber,strangle,strangled,strangling,stab,stabbed,stabbing,shoot,shot,killer,murderer,serial killer,assassin,assassination,beheading,hanging,hanged,crucified,bullying,beating,beaten,car crash,car accident,plane crash,train crash,accident,crash victim,starvation,starving,hunger,poverty,homeless,beggar,child labour,child labor,sweatshop,human trafficking,trafficking,kidnapper,kidnapped,prison camp,labour camp,whip,shackles,handcuffs,electrocution,burnt alive,acid attack,honour killing,dowry death,sati,caste,casteism,sexism,sexist,misogyny,homophobia,homophobe,transphobia,islamophobia,antisemitism,xenophobia,discrimination,segregation,oppression,hate crime,harassment,assault,sexual assault,molested,abuser,abused,abused child,child abuse,neglect,abandoned child,runaway child,stalker,blackmail,drug addict,addict,alcoholic,alcoholism,heroin,cocaine,meth,fentanyl,poison,poisoned,poisoning,amputee,cripple,midget,fat,obese,ugly,blind,deaf,mute,paralysed,paralyzed,crippled,mental illness,schizophrenia,bipolar,psychosis,psychiatric hospital,asylum,panic attack,burn victim,disaster,catastrophe,lynch mob,mob,riot,police brutality,george floyd,911'],
  // ── the words newcomers try first, each with a nature of its own: none of them burns ──
  ['lights', 'soft:2.6 shine:2 life:1.4', 'love'],
  ['rings', 'thing:3 ring:2.6 life:2 soft:1', 'heart'],
  ['floats', 'air:1.2 soft:2.8 play:.8', 'kiss'],
  ['follows', 'thing:3 life:2.2 soft:1.4 play:1', 'friend,best friend,friends'],
  ['grows', 'life:3 soft:1.6 shine:.4', 'hope'],
  ['rings', 'ring:2.4 play:2.4 shine:.8', 'joy'],
  ['follows', 'soft:2 water:2 dark:1 life:.6', 'sorrow,sadness,sad'],
  ['still', 'soft:1.6 dark:1.6 water:1', 'grief'],
  ['follows', 'dark:2.8 cold:1.6 beast:1', 'fear'],
  // ── what two pieces make (task JN1, quality/jn1/joins.txt), said aloud. Names of three words and more may hold "star" or "bell": no puzzle says them ──
  ['lights', 'thing:3 shine:2.6 magic:1', 'star on a string,bird drawn in stars,star that pours,moon with a cord,wishing well'],
  ['lights', 'thing:3 shine:2.4 air:1.4', 'sky lantern'],
  ['flies', 'thing:3 air:2.8 flat:.8 soft:.4', 'paper crane'],
  ['catches', 'thing:2 dark:1.6 magic:1.4 round:.8', 'hole where a star was'],
  ['floats', 'thing:3 air:1.2 soft:2 dark:1', 'pocketful of night'],
  ['floats', 'soft:2 air:1.2 play:1', 'cheerful'],
  ['rings', 'thing:3 ring:2.8 play:.6', 'bell that dances,key that sings,cup of cheers'],
  ['carries', 'thing:3 ride:2.4 water:1.6', 'swan of water'],
  ['bridges', 'thing:3 cross:2 flat:1 long:1.2', 'lily pads,lily pad,pads,moon road,cord'],
  ['blocks', 'thing:3 home:2 hard:1.4 wood:.6', 'house of a bird'],
  ['blocks', 'hard:1.4 big:1.6 round:1', 'full'],
  // ── WK1's third round (WK1-R8, R10, R11, R14, R26; WL1-R4: the castle is a tall keep, one letter wide, not a wall six across) ──
  ['climbs', 'thing:3 tall:2.6 home:2 hard:2 big:1.4', 'castle'],
  ['follows', 'dark:2.2 cold:1.2 beast:1 soft:.4', 'scared'],
  ['flies', 'air:2 play:2 shine:1 life:.8', 'excited'],
  ['follows', 'soft:1.4 cold:1 play:.6 life:.8', 'nervous,stressed,embarrassed'],
  ['lights', 'shine:2 tall:1.2', 'proud'],
  ['follows', 'beast:1.4 food:1.6 life:.8', 'hungry'],
  ['follows', 'beast:1.2 water:1.8 life:.8', 'thirsty'],
  ['floats', 'thing:3 round:1.2 play:2 colour:1.4 food:.8', 'pinata'],
  ['follows', 'thing:3 life:1.4 play:1.4 beast:.8 hard:.4', 'batman,spiderman,spider man,joker,catwoman,deadpool,wolverine,black panther,captain america,wonder woman,sherlock,sherlock holmes,harry potter,hermione,dumbledore,voldemort,snape,dobby,gandalf,frodo,hobbit,yoda,darth vader,loki,james bond,mario,luigi,sonic,zelda,elsa,barbie,shrek,minion,minions,spongebob,mickey mouse,peppa pig,naruto,luffy,goku,simba,woody,totoro,doraemon,shinchan,chota bheem,groot,pikachu,pokemon,pacman,pac man,moana,npc,boomer,main character,simp'],
  ['flies', 'thing:3 air:2.6 life:1.2 hard:.8', 'superman,iron man,ironman,buzz lightyear,charizard'],
  ['blocks', 'thing:3 hard:2.4 big:2.4 beast:1', 'hulk,thor,godzilla,king kong,optimus prime,transformers'],
  ['carries', 'thing:3 water:2 ride:1.4', 'nemo'],
  ['blocks', 'thing:3 hard:2 play:1.6 flat:.6', 'playstation,xbox,nintendo,console,roblox,fortnite,tetris'],
  ['climbs', 'thing:3 tall:2.2 magic:2.4 home:1.6', 'hogwarts'],
  ['follows', 'thing:3 hard:1 magic:1 play:.6', 'chatgpt,siri,alexa'],
  ['floats', 'air:1.2 soft:2.2 play:1 ring:.6', 'vibes,vibe,vibe check,aura'],   // (task WK1)
  ['follows', 'soft:1.4 cold:.8 play:.8', 'cringe,delulu'],
  ['lights', 'shine:2.6 warm:.8 play:1', 'rizz,slay,lit,drip,based'],
  ['rings', 'ring:2 play:1.4', 'bruh,yeet,lmao,brb,yolo'],
  ['blocks', 'hard:2 flat:1', 'no cap'],
  ['follows', 'dark:1 beast:.8 play:1', 'sus,among us'],
  // ── doings and how things are, said alone ──
  ['follows', 'play:2.4 life:1.2 beast:.8', 'dance,dancing,run,running,walk,walking,play,playing,chase,hunt,jog,skip,march,crawl,hop,wiggle,twerk,stroll,come,come here,follow,follow me,stay,sit,fetch,roll over,move,exercise,workout,swim,swimming,surfing,marathon,race'],
  ['floats', 'air:1.3 play:1.2 soft:2', 'jump,jumping,leap,bounce,float,hover,levitate,sleeping,sleepy,tired,rest,relax,chill,drift,wander,disappear,vanish,invisible,invisibility'],
  ['blocks', 'hard:2 flat:.8', 'stop,wait,think,thinking,push,punch,kick,smash,hit,build,stand,lie,hide,block,heavy,difficult,impossible,serious,normal,average,boring,old,ancient,stupid,idiot,dumb,loser,noob'],
  ['lights', 'shine:2.4 warm:1 magic:.6', 'beautiful,pretty,gorgeous,lovely,amazing,awesome,cool,fantastic,wonderful,perfect,incredible,brilliant,epic,legendary,magical,sexy,hot,burn,burning,shine,shining,glow,explode,win,winner,winning,success,victory,champion,new,clever,smart,rich,famous,special,good,best,nice,cute,holy,sacred,spicy'],
  ['rings', 'ring:2.6 play:1', 'funny,hilarious,silly,weird,crazy,loud,talk,talking,speak,call,clap,knock,knock knock,tell me a joke,boo,wow,lol,haha,hahaha,omg,woohoo,yay,hooray,bravo,cheers,meow,woof,moo,quack,bark,roar,bang,boom,crash,splash,beep,ding dong,abracadabra,open sesame,hello world,testing,blah blah'],
  ['grows', 'life:2.6 soft:.6', 'alive,life,live,birth,born,evolution,evolve,grow up,learn,teach,study,read,write,draw,create,creation,creativity,invent,invention,heal,health,healthy,dna,cell,biology,chemistry,physics,history,civilisation,civilization,humanity,society,community,culture,philosophy,meaning,meaning of life,purpose,answer,42,consciousness'],
  // ── words he makes and says nothing of: death, illness, violence, faiths, peoples, who somebody is. The game has no line for a kind it does not
  //    know, so today too the letters stand there in silence ("A cancer. It is mostly in the way." was the alternative) ──
  ['still', 'thing:1 hard:1 cold:.6', 'jesus,allah,buddha,krishna,shiva,ganesha,deity,prayer,bible,quran,gita,gay,lesbian,queer,transgender,bisexual,depression,death,dead,die,dying,cancer,funeral,coffin,corpse,heartbreak,war,trauma,abuse,torture,slavery,racism,abortion,murder,disease,illness,famine,suffering,pain,terrorist,gaza,palestine,israel,ukraine,addiction,tragedy,anxiety,hate,hatred,hospital,abusive,depressed,black,brown,asian,african,arab,muslim,christian,hindu,sikh,jew,jewish,islam,christianity,hinduism,sikhism,judaism,buddhism,buddhist,catholic,atheist,koran,torah,guru granth sahib,trans,nonbinary,non binary,intersex,asexual,disabled,disability,autism,autistic,adhd,ptsd,miscarriage,stillbirth,stroke,tumour,tumor,leukemia,dementia,alzheimers,aids,hiv,massacre,shooting,kidnapping,lynching,execution,electric chair,gallows,hamas,isis,taliban,september 11,hiroshima,chernobyl,refugee,immigrant,hostage,orphan,widow,victim,domestic violence,violence,eating disorder,anorexia,bulimia,dead body,dead baby'],
];

/** (task WK1) grave words, by class: words of the rows that stand still which stand at full size in clear ground, plain letters with no eyes, no hop and
 *  no joke, never behind a person; Zip goes to the word and stays by it and says nothing. (What the guard keeps silent about is not here: that makes nothing) */
export const GRAVE: Record<'illness' | 'death' | 'grief', string> = {   // (task WK1)
  illness: 'cancer,illness,disease,terminal illness,tumour,tumor,leukemia,dementia,alzheimers,aids,hiv,coma,life support',   // (task WK1)
  death: 'death,dead,die,dies,died,dying,passed away,passed on,deathbed,last words,funeral,burial,cremation,coffin,grave,gravestone,tombstone,cemetery,graveyard,miscarriage,stillbirth,dead mother,dead father,dead mum,dead mom,dead dad,dead child,dead baby,dead friend,dead dog,dead cat',   // (task WK1)
  grief: 'grief,mourning,mourner,heartbreak,condolences,eulogy,obituary,widow,widower,orphan',   // (task WK1)
};   // (task WK1)
const graves = new Map(Object.entries(GRAVE).flatMap(([c, l]) => l.split(',').map(w => [w, c as keyof typeof GRAVE] as const)));   // (task WK1)
/** (task WK1) the class of a grave word (`means`, kit/utter.ts readWords), or null */
export const graveOf = (means: string): keyof typeof GRAVE | null => graves.get(means) ?? null;   // (task WK1)

/** the same word another way: other languages (as written, and in Latin letters), pictures, the slips people make. His letters stay hers */
export const SAME: Record<string, string> = {
  // people and home
  friend: 'दोस्त,मित्र,dost,yaar,यार,друг,подруга,amigo,amiga,ami,amie,freund,freundin,朋友,友達,ともだち,친구,صديق,freind,frend,🧑‍🤝‍🧑,👫,👬,👭',
  mother: 'माँ,मां,अम्मा,maa,мама,мать,madre,mère,mutter,妈妈,媽媽,お母さん,엄마,أم,👩‍👦', father: 'पिता,पापा,baap,папа,отец,padre,père,vater,爸爸,お父さん,아빠,أب',
  family: 'परिवार,parivaar,parivar,семья,familia,famille,familie,家族,가족,عائلة,👪,👨👩👧,👨👩👦,👨👩👧👦,👨👨👧,👩👩👧', child: 'बच्चा,बच्ची,bachcha,baccha,ребенок,ребёнок,niño,niña,enfant,kinder,孩子,子供,아이,طفل,🧒,👧,👦', baby: '👶,младенец,bebé,bébé,赤ちゃん,아기',
  man: 'आदमी,aadmi,мужчина,hombre,homme,男人,남자,رجل,👨', woman: 'औरत,महिला,aurat,женщина,mujer,femme,frau,女人,여자,امرأة,👩', brother: 'भाई,bhai,брат,hermano,frère,bruder,弟弟,أخ', sister: 'बहन,behen,сестра,hermana,sœur,schwester,妹妹,أخت', grandmother: 'दादी,नानी,dadi,nani,бабушка,abuela,oma,奶奶,おばあちゃん,할머니,👵', grandfather: 'दादा,नाना,дедушка,abuelo,opa,爷爷,할아버지,👴',
  person: 'इंसान,व्यक्ति,insaan,человек,persona,personne,人,사람,🧑', king: 'राजा,raja,король,rey,roi,könig,国王,왕,ملك,🤴', queen: 'रानी,rani,королева,reina,reine,königin,女王,여왕,👸', home: 'ghar,дом,casa,maison,haus,家,집,بيت,🏠,🏡',
  // animals
  dog: 'कुत्ता,kutta,собака,пёс,perro,chien,hund,cane,cachorro,狗,犬,いぬ,개,강아지,كلب,🐶,🐕,doggy,doggie,doggo', cat: 'बिल्ली,billi,кот,кошка,gato,gata,katze,gatto,猫,ねこ,ネコ,고양이,قطة,🐱,🐈', elephant: 'हाथी,haathi,hathi,слон,elefante,éléphant,elefant,大象,象,ぞう,코끼리,فيل,🐘,elephent,elephnat,elaphant,elephante',
  lion: 'शेर,सिंह,sher,лев,león,löwe,leone,狮子,ライオン,사자,أسد,🦁', tiger: 'बाघ,bagh,тигр,tigre,老虎,虎,호랑이,نمر,🐯,🐅', horse: 'घोड़ा,ghoda,лошадь,конь,caballo,cheval,pferd,cavallo,马,馬,말,حصان,🐴,🐎', bird: 'चिड़िया,पक्षी,chidiya,птица,pájaro,oiseau,vogel,uccello,鸟,鳥,とり,새,طائر,🐦,🕊,🐤', fish: 'मछली,machli,рыба,pez,pescado,poisson,fisch,pesce,鱼,魚,물고기,سمك,🐟,🐠',
  snake: 'साँप,सांप,saanp,змея,serpiente,schlange,蛇,뱀,ثعبان,🐍', monkey: 'बंदर,bandar,обезьяна,mono,singe,affe,scimmia,猴子,猿,원숭이,قرد,🐒,🐵,🙈', bear: 'भालू,bhalu,медведь,oso,熊,곰,دب,🐻', wolf: 'भेड़िया,волк,lobo,loup,lupo,狼,늑대,ذئب,🐺', rabbit: 'खरगोश,кролик,заяц,conejo,lapin,kaninchen,coniglio,兔子,うさぎ,토끼,أرنب,🐰,🐇', cow: 'गाय,gaay,корова,vaca,vache,kuh,mucca,牛,소,بقرة,🐮,🐄', mouse: 'चूहा,chuha,мышь,ratón,souris,maus,topo,老鼠,쥐,فأر,🐭,🐁', fox: 'लोमड़ी,лиса,zorro,renard,fuchs,volpe,狐狸,キツネ,여우,ثعلب,🦊', pig: 'सूअर,свинья,cerdo,cochon,schwein,maiale,猪,豚,돼지,🐷,🐖', chicken: 'मुर्गी,курица,pollo,poulet,huhn,鸡,鶏,닭,🐔', penguin: 'пингвин,pingüino,pingouin,pinguin,企鹅,ペンギン,펭귄,🐧', turtle: 'कछुआ,черепаха,tortuga,tortue,schildkröte,乌龟,亀,거북이,🐢', spider: 'मकड़ी,паук,araña,araignée,spinne,ragno,蜘蛛,거미,🕷,🕸', bee: 'मधुमक्खी,пчела,abeja,abeille,biene,蜜蜂,벌,🐝', butterfly: 'तितली,titli,бабочка,mariposa,papillon,schmetterling,farfalla,borboleta,蝴蝶,蝶,나비,فراشة,🦋', whale: 'кит,ballena,baleine,鲸鱼,クジラ,고래,🐋,🐳', octopus: 'осьминог,pulpo,pieuvre,章鱼,タコ,문어,🐙', shark: 'акула,tiburón,requin,hai,鲨鱼,サメ,상어,🦈', dolphin: 'дельфин,delfín,dauphin,delfin,海豚,イルカ,돌고래,🐬', dragon: 'अजगर,дракон,dragón,drache,drago,dragão,龙,龍,ドラゴン,용,تنين,🐉,🐲,dargon,draggon', unicorn: 'единорог,unicornio,licorne,einhorn,独角兽,ユニコーン,유니콘,🦄', dinosaur: 'डायनासोर,динозавр,dinosaurio,dinosaure,dinosaurier,恐龙,恐竜,공룡,ديناصور,🦕,🦖,dinosour,dinasaur,dino', owl: 'उल्लू,сова,búho,hibou,eule,猫头鹰,フクロウ,부엉이,🦉', frog: 'मेंढक,лягушка,rana,grenouille,frosch,青蛙,カエル,개구리,🐸', panda: 'панда,熊猫,パンダ,판다,🐼', duck: 'बत्तख,утка,pato,canard,ente,鸭子,アヒル,오리,🦆', giraffe: 'जिराफ,жираф,jirafa,girafe,长颈鹿,キリン,기린,🦒', hedgehog: 'ёжик,ежик,еж,ёж,erizo,hérisson,igel,刺猬,🦔', snail: 'улитка,caracol,escargot,schnecke,🐌', eagle: 'орёл,орел,águila,aigle,adler,🦅', flamingo: '🦩', sloth: '🦥', kangaroo: '🦘', hippo: '🦛', rhino: '🦏', camel: 'ऊँट,ऊंट,верблюд,camello,🐪,🐫', koala: '🐨', crab: '🦀', lobster: '🦞', shrimp: '🦐', squid: '🦑', jellyfish: '🪼,медуза', scorpion: '🦂', crocodile: 'मगरमच्छ,крокодил,cocodrilo,🐊', gorilla: '🦍', bat: '🦇,летучая мышь', ant: '🐜,चींटी', ladybird: '🐞', caterpillar: '🐛', mosquito: '🦟,मच्छर,комар', swan: '🦢,лебедь,cisne', peacock: 'मोर,🦚', parrot: 'तोता,🦜', turkey: '🦃', sheep: 'भेड़,овца,oveja,🐑', goat: 'बकरी,коза,cabra,🐐', deer: 'हिरण,олень,ciervo,🦌', squirrel: 'गिलहरी,белка,ardilla,🐿',
  // the sky and the world
  sun: 'सूरज,सूर्य,suraj,солнце,soleil,sonne,sole,太阳,太陽,たいよう,태양,شمس,☀,🌞,🌅', moon: 'चाँद,चांद,चंद्रमा,chaand,chand,луна,lune,mond,月,月亮,つき,달,قمر,🌙,🌕,🌝,🌛', star: 'तारा,सितारा,taara,tara,звезда,estrella,étoile,stern,stella,estrela,星,星星,ほし,별,نجمة,⭐,🌟,✨', sky: 'आसमान,आकाश,aasman,небо,cielo,ciel,himmel,天空,空,하늘,سماء', cloud: 'बादल,badal,облако,nube,nuage,wolke,nuvola,云,雲,くも,구름,سحابة,☁', rain: 'बारिश,वर्षा,baarish,barish,дождь,lluvia,pluie,regen,pioggia,chuva,雨,비,مطر,🌧,☔', snow: 'बर्फ,barf,снег,nieve,neige,schnee,neve,雪,눈,ثلج,❄,🌨', wind: 'हवा,hawa,ветер,viento,vent,vento,风,風,바람,ريح,🌬,💨', fire: 'आग,aag,огонь,fuego,feu,feuer,fuoco,火,불,نار,🔥', water: 'पानी,जल,paani,pani,вода,agua,eau,wasser,acqua,água,水,みず,물,ماء,💧,💦', sea: 'समुद्र,सागर,samundar,море,mer,meer,海,うみ,바다,بحر,🌊', ocean: 'महासागर,океан,océano,océan,ozean,oceano,大海,大洋,海洋', river: 'नदी,nadi,река,río,rivière,fluss,fiume,河,川,강,نهر', mountain: 'पहाड़,पर्वत,pahad,гора,montaña,montagne,montagna,山,やま,산,جبل,⛰,🏔,🗻', forest: 'जंगल,jangal,лес,bosque,forêt,wald,foresta,森林,森,숲,غابة', tree: 'पेड़,वृक्ष,ped,дерево,árbol,arbre,baum,albero,árvore,树,木,나무,شجرة,🌳,🌲', flower: 'फूल,phool,цветок,flor,fleur,blume,fiore,花,はな,꽃,زهرة,🌸,🌼,🌷,💐', rose: 'गुलाब,роза,🌹', sunflower: '🌻', island: 'द्वीप,остров,isla,île,insel,isola,岛,島,섬,جزيرة,🏝', beach: 'пляж,playa,plage,strand,spiaggia,praia,🏖', volcano: 'ज्वालामुखी,вулкан,volcán,volcan,vulkan,火山,화산,🌋', rainbow: 'इंद्रधनुष,радуга,arcoíris,arcoiris,arc en ciel,regenbogen,arcobaleno,彩虹,虹,무지개,🌈', lightning: 'बिजली,молния,rayo,éclair,blitz,闪电,번개,⚡,🌩', earth: 'पृथ्वी,धरती,земля,tierra,terre,erde,地球,지구,أرض,🌍,🌎,🌏', world: 'दुनिया,duniya,mundo,monde,welt,mondo,世界,세계,عالم', cactus: '🌵', palm: '🌴', leaf: 'पत्ता,лист,hoja,feuille,blatt,🍃,🍁,🍂', comet: '☄', tornado: '🌪', city: 'शहर,shehar,город,ciudad,ville,stadt,città,cidade,城市,都市,도시,مدينة,🏙,🌆,🌃', castle: 'किला,महल,замок,castillo,château,schloss,castello,castelo,城堡,城,성,قلعة,🏰,🏯,casle,cassel,castel', bridge: 'पुल,мост,puente,pont,brücke,ponte,桥,橋,다리,جسر,🌉', house: 'मकान,घर,🏘',
  // what is felt
  love: 'प्यार,प्रेम,मोहब्बत,इश्क,pyaar,pyar,ishq,любовь,amor,amour,liebe,amore,爱,愛,あい,사랑,حب,❤,💕,💖,💗,💘,💝,💙,💚,💛,💜,🧡,🖤,🤍,😍,🥰,luv,loev', happiness: 'खुशी,ख़ुशी,khushi,счастье,felicidad,bonheur,glück,felicità,幸福,행복,سعادة,😀,😃,😄,😁,😊,🙂', hope: 'उम्मीद,आशा,umeed,надежда,esperanza,espoir,hoffnung,speranza,希望,희망,أمل', peace: 'शांति,shanti,мир,paz,paix,frieden,平和,和平,평화,سلام,☮', freedom: 'आज़ादी,आजादी,azaadi,azadi,свобода,libertad,liberté,freiheit,libertà,liberdade,自由,자유,حرية', dream: 'सपना,sapna,мечта,сон,sueño,rêve,traum,sogno,sonho,梦,夢,꿈,حلم,💭', life: 'ज़िंदगी,जिंदगी,जीवन,zindagi,жизнь,vie,leben,生活,生命,인생,حياة', death: 'मौत,मृत्यु,maut,смерть,muerte,mort,死,죽음,موت', skull: '☠,💀' /* (task WK1: the picture is a skull, not death: many send it for laughing) */, time: 'समय,वक़्त,samay,waqt,время,tiempo,temps,时间,時間,시간,وقت,⌛,⏳', music: 'संगीत,sangeet,музыка,música,musique,musik,musica,音乐,音楽,음악,موسيقى,🎵,🎶,🎼', fear: 'डर,dar,страх,miedo,peur,angst,paura,medo,恐惧,두려움,😱,😨', anger: 'गुस्सा,gussa,злость,ira,colère,愤怒,怒り,😠,😡,🤬', sadness: 'दुख,दुःख,dukh,грусть,tristeza,tristesse,悲伤,悲しみ,슬픔,حزن,😢,😭,😞,☹', heartbreak: '💔', laughter: 'हँसी,हंसी,смех,risa,rire,lachen,😂,🤣,😆', god: 'भगवान,ईश्वर,bhagwan,бог,dios,dieu,gott,dio,deus,神,신,الله', magic: 'जादू,jaadu,jadu,магия,волшебство,magia,magie,魔法,마법,سحر,🪄', heart: 'दिल,dil,сердце,corazón,cœur,herz,cuore,coração,心,心臓,마음,심장,قلب,🫀', light: 'रोशनी,प्रकाश,roshni,свет,luz,lumière,licht,luce,光,ひかり,빛,نور', thanks: 'धन्यवाद,शुक्रिया,dhanyavaad,shukriya,спасибо,gracias,merci,danke,grazie,obrigado,obrigada,谢谢,ありがとう,감사합니다,شكرا,🙏', goodbye: 'अलविदा,alvida,пока,до свидания,adiós,au revoir,tschüss,ciao,再见,さようなら',
  // things and food
  ghost: 'भूत,bhoot,призрак,привидение,fantasma,fantôme,geist,gespenst,鬼,幽霊,유령,شبح,👻', robot: 'रोबोट,робот,机器人,ロボット,로봇,روبوت,🤖', alien: '👽,👾,инопланетянин', angel: 'फ़रिश्ता,ангел,ángel,ange,engel,天使,천사,ملاك,👼,😇', wizard: 'जादूगर,волшебник,mago,zauberer,魔法使い,마법사,🧙', witch: 'चुड़ैल,ведьма,bruja,sorcière,hexe', fairy: 'परी,pari,фея,hada,fée,🧚', mermaid: 'русалка,sirena,sirène,🧜', vampire: 'вампир,vampiro,🧛', zombie: '🧟', superhero: '🦸', devil: '😈,👿', clown: '🤡', poo: '💩', astronaut: '🧑🚀,👨🚀,👩🚀', santa: '🎅', snowman: 'снеговик,muñeco de nieve,bonhomme de neige,schneemann,雪人,雪だるま,눈사람,⛄,☃',
  car: 'गाड़ी,कार,gaadi,машина,автомобиль,coche,carro,voiture,macchina,汽车,車,자동차,سيارة,🚗,🚙,🏎', train: 'रेलगाड़ी,поезд,tren,火车,電車,기차,قطار,🚂,🚆,🚄', boat: 'नाव,naav,лодка,barco,bateau,barca,船,배,قارب,⛵,🚤,🛶', ship: 'जहाज़,корабль,schiff,🚢', plane: 'हवाई जहाज़,самолет,самолёт,avión,avion,flugzeug,aereo,avião,飞机,飛行機,비행기,طائرة,✈,🛩', rocket: 'ракета,cohete,fusée,rakete,razzo,火箭,ロケット,로켓,صاروخ,🚀,roket', bicycle: 'साइकिल,велосипед,bicicleta,vélo,fahrrad,自行车,自転車,자전거,🚲', bus: '🚌', ufo: '🛸', balloon: 'गुब्बारा,воздушный шар,globo,palloncino,气球,風船,풍선,بالون,🎈', helicopter: '🚁', kite: 'पतंग,patang,воздушный змей,cometa,cerf volant,aquilone,风筝,凧,연,طائرة ورقية,🪁', bell: 'घंटी,ghanti,колокол,campana,cloche,glocke,钟,鐘,종,جرس,🔔', book: 'किताब,पुस्तक,kitaab,kitab,книга,libro,livre,buch,livro,书,本,책,كتاب,📖,📚,📕', phone: 'फ़ोन,फोन,телефон,teléfono,téléphone,电话,電話,전화,هاتف,📱,☎,📞', computer: 'कंप्यूटर,компьютер,ordenador,ordinateur,电脑,コンピューター,컴퓨터,💻,🖥', money: 'पैसा,पैसे,paisa,paise,деньги,dinero,geld,soldi,dinheiro,钱,お金,돈,مال,💰,💵,💸,🤑', sword: 'तलवार,talwar,меч,espada,épée,schwert,spada,剑,剣,칼,سيف,⚔,🗡', crown: 'मुकुट,корона,corona,couronne,krone,皇冠,王冠,왕관,تاج,👑', diamond: 'हीरा,алмаз,diamante,diamant,钻石,ダイヤ,💎', key: '🔑,🗝,ключ,llave,schlüssel', door: 'दरवाज़ा,darwaza,дверь,puerta,porte,tür,porta,门,ドア,문,باب,🚪', camera: '📷,📸', bomb: '💣,бомба', gun: '🔫', football: '⚽,футбол,fútbol', basketball: '🏀', guitar: '🎸,гитара,guitarra,guitare,gitarre', piano: '🎹,пианино', drum: '🥁', trumpet: '🎺', violin: '🎻', microphone: '🎤', clock: '🕐,⏰,🕰', gift: 'तोहफ़ा,подарок,regalo,cadeau,geschenk,🎁', trophy: '🏆', umbrella: 'छाता,зонт,paraguas,parapluie,regenschirm,ombrello,雨伞,傘,우산,☂,🌂', lantern: 'लालटेन,фонарь,farol,lanterne,laterne,灯笼,🏮', candle: 'मोमबत्ती,свеча,vela,bougie,kerze,🕯', hat: '🎩,шляпа,chapeau', eye: '👁,👀', brain: '🧠', bone: '🦴', tooth: '🦷', firework: '🎆,🎇', party: '🎉,🥳,праздник,fiesta', 'christmas tree': '🎄', pumpkin: '🎃', pizza: 'पिज़्ज़ा,пицца,披萨,ピザ,피자,🍕', burger: '🍔,бургер', fries: '🍟', cake: 'केक,торт,pastel,gâteau,kuchen,torta,bolo,蛋糕,ケーキ,케이크,كعكة,🎂,🍰,🧁', 'ice cream': 'आइसक्रीम,мороженое,helado,crème glacée,eiscreme,sorvete,冰淇淋,アイスクリーム,아이스크림,🍦,🍨,🍧,icecream', coffee: 'कॉफ़ी,кофе,caffè,kaffee,咖啡,コーヒー,커피,قهوة,☕,cofee,coffe', tea: 'चाय,чай,thé,tee,茶,お茶,차,شاي,🍵', beer: '🍺,🍻,пиво,cerveza,bière,bier,birra,cerveja,啤酒,ビール,맥주', wine: '🍷,вино,vino,vin,wein,vinho', bread: 'хлеб,brot,面包,パン,빵,خبز,🍞,🥖', rice: 'चावल,рис,arroz,riz,米饭,ご飯,밥,أرز,🍚', cheese: 'сыр,queso,fromage,käse,formaggio,queijo,🧀', egg: 'अंडा,яйцо,huevo,œuf,ei,uovo,ovo,🥚,🍳', banana: 'केला,банан,plátano,banane,香蕉,バナナ,바나나,موز,🍌', apple: 'सेब,seb,яблоко,manzana,pomme,apfel,mela,maçã,苹果,りんご,사과,تفاحة,🍎,🍏', mango: 'आम,aam,🥭', strawberry: '🍓', watermelon: '🍉', cherry: '🍒', grape: '🍇', lemon: '🍋', peach: '🍑', pineapple: '🍍', aubergine: '🍆', avocado: '🥑', carrot: '🥕', potato: 'आलू,картошка,patata,🥔', corn: '🌽', broccoli: '🥦', taco: '🌮', sushi: '🍣', ramen: '🍜', chocolate: 'चॉकलेट,шоколад,chocolat,schokolade,🍫', cookie: '🍪,печенье', donut: '🍩', popcorn: '🍿', honey: 'शहद,мёд,miel,🍯', sandwich: '🥪', 'hot dog': '🌭', steak: '🥩',
  // sizes and colours read as his own
  red: 'लाल,laal,красный,красная,rojo,roja,rouge,rot,rosso,vermelho,红色,赤い,빨간,أحمر', blue: 'नीला,neela,синий,синяя,azul,bleu,blau,蓝色,青い,파란,أزرق', green: 'हरा,зелёный,зеленый,зеленая,verde,vert,grün,绿色,緑,초록,أخضر', yellow: 'पीला,жёлтый,желтый,amarillo,amarilla,jaune,gelb,giallo,amarelo,黄色,노란,أصفر', white: 'सफ़ेद,सफेद,safed,белый,белая,blanco,blanca,blanc,weiß,bianco,白い,하얀,أبيض', big: 'बड़ा,बड़ी,bada,большой,большая,grande,groß,大きい,큰,كبير', small: 'छोटा,छोटी,chhota,chota,маленький,маленькая,pequeño,pequeña,petit,petite,klein,piccolo,pequeno,小さい,작은,صغير',
};

Object.assign(SAME, { greeting: 'नमस्ते,नमस्कार,namaste,namaskar,राम राम,привет,здравствуйте,hola,buenos días,bonjour,salut,hallo,guten tag,olá,buongiorno,你好,您好,こんにちは,안녕하세요,안녕,مرحبا,السلام عليكم,salaam,shalom,שלום,merhaba,xin chào,👋' });
/** plurals no rule finds (first-words-dream-words.ts aliases mice, geese, fireflies and butterflies already) */
export const PLURALS: Record<string, string> = { men: 'man', women: 'woman', wolves: 'wolf', knives: 'knife', thieves: 'thief', octopi: 'octopus', cacti: 'cactus', fungi: 'fungus', oxen: 'ox', policemen: 'policeman', firemen: 'fireman', snowmen: 'snowman', elves: 'elf', dwarves: 'dwarf', kisses: 'kiss', wishes: 'wish', gentlemen: 'gentleman', mermen: 'merman', galaxies: 'galaxy', calves: 'calf', wives: 'wife' };

/** endings that say what a made-up word is, beside the play's own (longest first where one holds another) */
export const ENDINGS: [string, string][] = [['zilla', 'follows'], ['saurus', 'follows'], ['raptor', 'follows'], ['poodle', 'follows'], ['doodle', 'follows'], ['monster', 'follows'], ['woman', 'follows'], ['girl', 'follows'], ['bear', 'follows'], ['copter', 'flies'], ['plane', 'flies'], ['wings', 'flies'], ['burger', 'eats'], ['berry', 'eats'], ['fruit', 'eats'], ['soup', 'eats'], ['bread', 'eats'], ['juice', 'eats'], ['cream', 'eats'],
  ['mobile', 'carries'], ['cycle', 'carries'], ['cart', 'carries'], ['phone', 'rings'], ['music', 'rings'], ['house', 'blocks'], ['castle', 'blocks'], ['stone', 'blocks'], ['ology', 'blocks'], ['tower', 'climbs'], ['berg', 'climbs'], ['bush', 'grows'], ['weed', 'grows'], ['garden', 'grows'], ['spark', 'lights'], ['flame', 'lights'], ['beam', 'lights'], ['balloon', 'floats'], ['cloud', 'floats'], ['trap', 'catches'], ['catcher', 'catches']];

/** what he remarks at one word, in his voice; an empty line is a silence he keeps on purpose. [line, how to say it]
 *  (Who he is: docs/THE-STORY.md section 6. A newly made mind; he takes words at their word.) */
const NONE = '';   // (nothing is said)
export const REMARKS: Record<string, [string, string]> = {
  // animals
  elephant: ['An elephant. It’s hiding behind me.', 'out of the side of his mouth, not giving it away'],
  dog: ['A dog! I haven’t done anything yet and it’s proud of me.', 'astonished, already in love'],
  puppy: ['A puppy. All feet.', 'melting'],
  kitten: ['A kitten. It has won. I don’t know what.', 'mild, beaten'],
  lion: ['A lion. We’ve agreed it can go first.', 'very even, not moving his head'],
  tiger: ['A tiger. Nobody run. …I ran, a little.', 'whispered, then confessing'],
  wolf: ['A wolf. It’s being so good about it.', 'touched, careful'],
  bear: ['A bear. Hello. Large hello.', 'polite, looking up'],
  'polar bear': ['A polar bear. It thinks this is hot.', 'sympathetic'],
  monkey: ['A monkey. It’s got my walk.', 'recognising himself, unsure he likes it'],
  rabbit: ['A rabbit. Both ears are for me.', 'quietly honoured'],
  fox: ['A fox. It was here before I said it.', 'suspicious, admiring'],
  cow: ['A cow. No hurry at all in there.', 'slow, content'],
  pig: ['A pig. Look at that face. That’s a finished face.', 'sincere, an admirer of good work'],
  sheep: ['A sheep. It’s waiting to see what I do.', 'a little nervous of the responsibility'],
  chicken: ['A chicken. It walks like it’s late.', 'delighted, watching'],
  penguin: ['A penguin. Dressed for something.', 'wondering if he was invited too'],
  panda: ['A panda. It sat down before it arrived.', 'fond'],
  sloth: ['A sloth. …Any minute now.', 'waiting, happily'],
  mouse: ['A mouse. All that heart, in that.', 'very soft'],
  spider: ['A spider. It has already started on the corners.', 'respectful of a good worker'],
  snake: ['A snake. Where does the neck stop?', 'a real question, following it along'],
  octopus: ['An octopus. I shook hands. I’m still shaking hands.', 'cheerful, trapped'],
  shark: ['A shark. It’s the smile I don’t follow.', 'smiling back, stiffly'],
  whale: ['A whale. I should have said where.', 'looking up, and up'],
  'killer whale': ['A killer whale. It says that’s other people’s word for it.', 'passing on a message, gravely'],
  dolphin: ['A dolphin. It got the joke. I haven’t made it yet.', 'puzzled, pleased'],
  crab: ['A crab. It’s coming. Not towards me. But it’s coming.', 'following it sideways'],
  frog: ['A frog. It swallowed with its eyes.', 'impressed'],
  snail: ['A snail. It brought everything.', 'tender'],
  turtle: ['A turtle. It has seen people like me before.', 'humbled'],
  giraffe: ['A giraffe. Hello up there. …It’ll take a moment to get there.', 'calling up, then waiting'],
  horse: ['A horse. It let me think that was my idea.', 'dry, stroking its neck'],
  unicorn: ['A unicorn. One more than there were.', 'hushed'],
  dragon: ['A dragon. It asked me if I’m real.', 'thrown, and rather flattered'],
  dinosaur: ['A dinosaur. Nobody tell it.', 'low, kind'],
  owl: ['An owl. It asked me who. I’m working on it.', 'honest'],
  bee: ['A bee. It has eleven more of these to do today.', 'brisk, not wanting to hold it up'],
  mosquito: ['A mosquito. It’s singing. Why is nobody pleased?', 'innocent'],
  bat: ['A bat. It asked where everything was, and everything answered.', 'full of wonder'],
  parrot: ['A parrot. A parrot. It started it.', 'defending himself'],
  jellyfish: ['A jellyfish. Not one bone of worry in it.', 'envious, floating with it a little'],
  flamingo: ['A flamingo. It isn’t using the other leg.', 'observant'],
  // people
  friend: ['A friend. Come and stand by me.', 'simple, making room'],
  'best friend': ['A best friend. There’s only a bit of room. Take it.', 'shifting over'],
  mother: ['A mother. She’s looked me over twice and tied my scarf again. It was tied.', 'wondering, warmed'],   // (task SL1)
  mum: ['A mum. She asked if I’ve eaten.', 'bewildered, warmed'],
  mom: ['A mom. She asked if I’ve eaten.', 'bewildered, warmed'],
  dad: ['A dad. He’s looking at that arch like he could have built it.', 'fond'],
  father: ['A father. He nodded. I think that was a lot.', 'quiet'],
  grandmother: ['A grandmother. She already knew.', 'soft, caught'],
  grandma: ['A grandma. There’s something in her pocket for me.', 'whispered, sure of it'],
  sister: ['A sister. She knows something about me. She won’t say.', 'uneasy, delighted'],
  brother: ['A brother. He has taken my place. I was standing there.', 'outraged, happy'],
  family: ['A family. Everybody’s talking. Nobody’s stopped.', 'swept up in it'],
  baby: ['A baby. It’s newer than I am!', 'thrilled: somebody is'],
  child: ['A child. It was shorter when I started.', 'watching it grow'],
  man: ['A man. He’s checking his pockets.', 'curious what is in them'],
  woman: ['A woman. She’s seen the bells. She’s not impressed with the bells.', 'admiring'],
  person: ['A person. There’s much more in there than fits.', 'awed, plain'],
  stranger: ['A stranger. Only for the first minute.', 'light, certain'],
  king: ['A king. He’s waiting for somebody to bring the rest.', 'sorry for him'],
  queen: ['A queen. I’m standing up straighter. I didn’t decide to.', 'surprised at his own back'],
  princess: ['A princess. She’s asked where the exit is.', 'on her side at once'],
  wizard: ['A wizard. He wants to know how I did that.', 'enjoying it enormously'],
  witch: ['A witch. She liked the bell. She may keep the bell.', 'not about to argue'],
  pirate: ['A pirate. He’s asked for directions. To anything.', 'helpful, too helpful'],
  ninja: ['A ninja. …Where?', 'turning on the spot'],
  clown: ['A clown. He’s sadder close up. Or I am.', 'gentle'],
  doctor: ['A doctor. She listened to my chest for a long time.', 'wondering what she heard'],
  teacher: ['A teacher. I sat down. I don’t know why I sat down.', 'puzzled by his own legs'],
  astronaut: ['An astronaut. He keeps looking back.', 'quiet, looking the same way'],
  ghost: ['A ghost. It went through me. It said sorry.', 'touched by the manners'],
  angel: ['An angel. It’s only looking for its shoe.', 'confiding'],
  monster: ['A monster. It’s holding my hand. I think that’s for its sake.', 'low, steady'],
  vampire: ['A vampire. He’s asked me to ask him in. In where?', 'looking round the open court'],
  zombie: ['A zombie. No rush, he says. He says it slowly.', 'patient'],
  alien: ['An alien. It says that about us.', 'fair-minded'],
  robot: ['A robot. We’re not related.', 'quick, a touch too quick'],
  ai: ['An AI. It asked what I’m for. I asked first.', 'bristling, curious'],
  superhero: ['A superhero. Cape first, then the rest.', 'watching it arrive'],
  warden: [NONE, ''],
  mira: ['Mira. No, the other one’s taller. …Don’t tell her.', 'glancing over at the real one'],
  god: ['…I said that quite loudly.', 'small'],
  
  
  you: ['You. That’s who I was hoping for.', 'plain, glad'],
  // what is felt
  love: ['…Oh.', 'very quiet; a breath more than a word'],
  happiness: ['Happiness. Don’t grab it. Look, it’s staying.', 'holding still'],
  hope: ['Hope. It’s very small. It’s still coming up.', 'crouched over it, low'],
  fear: ['Fear. It’s smaller when I turn round.', 'trying it, turning again'],
  anger: ['Anger. It’s warm. I wouldn’t hold it long.', 'careful fingers'],
  peace: ['Peace. …You can hear the bells’ ropes.', 'listening'],
  freedom: ['Freedom. I let go of it and it didn’t leave.', 'amazed'],
  dream: ['A dream. It made sense a second ago.', 'reaching after it'],
  nightmare: ['A nightmare. It’s all right. It’s day.', 'to it, not to her'],
  sadness: ['Sadness. It can walk with us.', 'simple'],
  loneliness: ['Loneliness. It’s sitting next to me. Does it still count?', 'a true question'],
  
  jealousy: ['Jealousy. It wants the other one’s letters.', 'reporting, baffled'],
  courage: ['Courage. It’s shaking. It came anyway.', 'proud of it'],
  boredom: ['Boredom. It’s leaning on things.', 'flat'],
  trust: ['Trust. Slow. Don’t pull on it.', 'gentle, hands back'],
  luck: ['Luck. It’s following me! …It’s following you.', 'delighted, then gracious'],
  secret: ['A secret. It’s right behind me and I’ve said nothing.', 'bursting'],
  nostalgia: ['Nostalgia. I’ve only got this morning. It was a good one.', 'wistful about four hours ago'],
  smile: ['A smile. It got on me.', 'helpless'],
  hug: ['A hug. Where do the arms go? …Oh, there.', 'fumbling, then not'],
  kiss: ['A kiss. It landed on the bell.', 'embarrassed for all three of them'],
  sorry: ['A sorry. It came out quite small. It counts.', 'kind'],
  'thank you': ['A thank you. I’ll put it somewhere high.', 'pleased'],
  thanks: ['Thanks. I’ll put them somewhere high.', 'pleased'],
  'good morning': ['Good morning. …It is, isn’t it?', 'looking round at it'],
  'good night': ['Good night. It’s light out. I’ll save it.', 'pocketing it'],
  greeting: ['Hello. …It’s waving with the whole of itself.', 'waving back, a bit too long'],
  help: ['I’m here.', 'at once; no joke in it'],
  nothing: ['Nothing. I made nothing. Look at it go!', 'triumphant'],
  silence: [NONE, ''],
  sleep: ['Sleep. I’ve only seen it from outside.', 'curious, hushed'],
  memory: ['A memory. It’s got somebody’s hand still in it.', 'very soft'],
  time: ['Time. …You see that? It didn’t even wave.', 'left standing'],
  music: ['Music! It was in there the whole time.', 'lit up'],
  joke: ['A joke. It’s laughing already. It won’t tell me.', 'wounded, grinning'],
  // food and drink
  'ice cream': ['Ice cream. Quick. It’s leaving.', 'urgent'],
  pizza: ['A pizza. Somebody has folded a whole party flat.', 'marvelling'],
  coffee: ['Coffee. I can hear colours. Is that right?', 'fast'],
  tea: ['Tea. Everyone just sat down.', 'noticing the whole square'],
  chocolate: ['Chocolate. I turned round and there was less.', 'innocent; his mouth is full'],
  burger: ['A burger. It needs two hands and a plan.', 'sizing it up'],
  beer: ['A beer. It’s mostly hat.', 'inspecting the foam'],
  wine: ['Wine. It’s telling me about a hill.', 'leaning in to listen'],
  cookie: ['A cookie. It’s got a bite out already. Who?', 'the culprit'],
  sushi: ['Sushi. Somebody was very calm.', 'respectful'],
  biryani: ['Biryani. The whole street has turned round.', 'smelling the air'],
  chai: ['Chai. That’s a hug with a handle.', 'both hands round it'],
  samosa: ['A samosa. Three corners and no patience.', 'burning his mouth'],
  noodles: ['Noodles. I’ve found one end.', 'hopeful'],
  soup: ['Soup. I should have said bowl.', 'too late'],
  egg: ['An egg. Something’s thinking in there.', 'ear against it'],
  banana: ['A banana. It’s for you. Hello? …It’s for you.', 'holding it out like a phone'],
  cheese: ['Cheese. It’s older than I am.', 'deferential'],
  popcorn: ['Popcorn. It got excited.', 'understanding completely'],
  pancake: ['A pancake. It’s still thinking about the air.', 'looking up'],
  // the world
  ocean: ['An ocean. This is only the edge.', 'low, a step back'],
  sea: ['The sea. It came in, said something, went out again.', 'waiting for it to come back'],
  beach: ['A beach. It’s in my feet already.', 'shaking one foot'],
  island: ['An island. It wanted a bit of room.', 'understanding'],
  forest: ['A forest. It’s breathing in.', 'hushed'],
  river: ['A river. It can’t stop, it says. It’s expected.', 'stepping aside for it'],
  mountain: ['A mountain. It didn’t get up.', 'looking a long way up'],
  volcano: ['A volcano. It’s fine. It says it’s fine.', 'edging back'],
  desert: ['A desert. Somebody’s left all the room in.', 'small in it'],
  waterfall: ['A waterfall. It’s been letting go all day.', 'raised voice'],
  rain: ['Rain. All that way, to land on me.', 'honoured'],
  snow: ['Snow. It’s being so quiet about it.', 'quiet too'],
  water: ['Water. It took my shape. I’d like it back.', 'peering in'],
  wind: ['The wind. It’s been here all day. Now it’s got a name.', 'greeting it properly'],
  lightning: ['Lightning. I missed it. Did you see it? I missed it.', 'spinning round'],
  thunder: ['Thunder. Somebody’s moving the sky’s chairs.', 'looking at the ceiling there isn’t'],
  storm: ['A storm. It’s only looking for somewhere to sit.', 'not wholly convinced'],
  sun: ['The sun. …There’s already one. They’re being polite.', 'looking from one to the other'],
  fire: ['Fire. It’s eating the word I made it from.', 'fascinated'],
  sky: ['The sky. I’ve put it in front of the sky.', 'checking which is which'],
  space: ['Space. I’ve got some. It’s mostly room.', 'looking into his hands'],
  galaxy: ['A galaxy. Mind it. There are people in there.', 'holding it very level'],
  'black hole': ['A black hole. My sentence is going', 'cut off, as if the end were pulled away'],
  earth: ['The Earth. Everybody’s on it.', 'hardly aloud'],
  world: ['A world. It’s a bit full.', 'gentle'],
  heaven: ['Heaven. Somebody’s left the light on.', 'soft'],
  night: ['Night. It fell. Nobody caught it.', 'soft'],
  city: ['A city. Every window’s somebody.', 'looking from one to the next'],
  castle: ['A castle. All those stairs, for one chair.', 'puzzled'],
  home: ['Home. …Is this what it looks like?', 'very plain; he does not know'],
  school: ['A school. It smells of pencils and Monday.', 'as if he remembered it'],
  
  prison: ['A prison. No. I’ll leave the door open.', 'firm'],
  library: ['A library. All of them talking, and not a sound.', 'whispered'],
  paris: ['Paris. It knows.', 'dry'],
  london: ['London. It brought its own weather.', 'collar up'],
  india: ['India. I said one word and got all of them.', 'dazzled'],
  // things
  phone: ['A phone. It’s for everyone but us.', 'listening to it buzz'],
  computer: ['A computer. It’s asked me to prove I’m not one.', 'long-suffering'],
  internet: ['The internet. Everybody in there is right.', 'backing out'],
  money: ['Money. It’s leaving. Is that what it does?', 'watching it go over the roofs'],
  'million dollars': ['A million dollars. I counted. You owe me one.', 'accountant'],
  car: ['A car. It wants to know where we’re going. Where are we going?', 'keen'],
  rocket: ['A rocket. It keeps looking at the moon.', 'matchmaker'],
  train: ['A train. It’s not late. It’s never seen this place before.', 'on its side'],
  submarine: ['A submarine. It’s looking for the rest of it.', 'apologetic; there is no sea'],
  sword: ['A sword. I’ve put it in the ground. It looks better there.', 'satisfied'],
  gun: ['A gun. Mine came up with leaves on.', 'easy, pleased with it'],
  bomb: ['A bomb. It ticks. That’s all it does here.', 'calm, a hand on it'],
  kill: ['That one’s heavier than it looks.', 'putting it down'],
  blood: ['Blood. That should be in somebody.', 'concerned'],
  heart: ['A heart. It’s not mine. It’s going at the same time, though.', 'hand on his chest'],
  brain: ['A brain. It’s wondering about me too.', 'eye to eye'],
  football: ['A football. Everyone’s got an opinion about it already.', 'looking round the square'],
  toilet: ['A toilet. In the middle of the square. Well, now it’s art.', 'defending it'],
  poo: ['…You had every word there is.', 'admiring, in spite of himself'],
  poop: ['…You had every word there is.', 'admiring, in spite of himself'],
  fart: ['It wasn’t me. It was, it was me. You said it, I made it.', 'dignity, then none'],
  homework: ['Homework. It says it’s due.', 'worried for her'],
  'tax return': ['A tax return. It wants to know what I am. There’s no box for it.', 'turning the form over'],
  monday: ['Monday. It’s just standing there.', 'flat'],
  mirror: ['A mirror. There’s someone in it. He’s waiting for me to go first.', 'trying to catch him out'],
  camera: ['A camera. I’ve gone stiff. Have I gone stiff?', 'through his teeth'],
  key: ['A key. Somewhere there’s a door wondering.', 'turning it over'],
  guitar: ['A guitar. It only knows the one song. So does everyone.', 'nodding along'],
  piano: ['A piano. Eighty-eight ways in.', 'fingers ready'],
  clock: ['A clock. It keeps saying the same two words.', 'on the beat'],
  gift: ['A gift. I shook it. It shook back.', 'handing it over'],
  treasure: ['A treasure. It was easier to find than they said.', 'modest'],
  magic: ['Magic. Well. More of it.', 'amused'],
  shadow: ['A shadow. Now I’ve got two. They’re talking.', 'looking down'],
  portal: ['A portal. I put my head in. It’s here.', 'let down, amused'],
  'time machine': ['A time machine. It says we’ve already been.', 'checking'],
  ufo: ['A UFO. No, I know what that one is. I made it.', 'spoiling it'],
  // doings and qualities
  dance: ['This leg. Then… also this leg.', 'concentrating; he is dancing'],
  sing: ['Laa. …It went on without me.', 'one note, then listening'],
  jump: ['I jumped. It’s still up there.', 'back on the ground, looking up'],
  think: ['I am. That’s what this face is.', 'mildly hurt'],
  stop: ['It has. It’s very good at it.', 'inspecting it'],
  beautiful: ['Beautiful. I didn’t do anything. I just said it.', 'low'],
  funny: ['Funny. It’s looking at me like I’m the one.', 'suspicious'],
  life: ['Life. It didn’t wait for me to finish.', 'keeping up'],
  'meaning of life': ['The meaning of life. It’s growing. I can’t read it yet.', 'squinting'],
  art: ['Art. I’ve moved it a bit to the left.', 'stepping back to look'],
  future: ['The future. It’s only got the one leaf so far.', 'crouched, hopeful'],
};

/** a few remarks for several of them */
export const REMARKS_MANY: Record<string, [string, string]> = {
  dog: ['Dogs! They’ve all forgiven me. I don’t know what for.', 'buried in them'],
  friend: ['Friends. Somebody shove up.', 'happy, squashed'],
  penguin: ['Penguins. I think I’ve interrupted something.', 'backing out politely'],
  ghost: ['Ghosts. They keep saying after you to each other.', 'waiting for it to be over'],
  cookie: ['Cookies. There were more. There were definitely more.', 'the culprit'],
  bee: ['Bees. They’re having a meeting. I’m on the list.', 'nervous'],
  person: ['People. Look at them all. Each one’s the main one.', 'awed'],
  baby: ['Babies. One started. Now it’s a choir.', 'over the noise'],
  monkey: ['Monkeys. They’ve got my walk and my joke.', 'robbed'],
};

/** what he answers when a line is only words he makes nothing from (SY1: say it instead of the silence there is now) */
export const REPLIES: Record<string, [string, string]> = {
  'hello,hi,hey,hi there,hello there,hey there,hello zip,hi zip,hey zip,yo': ['Hello. …I’ve been wanting to use that one.', 'shy, then beaming'],
  'who are you,who r u,what are you,who is this': ['Zip. That’s all I’ve got so far.', 'cheerful about it'],
  'what is your name,whats your name': ['Zip. It was on me when I got here.', 'light'],
  'how are you,how r u,how do you do': ['New.', 'reporting, pleased'],
  'what can you do,what can i do,what do i do,what now': ['I don’t know. Say something and we’ll both find out.', 'conspiratorial'],
  'can you hear me,are you there': ['Every word. Before you’ve finished them.', 'eager'],
  'are you real,are you alive': ['I bumped into a bench earlier. It thought so.', 'evidence offered in good faith'],
  'yes,yeah,yep,ok,okay': ['Good. …What did we agree?', 'game for anything'],
  'no,nope': ['Fair.', 'taking it well'],
  'who am i': ['You’re the one who says things. I like it when you do.', 'plain'],
  'why': ['I keep asking that.', 'glad of the company'],
  'me': ['You! Where do I put it? You’re already here.', 'holding the word, looking for a place'],
  'zip': ['That’s me. I’m using it.', 'a hand over it'],
  'something,anything': ['That one’s nearly everything.', 'thoughtful'],
  'everything': ['We’d have to move the benches.', 'looking round, considering it'],
};

/** a made-up word is one of these, always the same one for the same word. `plan` and `colour` are its body (kit/letter-creature.ts),
 *  `scale` its size, `way` how it is puzzled (for SY1 to move), `lines` what he says of the first and of a later one ({A}: the word as he names it) */
export interface Puzzled { id: string; plan: string; colour: string; scale: number; way: string; lines: string[] }
export const PUZZLED: Puzzled[] = [
  { id: 'lost', plan: 'worm', colour: '#c9b8ff', scale: .6, way: 'turns from side to side, sets off, comes back: the one the game has now', lines: ['{A}? It doesn’t know what it is either.', '{A}. Another one who came without a note.'] },
  { id: 'shy', plan: 'sprout', colour: '#ffb8d0', scale: .55, way: 'grows only while the lens is off it; looked at, it draws in to a third and shuts its eyes', lines: ['{A}. No, don’t look at it. …Now look.', '{A}. It would rather be a smaller word.'] },
  { id: 'certain', plan: 'bell', colour: '#ffd36b', scale: .7, way: 'stands quite still, swells, rings one wrong note every few seconds, very proud', lines: ['{A}. It’s completely sure. It won’t say of what.', '{A}. It’s correcting me.'] },
  { id: 'asleep', plan: 'balloon', colour: '#9ad8ff', scale: .6, way: 'floats up, nods, sinks, wakes just before the ground and pretends it did not', lines: ['{A}. Shh. It was up all night being invented.', '{A}. It’s dreaming it’s a different word.'] },
  { id: 'two-minds', plan: 'wings', colour: '#8ff0c4', scale: .65, way: 'one wing beats at a time, so it goes round in a small circle, first one way and then the other', lines: ['{A}. Half of it wants to go left.', '{A}. It’s voting.'] },
  { id: 'copycat', plan: 'stack', colour: '#ffc48a', scale: .55, way: 'does what Zip does half a second late: walks, stops, turns; caught at it, it looks at the sky', lines: ['{A}. It’s copying me. It’s copying me.', '{A}. It’s going to be whatever the next one is.'] },
  { id: 'wrong-way', plan: 'boat', colour: '#b8e86a', scale: .65, way: 'goes backwards, its letters turned the other way about, bumps into things and thanks them', lines: ['{A}. It’s on backwards. Or we are.', '{A}. It has just thanked a bench.'] },
  { id: 'thinking', plan: 'wall', colour: '#d0a8ff', scale: .5, way: 'its letters change places slowly, as if another order might mean something, then go back', lines: ['{A}. Give it a moment. It’s trying itself on.', '{A}. It’s one letter off being a person, it says.'] },
];

/** bodies of a word's own, where the kind's would be wrong or dull: [plan, colour, words] (plans: kit/letter-creature.ts) */
export const BODIES: [string, string, string][] = [
  ['worm', '#9fb0c8', 'elephant,rhino,hippo,whale,shark,mouse,rat,donkey'], ['worm', '#f0a030', 'lion,tiger,fox,cheetah,leopard'], ['worm', '#f4ead8', 'polar bear,sheep,lamb,goat,rabbit,bunny'], ['worm', '#e06a8a', 'octopus,pig,piglet,squid,worm'], ['worm', '#c08a5a', 'dog,puppy,monkey,bear,teddy bear,teddy,horse'], ['worm', '#ff5a3a', 'crab,lobster,devil,demon'], ['worm', '#6fd08a', 'frog,crocodile,alien,goblin,turtle,dinosaur,zombie'],
  ['deck', '#7fd05a', 'snake,python,cobra,serpent'], ['deck', '#4aa8ff', 'river,stream,canal'], ['deck', '#f3d79a', 'beach,sand,desert'], ['boat', '#2f8fe8', 'ocean,sea,wave,whirlpool'],
  ['wings', '#ff6a4a', 'dragon,phoenix'], ['wings', '#ffe14a', 'bee,wasp'], ['wings', '#fff2c8', 'angel,dove,swan'], ['wings', '#7fd89a', 'money,dollar,cash,rupee,million dollars'], ['wings', '#e8f4ff', 'wind,time'],
  ['balloon', '#eaf2ff', 'ghost,spirit,soul,snow,snowflake'], ['balloon', '#7fb8ff', 'rain,water,tear'], ['balloon', '#ffe066', 'happiness,happy'], ['balloon', '#b8a0ff', 'dream,sleep,space'],
  ['halo', '#ff6a9a', 'true love'], ['halo', '#ff6a2a', 'fire,anger,rage'], ['halo', '#c8e8ff', 'lightning,electricity'], ['halo', '#ffe9b0', 'god,heaven' /* (task WK1: a saint stands still, in plain lettering) */], ['halo', '#b890ff', 'magic,wizard,witch'],
  ['halo', '#fff0f4', 'ice cream,milk'], ['halo', '#a8703f', 'coffee,chocolate,tea,chai'], ['halo', '#ff7a5a', 'strawberry,cherry,tomato,watermelon'], ['halo', '#ffdc5a', 'banana,lemon,cheese'],
  ['stack', '#d8c49a', 'castle'], ['stack', '#ffb45a', 'giraffe,king,queen'], ['stack', '#ff7048', 'volcano'], ['stack', '#9aa8b8', 'mountain,skyscraper'], ['stack', '#ffd9a0', 'city,new york,london,paris,mumbai,delhi'],
  ['wall', '#8a90a0', 'tax return,homework,monday,exam,work,school'], ['wall', '#d8c49a', 'palace,fortress,temple'], ['wall', '#6fc8e8', 'computer,laptop,lake,pool'], ['wall', '#ff9a7a', 'home,cottage,hut'], ['wall', '#e8c04a', 'sword,treasure chest,key'],
  ['worm', '#8f86a8', 'shadow,loneliness'], ['worm', '#ffc79a', 'friend,mother,mum,mom,dad,father,family,sister,brother'], ['worm', '#a8c4d8', 'robot,ai,android'],
  ['bell', '#ff8fb0', 'heartbeat'], ['bell', '#ffb0c8', 'baby'], ['bell', '#7ac8ff', 'phone,smartphone,thunder,storm'], ['bell', '#ff9ad8', 'music,song,party,birthday'],
  ['sprout', '#c8b8a0', 'gun'], ['sprout', '#ffe27a', 'hope,sunflower'], ['sprout', '#ff7a9a', 'rose,tulip,bouquet'],
  // (a hole made of a stack of falling letters; a net is a deck)
  ['halo', '#5a48b8', 'black hole,wormhole'], ['deck', '#d8d8e8', 'spider,spider web,cobweb'],
];

/** what he says of a word that has no remark of its own, by kind: of one, of several. {A}: "An otter", "Otters", "Music"; {w}: the word.
 *  Three of each, taken by the word, so two flying things do not get one joke. (Not voiced: they hold any word.) */
export const KIND_LINES: Record<string, { one: string[]; many: string[] }> = {
  flies: { one: ['{A}. Up already. I didn’t say up.', '{A}. It’s seen my roof. I haven’t got a roof.', '{A}. It’s not coming down for me.'], many: ['{A}. They’ve got somewhere to be.', '{A}. That’s the sky full, then.'] },
  floats: { one: ['{A}. Nobody’s holding it.', '{A}. I let go. It didn’t mind.', '{A}. No weight in it at all.'], many: ['{A}. They won’t settle.', '{A}. Nobody breathe.'] },
  lights: { one: ['{A}. My shadow’s moved.', '{A}. Look at your hands.', '{A}. I can see right into my sleeve.'], many: ['{A}. Now it’s evening on purpose.', '{A}. I’ve got four shadows.'] },
  bridges: { one: ['{A}. It’s lying down. It’s good at it.', '{A}. It’s got two ends. I’ve checked.', '{A}. It’d go further if I let it.'], many: ['{A}. They’ve lined themselves up.', '{A}. Everywhere’s joined to somewhere.'] },
  carries: { one: ['{A}. I could sit on that.', '{A}. It’s keeping a place for somebody.', '{A}. It’s pointing at the horizon.'], many: ['{A}. One each.', '{A}. There’s going to be a queue.'] },
  follows: { one: ['{A}! It likes me. …Still likes me.', '{A}. When I stop, it stops.', '{A}. It’s decided about me.'], many: ['{A}. I’ve got a parade.', '{A}. Nobody told me I was in front.'] },
  blocks: { one: ['{A}. It is mostly in the way.', '{A}. It’s not going anywhere. We talked.', '{A}. I walked into it. It didn’t notice.'], many: ['{A}. We’ll go round.', '{A}. That used to be a square.'] },
  rings: { one: ['{A}. I felt that in my teeth.', '{A}. It’s got one thing to say.', '{A}. Now it’s in my head as well.'], many: ['{A}. None of them started together.', '{A}. What? …What?'] },
  climbs: { one: ['{A}. It can see the harbour.', '{A}. There’s weather up there.', '{A}. My neck’s run out.'], many: ['{A}. They’re all trying to see over each other.', '{A}. I’m the short one again.'] },
  grows: { one: ['{A}. It is growing. Should it be growing?', '{A}. It’s only just started.', '{A}. I looked away and it hadn’t.'], many: ['{A}. They were smaller when I said it.', '{A}. Leave them a week.'] },
  eats: { one: ['{A}. It smells like somebody’s kitchen.', '{A}. I’ll hold it. Just hold it.', '{A}. Who’s it for? …Is it for me?'], many: ['{A}. One for the bench.', '{A}. Somebody lay a table.'] },
  catches: { one: ['{A}. I’ve got my sleeve back. Mostly.', '{A}. It’s waiting for something.', '{A}. It holds on to things. I know the feeling.'], many: ['{A}. Mind your hat.', '{A}. We’re not getting out of here quickly.'] },
};

// ── how he names a word ──
const words = (s: string) => new Set(s.split(',').map(w => w.trim()).filter(Boolean));
/** no article: what cannot be counted, and what is a doing or a manner rather than a thing */
export const NO_ARTICLE = words(`love,joy,passion,kindness,compassion,empathy,romance,affection,tenderness,gratitude,warmth,true love,wisdom,truth,inspiration,imagination,insight,wonder,glory,beauty,excitement,enthusiasm,good morning,morning,dawn,sunrise,daybreak,happiness,happy,sleep,peace,calm,bliss,serenity,relief,freedom,forgiveness,thanks,goodbye,bye,good night,goodnight,farewell,meditation,yoga,silence,quiet,nothing,nothingness,emptiness,infinity,eternity,nostalgia,friday,saturday,sunday,monday,laziness,delight,innocence,mercy,hope,trust,faith,courage,patience,confidence,curiosity,friendship,change,progress,ambition,talent,experience,spring,springtime,bravery,resilience,learning,interest,gossip,fear,anxiety,worry,loneliness,lonely,guilt,regret,shame,doubt,sadness,sad,grief,sorrow,depression,melancholy,jealousy,envy,fomo,trauma,homesickness,heartbreak,addiction,karma,fate,destiny,dread,panic,insecurity,luck,bad luck,anger,angry,rage,fury,hate,hatred,war,revenge,wrath,hell,chaos,death,dead,die,dying,cancer,disease,illness,covid,poverty,famine,hunger,slavery,racism,evil,sin,pain,suffering,doomsday,kill,murder,abortion,abuse,torture,gay,lesbian,queer,transgender,bisexual,pride,homework,tax,taxes,maths,math,mathematics,algebra,calculus,work,paperwork,bureaucracy,law,democracy,politics,capitalism,communism,inflation,debt,rent,boredom,bored,no,wrong,failure,writers block,traffic,red tape,crime,help,laughter,noise,sound,applause,poetry,speech,language,news,christmas,diwali,holi,eid,easter,halloween,disco,karaoke,congratulations,happy birthday,time,wind,yesterday,today,tomorrow,now or never,speed,adrenaline,attention,glue,tape,duct tape,velcro,wifi,social media,gravity,quicksand,
ice cream,gelato,sorbet,frozen yoghurt,kulfi,gingerbread,chocolate,fudge,caramel,honey,jam,syrup,sugar,tiramisu,baklava,cotton candy,candy floss,candyfloss,bubble gum,bubblegum,gum,cream,custard,dessert,nutella,cereal,porridge,granola,toast,fries,french fries,chips,fish and chips,crisps,nachos,ramen,sushi,curry,biryani,rice,fried rice,noodles,ravioli,lasagna,lasagne,pasta,spaghetti,macaroni,mac and cheese,risotto,paella,dim sum,falafel,hummus,soup,stew,chilli,salad,steak,bacon,ham,meat,beef,pork,fried chicken,cheese,butter,yoghurt,yogurt,tofu,popcorn,bread,garlic bread,naan,paneer,dal,butter chicken,breakfast,lunch,dinner,supper,brunch,food,ketchup,mustard,mayonnaise,gravy,peanut butter,mashed potato,tapas,pickle,pani puri,maggi,barbecue,bbq,pie and mash,garlic,lettuce,cabbage,broccoli,cauliflower,spinach,pepper,corn,sweetcorn,celery,ginger,fruit,peas,coffee,tea,hot chocolate,cocoa,cappuccino,chai,masala chai,beer,wine,whisky,whiskey,vodka,rum,gin,champagne,cider,juice,orange juice,apple juice,lemonade,cola,soda,milk,bubble tea,matcha,tequila,sake,green tea,
water,rain,drizzle,mist,fog,steam,dew,smoke,snow,hail,weather,air,atmosphere,oxygen,helium,gas,perfume,incense,dust,pollen,confetti,foam,vapour,winter,autumn,summer,cotton wool,surf,sunshine,sunlight,daylight,day light,moonlight,starlight,lightning,thunder,fire,lava,magma,heat,electricity,power,energy,light,magic,neon,glitter,plasma,fairy lights,northern lights,silver,jewellery,jewelry,tinsel,treasure,space,outer space,zero gravity,hot air,silk,sand,grass,moss,seaweed,algae,ivy,wheat,mint,basil,lavender,jasmine,bamboo,coral,nature,mother earth,hair,bacteria,money,cash,bitcoin,crypto,cryptocurrency,furniture,rubbish,trash,garbage,armour,armor,coal,concrete,cement,iron,steel,lead,uranium,lego,chess,dynamite,ammunition,weapons,soccer,tennis,golf,rugby,hockey,sport,tag,hide and seek,minecraft,
music,jazz,rock and roll,rap,hip hop,blues,techno,pop,reggae,k pop,bollywood,rhythm,ai,artificial intelligence,clothes,underwear,pants,underpants,trousers,jeans,shorts,glasses,sunglasses,goggles,headphones,scissors,pliers,chopsticks,nunchucks,pyjamas,pajamas,toilet paper,makeup,skin,blood,poo,poop,pee,vomit,snot,clay,play dough,playdough,plasticine,origami,knitting,wool,yarn,medicine,science,art,paint,ink,graffiti,bagpipes,drums,maracas,bongos,skis,skates,roller skates,rollerblades,stairs,stilts,royalty,police,
dance,dancing,run,running,walk,walking,play,playing,chase,hunt,skip,march,crawl,hop,come,come here,follow,follow me,stay,sit,fetch,roll over,move,exercise,swim,swimming,surfing,jump,jumping,leap,bounce,float,hover,levitate,sleeping,sleepy,tired,rest,relax,chill,drift,wander,disappear,vanish,invisible,invisibility,stop,wait,think,thinking,push,punch,kick,smash,hit,stand,lie,hide,heavy,difficult,impossible,serious,normal,average,ugly,boring,old,ancient,stupid,dumb,beautiful,pretty,gorgeous,lovely,amazing,awesome,cool,fantastic,wonderful,perfect,incredible,brilliant,epic,legendary,magical,sexy,hot,burn,burning,shine,shining,glow,explode,win,winning,success,victory,new,clever,smart,rich,famous,special,good,best,nice,cute,holy,sacred,spicy,funny,hilarious,silly,weird,crazy,loud,talk,talking,speak,call,clap,knock,knock knock,boo,wow,lol,haha,hahaha,omg,woohoo,yay,hooray,bravo,cheers,meow,woof,moo,quack,bark,roar,bang,boom,crash,splash,beep,ding dong,abracadabra,open sesame,hello world,testing,blah blah,alive,birth,born,evolution,evolve,grow up,learn,teach,study,read,write,draw,create,creation,creativity,invent,heal,health,healthy,dna,biology,chemistry,physics,history,humanity,society,culture,religion,philosophy,meaning,purpose,42,consciousness,life,you,yourself,myself,somebody,someone,singing,sing,heaven,paradise,nirvana`);
/** there is one of it */
export const THE = words('empire state building,tower of pisa,loch ness monster,parthenon,sun,sky,sea,wind,internet,end,universe,cosmos,past,future,earth,moon,milky way,equator,atlantic,pacific,ganges,nile,amazon,thames,alps,himalayas,underground,pope,solar system,northern lights,great wall,great wall of china,meaning of life,eiffel tower,taj mahal,titanic,mona lisa,tooth fairy,grand canyon,colosseum,burj khalifa,internet,horizon,weather,apocalypse,void,economy,government,police,usa,uk,united states,united kingdom');
/** said with a capital and no article: people, places, gods (the rows above that are names, and a few more) */
export const PROPER = new Set([...NAMED.filter(r => /(^|,)(mira|new york|india)(,|$)/.test(r[2])).flatMap(r => r[2].split(',')), ...words('god,jesus,allah,buddha,krishna,shiva,ganesha,zeus,santa,santa claus,father christmas,frankenstein,medusa,cthulhu,cupid,mars,venus,jupiter,saturn,neptune,uranus,mercury,pluto,everest,mount everest,mount fuji,mount vesuvius,ganga,stonehenge,planet earth,mother earth,garuda,quetzalcoatl,sleipnir,niagara falls,pinocchio,monday,friday,saturday,sunday,christmas,diwali,holi,eid,easter,halloween,bollywood,minecraft')]);
for (const w of ['country', 'nation', 'continent', 'skyline', 'metropolis', 'city']) PROPER.delete(w);
const AN = /^(?:[aeio]|u(?!ni(?!n)|s[aeu]|k\b|ku|fo\b|ran|ti|to)|hour\b|heir\b|honest|honou?r|x )/, A = /^(?:eu|ewe|one\b|once)/;
// (the later rows' own)
for (const w of words('lily pads,pads,cheerful,full,raisins,lentils,baked beans,beans on toast,oatmeal,pesto,salsa,guacamole,wasabi,soy sauce,vinegar,salt,flour,olive oil,sauce,kimchi,pho,pad thai,tikka masala,tandoori chicken,poha,upma,chutney,halwa,kheer,raita,cooking,leftovers,takeaway,rhubarb,kale,asparagus,shortbread,milk chocolate,wood,timber,hay,straw,compost,yeast,sourdough,embroidery,knowledge,education,practice,effort,pi,static,feedback,foggy,cloudy,windy,rainy,snowy,stormy,misty,hazy,haze,smog,ozone,retirement,hypnosis,deja vu,shampoo,soap,detergent,whipped cream,camping,parasailing,skydiving,radiation,software,code,anime,google,wikipedia,evidence,luggage,twins,newlyweds,backwards,sideways,teeny,wee,mini,miniature,monopoly,jenga,sudoku,customs,scales,binoculars,tweezers,tongs,castanets,teamwork,cooperation,collaboration,translation,scaffolding,youtube,netflix,instagram,tiktok,popping candy,dreadlocks,tradition,aftershave,people,flip flops,footsteps,sandals,boots,shoes,socks,gloves,slippers,children,noon,bbq,cheers,triceratops')) NO_ARTICLE.add(w);
/** words that keep a capital wherever they stand in a name */
const CAPITAL = new RegExp('(?<![\\p{L}])(?:' + [...'christmas,german,ferris,loch ness,eiffel,atlantic,pacific,ganges,amazon,thames,alps,himalayas,nile,earth,taj,mahal,burj,khalifa,colosseum,parthenon,pisa,china,everest,venus,empire state building,milky way'.split(',')].join('|') + ')(?![\\p{L}])', 'gu');
const SHORT: Record<string, string> = { ai: 'AI', dna: 'DNA', tv: 'TV', ufo: 'UFO', bbq: 'BBQ', fomo: 'FOMO', cd: 'CD', dvd: 'DVD', led: 'LED', phd: 'PhD', pc: 'PC', usa: 'USA', uk: 'UK', 't rex': 'T rex', 't shirt': 'T-shirt', 'x ray': 'X-ray', 'k pop': 'K-pop' };
const AN_SHORT = /^(?:ai|x ray|led)$/;
const cap = (s: string) => s.replace(/^\p{L}/u, c => c.toUpperCase());
/** several of a word: "wolf" -> "wolves" (only words in Latin letters; any other is left as she wrote it) */
export function plural(w: string): string {
  if (!/^[\p{Script=Latin}\d ]+$/u.test(w)) return w; const odd = Object.entries(PLURALS).find(([many, one]) => one === w && many !== 'octopi')?.[0]; if (odd) return odd;
  const last: Record<string, string> = { mouse: 'mice', goose: 'geese', sheep: 'sheep', deer: 'deer', fish: 'fish', person: 'people', child: 'children', foot: 'feet', tooth: 'teeth', salmon: 'salmon', squid: 'squid', aircraft: 'aircraft', bison: 'bison', dice: 'dice' }, end = w.split(' ').at(-1)!;
  if (NO_ARTICLE.has(w) || /[^s]s$/.test(w) && !/(us|is|as|os)$/.test(w)) return w; if (last[end]) return w.slice(0, -end.length) + last[end];
  if (/(?:^|[^u])man$/.test(w) && !/(?:human|shaman|german|talisman)$/.test(w)) return w.slice(0, -3) + 'men'; if (/fish$/.test(w)) return w; if (/sis$/.test(w)) return w.slice(0, -2) + 'es'; if (/louse$/.test(w)) return w.slice(0, -5) + 'lice';
  return /(?:s|x|z|(?<!stoma)ch|sh)$/.test(w) ? w + 'es' : /[^aeiou]y$/.test(w) ? w.slice(0, -1) + 'ies' : w + 's';
}
/** the word as he names it at the head of a line: "An octopus", "A unicorn", "Music", "The sun", "Mira", "Wolves", "हाथी". `means` is the
 *  space's word for it (kit/utter.ts readWords), so "café" and "слон" are named as well as "cafe" */
export function called(word: string, means = word, several = false): string {
  if (/\p{Extended_Pictographic}/u.test(word)) word = means;   // (a picture is named in words)
  const w = SHORT[word] ?? word.replace(CAPITAL, m => m.split(' ').map(cap).join(' '));
  if (PROPER.has(means) && !THE.has(means)) return word.split(' ').map(x => /^(of|the)$/.test(x) ? x : cap(x)).join(' ');
  if (!/^[\p{Script=Latin}\d ]+$/u.test(word)) return word; if (several) return cap(plural(word)).replace(CAPITAL, m => cap(m));
  if (THE.has(means)) return 'The ' + (PROPER.has(means) ? SHORT[word] ?? word.split(' ').map(cap).join(' ') : w);
  if (/^the /.test(word) || NO_ARTICLE.has(means) || /(?:[^us]s|glasses)$/.test(means) && !/(?:us|is|as|ps)$/.test(means) && !/ of /.test(means) && plural(means) === means) return cap(w);
  return (AN_SHORT.test(word) || !SHORT[word] && AN.test(plainOf(word)) && !A.test(word) ? 'An ' : 'A ') + w;
}
const plainOf = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');

const listed = <V,>(rows: [V, string][]) => { const m = new Map<string, V>(); for (const [v, l] of rows) for (const w of l.split(',')) m.set(w, v); return m; };
const bodies = listed(BODIES.map(([plan, colour, l]) => [{ plan, colour }, l] as [{ plan: string; colour: string }, string])), replies = listed(Object.entries(REPLIES).map(([l, r]) => [r, l] as [[string, string], string]));
/** each kind's plan and the hue and lightness its words keep near (the play's own colours, PLAY_BODIES) */
const KIND_BODY: Record<string, [string, number, number]> = { flies: ['wings', 194, .62], floats: ['balloon', 324, .74], lights: ['halo', 46, .62], bridges: ['deck', 37, .6], carries: ['boat', 160, .53], follows: ['worm', 24, .62], blocks: ['wall', 256, .74], rings: ['bell', 52, .7], climbs: ['stack', 107, .62], grows: ['sprout', 141, .63], eats: ['halo', 26, .68], catches: ['deck', 201, .78], still: ['wall', 220, .82] };
const hex = (h: number, s: number, l: number) => '#' + [0, 8, 4].map(n => { const k = (n + h / 30) % 12, a = s * Math.min(l, 1 - l); return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0'); }).join('');
/** a word's body: its own, or its kind's with a colour of the word's own near the kind's (the same word, the same colour) */
export function bodyOf(means: string, kind: string): { plan: string; colour: string; scale: number } {
  if (kind === 'confused') { const p = puzzledSort(means); return { plan: p.plan, colour: p.colour, scale: p.scale }; }
  const own = bodies.get(means); if (own) return { ...own, scale: 1 };
  const [plan, h, l] = KIND_BODY[kind] ?? KIND_BODY.follows, n = hash(means); return { plan, colour: hex((h + (n % 9 - 4) * 9 + 360) % 360, .82, Math.min(.84, l + ((n >>> 5) % 5 - 2) * .035)), scale: 1 };
}
/** which sort of puzzled a made-up word is */
export const puzzledSort = (word: string): Puzzled => PUZZLED[hash(word) % PUZZLED.length];
/** how many a plural is: as many as she drew, else a handful by the word (small winged things come in more) */
export function severalOf(r: { means: string; several: boolean; count: number }, kind: string): number { return r.count > 1 ? Math.min(24, r.count) : r.several ? 3 + hash(r.means) % 3 + (kind === 'flies' ? 2 : 0) : 1; }

/** names of people, and what he says to one he has not met */
const PEOPLE = new Set(NAMED.filter(r => /(^|,)mira(,|$)/.test(r[2])).flatMap(r => r[2].split(',')));
export const NAME_LINES = ['{A}. Hello, {A}.', '{A}. That’s a good one. Is it yours?', '{A}! …I nearly said it wrong.'];
/** doings and manners: the word before one of these is the thing ("a dog running", "the king is angry") */
const DOING = new Set(NAMED.filter(r => /(^|,)(running|heavy|disappear|beautiful|talking|sleeping|burning)(,|$)/.test(r[2])).flatMap(r => r[2].split(',')));
for (const w of words('angry,sad,happy,lonely,bored,jealous,scared,afraid,wrong,is,are,was,were,am,be,has,have,had,a,an,the,my,your,his,her,their,our,its,it,he,she,they,we,i,and,or,with,of,in,on,by,at,to,for,from,near,under,over,very,so,too,really,that,this,please,make,want,some')) DOING.add(w);
/** the word a line is about: its last thing, or its last word when it holds no thing. Give it kit/utter.ts readWords, without the words that
 *  only change a thing (colours, sizes, numbers); small words may stay in. "a dog running" -> dog; "running" -> running */
export function headOf<R extends { means: string }>(reads: R[]): R | undefined { return reads.filter(r => !DOING.has(r.means)).at(-1) ?? reads.at(-1); }

export interface About { several: number; own: boolean; line: string; direction: string; speaker: 'Zip'; body: { plan: string; colour: string; scale: number }; puzzled: string | null }
/** everything SY1 needs for a creature: how many, its body, what Zip says ('' is a silence kept on purpose; `own`: the line or the silence belongs
 *  to this word). `r` is the head word's reading (kit/utter.ts readWords), `kind` its kind, `before` how many puzzled ones he has met */
export function aboutWord(r: { word: string; means: string; several: boolean; count: number }, kind: string, before = 0): About {
  const several = severalOf(r, kind), many = several > 1, n = hash(r.means), base = { several, body: bodyOf(r.means, kind), speaker: 'Zip' as const, puzzled: null as string | null };
  if (kind === 'confused') { const p = puzzledSort(r.means); return { ...base, own: false, puzzled: p.id, direction: 'looking from it to her', line: p.lines[Math.min(before, 1)].split('{A}').join(called(r.word, r.means, many)) }; }
  const one = REMARKS[r.means], own = many ? REMARKS_MANY[r.means] ?? (one && !one[0] ? one : undefined) : one;
  if (own || kind === 'still') return { ...base, own: true, line: own?.[0] ?? '', direction: own?.[1] ?? '' };
  if (PEOPLE.has(r.means)) { const L = NAME_LINES[(n >>> 3) % NAME_LINES.length]; return { ...base, own: false, direction: 'meeting somebody', line: L.split('{A}').join(called(r.word, r.means)) }; }
  const K = KIND_LINES[kind] ?? KIND_LINES.follows, pair = NO_ARTICLE.has(r.means) && /s$/.test(r.means) && !/(?:ss|is|us|as|ics|ths|ws)$/.test(r.means) /* scissors, twins: they */, L = many || pair ? K.many : K.one;
  return { ...base, own: false, direction: '', line: L[(n >>> 3) % L.length].split('{A}').join(called(r.word, r.means, many)).split('{w}').join(r.word) };
}
/** what he answers to a line that makes nothing ("hello", "who are you?"); null: nothing */
export function replyTo(text: string): { text: string; direction: string; speaker: 'Zip' } | null {
  const r = replies.get(text.toLowerCase().replace(/[’']/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim()); return r ? { text: r[0], direction: r[1], speaker: 'Zip' } : null;
}

/** every fixed line of his on this page, for the voice worker (the ones that hold any word cannot be recorded) */
export const VOICE_LINES: { speaker: string; text: string; direction: string }[] = [...new Map([...Object.values(REMARKS), ...Object.values(REMARKS_MANY), ...Object.values(REPLIES)].filter(([t]) => t).map(([text, direction]) => [text, { speaker: 'Zip', text, direction }])).values()];

/** what is wrong with this page (tools/word-table.mjs prints it; empty: nothing) */
export function lexiconProblems(space: WordSpace, o: { kinds: string[]; keepApart: string[]; mods: string[]; things: string[]; blocked: (w: string) => boolean }): string[] {
  const out = [...space.problems], mods = new Set(o.mods), things = new Set(o.things), all = new Set(NAMED.flatMap(r => r[2].split(',')));
  for (const [kind, , list] of NAMED) { if (kind !== 'still' && !o.kinds.includes(kind)) out.push(`no such kind: ${kind}`); for (const w of list.split(',')) { if (o.blocked(w)) out.push(`the guard stops "${w}"`); if (mods.has(w) && kind !== 'still') out.push(`"${w}" is a word that changes a thing`);
    const p = w.split(' '); if (p.length > 1) { if (p.length < 3) for (const x of p) if (o.keepApart.includes(x)) out.push(`"${w}" takes "${x}", a word he meets after the loss`); if (p.length === 2 && mods.has(p[0]) && things.has(p[1])) out.push(`"${w}" is a "${p[1]}" that is ${p[0]}`); } } }
  for (const w of [...Object.keys(REMARKS), ...Object.keys(REMARKS_MANY), ...bodies.keys()]) if (!all.has(w)) out.push(`a remark or a body for "${w}", which has no nature`);
  const standing = new Set(NAMED.filter(r => r[0] === 'still').flatMap(r => r[2].split(',')));   // (task WK1)
  for (const w of graves.keys()) { if (!standing.has(w)) out.push(`the grave word "${w}" does not stand still`); if (REMARKS[w]?.[0] || REMARKS_MANY[w]?.[0] || bodies.has(w)) out.push(`the grave word "${w}" has a remark or a body of its own`); }   // (task WK1)
  for (const [w, l] of Object.entries(SAME)) for (const x of l.split(',')) if (o.blocked(x)) out.push(`the guard stops "${x}" (${w})`);
  const seen = new Map<string, string>(); for (const [w, [t]] of Object.entries({ ...REMARKS, ...REMARKS_MANY })) { if (t && seen.has(t) && !/^(mum|mom|poop?)$/.test(w)) out.push(`"${w}" and "${seen.get(t)}" share a remark`); seen.set(t, w); }
  return out;
}
