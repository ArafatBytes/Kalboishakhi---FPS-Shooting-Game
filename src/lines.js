// Everything anyone says. [Bangla, English subtitle, feeling, 1 if it is strong language (the menu can turn those off)].
// tools/voices.py turns each line into speech for every voice in the group, and the game picks a random variant.
// People talk here the way they do on a Dhaka street; nobody reads from a textbook.
// Feelings: cmd (order), calm, tense, shout, anger, fear, pain, joke
export const VOICES = {
  cop: ['c0', 'c1', 'c2', 'c3', 'c4'],               // c0 is you; Doel, Shalik, Bulbul, Chil follow
  red: ['r1', 'r2', 'r3', 'r4', 'r5', 'r6'], boss: ['b1'],
  civ: ['f1', 'm1', 'm2'], wit: ['f2'], cmd: ['hq'],
};
export const NAMES_BN = { Doel: 'দোয়েল', Shalik: 'শালিক', Bulbul: 'বুলবুল', Chil: 'চিল', Rahima: 'রহিমা', Jamal: 'জামাল', Kobir: 'কবির', Command: 'কমান্ড', You: 'আপনি', Hostile: 'সন্ত্রাসী', Lead: 'আপনি', Shahana: 'শাহানা', 'Kana Jobbar': 'কানা জব্বার', 'Tiger Mokles': 'টাইগার মোখলেস', 'Pistol Babu': 'পিস্তল বাবু', 'Kala Manik': 'কালা মানিক' };
export const LINES = {
  // ---- officers: everyday police talk
  shout: { by: 'cop', t: [
    ["ওই! পুলিশ! বন্দুক ফালা!", "Oi! Police! Drop the gun!", "shout"],
    ["হাত উঠা! হাত উঠা শালা!", "Hands up! Get your hands up, you bastard!", "shout"],
    ["একদম নড়বি না! গুলি কইরা দিমু!", "Don't you move! I'll shoot!", "shout"],
    ["শুইয়া পড়! মাটিতে শো, হারামজাদা!", "Get down! On the ground, you swine!", "shout"],
    ["ফালা কইলাম! ফালা ওইটা!", "Drop it, I said! Drop that thing!", "shout"],
    ["খাড়া! ওই শুয়োরের বাচ্চা, খাড়া!", "Freeze! You son of a pig, freeze!", "shout",1]] },
  contact: { by: 'cop', t: [
    ["ওই যে! সামনে একটা!", "There! One in front!", "shout"],
    ["আরে, একটারে দেখছি!", "Hey, I've got eyes on one!", "tense"],
    ["গুলি করতেছে! সাবধান!", "He's shooting! Watch out!", "shout"]] },
  contact_up: { by: 'cop', t: [
    ["উপরে! উপরে একটা আছে!", "Upstairs! There's one up there!", "shout"],
    ["সিঁড়ির মাথায়! দ্যাখেন, দ্যাখেন!", "Top of the stairs! Look, look!", "shout"]] },
  contact_down: { by: 'cop', t: [
    ["নিচে! নিচের তলায় একটা!", "Below! One downstairs!", "shout"],
    ["ওই, সিঁড়ির নিচে লুকাইছে!", "Hey, he's hiding under the stairs!", "shout"]] },
  reload: { by: 'cop', t: [
    ["গুলি শেষ, খাড়ান একটু!", "Out of ammo, hold on!", "tense"],
    ["ম্যাগাজিন পাল্টাই! আমারে দেইখেন!", "Changing mags! Cover me!", "shout"]] },
  secured: { by: 'cop', t: [
    ["ধরছি শালারে।", "Got the bastard.", "calm"],
    ["হ, হাতকড়া লাগাইছি। আর নড়তে পারব না।", "Yeah, he's cuffed. He's not going anywhere.", "calm"],
    ["চুপ কইরা বইসা থাক, একদম চুপ।", "Sit there quietly. Not a sound.", "tense"]] },
  freed: { by: 'cop', t: [
    ["ভয় পাইয়েন না ভাই, আমরা পুলিশ। আসেন, আসেন।", "Don't be scared, brother, we're police. Come on, come.", "calm"],
    ["আর ভয় নাই। যান, তাড়াতাড়ি বাইরে যান।", "You're all right now. Go on, get outside quickly.", "calm"]] },
  wirecut: { by: 'cop', t: [
    ["তার কাইটা দিছি। বাপরে বাপ!", "Wire cut. Good grief!", "calm"]] },
  kill: { by: 'cop', t: [
    ["একটা গেছে।", "That's one gone.", "calm"],
    ["পইড়া গেছে শালা।", "The bastard's down.", "calm"]] },
  onyou: { by: 'cop', t: [
    ["আছি স্যার, আপনার পিছনেই আছি।", "I'm here, sir, right behind you.", "calm"],
    ["আসতেছি, আসতেছি।", "Coming, coming.", "calm"]] },
  holding: { by: 'cop', t: [
    ["আচ্ছা, এইখানেই আছি।", "All right, I'm staying here.", "calm"],
    ["ঠিক আছে, খাড়াইলাম।", "Okay, holding.", "calm"]] },
  moving: { by: 'cop', t: [
    ["যাইতেছি।", "On my way.", "calm"],
    ["আচ্ছা স্যার, যাইতেছি।", "All right sir, I'm going.", "calm"]] },
  stacking: { by: 'cop', t: [
    ["দরজায় যাইতেছি। আস্তে, আস্তে।", "Going to the door. Easy, easy.", "tense"]] },
  breaching: { by: 'cop', t: [
    ["ভাঙতেছি! ঢুক, ঢুক, ঢুক!", "Breaking it! In, in, in!", "shout"]] },
  blue_move: { by: 'cop', t: [
    ["নীল দল আগাইতেছি।", "Blue team moving up.", "calm"]] },
  blue_clear: { by: 'cop', t: [
    ["এই ঘরে কেউ নাই।", "Nobody in this room.", "calm"],
    ["ঘর ফাঁকা! চল, পরেরটায় চল।", "Room empty! Come on, next one.", "tense"]] },
  blue_done: { by: 'cop', t: [
    ["আমাগো কাজ শেষ স্যার। এইখানেই আছি।", "Our part's done, sir. We're holding here.", "calm"]] },
  hurt: { by: 'cop', t: [
    ["আহ! লাগছে রে, গুলি লাগছে!", "Ah! I'm hit, I'm hit!", "pain"],
    ["ও মা! মাইরা ফালাইলো রে!", "Oh mother! They've got me!", "pain"],
    ["আহ! শালার পুত!", "Agh! Son of a bitch!", "pain",1]] },
  mandown: { by: 'cop', t: [
    ["আমাগো একজন পইড়া গেছে! তাড়াতাড়ি আসেন!", "One of ours is down! Get here quick!", "shout"]] },
  see_sniper: { by: 'cop', t: [
    ["স্নাইপার! মাথা নিচা কর! মাথা নিচা কর!", "Sniper! Heads down! Heads down!", "shout"]] },
  see_shield: { by: 'cop', t: [
    ["ঢাল নিয়া আইতেছে! পায়ে মার! পায়ে মার!", "He's coming with a shield! Hit the legs! The legs!", "shout"]] },
  see_rusher: { by: 'cop', t: [
    ["দা নিয়া আইতেছে! ওরে বাবা, মার!", "He's coming with a machete! Oh lord, shoot!", "shout"]] },
  see_heavy: { by: 'cop', t: [
    ["বড় বন্দুক! সর, সর! আড়ালে যা!", "Big gun! Move, move! Get behind something!", "shout"]] },
  see_bomber: { by: 'cop', t: [
    ["ওর হাতে ককটেল! ভাগ, ভাগ!", "He's got a cocktail! Run, run!", "shout"]] },
  o_item: { by: 'cop', t: [
    ["পাইছি! এইটাই তো খুঁজতেছিলাম।", "Got it! That's just what we were after.", "calm"],
    ["এইটাও নিলাম।", "Taking this one too.", "calm"]] },
  // ---- what you say yourself
  o_follow: { by: 'cop', t: [
    ["আমার পিছনে আয়।", "Come behind me.", "cmd"]] },
  o_hold: { by: 'cop', t: [
    ["খাড়া এইখানে। কেউ নড়বি না।", "Stop here. Nobody move.", "cmd"]] },
  o_move: { by: 'cop', t: [
    ["ওইদিকে যা।", "Go over there.", "cmd"]] },
  o_stack: { by: 'cop', t: [
    ["দরজায় যা। আওয়াজ করবি না।", "Get on the door. Don't make a sound.", "cmd"]] },
  o_breach: { by: 'cop', t: [
    ["ভাঙ! ভাঙ দরজা!", "Break it! Break the door!", "shout"]] },
  o_go: { by: 'cop', t: [
    ["নীল দল, আগা।", "Blue team, move up.", "cmd"]] },
  o_stop: { by: 'cop', t: [
    ["নীল দল, খাড়া।", "Blue team, stop.", "cmd"]] },
  flash: { by: 'cop', t: [
    ["ফ্ল্যাশ মারলাম! চোখ বন্ধ কর!", "Flash going in! Shut your eyes!", "shout"],
    ["এই নে, ফ্ল্যাশ খা শালা!", "Here, eat this flash, you bastard!", "shout"]] },
  smoke: { by: 'cop', t: [
    ["ধোঁয়া মারলাম!", "Smoke going in!", "shout"]] },
  locked: { by: 'cop', t: [
    ["ধুর, তালা মারা।", "Damn, it's locked.", "calm"]] },
  charge: { by: 'cop', t: [
    ["লাগাইছি! সর, সর, সর!", "It's on! Move, move, move!", "tense"]] },
  // ---- the gang: Dhaka street talk
  h_spot: { by: 'red', t: [
    ["ওই, পুলিশ! পুলিশ আইছে!", "Hey, police! The police are here!", "shout"],
    ["হালার পো পুলিশ আইয়া পড়ছে রে!", "The bloody cops have turned up!", "shout"],
    ["ওই যে! মার! মার শালারে!", "There! Shoot! Shoot the bastard!", "shout"],
    ["ভিতরে ঢুইকা পড়ছে, ওই!", "They've got inside, hey!", "shout"],
    ["ওই মাদারচোদ, খাড়া!", "You motherfucker, stop right there!", "shout",1]] },
  h_taunt: { by: 'red', t: [
    ["আয় হালার পো! সাহস থাকলে সামনে আয়!", "Come on, you bastard! Come out if you dare!", "anger"],
    ["কুত্তার বাচ্চা! আইজকা তুই শ্যাষ!", "Son of a dog! You're finished today!", "anger"],
    ["ওই হারামজাদা, বাইর হ! বাইর হ কইতাছি!", "You swine, come out! Come out, I'm telling you!", "anger"],
    ["মামা, এইটা আমাগো এলাকা, বুঝছস?", "Listen, pal, this is our turf, got it?", "anger"],
    ["ভাগ ব্যাটা! পুলিশগিরি দেখাইতে আইছস?", "Get lost! Come to show off your police act, have you?", "anger"],
    ["খানকির পোলা, আইজকা তোরে খাইছি!", "You son of a whore, I'll have you today!", "anger",1],
    ["বাইনচোদ! কই লুকাইছস, বাইর হ!", "Sisterfucker! Where are you hiding? Get out here!", "anger",1],
    ["তোর বালের পুলিশরে আমি গুনি না!", "I don't give a shit about your police!", "anger",1]] },
  h_hear: { by: 'red', t: [
    ["কে রে? ওই, কে ওইখানে?", "Who's that? Hey, who's there?", "tense"],
    ["কীয়ের আওয়াজ হইলো রে?", "What was that noise?", "tense"],
    ["ওই, যা তো, দেইখা আয় কী হইলো।", "Hey, go and see what that was.", "tense"]] },
  h_lost: { by: 'red', t: [
    ["কই গেল হালায়?", "Where's the bastard gone?", "anger"],
    ["খোঁজ, খোঁজ! যাইবো কই?", "Look for him! Where can he go?", "shout"],
    ["ধুর বাল, কই গেল?", "Oh shit, where did he go?", "anger",1]] },
  h_reload: { by: 'red', t: [
    ["গুলি শ্যাষ! ওই, সামলা একটু!", "I'm out! Hey, cover for me!", "shout"],
    ["খাড়া, ম্যাগাজিন পাল্টাই!", "Hang on, changing mags!", "shout"]] },
  h_flank: { by: 'red', t: [
    ["ঘুইরা যা! পিছন দিয়া ধর হালারে!", "Go round! Grab the bastard from behind!", "shout"],
    ["তুই ওইদিক দিয়া যা, আমি এইদিক দিয়া!", "You go that way, I go this way!", "shout"]] },
  h_nade: { by: 'red', t: [
    ["ককটেল মার! মার ককটেল!", "Throw the cocktail! Throw it!", "shout"],
    ["এই ল, খা! বোমা খা!", "Here, eat it! Eat this bomb!", "anger"]] },
  h_down: { by: 'red', t: [
    ["ওরে, মাইরা ফালাইছে রে!", "Oh God, they've killed him!", "shout"],
    ["কাল্লু পইড়া গেছে! ওই, কাল্লু!", "Kallu's down! Hey, Kallu!", "shout"]] },
  h_retreat: { by: 'red', t: [
    ["পিছে যা! পিছে যা রে!", "Get back! Get back!", "fear"],
    ["পলা! জান বাঁচাইতে চাইলে পলা!", "Run! Run if you want to live!", "fear"]] },
  h_yield: { by: 'red', t: [
    ["মাইরেন না স্যার! আল্লাহর দোহাই লাগে, মাইরেন না!", "Don't kill me, sir! For God's sake, don't!", "fear"],
    ["মাফ কইরা দেন স্যার! আর করুম না, মাফ কইরা দেন!", "Forgive me, sir! I won't do it again, forgive me!", "fear"],
    ["ফালাইয়া দিছি! এই যে, ফালাইয়া দিছি!", "I've dropped it! Look, I've dropped it!", "fear"],
    ["স্যার, আমার ঘরে ছোট ছোট পোলাপান আছে স্যার!", "Sir, I've got little children at home, sir!", "fear"]] },
  h_stun: { by: 'red', t: [
    ["কিছু দেখি না! ওরে, কিছু দেখি না!", "I can't see! Oh God, I can't see!", "pain"],
    ["আহ! আমার চোখ! চোখ গেল রে!", "Ah! My eyes! My eyes are gone!", "pain"]] },
  h_hurt: { by: 'red', t: [
    ["আহ! লাগছে রে!", "Ah! I'm hit!", "pain"],
    ["ও মা গো! মইরা গেলাম!", "Oh mother! I'm dying!", "pain"],
    ["উফ! হালার পো!", "Agh! You bastard!", "pain"],
    ["আহ! মাদারচোদ!", "Agh! Motherfucker!", "pain",1]] },
  h_fake: { by: 'red', t: [
    ["হা! বলদ পুলিশ! ল, এইবার মর!", "Ha! Stupid cops! Here, now die!", "anger"]] },
  h_rush: { by: 'red', t: [
    ["রেডিওটা ভাঙ! জলদি কর!", "Smash the radio! Quick!", "shout"],
    ["চল চল চল! ঢুইকা পড়!", "Go, go, go! Get in!", "shout"]] },
  h_solo: { by: 'red', t: [
    ["ধুর বাল! এই বৃষ্টি আর থামবো না?", "Oh, bugger! Will this rain never stop?", "joke",1],
    ["এক কাপ চা হইলে যা জমতো না!", "A cup of tea would be just perfect now!", "joke"],
    ["উফ, মশায় খাইয়া ফালাইলো রে!", "Ugh, the mosquitoes are eating me alive!", "joke"],
    ["বউ ফোন দিছিল, ধরি নাই। আইজ খবর আছে।", "The wife rang and I didn't pick up. I'm in for it tonight.", "joke"],
    ["হালার ঠান্ডাও পড়ছে একখান।", "Bloody hell, it's gone cold.", "joke"]] },
  // ---- talks: a and b are the two halves, matched by number
  h_a: { by: 'red', t: [
    ["ওই মামা, বিড়ি আছে? দে না একটা।", "Hey mate, got a smoke? Give us one.", "joke"],
    ["কারেন্ট গেলে জেনারেটর চালাইবো কেডা?", "If the power goes, who's starting the generator?", "joke"],
    ["বস কইছে, ফজরের আগে মাল সরাইতে হইবো।", "Boss says the stuff has to be gone before dawn prayers.", "joke"],
    ["ওই, পুলিশ-টুলিশ আইবো নাকি রে?", "Hey, you think the cops or anyone will come?", "joke"],
    ["আইজকা বাংলাদেশের খেলা আছিল না? কী হইলো রে?", "Wasn't Bangladesh playing today? What happened?", "joke"],
    ["খিদায় প্যাট জ্বলতাছে। খিচুড়ি আছে নাকি?", "My stomach's burning. Any khichuri left?", "joke"],
    ["ওই ছ্যামড়া! ঘুমাস ক্যান? বস দেখলে পিডাইবো!", "Hey, kid! Why are you sleeping? Boss will thrash you!", "joke"]] },
  h_b: { by: 'red', t: [
    ["নাই রে মামা। বৃষ্টি থামুক, তুই গিয়া আনিস।", "None left, mate. When the rain stops you can go and get some.", "joke"],
    ["আমি পারুম না ভাই। ওই ঘরে ভূত আছে।", "Not me, brother. That room's haunted.", "joke"],
    ["এই ঝড়-তুফানে টেরাক চলবো ক্যামনে, ক তো?", "How is a truck going to move in this storm, tell me that?", "joke"],
    ["আরে ধুর! এই তুফানে কোন পাগলে বাইর হয়?", "Oh, come off it! What madman goes out in this storm?", "joke"],
    ["আরে কারেন্টই নাই, খেলা দেখুম ক্যামনে?", "There's no power, so how would I watch it?", "joke"],
    ["নিচে যা, ক্যান্টিনে গিয়া দ্যাখ।", "Go down and look in the canteen.", "joke"],
    ["ঘুমাই না রে ভাই। চোখ বন্ধ কইরা চিন্তা করি।", "I'm not asleep, brother. I'm thinking with my eyes shut.", "joke"]] },
  // ---- other kinds of gangster, and the boss
  h_charge: { by: 'red', t: [
    ["কোপা! কোপা শালারে!", "Chop him! Chop the bastard!", "anger"],
    ["আয়! আইজকা কাইটা টুকরা করুম!", "Come here! I'll cut you to pieces today!", "anger"],
    ["মাইরা ফালামু! মাইরা ফালামু তোরে!", "I'll kill you! I'll kill you!", "anger"]] },
  h_whistle: { by: 'red', t: [
    ["ওই, পুলিশ আইছে! সব ওঠ! ওঠ, ওঠ!", "Hey, it's the police! Everybody up! Up, up!", "shout"]] },
  h_shield: { by: 'red', t: [
    ["মার, গুলি মার! দেখি তোর কত গুলি আছে!", "Go on, shoot! Let's see how many bullets you've got!", "anger"]] },
  b_taunt: { by: 'boss', t: [
    ["ওই, আমারে চিনস তুই? এই পুরা এলাকা আমার কথায় চলে!", "Oi, do you know who I am? This whole area runs on my word!", "anger"],
    ["কত লাগবো ক? দুই লাখ? পাঁচ লাখ? যা চাস, দিমু!", "How much, then? Two lakh? Five lakh? Whatever you want!", "tense"],
    ["কেউ জ্যান্ত ফিরতে পারবি না, শুনছস?", "None of you will leave here alive, you hear?", "anger"],
    ["শুয়োরের বাচ্চা, তোর চাকরি আমি খামু!", "You son of a pig, I'll have your job for this!", "anger",1]] },
  b_yield: { by: 'boss', t: [
    ["থাম, থাম! আরে থাম রে ভাই! ধরা দিলাম!", "Stop, stop! For heaven's sake, stop! I give up!", "fear"],
    ["আমার উকিল আইবো, তারপর কথা কমু।", "My lawyer will come. Then I'll talk.", "tense"]] },
  // ---- the witness
  w_free: { by: 'wit', t: [
    ["আমি শাহানা, সাংবাদিক। উফ, আমি তো ভাবছিলাম আর কেউ আসবেই না। চলেন।", "I'm Shahana, a journalist. God, I thought nobody was ever coming. Let's go.", "calm"]] },
  w_follow: { by: 'wit', t: [
    ["একটু দাঁড়ান না ভাই, আসতেছি তো!", "Wait a second, brother, I'm coming!", "tense"],
    ["ওরা কি পিছনে পিছনে আসতেছে?", "Are they coming after us?", "fear"],
    ["সব প্রমাণ আমার কাছে আছে, বুঝছেন?", "I've got all the proof on me, you understand?", "calm"]] },
  w_cower: { by: 'wit', t: [
    ["কেউ আছেন? ভাই, আমারে এইখান থেকে বের করেন!", "Is anyone there? Please, get me out of here!", "fear"]] },
  // ---- mill workers
  c_cower: { by: 'civ', t: [
    ["বাঁচান! ও ভাই, কেউ আছেন? বাঁচান!", "Help! Brother, is anyone there? Help!", "fear"],
    ["আমারে মাইরেন না গো! আমি লেবার মানুষ!", "Please don't kill me! I'm only a labourer!", "fear"],
    ["ইয়া আল্লাহ, রক্ষা করো। ইয়া আল্লাহ!", "Oh God, save us. Oh God!", "fear"]] },
  c_scream: { by: 'civ', t: [
    ["ও মা গো! বাঁচাও! বাঁচাও!", "Oh mother! Help! Help!", "fear"]] },
  c_free: { by: 'civ', t: [
    ["আল্লাহ আপনাগো ভালো করুক, বাবা।", "God bless you all, my dear.", "calm"],
    ["ভাই, আপনেরা না আইলে আইজ মইরাই যাইতাম।", "Brother, if you hadn't come I'd have died today.", "calm"],
    ["সাবধানে যাইয়েন ভাই, উপরে আরও আছে!", "Go carefully, brother, there are more upstairs!", "fear"]] },
  c_safe: { by: 'civ', t: [
    ["বাইরে আইছি ভাই। আল্লাহ বাঁচাইছে।", "I'm out, brother. God saved me.", "calm"]] },
  // ---- command, on the radio
  q_extract: { by: 'cmd', t: [
    ["শোনো সবাই। তিনজন শ্রমিক ভিতরে আটকা। তিনজনকেই জ্যান্ত চাই, বুঝছো?", "Listen, everyone. Three workers are stuck inside. I want all three alive, understood?", "cmd"]] },
  q_defuse: { by: 'cmd', t: [
    ["ভিতরে বোমা আছে একটা। আওয়াজ শুনে শুনে খুঁজো। সময় কিন্তু বেশি নাই।", "There's a bomb in there. Follow the sound and find it. There isn't much time.", "cmd"]] },
  q_siege: { by: 'cmd', t: [
    ["যেমনেই হোক, রেডিওটা বাঁচাও। ওরা আসতেছে।", "Whatever it takes, save that radio. They're coming.", "cmd"]] },
  q_wave: { by: 'cmd', t: [
    ["আসতেছে, আসতেছে! রেডি হও সবাই!", "They're coming, they're coming! Everyone get ready!", "shout"]] },
  q_beaten: { by: 'cmd', t: [
    ["সাবাশ! এইবার ঠেকাইছো। আরেক দল আসতেছে কিন্তু।", "Well done! You held them. Mind you, there's another lot coming.", "cmd"]] },
  q_radio: { by: 'cmd', t: [
    ["আরে রেডিও ভাঙতেছে! রেডিও বাঁচাও!", "Hey, they're smashing the radio! Save the radio!", "shout"]] },
  q_down: { by: 'cmd', t: [
    ["আমাদের একজন পড়ে গেছে। সাবধানে, খুব সাবধানে।", "We've lost a man. Careful now, very careful.", "cmd"]] },
  q_safe1: { by: 'cmd', t: [
    ["একজন বের হইছে। আর দুইজন বাকি।", "One's out. Two to go.", "cmd"]] },
  q_safe2: { by: 'cmd', t: [
    ["দুইজন বের হইছে। আর একজন, আর একজন।", "Two are out. One more, just one more.", "cmd"]] },
  q_minute: { by: 'cmd', t: [
    ["আর এক মিনিট! আরে তাড়াতাড়ি করো!", "One minute left! Come on, hurry up!", "shout"]] },
  q_unlawful: { by: 'cmd', t: [
    ["আরে করো কী! ও তো হাত উঠাইছিল! মারলা কেন?", "What are you doing! He had his hands up! Why did you shoot him?", "anger"]] },
  q_capture: { by: 'cmd', t: [
    ["ব্যাটারে জ্যান্ত ধরবা। মইরা গেলে কিন্তু সব শেষ।", "Take the man alive. If he dies, that's the end of it.", "cmd"]] },
  q_evidence: { by: 'cmd', t: [
    ["ভিতরে চারটা প্রমাণ আছে। পোড়ায় ফেলার আগে তিনটা অন্তত নিয়া আসো।", "There are four pieces of evidence inside. Bring out at least three before they burn them.", "cmd"]] },
  q_escort: { by: 'cmd', t: [
    ["সাংবাদিক শাহানারে ভিতরে আটকায় রাখছে। খুঁইজা বের করো, ভালোমতো নিয়া আসো।", "They're holding the journalist Shahana inside. Find her and bring her out safe.", "cmd"]] },
  q_sweep: { by: 'cmd', t: [
    ["পুরা এলাকা ক্লিয়ার করো। একটাও যেন না থাকে।", "Clear the whole place. I don't want one of them left.", "cmd"]] },
  q_bombs: { by: 'cmd', t: [
    ["তিনটা বোমা, ঘড়ি একটাই। একটা একটা করে খুঁজো।", "Three bombs, one clock. Find them one at a time.", "cmd"]] },
  q_nextbomb: { by: 'cmd', t: [
    ["একটা গেছে। আরেকটা চালু হইয়া গেছে, খুঁজো খুঁজো!", "That's one. Another one has started, find it, find it!", "cmd"]] },
  q_item: { by: 'cmd', t: [
    ["হ, ভালো হইছে। বাকিগুলাও খুঁজো।", "Yes, good. Look for the others too.", "cmd"]] },
  q_exit: { by: 'cmd', t: [
    ["হইছে, এতেই চলবে। এইবার বের হও।", "That'll do, that's enough. Now get out.", "cmd"]] },
  q_burn: { by: 'cmd', t: [
    ["আরে পোড়ায় ফেলতেছে! তাড়াতাড়ি যাও!", "They're burning it! Get over there, quick!", "shout"]] },
  q_hunters: { by: 'cmd', t: [
    ["আরও লোক আসতেছে! মেয়েটারে দেইখা রাইখো!", "More of them are coming! Look after the girl!", "shout"]] },
  q_gotboss: { by: 'cmd', t: [
    ["ধরছো ব্যাটারে? সাবাশ! একদম সাবাশ!", "You've got him? Well done! Well done indeed!", "cmd"]] },
  q_win: { by: 'cmd', t: [
    ["কাজ শেষ। সাবাশ রে বাবা, সাবাশ!", "Job done. Well done, lads, well done!", "cmd"]] },
  q_lose: { by: 'cmd', t: [
    ["হইলো না রে। সবাই ফেরত আসো।", "It didn't work out. Everyone come back.", "cmd"]] },
};
// Which variant to say: never the same twice running, and no strong language when the player has it off.
export const pickLine = (k, strong, last) => { const t = LINES[k]?.t; if (!t) return 0; let o = t.map((_, i) => i).filter(i => strong || !t[i][3]); if (o.length > 1) o = o.filter(i => i !== last); return o[(Math.random() * o.length) | 0] ?? 0; };
export const mild = (k, i) => LINES[k]?.t[i]?.[3] ? Math.max(0, LINES[k].t.findIndex(q => !q[3])) : i;
export const lineOf = (k, i) => LINES[k]?.t[i] || LINES[k]?.t[0] || null;
const FIX = { Doel: 'c1', Shalik: 'c2', Bulbul: 'c3', Chil: 'c4', Rahima: 'f1', Jamal: 'm1', Kobir: 'm2', Shahana: 'f2' };
export const castVoice = (team, id, name) => FIX[name] || (team === 'red' ? VOICES.red[id % 6] : team === 'civ' ? 'm1' : VOICES.cop[id % 5]);
