// Everything anyone says. [Bangla, English subtitle, feeling]. tools/voices.py turns each line into speech for every
// voice in the group, and the game picks a random variant. Officers speak standard Bangla, the gang speaks Dhaka street Bangla.
// Feelings: cmd (order), calm, tense, shout, anger, fear, pain, joke
export const VOICES = {
  cop: ['c0', 'c1', 'c2', 'c3', 'c4'],               // c0 is you; Doel, Shalik, Bulbul, Chil follow
  red: ['r1', 'r2', 'r3', 'r4', 'r5', 'r6'], boss: ['b1'],
  civ: ['f1', 'm1', 'm2'], wit: ['f2'], cmd: ['hq'],
};
export const NAMES_BN = { Doel: 'দোয়েল', Shalik: 'শালিক', Bulbul: 'বুলবুল', Chil: 'চিল', Rahima: 'রহিমা', Jamal: 'জামাল', Kobir: 'কবির', Command: 'কমান্ড', You: 'আপনি', Hostile: 'সন্ত্রাসী', Lead: 'আপনি', Shahana: 'শাহানা', 'Kana Jobbar': 'কানা জব্বার', 'Tiger Mokles': 'টাইগার মোখলেস', 'Pistol Babu': 'পিস্তল বাবু', 'Kala Manik': 'কালা মানিক' };
export const LINES = {
  // ---- officers
  shout: { by: 'cop', t: [['পুলিশ! অস্ত্র ফেলো!', 'Police! Drop the weapon!', 'shout'], ['হাত উপরে! হাত দেখাও!', 'Hands up! Show me your hands!', 'shout'], ['অস্ত্র নামাও! এক্ষুনি!', 'Weapon down! Right now!', 'shout'], ['মাটিতে শুয়ে পড়ো! নড়বে না!', 'Get on the ground! Do not move!', 'shout']] },
  contact: { by: 'cop', t: [['সামনে অস্ত্রধারী!', 'Armed man ahead!', 'shout'], ['একজনকে দেখছি!', 'Eyes on one!', 'tense'], ['শত্রু! শত্রু!', 'Contact! Contact!', 'shout']] },
  contact_up: { by: 'cop', t: [['উপরের তলায় একজন!', 'One upstairs!', 'shout'], ['সিঁড়ির উপরে! সাবধান!', 'Top of the stairs! Careful!', 'shout']] },
  contact_down: { by: 'cop', t: [['নিচের তলায় একজন!', 'One downstairs!', 'shout'], ['নিচে! সিঁড়ির নিচে!', 'Below! Bottom of the stairs!', 'shout']] },
  reload: { by: 'cop', t: [['রিলোড করছি!', 'Reloading!', 'tense'], ['ম্যাগাজিন বদলাচ্ছি, কাভার দাও!', 'Changing magazine, cover me!', 'shout']] },
  secured: { by: 'cop', t: [['আসামি আটক।', 'Suspect secured.', 'calm'], ['হাতকড়া পরানো হয়েছে।', 'Cuffs are on.', 'calm']] },
  freed: { by: 'cop', t: [['ভয় নেই, আমরা পুলিশ। চলুন, বের হন।', "Don't be afraid, we're police. Come on, out.", 'calm'], ['আপনি নিরাপদ। জলদি বাইরে যান।', "You're safe. Get outside, quickly.", 'calm']] },
  wirecut: { by: 'cop', t: [['তার কেটে দিয়েছি।', 'Wire cut.', 'calm']] },
  kill: { by: 'cop', t: [['একজন শেষ।', 'One down.', 'calm'], ['টার্গেট পড়ে গেছে।', 'Target down.', 'calm']] },
  onyou: { by: 'cop', t: [['আপনার পেছনে আছি।', 'Right behind you.', 'calm'], ['আসছি, স্যার।', 'Coming, sir.', 'calm']] },
  holding: { by: 'cop', t: [['পজিশন ধরে আছি।', 'Holding position.', 'calm'], ['এখানেই আছি।', 'Staying here.', 'calm']] },
  moving: { by: 'cop', t: [['এগোচ্ছি।', 'Moving up.', 'calm'], ['যাচ্ছি, স্যার।', 'Going, sir.', 'calm']] },
  stacking: { by: 'cop', t: [['দরজায় পজিশন নিচ্ছি।', 'Stacking on the door.', 'tense']] },
  breaching: { by: 'cop', t: [['দরজা ভাঙছি! ঢোকো, ঢোকো!', 'Breaching! Go, go!', 'shout']] },
  blue_move: { by: 'cop', t: [['নীল দল এগোচ্ছে।', 'Blue element moving.', 'calm']] },
  blue_clear: { by: 'cop', t: [['ঘর পরিষ্কার।', 'Room clear.', 'calm'], ['ক্লিয়ার! পরের ঘর।', 'Clear! Next room.', 'tense']] },
  blue_done: { by: 'cop', t: [['নীল দলের কাজ শেষ। পজিশন ধরে আছি।', 'Blue route complete. Holding.', 'calm']] },
  hurt: { by: 'cop', t: [['গুলি লেগেছে!', "I'm hit!", 'pain'], ['আঃ! আমি আহত!', "Ah! I'm wounded!", 'pain']] },
  mandown: { by: 'cop', t: [['আমাদের একজন পড়ে গেছে!', "We've got a man down!", 'shout']] },
  see_sniper: { by: 'cop', t: [['স্নাইপার! মাথা নিচু করো!', 'Sniper! Heads down!', 'shout']] }, see_shield: { by: 'cop', t: [['সামনে ঢাল নিয়ে আসছে! পায়ে গুলি করো!', 'Shield coming! Shoot his legs!', 'shout']] },
  see_rusher: { by: 'cop', t: [['দা হাতে দৌড়ে আসছে!', 'Man with a machete, running at us!', 'shout']] }, see_heavy: { by: 'cop', t: [['ভারী অস্ত্র! কাভার নাও!', 'Heavy weapon! Take cover!', 'shout']] }, see_bomber: { by: 'cop', t: [['ওর কাছে ককটেল আছে! সরো!', "He's got cocktails! Move!", 'shout']] },
  o_item: { by: 'cop', t: [['প্রমাণ পেয়েছি।', 'Evidence secured.', 'calm'], ['এইটা নিয়ে নিচ্ছি।', "I'm taking this one.", 'calm']] },
  // ---- what you say yourself
  o_follow: { by: 'cop', t: [['আমার পেছনে আসো।', 'On me.', 'cmd']] }, o_hold: { by: 'cop', t: [['এখানেই দাঁড়াও।', 'Hold here.', 'cmd']] }, o_move: { by: 'cop', t: [['ওদিকে যাও।', 'Move over there.', 'cmd']] },
  o_stack: { by: 'cop', t: [['দরজায় পজিশন নাও।', 'Stack on the door.', 'cmd']] }, o_breach: { by: 'cop', t: [['ভাঙো! ভাঙো!', 'Breach! Breach!', 'shout']] },
  o_go: { by: 'cop', t: [['নীল দল, এগিয়ে যাও।', 'Blue element, go.', 'cmd']] }, o_stop: { by: 'cop', t: [['নীল দল, থামো।', 'Blue element, hold.', 'cmd']] },
  flash: { by: 'cop', t: [['ফ্ল্যাশ ছুড়ছি!', 'Flash out!', 'shout'], ['চোখ বন্ধ করো! ফ্ল্যাশ!', 'Eyes shut! Flash!', 'shout']] }, smoke: { by: 'cop', t: [['ধোঁয়া দিচ্ছি!', 'Smoke out!', 'shout']] },
  locked: { by: 'cop', t: [['দরজায় তালা।', "It's locked.", 'calm']] }, charge: { by: 'cop', t: [['চার্জ বসানো হয়েছে। সরে যাও!', 'Charge set. Stand clear!', 'tense']] },
  // ---- the gang
  h_spot: { by: 'red', t: [['পুলিশ! পুলিশ!', 'Police! Police!', 'shout'], ['শালার পুলিশ আইছে!', 'The bloody police are here!', 'shout'], ['ওই যে! গুলি কর!', 'There! Shoot!', 'shout'], ['ভিতরে ঢুইকা পড়ছে!', "They've got inside!", 'shout']] },
  h_taunt: { by: 'red', t: [['আয় শালা! সাহস থাকলে সামনে আয়!', 'Come on, bastard! Come out if you dare!', 'anger'], ['কুত্তার বাচ্চা, আইজকা শ্যাষ তুই!', "Son of a dog, you're finished today!", 'anger'], ['হারামজাদা, মরবি আইজ!', "You swine, you'll die today!", 'anger'], ['এইটা আমগো এলাকা!', 'This is our turf!', 'anger'], ['যা ভাগ এইখান থেইকা!', 'Get the hell out of here!', 'anger']] },
  h_hear: { by: 'red', t: [['কে রে? কে ওইখানে?', "Who's that? Who's there?", 'tense'], ['কিসের শব্দ হইলো?', 'What was that noise?', 'tense'], ['ওই, দ্যাখ তো কী হইলো।', 'Hey, go see what happened.', 'tense']] },
  h_lost: { by: 'red', t: [['কই গেল শালা?', 'Where did the bastard go?', 'anger'], ['খুঁইজা বাইর কর!', 'Find him!', 'shout']] },
  h_reload: { by: 'red', t: [['গুলি শ্যাষ! কাভার দে!', "I'm out! Cover me!", 'shout'], ['ম্যাগাজিন পাল্টাইতাছি!', "I'm changing mags!", 'shout']] },
  h_flank: { by: 'red', t: [['ঘুইরা যা! পিছন থেইকা ধর!', 'Go round! Take them from behind!', 'shout'], ['দুই দিক থেইকা ঘিরা ফ্যাল!', 'Surround them from both sides!', 'shout']] },
  h_nade: { by: 'red', t: [['ককটেল মার! ককটেল!', 'Throw the cocktail!', 'shout'], ['এই ল, বোমা খা!', 'Here, eat this bomb!', 'anger']] },
  h_down: { by: 'red', t: [['ওরে মাইরা ফালাইছে!', "They've killed him!", 'shout'], ['একজন পইড়া গেছে!', 'One of ours is down!', 'shout']] },
  h_retreat: { by: 'red', t: [['পিছে যা! পিছে যা!', 'Fall back! Fall back!', 'fear'], ['পলা! পলা!', 'Run! Run!', 'fear']] },
  h_yield: { by: 'red', t: [['গুলি কইরেন না স্যার! গুলি কইরেন না!', "Don't shoot, sir! Don't shoot!", 'fear'], ['মাফ কইরা দেন স্যার!', 'Forgive me, sir!', 'fear'], ['অস্ত্র ফালাইয়া দিছি! মাইরেন না!', "I've dropped the gun! Don't kill me!", 'fear']] },
  h_stun: { by: 'red', t: [['চোখে কিছু দেখি না!', "I can't see anything!", 'pain'], ['আঃ! চোখ গেল রে!', 'Ah! My eyes!', 'pain']] },
  h_hurt: { by: 'red', t: [['আঃ! গুলি লাগছে!', "Ah! I'm hit!", 'pain'], ['ও মা গো!', 'Oh mother!', 'pain'], ['উফ! শালা!', 'Agh! Bastard!', 'pain']] },
  h_fake: { by: 'red', t: [['বোকা পুলিশ! এইবার মর!', 'Stupid cops! Now die!', 'anger']] },
  h_rush: { by: 'red', t: [['রেডিওটা ভাঙ! জলদি!', 'Smash the radio! Quick!', 'shout'], ['চল চল! ঢুইকা পড়!', 'Go, go! Get in!', 'shout']] },
  h_solo: { by: 'red', t: [['ধুর! এই ঝড় কি আর থামব না!', "Damn! Won't this storm ever stop?", 'joke'], ['এক কাপ চা হইলে জমতো।', 'A cup of tea would be perfect now.', 'joke'], ['মশার জ্বালায় আর পারি না!', "I can't take these mosquitoes any more!", 'joke'], ['বউয়ের ফোন ধরি নাই, আইজ খবর আছে।', "Didn't pick up my wife's call. I'm in trouble tonight.", 'joke']] },
  // talks: a and b are the two halves, matched by number
  h_a: { by: 'red', t: [['ওই মামা, একটা বিড়ি দে তো।', 'Hey mate, give me a smoke.', 'joke'], ['কারেন্ট গেলে জেনারেটর কে চালাইব?', 'If the power goes, who starts the generator?', 'joke'], ['বস কইছে, ভোরের আগে মাল সরাইতে হইব।', 'Boss says the goods must be gone before dawn.', 'joke'], ['পুলিশ আইব নাকি রে?', 'Think the police will come?', 'joke'], ['আইজ বাংলাদেশের খেলা আছিল। জানোস কিছু?', 'Bangladesh were playing today. Heard anything?', 'joke'], ['খিদা লাগছে রে। খিচুড়ি আছে?', "I'm starving. Any khichuri left?", 'joke'], ['ওই ছ্যামড়া, ঘুমাইস না! বস দেখলে পিটাইব।', "Hey kid, don't sleep! Boss will beat you.", 'joke']] },
  h_b: { by: 'red', t: [['বিড়ি শ্যাষ। বৃষ্টি থামলে কিন্যা আনিস।', "All gone. Buy some when the rain stops.", 'joke'], ['আমি পারুম না ভাই, ওই ঘরে ভূত আছে।', 'Not me, brother. That room is haunted.', 'joke'], ['এই ঝড়ে ট্রাক চলব ক্যামনে?', 'How will a truck move in this storm?', 'joke'], ['আরে ধুর! এই তুফানে কোন পাগলে বাইর হয়?', 'Come off it! What madman goes out in this storm?', 'joke'], ['কারেন্টই নাই, খেলা দেখুম ক্যামনে?', "There's no power, how would I watch it?", 'joke'], ['নিচতলায় ক্যান্টিনে গিয়া দ্যাখ।', 'Go look in the canteen downstairs.', 'joke'], ['ঘুমাই না ভাই, চোখ বন্ধ কইরা চিন্তা করি।', "I'm not asleep, I'm thinking with my eyes shut.", 'joke']] },
  h_charge: { by: 'red', t: [['কোপা! কোপা শালারে!', 'Chop him! Chop the bastard!', 'anger'], ['আইজকা কাইটা ফালামু!', "I'll cut you to pieces today!", 'anger']] },
  h_whistle: { by: 'red', t: [['পুলিশ আইছে! সবাই ওঠ! ওঠ!', 'The police are here! Everybody up! Up!', 'shout']] },
  h_shield: { by: 'red', t: [['আয়, গুলি কর! দেখি কী হয়!', "Come on, shoot! Let's see what happens!", 'anger']] },
  b_taunt: { by: 'boss', t: [['আমারে চিনস? এই পুরা এলাকা আমার কথায় চলে।', 'Do you know who I am? This whole area runs on my word.', 'anger'], ['কত টাকা লাগব ক! যা চাস, দিমু!', "Name your price! Whatever you want, I'll pay!", 'tense'], ['কেউ জ্যান্ত ফিরতে পারব না!', 'Nobody leaves here alive!', 'anger']] },
  b_yield: { by: 'boss', t: [['থাম, থাম! আমি ধরা দিলাম!', 'Stop, stop! I give myself up!', 'fear'], ['উকিল ছাড়া একটা কথাও কমু না।', "I won't say a word without my lawyer.", 'tense']] },
  // ---- the witness
  w_free: { by: 'wit', t: [['আমি শাহানা, সাংবাদিক। আপনাদের সাথেই আছি, চলুন।', "I'm Shahana, a journalist. I'm with you. Let's go.", 'calm']] },
  w_follow: { by: 'wit', t: [['একটু দাঁড়ান, আমি আসছি!', "Wait a moment, I'm coming!", 'tense'], ['ওরা কি আমাদের পিছু নিয়েছে?', 'Are they following us?', 'fear'], ['আমার কাছে সব প্রমাণ আছে।', 'I have all the proof with me.', 'calm']] },
  w_cower: { by: 'wit', t: [['কেউ আছেন? আমাকে এখান থেকে বের করুন!', 'Is anyone there? Get me out of here!', 'fear']] },
  // ---- mill workers
  c_cower: { by: 'civ', t: [['বাঁচান! কেউ আছেন? বাঁচান!', 'Help! Is anyone there? Help!', 'fear'], ['আমারে মাইরেন না! আমি শ্রমিক!', "Don't kill me! I'm a worker!", 'fear'], ['আল্লাহ, রক্ষা করো।', 'God, protect us.', 'fear']] },
  c_scream: { by: 'civ', t: [['ও মা গো! বাঁচাও!', 'Oh mother! Help!', 'fear']] },
  c_free: { by: 'civ', t: [['আল্লাহ আপনাদের ভালো করুক।', 'God bless you all.', 'calm'], ['ধন্যবাদ ভাই! অনেক ধন্যবাদ!', 'Thank you, brother! Thank you so much!', 'calm'], ['সাবধানে যাইয়েন, উপরে আরও লোক আছে!', 'Be careful, there are more of them upstairs!', 'fear']] },
  c_safe: { by: 'civ', t: [['আমি বাইরে। বাঁচাইলেন ভাই।', "I'm out. You saved me, brother.", 'calm']] },
  // ---- command, on the radio
  q_extract: { by: 'cmd', t: [['সব ইউনিট, তিনজন শ্রমিক ভেতরে জিম্মি। তাদের জীবিত বের করে আনো।', 'All units: three workers are held inside. Bring them out alive.', 'cmd']] },
  q_defuse: { by: 'cmd', t: [['ভেতরে একটা বোমা আছে। শব্দ শুনে খুঁজে বের করো। হাতে সময় কম।', "There's a bomb inside. Find it by the sound. Time is short.", 'cmd']] },
  q_siege: { by: 'cmd', t: [['যেভাবেই হোক রেডিও রক্ষা করো। ওরা আসছে।', 'Protect the radio whatever it takes. They are coming.', 'cmd']] },
  q_wave: { by: 'cmd', t: [['ওরা আসছে! সবাই প্রস্তুত হও!', 'Here they come! Everyone get ready!', 'cmd']] }, q_beaten: { by: 'cmd', t: [['এই দফা ঠেকানো গেছে। পরের দল আসছে।', 'That wave is beaten. The next is on its way.', 'cmd']] },
  q_radio: { by: 'cmd', t: [['রেডিওতে হামলা হচ্ছে! রেডিও বাঁচাও!', 'The radio is under attack! Save the radio!', 'shout']] },
  q_down: { by: 'cmd', t: [['একজন অফিসার পড়ে গেছে। সাবধানে এগোও।', 'An officer is down. Advance with care.', 'cmd']] },
  q_safe1: { by: 'cmd', t: [['একজন শ্রমিক নিরাপদ। আরও দুইজন বাকি।', 'One worker is safe. Two to go.', 'cmd']] }, q_safe2: { by: 'cmd', t: [['দুইজন নিরাপদ। আর একজন বাকি।', 'Two are safe. One to go.', 'cmd']] },
  q_minute: { by: 'cmd', t: [['আর এক মিনিট! জলদি করো!', 'One minute left! Hurry!', 'shout']] },
  q_unlawful: { by: 'cmd', t: [['আত্মসমর্পণ করা লোককে গুলি করা বেআইনি!', 'Shooting a man who surrendered is unlawful!', 'anger']] },
  q_capture: { by: 'cmd', t: [['লোকটাকে জীবিত ধরতে হবে। মারা গেলে সব শেষ।', 'We need this man alive. If he dies, it is all over.', 'cmd']] },
  q_evidence: { by: 'cmd', t: [['ওদের কাছে চারটা প্রমাণ আছে। পুড়িয়ে ফেলার আগে অন্তত তিনটা উদ্ধার করো।', 'They have four pieces of evidence. Recover at least three before they burn them.', 'cmd']] },
  q_escort: { by: 'cmd', t: [['সাংবাদিক শাহানা ভেতরে আটক। তাকে খুঁজে নিরাপদে বের করে আনো।', 'Journalist Shahana is held inside. Find her and bring her out safely.', 'cmd']] },
  q_sweep: { by: 'cmd', t: [['পুরো এলাকা দখলে নাও। একজন অস্ত্রধারীও যেন বাকি না থাকে।', 'Take the whole area. Leave no armed man behind.', 'cmd']] },
  q_bombs: { by: 'cmd', t: [['তিনটা বোমা, একটাই ঘড়ি। এক এক করে খুঁজে বের করো।', 'Three bombs, one clock. Find them one by one.', 'cmd']] },
  q_nextbomb: { by: 'cmd', t: [['একটা শেষ। আরেকটা চালু হয়ে গেছে, খুঁজে বের করো।', 'One down. Another has started. Find it.', 'cmd']] },
  q_item: { by: 'cmd', t: [['ভালো। বাকি প্রমাণগুলো খোঁজো।', 'Good. Look for the rest.', 'cmd']] }, q_exit: { by: 'cmd', t: [['যথেষ্ট প্রমাণ হয়েছে। এবার বের হয়ে আসো।', "That's enough evidence. Now get out.", 'cmd']] },
  q_burn: { by: 'cmd', t: [['ওরা প্রমাণ পুড়িয়ে ফেলছে! জলদি করো!', 'They are burning the evidence! Hurry!', 'shout']] },
  q_hunters: { by: 'cmd', t: [['আরও লোক আসছে! সাক্ষীকে আগলে রাখো!', 'More of them are coming! Protect the witness!', 'shout']] },
  q_gotboss: { by: 'cmd', t: [['ওকে ধরা গেছে। দারুণ কাজ!', 'We have him. Excellent work!', 'cmd']] },
  q_win: { by: 'cmd', t: [['মিশন সফল। সাবাশ!', 'Mission complete. Well done!', 'cmd']] }, q_lose: { by: 'cmd', t: [['মিশন ব্যর্থ। সবাই ফিরে আসো।', 'Mission failed. Everyone return.', 'cmd']] },
};
export const lineOf = (k, i) => LINES[k]?.t[i] || LINES[k]?.t[0] || null;
const FIX = { Doel: 'c1', Shalik: 'c2', Bulbul: 'c3', Chil: 'c4', Rahima: 'f1', Jamal: 'm1', Kobir: 'm2', Shahana: 'f2' };
export const castVoice = (team, id, name) => FIX[name] || (team === 'red' ? VOICES.red[id % 6] : team === 'civ' ? 'm1' : VOICES.cop[id % 5]);
