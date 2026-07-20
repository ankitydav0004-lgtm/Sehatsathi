export interface EmergencyGuide {
  id: string;
  title: string;
  titleHindi: string;
  icon: string;
  color: string;
  urgency: "CRITICAL" | "HIGH" | "MEDIUM";
  quickAction: string;
  stepsHindi: string[];
  doNotDoHindi: string[];
  voiceAudioText: string;
}

export const OFFLINE_EMERGENCY_GUIDES: EmergencyGuide[] = [
  {
    id: "chest_pain",
    title: "Heart Attack / Chest Pain",
    titleHindi: "Chhati me Dard / Dil ka Daura",
    icon: "HeartPulse",
    color: "bg-red-600 border-red-500 text-white",
    urgency: "CRITICAL",
    quickAction: "108 Ambulance ko fawran call karein aur Aspirin 350mg agar available ho to chabayein.",
    stepsHindi: [
      "Patient ko turant aaram se zameen par ya kursiya bed par tikakar bithayein (Sone na dein).",
      "Gardan aur kamar ke kapde (Tie, shirt button, belt) dheele kar dein.",
      "Agar patient hosh me hai aur allergy nahi hai, to Aspirin (Disprin) 300mg chabane ko dein.",
      "108 Ambulance ko call karein aur emergency contacts ko notify karein.",
      "Agar patient behosh ho jaye aur saans na le, to TURANT CPR shuru karein (Chhati ke beech me 100-120 per minute press karein)."
    ],
    doNotDoHindi: [
      "Patient ko akela na chhodein.",
      "Patient ko chalne ya seedhi chadhne na dein.",
      "Khaana ya paani na pilayein agar behoshi jaise lakshan ho."
    ],
    voiceAudioText: "Heart Attack emergency! Patient ko turant bithayein, tight kapde dheele karein aur 108 Ambulance call karein. Agar Aspirin tablet ho to chabayein."
  },
  {
    id: "choking",
    title: "Choking / Gale me Kuch Phasna",
    titleHindi: "Gale me Kuch Phasna / Saans Rukna",
    icon: "Wind",
    color: "bg-amber-600 border-amber-500 text-white",
    urgency: "CRITICAL",
    quickAction: "Back Slaps (Peechhe thapi) dein aur Heimlich Maneuver apply karein.",
    stepsHindi: [
      "Patient ke peechhe khade hon aur aage ki taraf thoda jhukayein.",
      "Hath ki hatheli ke nichle hisse se 5 baar dono shoulders ke beech me tez thapi (Back Slaps) dein.",
      "Agar relief na mile to Heimlich Maneuver karein: Dono hath patient ke pet (Navel) ke theek upar rakhein.",
      "Mutthi (Fist) banakar upar aur andar ki taraf 5 baar zor se push karein.",
      "Ye cycle tab tak dohreyein jab tak fas gaya tukda bahar na aa jaye."
    ],
    doNotDoHindi: [
      "Muthhi ko pasliyon (ribs) par na dabayein.",
      "Ungli se ungli dalkar bina dekhe bahar nikalne ki koshish na karein (Cheez aur andar ja sakti hai)."
    ],
    voiceAudioText: "Choking emergency! Patient ke peechhe khade ho kar 5 baar back slaps dein aur pet ke upar mutthi se upar press karein."
  },
  {
    id: "bleeding",
    title: "Heavy Bleeding / Khoon Bahna",
    titleHindi: "Tez Khoon Bahna / Gehra Zakhmi",
    icon: "Droplets",
    color: "bg-red-500 border-red-400 text-white",
    urgency: "HIGH",
    quickAction: "Zakhm par saaf kapde se seedha pressure (Direct Pressure) banayein.",
    stepsHindi: [
      "Saaf kapda, bandage ya towel zakhm ke upar rakhein aur seedha zor se dabayein.",
      "Continuous pressure 10 se 15 minute tak banaye rakhein.",
      "Agar zakhm hath ya paanv me hai to us hisse ko dil ke level se upar uthayein (Elevate).",
      "Khoon se bheege kapde ko na hatayein, uske upar doosra kapda lapat kar patti baandhein.",
      "Turant paas ke clinic ya hospital lejayein."
    ],
    doNotDoHindi: [
      "Zakhm par mitti, haldi ya gharelu paudhe na lagayein.",
      "Bar-bar patti hata kar na dekhein ki khoon ruka ya nahi."
    ],
    voiceAudioText: "Heavy bleeding! Saaf kapde se zakhm par 10 minute tak continuous dabav banayein aur wounded leg ya arm ko upar uthayein."
  },
  {
    id: "snake_bite",
    title: "Snake Bite / Saamp ka Katna",
    titleHindi: "Saamp ka Katna / Zahar Triage",
    icon: "ShieldAlert",
    color: "bg-purple-600 border-purple-500 text-white",
    urgency: "CRITICAL",
    quickAction: "Patient ko shant rakhein, kate hisse ko sthir (immobilize) karein aur Anti-Snake Venom hospital pahuchayein.",
    stepsHindi: [
      "Patient ko shant rakhein aur hilne na dein (Taki zahar tezi se na phaile).",
      "Kate hue hisse (Hath/Paanv) par ghadi, ring ya tight kapde nikal dein.",
      "Hissey ko dil ke level se neeche rakhein aur lakdi ya splint se baandh kar fix karein.",
      "TURANT Govt Hospital ya Anti-Snake Venom available hospital lejayein.",
      "Saamp ki pehchan (Color, marks) dhyan me rakhein lekin saamp pakadne me time waste na karein."
    ],
    doNotDoHindi: [
      "Zakhm ko blade se na kaatein aur zahar muh se na chousein (Suck na karein).",
      "Kasa hua Tourniquet (Rassi) na baandhein (Iss se limb sadao ho sakta hai).",
      "Ice ya barf mat lagayein."
    ],
    voiceAudioText: "Snake bite emergency! Patient ko ek jagah sthir baithayein, kate hue limb ko hilne na dein aur turant Anti Venom hospital lejayein."
  },
  {
    id: "burns",
    title: "Severe Burns / Jalna",
    titleHindi: "Aag ya Garam Paani se Jalna",
    icon: "Flame",
    color: "bg-orange-600 border-orange-500 text-white",
    urgency: "HIGH",
    quickAction: "Jale hue hisse par 10-15 minute tak thanda nal ka paani bahayein.",
    stepsHindi: [
      "Jali hui jagah par behata hua thanda (Room temp) paani kam se kam 15 minute bahayein.",
      "Chhipke hue kapde (agar plastic/nylon na ho) ko aaram se alag karein.",
      "Jale hue hisse ko saaf, sookhi sterile sheet ya cling film se dhang se dhakein.",
      "Agre chalne ke chhale (Blisters) bane hon to unhe na phodein.",
      "Agar burn area bada hai to turant hospital trauma ward lejayein."
    ],
    doNotDoHindi: [
      "Ice, Barf, Toothpaste, ya Tel mat lagayein (Ye infection aur tissue damage badhate hain).",
      "Chhale (blisters) bilkul na phodein."
    ],
    voiceAudioText: "Burn emergency! Jali hui jagah par kam se kam 15 minute bahata hua thanda paani dalein. Barf ya toothpaste mat lagayein."
  },
  {
    id: "high_fever",
    title: "High Fever & Convulsions",
    titleHindi: "Tez Bukhar aur Jhatke (Seizures)",
    icon: "Thermometer",
    color: "bg-yellow-600 border-yellow-500 text-white",
    urgency: "HIGH",
    quickAction: "Gungune paani ki patti (Sponging) karein aur Paracetamol lein.",
    stepsHindi: [
      "Tez bukhar (102°F+) hone par patient ke mathe, gale aur bagal me gungune paani se patti rakhein.",
      "Pankha chalu rakhein lekin AC bohot chilled na karein.",
      "Halke sooti (cotton) kapde pehnayein, kambal me mat lapetein.",
      "Agar bacche ko bukhar ke jhatke (febrile seizure) aayein, to usko karvat (Side position) me litaayein.",
      "Doctor ki salah se Paracetamol syrup/tablet dein."
    ],
    doNotDoHindi: [
      "Barf vale chilled paani se patti na karein (Kaanpna badh sakta hai).",
      "Jhatke aane par muh me chammach ya kapda mat thunsein."
    ],
    voiceAudioText: "High fever emergency! Paani ki wet patti sar aur body par lagayein. Bacche ko jhatke aane par karvat me litaayein."
  }
];
