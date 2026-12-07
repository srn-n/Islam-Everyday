// The Farewell Sermon page (7 Dec 2026, owner). Source for tools/farewell/build.mjs → assets/farewell.js.
// Research: ChatGPT (owner's account, 7 Dec 2026, chat "Farewell Sermon Research Report"; findings in AGENTS.md), shortlisted items
// checked by Claude: HadeethEnc API entries 10622 and 10104, sunnah.com muslim:1679a, the scholars' wording.
// Narration texts are NOT written here: build.mjs copies them unchanged from tools/farewell/hadeethenc/*.json.
// Everything below is our own wording (summaries and notes), never presented as a quotation. Not reviewed by a scholar.

export const I18N = {
  en: { fsm_brief: "In brief", fsm_full: "Read the full narration", fsm_full_en: "Read the full narration",
    fsm_scholars: "What two great scholars drew from it" },
  bn: { fsm_brief: "সংক্ষেপে", fsm_full: "পুরো বর্ণনা পড়ুন", fsm_full_en: "পুরো বর্ণনা পড়ুন (ইংরেজিতে)",
    fsm_scholars: "দুজন বড় আলেম এখান থেকে যা শিখিয়েছেন" }
};

export const INTRO = {
  en: "In 10 AH the Prophet ﷺ made his only Hajj after the Hijrah, with a very large crowd of Muslims. It is called the Farewell Hajj, because he passed away about three months later. During this Hajj he spoke to the people more than once: at Arafah on 9 Dhul-Hijjah, at Mina on the Day of Sacrifice (10 Dhul-Hijjah) and during the days of Tashriq. What people call the Farewell Sermon is these addresses together. No single narration keeps all of them word for word, so each part below shows the narration it comes from.",
  bn: "১০ হিজরিতে রাসূলুল্লাহ ﷺ হিজরতের পর তাঁর একমাত্র হজ করেন, সঙ্গে ছিলেন বিপুলসংখ্যক মুসলিম। এই হজকে বিদায় হজ বলা হয়, কারণ এর প্রায় তিন মাস পর তিনি ইন্তেকাল করেন। এই হজে তিনি একাধিকবার মানুষের উদ্দেশে কথা বলেন: ৯ জিলহজ আরাফায়, ১০ জিলহজ কোরবানির দিন মিনায় আর আইয়ামে তাশরীকের দিনগুলোতে। এই আলাদা ভাষণগুলোকেই একসঙ্গে বিদায় হজের ভাষণ বলা হয়। কোনো একটি বর্ণনায় সবগুলো হুবহু একসঙ্গে নেই, তাই নিচে প্রতিটি অংশের সঙ্গে তার নিজের সূত্র দেওয়া হলো।"
};

export const ARAFAH = {
  he: 10622, mark: ["Your lives and your property", "O Allah, bear witness!'"],
  when: { en: "9 Dhul-Hijjah, 10 AH", bn: "৯ জিলহজ, ১০ হিজরি" },
  title: { en: "At Arafah", bn: "আরাফায়" },
  note: { en: "From Jabir ibn Abdullah's narration in Sahih Muslim, which describes the whole Hajj. The points below are a short summary in our words; the full narration is below them, with the address highlighted.",
    bn: "জাবির ইবনু আব্দিল্লাহর বর্ণনা থেকে (সহিহ মুসলিম), যেখানে পুরো হজের বিবরণ আছে। নিচের পয়েন্টগুলো আমাদের ভাষায় সংক্ষেপ। পুরো বর্ণনাটি আমাদের উৎসে শুধু ইংরেজিতে আছে, তাই সেটি ইংরেজিতে দেওয়া হলো; ভাষণের অংশটি রং দিয়ে চিহ্নিত।" },
  points: [
    { en: "Your lives and your property are sacred to one another, as sacred as this day, this month and this town.",
      bn: "তোমাদের জান ও মাল একে অপরের জন্য পবিত্র ও অলঙ্ঘনীয়, যেমন এই দিন, এই মাস আর এই শহর পবিত্র।" },
    { en: "Every practice of the time before Islam (Jahiliyyah) is put under his feet: cancelled.",
      bn: "ইসলামের আগের জাহিলি যুগের সব প্রথা তাঁর পায়ের নিচে রাখা হলো, মানে বাতিল।" },
    { en: "Blood revenge from the time before Islam is cancelled. The first claim he cancelled was his own family's: the blood of the son of Rabi'ah ibn al-Harith.",
      bn: "জাহিলি যুগের রক্তের প্রতিশোধের দাবি বাতিল। প্রথমে তিনি বাতিল করলেন নিজের পরিবারের দাবি: রাবীআ ইবনুল হারিসের ছেলের রক্তের দাবি।" },
    { en: "Usury from the time before Islam is cancelled, all of it. The first he cancelled was his own uncle's, al-Abbas ibn Abd al-Muttalib.",
      bn: "জাহিলি যুগের সব সুদ বাতিল। প্রথমে তিনি বাতিল করলেন নিজের চাচা আব্বাস ইবনু আব্দিল মুত্তালিবের পাওনা সুদ।" },
    { en: "Fear Allah concerning women: you took them under Allah's security. Wives must not let anyone their husbands dislike into their beds; if they do, the narration allows discipline that is not severe. Husbands must provide them with food and clothing in a fair way.",
      bn: "নারীদের ব্যাপারে আল্লাহকে ভয় করো; তোমরা তাদের আল্লাহর নিরাপত্তায় গ্রহণ করেছ। স্ত্রীরা স্বামীর অপছন্দের কাউকে তাদের বিছানায় আসতে দেবে না; দিলে বর্ণনায় এমন শাসনের কথা আছে যা কঠোর নয়। স্বামীর দায়িত্ব হলো ন্যায্যভাবে স্ত্রীর খাবার ও পোশাকের ব্যবস্থা করা।" },
    { en: "He left among them something that keeps them from going astray if they hold on to it: the Book of Allah.",
      bn: "তিনি এমন একটি জিনিস রেখে যাচ্ছেন, যা আঁকড়ে ধরলে কেউ পথ হারাবে না: আল্লাহর কিতাব।" },
    { en: "He asked what they would say when asked about him. They said he had conveyed the message, fulfilled it and given sincere advice. He raised his forefinger to the sky and said three times: O Allah, bear witness.",
      bn: "তিনি জিজ্ঞেস করলেন, তাঁর ব্যাপারে জিজ্ঞেস করা হলে তারা কী বলবে। তারা বলল, তিনি বার্তা পৌঁছে দিয়েছেন, দায়িত্ব পালন করেছেন আর আন্তরিক উপদেশ দিয়েছেন। তখন তিনি তর্জনী আকাশের দিকে তুলে তিনবার বললেন: হে আল্লাহ, আপনি সাক্ষী থাকুন।" }
  ],
  refs: [["https://sunnah.com/muslim:1218a", { en: "Sahih Muslim 1218", bn: "সহিহ মুসলিম ১২১৮" }],
    ["https://hadeethenc.com/en/browse/hadith/10622", { en: "HadeethEnc.com", bn: "HadeethEnc.com" }]]
};

export const NAHR = {
  he: 10104,
  when: { en: "10 Dhul-Hijjah, the Day of Sacrifice", bn: "১০ জিলহজ, কোরবানির দিন" },
  title: { en: "At Mina", bn: "মিনায়" },
  note: { en: "Abu Bakrah was there and reported this address. Ibn Abbas reports the same address too (Sahih al-Bukhari 1739).",
    bn: "আবূ বাকরাহ সেখানে উপস্থিত ছিলেন এবং এই ভাষণটি বর্ণনা করেছেন। ইবনু আব্বাসও একই ভাষণ বর্ণনা করেছেন (সহিহ বুখারি ১৭৩৯)।" },
  refs: [["https://sunnah.com/bukhari:4406", { en: "Sahih al-Bukhari 4406", bn: "সহিহ বুখারি ৪৪০৬" }],
    ["https://sunnah.com/muslim:1679a", { en: "Sahih Muslim 1679", bn: "সহিহ মুসলিম ১৬৭৯" }],
    ["https://sunnah.com/bukhari:1739", { en: "Sahih al-Bukhari 1739", bn: "সহিহ বুখারি ১৭৩৯" }],
    ["https://hadeethenc.com/en/browse/hadith/10104", { en: "HadeethEnc.com", bn: "HadeethEnc.com" }]]
};

export const TASHRIQ = {
  when: { en: "The days of Tashriq, 11–13 Dhul-Hijjah", bn: "আইয়ামে তাশরীক, ১১–১৩ জিলহজ" },
  title: { en: "During the days of Tashriq", bn: "তাশরীকের দিনগুলোতে" },
  meaning: { en: "O people, your Lord is one and your father is one. No Arab is better than a non-Arab and no non-Arab than an Arab; no red-skinned person is better than a black person and no black person than a red-skinned person, except by taqwa (being mindful of Allah).",
    bn: "হে মানুষ! তোমাদের রব একজন, তোমাদের পিতাও একজন। অনারবের ওপর আরবের কোনো শ্রেষ্ঠত্ব নেই, আরবের ওপর অনারবেরও নেই; কালোর ওপর লালচে বর্ণের মানুষের কোনো শ্রেষ্ঠত্ব নেই, লালচে বর্ণের ওপর কালোরও নেই। শ্রেষ্ঠত্ব শুধু তাকওয়ায় (আল্লাহকে মনে রেখে চলায়)।" },
  note: { en: "The meaning in our own words, not a published translation: our translation source has no entry for this narration. A Companion who heard the Prophet ﷺ in the middle of the days of Tashriq reported it. The Qur'an says the same in 49:13.",
    bn: "এটি আমাদের নিজের ভাষায় অর্থ, কোনো প্রকাশিত অনুবাদ নয়; আমাদের অনুবাদের উৎসে এই বর্ণনাটি নেই। তাশরীকের দিনগুলোর মাঝামাঝি সময়ে রাসূলুল্লাহ ﷺ-এর কথা যিনি শুনেছিলেন, এমন একজন সাহাবি এটি বর্ণনা করেছেন। কুরআনের ৪৯:১৩ আয়াতেও একই শিক্ষা আছে।" },
  ref: { en: "Musnad Ahmad 23489 (al-Risalah edition 38/474); chain graded sahih by Shu'ayb al-Arna'ut",
    bn: "মুসনাদে আহমাদ ২৩৪৮৯ (আর-রিসালাহ সংস্করণ ৩৮/৪৭৪); শুআইব আল-আরনাঊত সনদকে সহিহ বলেছেন" },
  refs: [["https://dorar.net/h/2zFSFFRs/osoul", { en: "Arabic text on Dorar.net", bn: "আরবি পাঠ, Dorar.net" }]]
};

export const SCHOLARS = [
  { name: { en: "Imam an-Nawawi (died 676 AH)", bn: "ইমাম নববী (ইন্তেকাল ৬৭৬ হিজরি)" },
    book: { en: "Sharh Sahih Muslim (al-Minhaj), Book of Hajj, on Jabir's narration (Muslim 1218), volume 8",
      bn: "শরহু সহিহ মুসলিম (আল-মিনহাজ), হজ অধ্যায়, জাবিরের বর্ণনার ব্যাখ্যা (মুসলিম ১২১৮), ৮ম খণ্ড" },
    points: [
      { en: "He calls Jabir's narration a great hadith, full of benefits and important principles. He also cites al-Qadi that Ibn al-Mundhir drew more than 150 points of fiqh from it.",
        bn: "তিনি জাবিরের বর্ণনাকে বহু উপকার আর গুরুত্বপূর্ণ মূলনীতিতে ভরা এক মহান হাদিস বলেছেন। আল-কাদির সূত্রে তিনি এটাও উল্লেখ করেছেন যে ইবনুল মুনযির এখান থেকে দেড়শোর বেশি ফিকহি বিষয় বের করেছিলেন।" },
      { en: "Comparing lives and property with the sacred day, month and town makes the ban on harming them stronger. It also teaches by comparing one thing with a similar one.",
        bn: "জান-মালকে পবিত্র দিন, মাস আর শহরের সঙ্গে তুলনা করায় এগুলোর ক্ষতি করা আরও কঠোরভাবে নিষিদ্ধ হলো। এটা তুলনা দিয়ে বোঝানোর একটা উদাহরণও।" },
      { en: "By cancelling first the blood claim and the usury of his own family, the Prophet ﷺ taught that whoever calls to good should begin with himself and his family; then people accept it more readily.",
        bn: "নিজের পরিবারের রক্তের দাবি আর সুদ আগে বাতিল করে রাসূলুল্লাহ ﷺ শিখিয়েছেন, যে ভালোর দিকে ডাকে তার উচিত নিজেকে আর নিজের পরিবারকে দিয়ে শুরু করা; তাহলে মানুষ সহজে মেনে নেয়।" },
      { en: "The usury cancelled is the amount above the original loan; the lender keeps his capital, as in the Qur'an, 2:279.",
        bn: "যে সুদ বাতিল হলো তা মূল ঋণের ওপর বাড়তি অংশ; পাওনাদার তার মূলধন ফেরত পাবে, যেমন কুরআনের ২:২৭৯ আয়াতে আছে।" },
      { en: "The words about women urge care for their rights, kind treatment and living with them in a good way; many authentic hadith say the same.",
        bn: "নারীদের নিয়ে এই কথাগুলো তাদের অধিকারের খেয়াল রাখা, ভালো ব্যবহার করা আর সুন্দরভাবে একসঙ্গে থাকার তাগিদ দেয়; অনেক সহিহ হাদিসেও একই কথা আছে।" },
      { en: "Food and clothing for a wife are a duty on the husband, and the scholars agree on this.",
        bn: "স্ত্রীর খাবার ও পোশাক দেওয়া স্বামীর ওপর আবশ্যক দায়িত্ব, আর এ ব্যাপারে আলেমরা একমত।" },
      { en: "'Not severe' (ghayr mubarrih) means neither hard nor painful.",
        bn: "'কঠোর নয়' (গাইরু মুবাররিহ) মানে এমন কিছু, যা কঠিনও নয়, কষ্টদায়কও নয়।" }
    ] },
  { name: { en: "Ibn Hajar al-Asqalani (died 852 AH)", bn: "ইবনু হাজার আসকালানী (ইন্তেকাল ৮৫২ হিজরি)" },
    book: { en: "Fath al-Bari, his commentary on Sahih al-Bukhari: Book of Hajj, 'The sermon on the days of Mina' (1739–1742); Book of Knowledge (67); Book of Trials, on 'Do not return to disbelief after me'",
      bn: "ফাতহুল বারী, সহিহ বুখারির ব্যাখ্যা: হজ অধ্যায়, 'মিনার দিনগুলোতে ভাষণ' (১৭৩৯–১৭৪২); ইলম অধ্যায় (৬৭); ফিতনা অধ্যায়, 'আমার পরে কুফরিতে ফিরে যেও না'-এর ব্যাখ্যা" },
    points: [
      { en: "These narrations show that the Prophet ﷺ gave a sermon on the Day of Sacrifice; the narrations call it a sermon plainly, so it was not only a general piece of advice.",
        bn: "এই বর্ণনাগুলো দেখায় যে রাসূলুল্লাহ ﷺ কোরবানির দিন ভাষণ দিয়েছিলেন; বর্ণনাগুলোতে স্পষ্টভাবে একে ভাষণ বলা হয়েছে, তাই এটা শুধু সাধারণ উপদেশ ছিল না।" },
      { en: "Asking 'Which day, month and town is this?' reminded the people of a sanctity they already knew and fixed it more firmly in their minds.",
        bn: "'এটা কোন দিন, কোন মাস, কোন শহর?'—এই প্রশ্নগুলো মানুষকে তাদের আগে থেকেই জানা পবিত্রতার কথা মনে করিয়ে দিয়েছে আর মনে আরও পাকা করে বসিয়ে দিয়েছে।" },
      { en: "He compared lives, property and honour with the day, month and town because their sanctity was already settled in the listeners' hearts.",
        bn: "জান, মাল আর সম্মানকে ওই দিন, মাস আর শহরের সঙ্গে তুলনা করা হয়েছে, কারণ শ্রোতাদের মনে এগুলোর পবিত্রতা আগে থেকেই বসে ছিল।" },
      { en: "Repeating the warning shows how serious the ban is and makes it weigh more on the listener.",
        bn: "সতর্কবাণী বারবার বলায় বোঝা যায় নিষেধটা কত গুরুতর, আর শ্রোতার মনে এর ভার আরও বাড়ে।" },
      { en: "'Let those present convey it to those absent' makes passing on knowledge a duty: on the community as a whole, and for some people a personal duty.",
        bn: "'উপস্থিতরা যেন অনুপস্থিতদের কাছে পৌঁছে দেয়'—এ থেকে জ্ঞান পৌঁছে দেওয়া দায়িত্ব হয়ে যায়: সাধারণভাবে পুরো সমাজের ওপর, আর কারও কারও জন্য ব্যক্তিগত দায়িত্ব।" },
      { en: "A person may carry a hadith accurately without fully understanding it, as long as he keeps it exactly; the one it reaches may understand it better.",
        bn: "কেউ হাদিসের অর্থ পুরোপুরি না বুঝলেও তা হুবহু ঠিকঠাক মনে রেখে পৌঁছে দিতে পারে; যার কাছে পৌঁছাবে সে হয়তো আরও ভালো বুঝবে।" },
      { en: "'Do not return to disbelief after me, striking each other's necks' is a severe warning against Muslims fighting Muslims. He gives several explanations, such as acting like disbelievers by killing one another, and says it does not mean everyone who does so has truly left Islam.",
        bn: "'আমার পরে কুফরিতে ফিরে গিয়ে একে অপরের গর্দান মেরো না'—এটা মুসলিমদের নিজেদের মধ্যে লড়াইয়ের বিরুদ্ধে কঠোর সতর্কবাণী। তিনি এর কয়েকটি ব্যাখ্যা দিয়েছেন, যেমন একে অপরকে হত্যা করে কাফিরদের মতো আচরণ করা; আর বলেছেন, এর মানে এই নয় যে যে-ই এমন করে সে সত্যিই ইসলাম থেকে বের হয়ে গেছে।" }
    ] }
];

export const POPULAR = {
  title: { en: "About the long version shared online", bn: "অনলাইনে ছড়ানো লম্বা ভাষণটি নিয়ে" },
  body: { en: "Many posters and websites share one long speech from Ibn Ishaq's biography of the Prophet ﷺ (kept in Ibn Hisham's Sirah). Much of its meaning is supported by authentic narrations, but its full wording is a history report, not a narration of al-Bukhari or Muslim, and it joins addresses from different days into one. One line is worth knowing: in Sahih Muslim the Prophet ﷺ leaves the Book of Allah. The wording 'the Book of Allah and the Sunnah of His Prophet' comes from Imam Malik's Muwatta, without a full chain, and from the Sirah. This does not make the Sunnah less important: the Qur'an itself commands obeying the Messenger (4:59) and taking what he gives (59:7).",
    bn: "অনেক পোস্টার আর ওয়েবসাইটে রাসূলুল্লাহ ﷺ-এর জীবনী থেকে একটা লম্বা ভাষণ ছড়ানো হয়; এর উৎস ইবনু ইসহাকের সিরাত, যা ইবনু হিশামের সিরাত গ্রন্থে আছে। এর অনেক কথার অর্থ সহিহ বর্ণনায় পাওয়া যায়, কিন্তু পুরো লেখাটা একটা ইতিহাসের বর্ণনা, বুখারি বা মুসলিমের কোনো হাদিস নয়; আর এতে আলাদা দিনের ভাষণ এক জায়গায় জোড়া দেওয়া হয়েছে। একটা কথা জানা দরকার: সহিহ মুসলিমে রাসূলুল্লাহ ﷺ রেখে যান আল্লাহর কিতাব। 'আল্লাহর কিতাব আর তাঁর নবীর সুন্নাহ'—এই শব্দগুলো এসেছে ইমাম মালিকের মুয়াত্তা থেকে, পূর্ণ সনদ ছাড়া, আর সিরাতের বর্ণনা থেকে। এতে সুন্নাহর গুরুত্ব একটুও কমে না: কুরআনেই রাসূলের আনুগত্য করতে বলা হয়েছে (৪:৫৯) আর তিনি যা দেন তা গ্রহণ করতে বলা হয়েছে (৫৯:৭)।" }
};

export const REVIEW = {
  en: "Narration texts are from HadeethEnc.com, unchanged. The short points, the notes and the scholars' points are summaries in our own words, not quotations. Not reviewed by a qualified scholar.",
  bn: "বর্ণনার পাঠ HadeethEnc.com থেকে হুবহু নেওয়া। সংক্ষেপের পয়েন্ট, নোট আর আলেমদের কথাগুলো আমাদের নিজের ভাষায় লেখা সারাংশ, হুবহু উদ্ধৃতি নয়। কোনো যোগ্য আলেম এখনো যাচাই করেননি।"
};
