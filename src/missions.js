// Mission types, and the operations: ready-made missions with a place, a story and a starting point.
export const MODES = {
  extract: { name: 'Extraction', text: 'Free the hostages and get them out alive' },
  capture: { name: 'Arrest the boss', text: 'Take the gang leader alive. Shoot him dead and you fail' },
  evidence: { name: 'Seize the evidence', text: 'Collect at least three of four pieces before they burn them, then get out' },
  escort: { name: 'Protect the witness', text: 'Find the journalist and bring her out while hunters close in' },
  defuse: { name: 'Defusal', text: 'Find the bomb by its beep and cut it in time' },
  bombs: { name: 'Three bombs', text: 'One clock, three bombs. Each one you cut starts the next one beeping' },
  sweep: { name: 'Clear the area', text: 'Arrest or stop every armed man in the place' },
  siege: { name: 'Hold the radio', text: 'Defend from inside: rig doors, kill the lights, survive every wave' },
};
// dark: the mains are already off. entry/blue: where you and Blue element start.
export const OPS = [
  { id: 'op1', map: 'mill', mode: 'extract', name: 'Shift Change', bn: 'শিফট বদল', brief: 'Three mill workers saw too much and never came home. They are being held somewhere in the compound.', entry: 'west', blue: 'south' },
  { id: 'op2', map: 'lane', mode: 'capture', name: 'The Moneylender', bn: 'মহাজন', brief: 'A gang leader is collecting his dues in Old Dhaka tonight. He knows every name we need, so bring him in breathing.', entry: 'we', blue: 'no' },
  { id: 'op3', map: 'launch', mode: 'defuse', name: 'Last Launch', bn: 'শেষ লঞ্চ', brief: 'Somebody left a bomb on the Barishal launch. The passengers are off. The crew that planted it is not.', entry: 'gang1', blue: 'gang2' },
  { id: 'op4', map: 'bank', mode: 'extract', name: 'Banking Hours', bn: 'ব্যাংক সময়', brief: 'A robbery has gone wrong in Motijheel. Three clerks are still inside with the robbers.', entry: 'fr', blue: 'ga' },
  { id: 'op5', map: 'mill', mode: 'evidence', name: 'Paper Trail', bn: 'কাগজের সাক্ষী', brief: 'The smugglers keep their books in the mill. Once they know you are inside, they will start burning them.', entry: 'admin', blue: 'east' },
  { id: 'op6', map: 'lane', mode: 'sweep', name: 'Fireworks Street', bn: 'আতশবাজি গলি', brief: 'Two rival crews share four houses and a workshop full of gunpowder. Clear all of it.', entry: 'ea', blue: 'so' },
  { id: 'op7', map: 'launch', mode: 'capture', name: 'Contraband', bn: 'চোরাই মাল', brief: 'The man who runs the river trade sleeps in the owner’s suite. Two gangways, three decks, no other way off.', entry: 'gang2', blue: 'gang1' },
  { id: 'op8', map: 'bank', mode: 'bombs', name: 'Three Clocks', bn: 'তিন ঘড়ি', brief: 'They wired the bank before they took it: three bombs on one timer.', entry: 'we', blue: 'fr' },
  { id: 'op9', map: 'lane', mode: 'escort', name: 'The Reporter', bn: 'সাংবাদিক', brief: 'Journalist Shahana was taken for what she wrote. When they learn she is free, everyone will come for her.', entry: 'so', blue: 'we' },
  { id: 'op10', map: 'mill', mode: 'siege', name: 'Hold the Radio', bn: 'রেডিও রক্ষা', brief: 'The storm has cut the lines. Your radio in the manager’s office is the only link to the city.', entry: 'west', blue: 'south' },
  { id: 'op11', map: 'launch', mode: 'escort', name: 'Man Overboard', bn: 'নদীর সাক্ষী', brief: 'The witness hid on the wrong boat. Bring her down the gangway before the river gang arrives.', entry: 'gang1', blue: 'tn', dark: true },
  { id: 'op12', map: 'bank', mode: 'evidence', name: 'The Second Ledger', bn: 'দ্বিতীয় খাতা', brief: 'The real accounts are on paper, in this building, tonight only.', entry: 'ea', blue: 'ca', dark: true },
  { id: 'op13', map: 'launch', mode: 'siege', name: 'Signal Room', bn: 'সংকেত কক্ষ', brief: 'Hold the port’s signal room until the coast guard answers.', entry: 'tw', blue: 'tn' },
  { id: 'op14', map: 'lane', mode: 'bombs', name: 'Powder House', bn: 'বারুদ ঘর', brief: 'Three home-made bombs, somewhere in the lane. The workshop still has the lights on.', entry: 'no', blue: 'ea' },
  { id: 'op15', map: 'bank', mode: 'capture', name: 'Inside Man', bn: 'ঘরের শত্রু', brief: 'The robbery was planned from the managing director’s suite. Its planner is still up there.', entry: 'ga', blue: 'lo' },
  { id: 'op17', map: 'iut', mode: 'extract', name: 'Exam Night', bn: 'পরীক্ষার রাত', brief: 'Armed men came through the north gate during the storm. Three students and a teacher are still somewhere on campus.', entry: 'gate', blue: 'north' },
  { id: 'op18', map: 'iut', mode: 'evidence', name: 'Question Paper', bn: 'প্রশ্নপত্র', brief: 'A gang is stealing the exam papers to sell. The proof is in the academic building and the admin offices, and they will burn it.', entry: 'north', blue: 'admin' },
  { id: 'op19', map: 'iut', mode: 'siege', name: 'Red Heaven', bn: 'লাল স্বর্গ', brief: 'The campus radio in the admin building is the only line out. Hold it until the storm lets the reinforcements through.', entry: 'admin', blue: 'gate', dark: true },
  { id: 'op16', map: 'mill', mode: 'sweep', name: 'Kalboishakhi', bn: 'কালবৈশাখী', brief: 'Everyone who is left has gathered at the mill for one last night. End it.', entry: 'south', blue: 'godown', dark: true },
];
