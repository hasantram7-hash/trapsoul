/**
 * Dynamic Troll Narrator for TRAPSOUL.
 * Mocks the player with humorous commentary based on death count and trap types.
 * Supports English and Hindi!
 */

export interface NarratorMessage {
  textEn: string;
  textHi: string;
}

export const DEATH_MESSAGES: NarratorMessage[] = [
  { textEn: "Did you really think the floor was solid?", textHi: "क्या सच में लगा था कि ज़मीन असली है?" },
  { textEn: "That block was placed there with love.", textHi: "वो ब्लॉक प्यार से तुम्हारे सिर के लिए रखा गया था।" },
  { textEn: "My grandma could jump over that blindfolded.", textHi: "मेरी दादी भी आंख बंद करके ये पार कर लेतीं!" },
  { textEn: "Rule #1: Never trust anything in TRAPSOUL.", textHi: "नियम #1: ट्रैपसोल में किसी चीज़ पर भरोसा मत करो।" },
  { textEn: "The spike was lonely, thanks for hugging it.", textHi: "कांटा अकेला था, गले लगाने के लिए शुक्रिया!" },
  { textEn: "Skill issue detected. Please upgrade brain.exe", textHi: "कौशल की कमी पाई गई। कृपया दिमाग अपडेट करें।" },
  { textEn: "Gravity is just a suggestion... that you failed.", textHi: "ग्रेविटी सिर्फ एक सुझाव थी... जो तुम नहीं समझे।" },
  { textEn: "That door? Yeah, totally real. Try it again!", textHi: "वो दरवाज़ा? हां, बिल्कुल असली था! फिर से जाओ!" },
  { textEn: "Are you playing with your elbows?", textHi: "क्या कोहनी से गेम खेल रहे हो?" },
  { textEn: "Physics said: 'Not today, buddy.'", textHi: "भौतिकी ने कहा: 'आज नहीं, बेटा!'" },
  { textEn: "Look at you, walking right into that obvious trap.", textHi: "खुद देखो, सीधे जाल में घुस गए!" },
  { textEn: "Don't rage quit now, the next trap is much worse!", textHi: "गुस्सा मत हो, अगला जाल और भी ख़तरनाक है!" },
  { textEn: "You found the secret technique: Dying instantly!", textHi: "तुमने गुप्त तकनीक खोज ली: तुरंत मरना!" },
  { textEn: "I swear that spike was not there in the script.", textHi: "कसम से वो कांटा स्क्रिप्ट में नहीं था!" },
  { textEn: "Pressing buttons harder doesn't make you jump higher.", textHi: "ज़ोर से बटन दबाने से ऊंची छलांग नहीं लगती!" },
  { textEn: "Congratulations! You've discovered gravity 2.0.", textHi: "बधाई हो! तुमने ग्रेविटी 2.0 खोज ली है।" },
  { textEn: "Have you considered turning your screen on?", textHi: "क्या तुमने स्क्रीन चालू करके खेलने की कोशिश की?" },
  { textEn: "Nice try! By nice, I mean completely terrible.", textHi: "अच्छी कोशिश! यानी एकदम बकवास कोशिश।" },
  { textEn: "That jump was as accurate as a stormtrooper.", textHi: "ये छलांग निशानेबाज़ जैसी थी... बिना निशाने की!" },
  { textEn: "The ground was a paid actor.", textHi: "ज़मीन बिकी हुई थी, भाई।" },
];

export const MILESTONE_MESSAGES: Record<number, NarratorMessage> = {
  1: { textEn: "Welcome to TRAPSOUL. First death of many!", textHi: "ट्रैपसोल में स्वागत है। पहली मौत, आगे बहुत हैं!" },
  5: { textEn: "5 deaths already? You're a natural at dying!", textHi: "5 मौतें हो गईं? तुम मरने में माहिर हो!" },
  10: { textEn: "Double digits! Are you collecting tombstones?", textHi: "10 मौतें पूरी! क्या कब्रें इकट्ठी कर रहे हो?" },
  25: { textEn: "25 deaths. Even the spikes are getting tired.", textHi: "25 मौतें। कांटे भी थक गए हैं तुम्हें मारते-मारते।" },
  50: { textEn: "Half-century of despair! Still think it's fair?", textHi: "मौत का अर्धशतक! अभी भी लग रहा है कि गेम आसान है?" },
  69: { textEn: "Death #69. Nice. Now go back to dying.", textHi: "मौत #69। बढ़िया। अब फिर से मरो!" },
  100: { textEn: "CENTURY! 100 Deaths! You earned a Troll Medal!", textHi: "शतक! 100 मौतें! तुम्हें ट्रोल मेडल मिलना चाहिए!" },
  200: { textEn: "200 deaths... Your patience is genuinely terrifying.", textHi: "200 मौतें... तुम्हारे सब्र से अब मुझे डर लग रहा है!" },
  500: { textEn: "500 deaths! True TRAPSOUL legend or glutton for pain?", textHi: "500 मौतें! असली ट्रैपसोल लीजेंड या दर्द के शौक़ीन?" },
};

export function getTrollComment(deathCount: number, lang: 'en' | 'hi' = 'en'): string {
  if (MILESTONE_MESSAGES[deathCount]) {
    const m = MILESTONE_MESSAGES[deathCount];
    return lang === 'hi' ? m.textHi : m.textEn;
  }
  const item = DEATH_MESSAGES[Math.floor(Math.random() * DEATH_MESSAGES.length)];
  return lang === 'hi' ? item.textHi : item.textEn;
}
