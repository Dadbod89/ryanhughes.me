// Bellweather Municipal Light • recovered material
const rooms=['Transformer Hall','Relay Office','Cable Tunnels','Broadcast Studio','The Nursery'];
const people=[
 {name:'Dioda',color:'#ffe432',voice:'dioda1',line:'I saved eleven seconds for you.',sign:'The keeper',reply:'You carry Bellweather’s last eleven seconds.',
  text:'Kit drew you on a light bill. Her dad built you at the kitchen table. When he tried out your speaker, you whistled back at the kettle. Kit called you Little Bird. For years your job was to blink every porch light in Bellweather goodnight. You still remember the order.'},
 {name:'Dial',color:'#ff6679',voice:'dial',line:'Someone is on the other line.',sign:'The operator',reply:'Jump over Dial’s rush along the floor.',
  text:'People used to call the station to ask when the power would come back. Dial liked the sound of people waiting together. After the blackout, all thirty thousand lines started ringing at once. Now Dial races after every sound, desperate to pick up.'},
 {name:'Moth',color:'#84f8d7',voice:'moth',line:'You left a light on.',sign:'The lamplighter',reply:'Watch the arc and leap over Moth’s low pass.',
  text:'Every winter Moth flew out to find families stranded by snow. One bright window meant “come home.” Two meant “stay away.” Since the blackout, a single lamp has been burning in the bay. Moth keeps diving for it. Each time, a little more water gets into the bulb.'},
 {name:'Chorus',color:'#ff93c9',voice:'chorus',line:'And now, a word from you.',sign:'The presenter',reply:'Jump over each wave of static.',
  text:'Channel 11 had one employee and thirty thousand voices. In the morning Chorus read birthday cards. At night the town sang through the screen. The Board found a use for all those voices. Listen closely between waves of static and you can still hear Chorus trying to warn you.'},
 {name:'Twisted Dioda',color:'#ff677e',voice:'dioda2',line:'Don’t be scared. I only keep the parts I like.',sign:'The rescue drawing',reply:'Spend battery to transform and banish threats on contact.',
  text:'On the back of the bill, Kit gave you four legs to brace against a flood and six bright claws to pull people out. When the Board ordered you to forget this shape, you kept the drawing folded inside your heart. You threw away the order.'}
];
const nights=[
 {name:'The last eleven seconds',face:0,
  call:'Hey, little bird. It’s Kit. If you can hear this, I’m still in the station.',
  intro:'You’re Dioda, the little breaker box Kit drew on a light bill. When Bellweather went dark, you caught the town’s last eleven seconds in your battery. A year later, Kit’s voice wakes you. Follow it through the relays.',
  shift:'A folded scrap slips out of your chest. It’s Kit’s drawing of your Twisted form. Under the long legs and rainbow claws she wrote, “For when my little bird has to carry someone.” The first relay gives you enough copper for one repair.',
  question:'What will you mend?',
  choices:[['Stitch your heart','Gain one extra heart every night.'],['Wind a longer coil','Stay Twisted longer on each charge.']],
  after:['Your new heart beats a little ahead of the old one.','Six bright claws uncurl at the touch of a wire.']},
 {name:'The party line',face:1,
  call:'I heard Dad on the office phone. He’s been dead for nine years.',
  intro:'You plug your tail into the switchboard. Dad whistles the two notes he used to test your speaker. You answer out of habit. At the far end of the office, Dial starts running.',
  shift:'The tape runs on. “Kit, I found out how the Board keeps the lights on. They’re burning our memories. Three seconds for a streetlamp. Eleven for a house.” A wire under the desk hums with stolen power.',
  question:'Where does the wire go?',
  choices:[['Wind down Dial’s motor','Slow Dial’s rush for the rest of the journey.'],['Feed your battery','Recharge faster between transformations.']],
  after:['For once, you hear Dial take a breath.','A warm current runs down your tail.']},
 {name:'Under the bay',face:2,
  call:'The lights down here blink in time with my heart. Watch.',
  intro:'A second Bellweather hangs upside down in the water below the tunnels. Moth is diving for a light in your old kitchen. Someone inside is writing your name on the glass.',
  shift:'It’s Kit. You press a claw to the window. “Two sounds will bring us back,” she mouths. “My heartbeat and your whistle.” The house drifts out to sea. Behind you, Moth’s wings are filling with water.',
  question:'Which light do you follow?',
  choices:[['Follow the reflection','Catch Kit’s heartbeat, half of the return signal.'],['Guide Moth to shore','Moth stays outside for the last two nights.']],
  after:['Kit’s heartbeat ticks inside your broken heart.','Moth folds two wet wings around a dockside lamp.']},
 {name:'Channel eleven',face:3,
  call:'Whatever you do, don’t let them broadcast my voice.',
  intro:'A cardboard sun rolls up over a model of Bellweather. Chorus plays Kit’s laugh for an empty audience. When the applause dies down you hear fingernails tapping the inside of the screen.',
  shift:'You wind the tape backward around a claw. There’s Kit climbing into the main relay to stop the furnace. She points to a cradle in the Nursery. The red light above your microphone comes on.',
  question:'One track is still recording.',
  choices:[['Record your whistle','Save your half of the return signal.'],['Erase the master tape','Silence Chorus for the final night.']],
  after:['Your two notes come back, one breath behind.','The applause slows to rain on a tin roof.']},
 {name:'The little switch',face:0,
  call:'You kept the porch light on. I could see it from inside the wires.',
  intro:'The Nursery smells of sawdust and warm plastic. In your old cradle lies the other half of the light bill. Kit signed both drawings with the same name. She pressed so hard you can feel each letter with your eye shut.',
  shift:'The relay opens. Kit is holding back a tide of faces with both arms. You take the weight on six bright claws. At last she has a hand free to touch your cheek. You ask, “Can I come home with you?”',
  question:'One charge left. Who gets tomorrow?'}
];
const choicesFinal=[
 ['Restart the grid','Give Bellweather back its morning.'],
 ['Open your battery','Free Kit and let the echoes go out to sea.'],
 ['Fold the bill','Stay inside your favorite eleven seconds.'],
 ['Whistle twice','Bring both halves of the return signal together.']
];
const endings=[
 ['The morning shift','You send all eleven seconds through the mains. The grocer finishes counting change. A dog catches a ball. Nobody remembers the girl who climbed into the wires. Every night you spell KIT in apartment windows. On the ninth night a child blinks a question mark back.',1],
 ['Low tide','Thirty thousand voices rush past you into the sea. Kit wakes on the steps with your cold little body in her lap. She carries you home through the empty streets. Nine winters later she finishes building a windmill. The first thing you hear is “Hey, little bird.”',2],
 ['A spare key','You fold the bill into a little house and crawl inside. The kitchen is warm. Dad burns the toast. Kit saves the bigger half for you. Just before she leaves for the station, you turn the paper over. The kitchen is warm.',0],
 ['The twelfth second','You whistle. Kit’s heartbeat fills the gap between the notes. For one beat the town and its reflection line up. You plant four feet on the bottom of the bay and pull a whole town through. On the walk home Kit asks if you need a hand. You give her all six claws.',4]
];
// Three tapes per night, in station order.
const tapes=[
 ['A drawing on the bill','Kit, age ten','The electric man asked why I put a heart on a box. I said otherwise how will it know which house to light up first? He gave me a pencil with a real little light in the end.'],
 ['Goodnight test','Dad’s workbench','The red switch makes the porch lamps blink. The yellow one appears to call every moth in the county to our kitchen. Kit thinks we should keep both.'],
 ['Public notice 11-B','The town council','Starting Monday, any unused portion of the day will be returned to Municipal Light. You will find the credit on the reverse of your bill. Please do not send us your dreams.'],
 ['Thirty thousand rings','Dial’s log','I learned the sound of every house in Bellweather. At the bakery the phone rattles against a jar of spoons. At 9 Clove Street a little voice whistles before Kit can say hello.'],
 ['Emergency contact','Kit’s notebook','Dad left his voice in the wires the week he got sick. Sometimes I call to ask how long to boil an egg. It’s the one question I know he recorded an answer for.'],
 ['Night operator wanted','The Bellweather Star','Must be comfortable with long silences. Applicants who hear a second dial tone should remain where they are. An attendant will be with them yesterday.'],
 ['Winter rules','Harbor patrol','One lamp for home. Two for danger. If the lamp starts to move, follow it. If it knows the way better than you do, thank it when you get there.'],
 ['Salt in the socket','Diver’s report','Found two sets of footprints under Pier Six. My own boots, right down to the nail in the heel. Beside them, four rows of neat little holes. Something down there was holding the pier up.'],
 ['Lost property','A label sewn into a wing','Please return this lamp to the little girl at 9 Clove Street. She’s afraid of the dark. I am too. We can take turns.'],
 ['Birthday club','Channel 11','Chorus read all the birthdays twice today. The first time the children cheered. The second time their parents cried. We cut to the weather.'],
 ['A perfect substitute','Board meeting, reel three','The chairman asks if a recorded town still pays its bills. A woman in the back asks whether a recorded child grows up. Eleven seconds of dead air. The motion carries.'],
 ['Off the air','Studio floor manager','We took the set apart on Friday. On Saturday it was back, down to the coffee stain on the sun. The carpenter says the stain is on the wrong side this time.'],
 ['The first heart','Parts ledger','One tin case. Three armatures. Six lengths of colored wire. One unlisted component, folded from the overdue notice. The machine will not start without it.'],
 ['Twelve','Dioda’s practice tape','One, two, three, four, five, six, seven, eight, nine, ten, eleven. One, two, three. Kit says there’s another number. She won’t tell me what it sounds like.'],
 ['Little bird','Kit’s unsent letter','I used to find you by whistling into a wall socket. Now I need you to find me. Listen for my pulse under the water. Then whistle into the studio microphone. I’ll meet you on the other side of the song.']
];
