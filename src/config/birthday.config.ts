export type ThemeId = 'modern' | 'warm' | 'earthy' | 'navy' | 'editorial';
export type LangCode = 'bn' | 'en';

export interface LocalizedText {
  bn: string;
  en: string;
}

export interface ThemeOption {
  id: ThemeId;
  name: string;
}

export const CURATED_THEMES: ThemeOption[] = [
  {id: 'modern', name: 'Modern Professional'},
  {id: 'warm', name: 'Warm Minimal'},
  {id: 'earthy', name: 'Earthy Contemporary'},
  {id: 'navy', name: 'Classic Navy'},
  {id: 'editorial', name: 'Muted Editorial'},
];

export interface PersonalityDimension {
  key: 'curiosity' | 'empathy' | 'riskAversion' | 'logicBias' | 'emotionalResponse' | 'adaptability';
  label: LocalizedText;
  score: number;
  previousScore: number;
  deltaLabel: LocalizedText;
  description: LocalizedText;
  accentColor: string;
}

export interface LifeMeterItem {
  id: string;
  label: LocalizedText;
  value: number;
  sublabel: LocalizedText;
  verdict: LocalizedText;
  color: string;
}

export interface RoastAction {
  id: string;
  buttonLabel: LocalizedText;
  title: LocalizedText;
  verdict: LocalizedText;
}

export interface EmotionalTimelinePoint {
  month: LocalizedText;
  motivation: number;
  emotionalStability: number;
  socialEnergy: number;
}

export interface LearningStage {
  id: string;
  month: LocalizedText;
  stage: LocalizedText;
  status: LocalizedText;
  note: LocalizedText;
  accent: string;
  score: number;
}

export interface SystemPopupTemplate {
  id: string;
  severity: LocalizedText;
  title: LocalizedText;
  message: LocalizedText;
  actionLabel: LocalizedText;
}

export interface BirthdayConfig {
  appName: string;
  defaultTheme: ThemeId;
  defaultLang: LangCode;
  recipient: {
    name: string;
    bnName: string;
    displayUpper: string;
    age: number;
    birthday: string;
    birthdayLabel: LocalizedText;
    birthDateLabel: LocalizedText;
    treatLeakWarning: LocalizedText;
    classification: LocalizedText;
    revealSubtitle: LocalizedText;
    profileImage: string;
    hologramImage: string;
  };
  developer: {
    name: string;
    signature: LocalizedText;
    tagline: LocalizedText;
  };
  personality: {
    curiosity: number;
    empathy: number;
    riskAversion: number;
    logicBias: number;
    emotionalResponse: number;
    adaptability: number;
  };
  personalityDetails: Record<
    PersonalityDimension['key'],
    {
      label: LocalizedText;
      deltaLabel: LocalizedText;
      previousScore: number;
      description: LocalizedText;
      accentColor: string;
    }
  >;
  lifeMeters: LifeMeterItem[];
  roastActions: RoastAction[];
  gossipFeed: LocalizedText[];
  emotionalTimeline: EmotionalTimelinePoint[];
  learningStages: LearningStage[];
  birthdayProtocol: {
    alertHeader: LocalizedText;
    readySubtitle: LocalizedText;
    ctaLabel: LocalizedText;
    activationHeadline: LocalizedText;
    celebrationMessage: LocalizedText;
    personalNote: LocalizedText;
    treatReminder: LocalizedText;
    shutdownMessage: LocalizedText;
    shutdownSubtext: LocalizedText;
  };
  bootMessages: {
    text: LocalizedText;
    status?: LocalizedText;
    tone?: 'normal' | 'warn' | 'accent';
  }[];
  shutdownMessages: LocalizedText[];
  errorPopups: SystemPopupTemplate[];
}

/**
 * CENTRALIZED BIRTHDAY CONFIGURATION
 * Edit any values below before deployment to customize the entire experience.
 */
export const BIRTHDAY_CONFIG: BirthdayConfig = {
  appName: 'Nahian-bday',
  defaultTheme: 'modern',
  defaultLang: 'bn',

  recipient: {
    name: 'NahiaN',
    bnName: 'নাহিয়ান',
    displayUpper: 'NAHIAN',
    age: 21,
    birthday: '2026-12-12',
    birthdayLabel: {
      bn: '১২ ডিসেম্বর',
      en: 'December 12',
    },
    birthDateLabel: {
      bn: '১২ ডিসেম্বর ২০০5',
      en: '12 Dec 2005',
    },
    treatLeakWarning: {
      bn: 'সতর্কবার্তা: ট্রিট না দিলে গ্রুপে তার গোপন ছবি ফাঁস করে দেওয়া হবে!',
      en: 'WARNING: If he does not give a treat, his secret photos will be leaked in the group!',
    },
    classification: {
      bn: 'বিরল প্রজাতির মানুষ',
      en: 'RARE HUMAN SPECIMEN',
    },
    revealSubtitle: {
      bn: 'একজন মানুষ। হাজারটা ফালতু প্ল্যান। তবুও সবার প্রিয় বন্ধু!',
      en: 'One human. Several questionable life choices. Somehow still everyone’s favorite.',
    },
    profileImage: '/assets/aistudio/Friendly_Portrait_in_White_and_Red_795e9163.png',
    hologramImage: '/src/assets/images/nahian_male_hologram_1796111849836.jpg',
  },

  developer: {
    name: 'Sunny',
    signature: {
      bn: 'Developed & Deployed by Sunny',
      en: 'Developed & Deployed by Sunny',
    },
    tagline: {
      bn: 'অতিরিক্ত ভালোবাসা আর সামান্য পচানি দিয়ে তৈরি।',
      en: 'Engineered with questionable amounts of effort.',
    },
  },

  // Edit these 6 values to update the Personality Radar Chart dynamically
  personality: {
    curiosity: 92,
    empathy: 78,
    riskAversion: 34,
    logicBias: 85,
    emotionalResponse: 67,
    adaptability: 89,
  },

  personalityDetails: {
    curiosity: {
      label: {bn: 'ঢং', en: 'Overacting'},
      deltaLabel: {bn: 'গতবারের চেয়ে +৭.৬% বেশি', en: '+7.6% vs last year'},
      previousScore: 85,
      description: {
        bn: 'ভাবের শেষ নাই, কাজের বেলায় জিরো',
        en: 'Turns every little thing into a movie',
      },
      accentColor: '#477B91',
    },
    logicBias: {
      label: {bn: 'বুদ্ধি-বিবেচনা', en: 'Logic'},
      deltaLabel: {bn: 'গতবারের চেয়ে -৩.৯% কম', en: '-3.9% vs last year'},
      previousScore: 88,
      description: {
        bn: 'মাঝে মাঝে এমন লজিক দেয় যে আইনস্টাইনও কনফিউজড হয়ে যেত।',
        en: 'Tries to apply logic even after logic has officially resigned.',
      },
      accentColor: '#263B5B',
    },
    riskAversion: {
      label: {bn: 'সাহস', en: 'Caution'},
      deltaLabel: {bn: 'গতবারের চেয়ে -৫.৮% কম', en: '-5.8% vs last year'},
      previousScore: 39,
      description: {
        bn: 'বিপদ দেখে আগে ঝাঁপ দেয়, তারপর ভাবে—‘এটা কী করলাম!’',
        en: 'Knows what a bad idea looks like, does it anyway for the plot.',
      },
      accentColor: '#B47C55',
    },
    empathy: {
      label: {bn: 'মায়া-দয়া', en: 'Empathy'},
      deltaLabel: {bn: 'গতবারের চেয়ে +২.১% বেশি', en: '+2.1% vs last year'},
      previousScore: 76,
      description: {
        bn: 'বাইরে থেকে যতই পঁচাক, বিপদে পড়লে সবার আগে পাশে দাঁড়ায়।',
        en: 'Acts tough on the outside, secretly cares way too much.',
      },
      accentColor: '#9A6960',
    },
    emotionalResponse: {
      label: {bn: 'নাটকীয়তা', en: 'Drama'},
      deltaLabel: {bn: 'গতবারের চেয়ে +৪.৪% বেশি', en: '+4.4% vs last year'},
      previousScore: 63,
      description: {
        bn: 'ছোটখাটো ব্যাপারকেও বাংলা সিনেমার ক্লাইম্যাক্স বানিয়ে ফেলে।',
        en: 'Turns minor daily inconveniences into a full cinema scene.',
      },
      accentColor: '#5B7A9D',
    },
    adaptability: {
      label: {bn: 'ভাব নেওয়া', en: 'Attitude'},
      deltaLabel: {bn: 'গতবারের চেয়ে +৬.২% বেশি', en: '+6.2% vs last year'},
      previousScore: 83,
      description: {
        bn: 'নিজেকে অযথাই সেলিব্রিটি ভাবার অসাধারণ ক্ষমতা।',
        en: 'Extraordinary ability to imagine himself a celebrity, for no reason at all.',
      },
      accentColor: '#34483C',
    },
  },

  lifeMeters: [
    {
      id: 'sleep',
      label: {bn: 'ঘুমের পরিমাণ', en: 'Sleep Battery'},
      value: 18,
      sublabel: {bn: 'রাত ৩টায় জেগে থাকে', en: 'Active at 3 AM'},
      verdict: {
        bn: 'রাতে পেঁচার মতো জেগে থেকে দিনে ঘুমিয়ে থাকার বিশ্বরেকর্ড গড়ার পথে!',
        en: 'Powered purely by midnight reels, tea, and pure chaos.',
      },
      color: '#B47C55',
    },
    {
      id: 'biryani',
      label: {bn: 'চা ও বিরিয়ানি', en: 'Tea & Biryani'},
      value: 99,
      sublabel: {bn: 'ট্রিট ছাড়া অচল', en: 'Always hungry'},
      verdict: {
        bn: 'বিরিয়ানির নাম শুনলেই এর মুখের হাসি ১০০০ ওয়াট বাল্বের মতো জ্বলে ওঠে!',
        en: 'Responds instantly to free biryani — treat radar is permanently maxed.',
      },
      color: '#477B91',
    },
    {
      id: 'sense',
      label: {bn: 'কমন সেন্স', en: 'Common Sense'},
      value: 28,
      sublabel: {bn: 'মাঝে মাঝে অফলাইন', en: 'Part-time only'},
      verdict: {
        bn: 'মাঝে মাঝে এমন সব যুক্তি দেয় যা শুনে আশপাশের মানুষও স্তব্ধ হয়ে যায়!',
        en: 'Takes short vacations whenever a hilarious terrible idea shows up.',
      },
      color: '#9A6960',
    },
    {
      id: 'loyalty',
      label: {bn: 'বন্ধুত্ব', en: 'Friend Loyalty'},
      value: 100,
      sublabel: {bn: 'একদম খাঁটি মানুষ', en: '100% Real One'},
      verdict: {
        bn: 'সব পচানির বাইরে—বিপদে-আপদে বন্ধুদের জন্য নিজের জান হাজির করে দেয়!',
        en: 'Zero compromises here — always stands first in line when friends need help.',
      },
      color: '#263B5B',
    },
  ],

  roastActions: [
    {
      id: 'horoscope',
      buttonLabel: {bn: 'আজকের ভাগ্য দেখুন', en: "Today's Horoscope"},
      title: {bn: 'নাহিয়ানের জন্মদিনের ভবিষ্যদ্বাণী', en: "NahiaN's Birthday Forecast"},
      verdict: {
        bn: 'আজকে আপনার মানিব্যাগ হালকা হওয়ার প্রবল সম্ভাবনা! বন্ধুদের কাচ্চি/বিরিয়ানি খাওয়ালে গ্রহের দোষ কাটবে।',
        en: 'High chance of wallet damage today. Buying your friends biryani will bring good luck for 365 days.',
      },
    },
    {
      id: 'treat',
      buttonLabel: {bn: 'ট্রিট স্ট্যাটাস চেক', en: 'Check Treat Status'},
      title: {bn: 'জন্মদিনের ট্রিট রিপোর্ট', en: 'Birthday Treat Audit'},
      verdict: {
        bn: 'সতর্কবার্তা: ট্রিট না দিলে গ্রুপে তার গোপন ছবি ফাঁস করে দেওয়া হবে! দ্রুত বিরিয়ানির ব্যবস্থা করুন।',
        en: 'Alert: If he does not give a treat, his secret photos will be leaked in the group! Arrange biryani fast.',
      },
    },
    {
      id: 'marriage',
      buttonLabel: {bn: 'বিয়ে ও ভবিষ্যৎ মিটার', en: 'Future & Life Meter'},
      title: {bn: 'আত্মীয়-স্বজন প্রেশার রিপোর্ট', en: 'Relatives Pressure Report'},
      verdict: {
        bn: 'বয়স ২১ হয়ে গেছে! এখন থেকে যেকোনো দাওয়াতে গেলে ‘বাবা, পড়াশোনা-ক্যারিয়ারের কী খবর?’ শোনার জন্য মানসিক প্রস্তুতি নিন।',
        en: 'You just hit 21! Please prepare polite smiles for aunties asking about your studies, career, and future at every family dinner.',
      },
    },
    {
      id: 'truth',
      buttonLabel: {bn: 'গোপন সত্য জানুন', en: 'Reveal Honest Truth'},
      title: {bn: '১০০% আসল সত্য', en: '100% Certified Truth'},
      verdict: {
        bn: 'যতই পচাই না কেন, তোর মতো খাঁটি আর হাসিখুশি বন্ধু পাওয়া সত্যিই ভাগ্যের ব্যাপার। শুভ জন্মদিন দোস্ত!',
        en: 'Jokes aside, having a genuine, loyal friend like you makes every year way better. Happy Birthday, legend!',
      },
    },
  ],

  gossipFeed: [
    {
      bn: 'নাহিয়ান আজকের দিনটা ভদ্র মানুষের মতো কাটাবে বলে শপথ নিয়েছে (টিকবে ১০ মিনিট)।',
      en: 'NahiaN promised to act mature starting today (estimated duration: 10 minutes).',
    },
    {
      bn: 'চায়ের দোকানে আড্ডা দেওয়ার সিগন্যাল পাওয়া গেছে।',
      en: 'High craving for roadside tea and useless debates detected.',
    },
    {
      bn: 'ট্রিট দেওয়ার ভয়ে ফোন সাইলেন্ট করার চেষ্টা চলছে...',
      en: 'Suspicious attempt to put phone on Silent to avoid treat requests...',
    },
    {
      bn: 'বয়স বেড়ে ২১ হলো, কিন্তু বুদ্ধি এখনো ১৪-তেই আটকে আছে!',
      en: 'Age updated to 21, mental age still buffering around 14.',
    },
  ],

  emotionalTimeline: [
    {month: {bn: 'জানু', en: 'Jan'}, motivation: 42, emotionalStability: 58, socialEnergy: 36},
    {month: {bn: 'ফেব্রু', en: 'Feb'}, motivation: 54, emotionalStability: 60, socialEnergy: 48},
    {month: {bn: 'মার্চ', en: 'Mar'}, motivation: 49, emotionalStability: 64, socialEnergy: 59},
    {month: {bn: 'এপ্রিল', en: 'Apr'}, motivation: 68, emotionalStability: 61, socialEnergy: 66},
    {month: {bn: 'মে', en: 'May'}, motivation: 77, emotionalStability: 72, socialEnergy: 71},
    {month: {bn: 'জুন', en: 'Jun'}, motivation: 89, emotionalStability: 84, socialEnergy: 92},
  ],

  learningStages: [
    {
      id: 'training',
      month: {bn: 'ধাপ ১', en: 'Phase 1'},
      stage: {bn: 'ঘুম থেকে ওঠা', en: 'Waking Up'},
      status: {bn: 'কঠিন সংগ্রাম', en: 'Struggling'},
      note: {
        bn: '৫টা অ্যালার্ম দিয়েও দুপুর ১২টার আগে চোখ খুলতে পারেনি।',
        en: 'Set 5 alarms, snoozed all 5, and woke up wondering what year it is.',
      },
      accent: '#263B5B',
      score: 64,
    },
    {
      id: 'adaptation',
      month: {bn: 'ধাপ ২', en: 'Phase 2'},
      stage: {bn: 'ফোনে নারীরা', en: 'Female'},
      status: {bn: 'সচল', en: 'Powered On'},
      note: {
        bn: 'প্রেমিকা ও বোনদের খোজ না নেওয়া পর্যন্ত দুনিয়ার কোনো কথাই মাথায় ঢোকে না।',
        en: 'Pyar ka chakkar. Aurat ki mamlaaa.',
      },
      accent: '#477B91',
      score: 73,
    },
    {
      id: 'learning',
      month: {bn: 'ধাপ ৩', en: 'Phase 3'},
      stage: {bn: 'বিয়ের প্ল্যান', en: 'Marriage Plans'},
      status: {bn: 'অতিরঞ্জিত', en: 'Overambitious'},
      note: {
        bn: 'খালি বউ, বাচ্চা, বিয়ের স্বপ্ন চোখে দেখে ছেলেটা',
        en: 'Gets a sudden burst of Wife, babies and marriage',
      },
      accent: '#A47755',
      score: 81,
    },
    {
      id: 'shift',
      month: {bn: 'ধাপ ৪', en: 'Phase 4'},
      stage: {bn: 'আড্ডাবাজি', en: 'Friend Hangout'},
      status: {bn: 'সর্বোচ্চ এনার্জি', en: 'Peak Energy'},
      note: {
        bn: 'বন্ধুদের সাথে দেখা হলেই সব চিন্তা ভুলে হাসাহাসি শুরু।',
        en: 'Forgets all problems the moment the squad meets up.',
      },
      accent: '#34483C',
      score: 88,
    },
    {
      id: 'regression',
      month: {bn: 'ধাপ ৫', en: 'Phase 5'},
      stage: {bn: 'খরচের হিসাব', en: 'Wallet Check'},
      status: {bn: 'হৃদয়বিদারক', en: 'Tragic'},
      note: {
        bn: 'মানিব্যাগ খুলে দেখে—টাকাগুলো কোন অদৃশ্য জগতে চলে গেছে!',
        en: 'Checks wallet and wonders which parallel universe stole his cash.',
      },
      accent: '#9A6960',
      score: 52,
    },
    {
      id: 'recovery',
      month: {bn: 'ধাপ ৬', en: 'Phase 6'},
      stage: {bn: 'জন্মদিন মুড', en: 'Birthday Mode'},
      status: {bn: '১০০% হিরো', en: 'Legend Mode'},
      note: {
        bn: 'সব চিন্তা বাদ! আজকে নাহিয়ানের দিন—শুভ জন্মদিন ২১.০!',
        en: 'Zero stress today! Upgraded to Level 21 with full birthday vibes.',
      },
      accent: '#477B91',
      score: 96,
    },
  ],

  birthdayProtocol: {
    alertHeader: {
      bn: 'জরুরি ঘোষণা · বিশেষ দিন',
      en: 'SPECIAL EVENT READY',
    },
    readySubtitle: {
      bn: 'নাহিয়ানের জন্মদিনের আসল সারপ্রাইজ দেখতে নিচের বাটনে চাপ দিন!',
      en: 'Everything is ready to launch NahiaN’s official birthday surprise.',
    },
    ctaLabel: {
      bn: '🎉 জন্মদিনের উৎসব শুরু করুন',
      en: 'Authorize Birthday Celebration',
    },
    activationHeadline: {
      bn: 'সফলভাবে চালু হয়েছে · শুভ জন্মদিন!',
      en: 'CELEBRATION ACTIVATED · HAPPY BIRTHDAY!',
    },
    celebrationMessage: {
      bn: 'বয়স আরেক বছর বাড়লো, কিন্তু দুষ্টুমি একটুও কমেনি!',
      en: 'Another year older. Still running without proper maturity updates.',
    },
    personalNote: {
      bn: 'শুভ জন্মদিন, নাহিয়ান! তোর সাথে কাটানো প্রতিটা আড্ডা, হাসি-তামাশা আর পাগলামি জীবনের সেরা স্মৃতি। ২১ বছরে পা দিলি—দোয়া করি তোর সব স্বপ্ন পূরণ হোক, জীবনে অনেক বড় হ, আর আজকে অবশ্যই বন্ধুদের ভালো একটা ট্রিট দিস! ভালোবাসা অবিরাম দোস্ত।',
      en: 'Happy Birthday, NahiaN! Every hangout, late-night laugh, and wild memory with you is priceless. Stepping into 21 — wishing you huge wins, endless happiness, and yes, you definitely owe us a solid biryani treat today!',
    },
    treatReminder: {
      bn: 'বি.দ্র.: ট্রিট না দিলে এই ওয়েবসাইট প্রতি ঘণ্টায় রিমাইন্ডার দেবে!',
      en: 'P.S. Skipping the birthday treat is strictly illegal under friendship law.',
    },
    shutdownMessage: {
      bn: 'আরেকটা বছর সফলভাবে নষ্ট হলো!',
      en: 'ANOTHER YEAR WASTED SUCCESSFULLY.',
    },
    shutdownSubtext: {
      bn: 'সব দোষ-ত্রুটি নিয়েও তুই এখনো দিব্যি টিকে আছিস—এটাই বিশাল ব্যাপার!',
      en: "Despite all questionable decisions, you're somehow still going strong!",
    },
  },

  bootMessages: [
    {text: {bn: 'বন্ধু স্ক্যানার চালু হচ্ছে...', en: 'Starting Friend Scanner...'}, status: {bn: 'ওকে', en: 'OK'}, tone: 'normal'},
    {text: {bn: 'নাহিয়ানের ব্রেইন খোঁজা হচ্ছে...', en: "Searching for NahiaN's brain..."}, status: {bn: 'ব্যস্ত', en: 'BUSY'}, tone: 'normal'},
    {text: {bn: 'খুঁজে পাওয়া যায়নি, তাও চলবে!', en: 'Not found, continuing anyway!'}, tone: 'warn'},
    {text: {bn: 'বয়স ২১-এ আপডেট করা হচ্ছে...', en: 'Updating age to Level 21...'}, status: {bn: 'সম্পন্ন', en: 'DONE'}, tone: 'accent'},
    {text: {bn: 'বিরিয়ানি ও ট্রিট ডিটেক্টর চালু...', en: 'Activating Biryani & Treat Radar...'}, status: {bn: 'রেডি', en: 'READY'}, tone: 'accent'},
    {text: {bn: 'সতর্কতা: অতিরিক্ত দুষ্টুমি ধরা পড়েছে!', en: 'WARNING: Excessive mischief detected.'}, tone: 'warn'},
    {text: {bn: 'সবকিছু প্রস্তুত! পার্টি শুরু হচ্ছে...', en: 'Everything ready! Launching party...'}, tone: 'accent'},
  ],

  shutdownMessages: [
    {bn: 'জন্মদিনের সব মজার স্মৃতি সেভ হচ্ছে...', en: 'Saving birthday memories...'},
    {bn: 'পচানি ও হাসির ফাইল গুছিয়ে রাখা হচ্ছে...', en: 'Packing up all jokes and roasts...'},
    {bn: 'হলোগ্রাম প্রজেক্টর বন্ধ হচ্ছে...', en: 'Powering down hologram projector...'},
    {bn: 'বিদায় নিচ্ছে Nahian-bday...', en: 'Saying goodbye from Nahian-bday...'},
  ],

  errorPopups: [
    {
      id: 'err-maturity',
      severity: {bn: 'সতর্কবার্তা', en: 'FRIEND ALERT'},
      title: {
        bn: 'বুদ্ধি-সুদ্ধি এখনো লোড হয়নি!',
        en: 'Maturity has stopped responding.',
      },
      message: {
        bn: 'বয়স তো ২১ হলো, কিন্তু বড় হওয়ার কোনো লক্ষণ দেখা যাচ্ছে না। আগামী বছরের জন্য মুলতুবি রাখবেন?',
        en: 'You turned 21, yet zero signs of acting like an adult were found. Postpone adulthood to next year?',
      },
      actionLabel: {bn: 'আগামী বছর দেখা যাবে', en: 'Postpone to Next Year'},
    },
    {
      id: 'err-treat',
      severity: {bn: 'জরুরি নোটিশ', en: 'TREAT WARNING'},
      title: {
        bn: 'বিরিয়ানির ঘ্রাণ পাওয়া যাচ্ছে না!',
        en: 'Biryani treat not detected.',
      },
      message: {
        bn: 'সিস্টেম বলছে নাহিয়ান এখনো বন্ধুদের ট্রিট কনফার্ম করেনি। দ্রুত পকেট বের করুন!',
        en: 'Our sensors indicate NahiaN has not yet paid for the birthday treat. Please open wallet immediately.',
      },
      actionLabel: {bn: 'ট্রিট দেব, শান্ত হও', en: 'Fine, Treat Promised'},
    },
    {
      id: 'err-leak',
      severity: {bn: 'গোপন সতর্কতা', en: 'GROUP LEAK ALERT'},
      title: {
        bn: 'গোপন ছবি আপলোডের জন্য প্রস্তুত!',
        en: 'Secret group photo leak standing by!',
      },
      message: {
        bn: 'ট্রিট না দিলে গ্রুপে তার গোপন ছবি ফাঁস করে দেওয়া হবে—সবাই স্ক্রিনশট রেডি রাখুন!',
        en: 'If NahiaN skips the treat, his secret photos will be leaked in the group chat immediately!',
      },
      actionLabel: {bn: 'ট্রিট দিচ্ছি ভাই, থাম!', en: 'Okay, Treat Coming!'},
    },
  ],
};
