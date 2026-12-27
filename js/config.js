const GROOM_EN = "AHMED";
const BRIDE_EN = "FATHIMA";
const GROOM_TA = "அஹ்மத்";
const BRIDE_TA = "ஃபாத்திமா";
const WEDDING_TEXT = "திருமண விழா";

const POEM_LINES = [
  "உன் பெயரை உச்சரிக்கும் நொடியில்",
  "என் மௌனமும் பாட்டாகிறது,",
  "உன் கை பற்றிய அந்தக் கணத்தில்",
  "காலமும் நின்று கேட்கிறது.",
  "",
  "விழிகள் பேசாத வார்த்தைகளை",
  "உன் புன்னகை மொழிபெயர்க்கிறது,",
  "தொலைந்த கனவுகள் எல்லாம்",
  "உன் மடியில் வீடு தேடுகிறது.",
  "",
  "இரவின் நிழலில் நீ இருந்தால்",
  "இருளும் ஒளியாய் மாறுதே,",
  "இனி ஒவ்வொரு விடியலிலும்",
  "உன் நினைவே முதலில் பூக்குதே."
];

const MILESTONES = [
  {
    year: "2026",
    title: "Engagement",
    description: "Two families united with warmth, prayers, and joy.",
    photo: "photos/engagement.jpg"
  },
  {
    year: "2026",
    title: "Nikah",
    description: "A sacred promise sealed in love and grace.",
    photo: "photos/nikah.jpg"
  },
  {
    year: "2026",
    title: "Reception",
    description: "An evening of celebration with family and friends.",
    photo: "photos/reception.jpg"
  }
];

// Blessings from Family — replace the blessing lines and caption with the family's real words
const BLESSINGS = [
  { ta: "அல்லாஹ் உங்கள் வாழ்க்கையை அருளால் நிரப்புவானாக.", en: "May Allah fill your life with His blessings." },
  { ta: "உங்கள் இல்லறம் அன்பிலும் அமைதியிலும் சிறக்கட்டும்.", en: "May your home flourish in love and peace." },
  { ta: "இணைந்து நடந்த இந்தப் பயணம் என்றும் தொடரட்டும்.", en: "May this journey you walk together continue forever." }
];
const BLESSINGS_CAPTION = "With love from our families";

// Ring of Promise — replace these lines with your own wording
const RING_TA = "உன் கை பிடித்த அந்த வாக்குறுதி.";
const RING_EN = "The promise held in your hand.";

// Walking Together — replace these lines with your own wording
const WALKING_TA = "ஒரே பாதை, ஒரே பயணம்.";
const WALKING_EN = "One path, one journey.";

// PAGE A: Our Dua — replace title, dua text, and source if needed
const OUR_DUA_TITLE = "Our Dua";
const DUA_AR = "بَارَكَ اللهُ لَكُمَا وَبَارَكَ عَلَيْكُمَا";
const DUA_TA = "அல்லாஹ் உங்கள் இருவருக்கும் அருள் புரிந்து, உங்கள் மீதும் பரக்கத் செய்வானாக.";
const DUA_SOURCE = "Barakallahu lakuma";

// Gratitude — replace the title, leaf lines, and closing text as needed
const GRATITUDE_TITLE = "Gratitude";
const GRATITUDE_LINES = [
  { ta: "இந்த நாளை எங்களோடு பகிர்ந்த அனைவருக்கும் நன்றி.", en: "Thank you to everyone who shared this day with us." },
  { ta: "எங்கள் பெற்றோரின் துவாவுக்கு நன்றி.", en: "Thank you to our parents for their prayers." },
  { ta: "எங்கள் பயணத்தில் துணை நின்ற நண்பர்களுக்கு நன்றி.", en: "Thank you to our friends who stood by us." },
  { ta: "நம்மை வழிநடத்தும் இறைவனுக்கு நன்றி.", en: "Thank you to Allah, who guides us." },
  { ta: "ஒவ்வொரு நொடிக்கும் நன்றி.", en: "Thank you for every single moment." }
];

// Move these { x, y } percentage positions to match the branches/blossoms on your tree image
const GRATITUDE_SPOTS = [
  { x: 26, y: 32 },
  { x: 43, y: 22 },
  { x: 68, y: 34 },
  { x: 30, y: 54 },
  { x: 72, y: 56 }
];

// Thank You — add more { ta, en } lines below as needed
const THANK_YOU_LINES = [
  { ta: "எங்கள் இனிய நாளில் கலந்துகொண்ட உங்கள் அனைவருக்கும் மனமார்ந்த நன்றி.", en: "Heartfelt thanks to everyone who graced our special day." }
];

// Closing line built from GROOM_EN and BRIDE_EN — replace format if desired
const CLOSING_LINE = `With love, ${GROOM_EN.charAt(0) + GROOM_EN.slice(1).toLowerCase()} & ${BRIDE_EN.charAt(0) + BRIDE_EN.slice(1).toLowerCase()}`;
