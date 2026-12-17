// Source list for assets/heroes.js (built by tools/heroes/build.mjs). Nov 2026.
// q: Qur'an verses by reference only; the build copies the text, unchanged, from data/quran (English: Pickthall,
//    Bangla: Dr. Abu Bakr Muhammad Zakaria, including the translator's footnote markers).
// h: a hadith, given as its meaning in plain English and everyday Bangla, written for this app from the Arabic at
//    the reference (checked on sunnah.com, 10 Nov 2026). These are NOT word-for-word quotations of a published
//    translation and have not been reviewed by a scholar; the app says so beside them. g: grade as given at the source.
const q = (s, a, b) => ({ q: [s, a, b || a] });
const h = (ref, refBn, url, en, bn, g) => ({ h: { ref, refBn, url, en, bn, g: g || "" } });
const SM = "Sahih Muslim", SB = "Sahih al-Bukhari", SMb = "সহিহ মুসলিম", SBb = "সহিহ বুখারি";

export const PRAYER = {
  fajr: [
    q(17, 78),
    h(`${SM} 657`, `${SMb} ৬৫৭`, "https://sunnah.com/muslim:657a", "Whoever prays the dawn prayer is under the protection of Allah.", "যে ফজরের নামাজ পড়ল, সে আল্লাহর জিম্মায় চলে গেল।"),
    h(`${SB} 574`, `${SBb} ৫৭৪`, "https://sunnah.com/bukhari:574", "Whoever prays the two cool prayers (Fajr and Asr) will enter Paradise.", "যে দুই ঠান্ডা সময়ের নামাজ (ফজর ও আসর) পড়বে, সে জান্নাতে যাবে।"),
    h(`${SM} 634`, `${SMb} ৬৩৪`, "https://sunnah.com/muslim:634a", "No one who prays before the sun rises and before it sets will enter the Fire.", "যে সূর্য ওঠার আগে আর সূর্য ডোবার আগে নামাজ পড়ে, সে জাহান্নামে যাবে না।"),
    q(20, 130),
    h(`${SB} 554`, `${SBb} ৫৫৪`, "https://sunnah.com/bukhari:554", "Looking at the full moon, the Prophet ﷺ said: “You will see your Lord as you see this moon. So if you can, do not let anything keep you from a prayer before sunrise and a prayer before sunset.”", "পূর্ণিমার চাঁদের দিকে তাকিয়ে নবী ﷺ বললেন: “এই চাঁদকে যেমন দেখছ, তেমনি তোমরা তোমাদের রবকে দেখবে। তাই পারলে সূর্য ওঠার আগের নামাজ আর সূর্য ডোবার আগের নামাজ কোনো কিছুর কারণে ছুটতে দিয়ো না।”"),
    q(52, 49),
    // 18 Dec 2026 (owner: review every reminder against its prayer; second opinion sought and agreed): the two sunnah
    // rak'ahs of Fajr (Muslim 725) left this list, which keeps to the obligatory prayer; added the oath by the dawn,
    // Abu Barzah's description of Fajr, and the Fajr half of Muslim 656.
    q(89, 1),
    h(`${SB} 547`, `${SBb} ৫৪৭`, "https://sunnah.com/bukhari:547", "Abu Barzah said: the Prophet ﷺ would finish the Fajr prayer when a man could just recognise the person sitting beside him, and he recited between sixty and a hundred verses in it.", "আবু বারযা বলেন: নবী ﷺ ফজরের নামাজ এমন সময় শেষ করতেন, যখন পাশে বসা লোককে সবে চেনা যায়; আর তাতে তিনি ষাট থেকে একশো আয়াত পড়তেন।"),
    h(`${SM} 656`, `${SMb} ৬৫৬`, "https://sunnah.com/muslim:656a", "Whoever prays Fajr in congregation, it is as if he prayed the whole night.", "যে জামাতে ফজর পড়ল, সে যেন সারা রাত নামাজ পড়ল।")
  ],
  dhuhr: [
    q(4, 103),
    q(30, 17, 18),
    h(`${SB} 527`, `${SBb} ৫২৭`, "https://sunnah.com/bukhari:527", "The Prophet ﷺ was asked which deed Allah loves most. He said: “Prayer at its proper time.”", "নবী ﷺ-কে জিজ্ঞেস করা হলো, কোন আমল আল্লাহর সবচেয়ে প্রিয়? তিনি বললেন: “সময়মতো নামাজ পড়া।”"),
    h(`${SB} 528`, `${SBb} ৫২৮`, "https://sunnah.com/bukhari:528", "If a river ran past your door and you bathed in it five times a day, would any dirt be left on you? That is how the five prayers are: Allah wipes away wrongdoing with them.", "তোমার দরজার সামনে দিয়ে যদি একটা নদী বয়ে যায় আর তুমি দিনে পাঁচবার তাতে গোসল করো, তোমার গায়ে কি কোনো ময়লা থাকবে? পাঁচ ওয়াক্ত নামাজও তেমন: এ দিয়ে আল্লাহ গুনাহ মুছে দেন।"),
    h(`${SB} 536`, `${SBb} ৫৩৬`, "https://sunnah.com/bukhari:536", "When the heat is intense, wait to pray Dhuhr until it is a little cooler, for the fierceness of the heat is from the breath of Hell.", "খুব গরম পড়লে একটু ঠান্ডা হওয়া পর্যন্ত যোহর দেরি করে পড়ো, কারণ প্রচণ্ড গরম জাহান্নামের নিঃশ্বাস থেকে।"),
    q(29, 45),
    q(20, 14),
    // 18 Dec 2026: Tirmidhi 478 and 428 (voluntary rak'ahs around Dhuhr) left this list; added the verse on the sun's
    // decline and the Dhuhr clause of Abu Barzah's report.
    q(17, 78),
    h(`${SB} 547`, `${SBb} ৫৪৭`, "https://sunnah.com/bukhari:547", "Abu Barzah said: the Prophet ﷺ prayed Dhuhr when the sun had passed its height.", "আবু বারযা বলেন: সূর্য মাথার ওপর থেকে ঢলে পড়লেই নবী ﷺ যোহর পড়তেন।")
  ],
  asr: [
    q(2, 238),
    h(`${SB} 553`, `${SBb} ৫৫৩`, "https://sunnah.com/bukhari:553", "Whoever leaves the Asr prayer, his deeds are lost.", "যে আসরের নামাজ ছেড়ে দেয়, তার আমল নষ্ট হয়ে যায়।"),
    h(`${SM} 608`, `${SMb} ৬০৮`, "https://sunnah.com/muslim:608a", "Whoever catches one rak'ah of the Asr prayer before the sun sets has caught the Asr prayer.", "যে সূর্য ডোবার আগে আসরের এক রাকাত পেয়ে গেল, সে আসরের নামাজ পেয়ে গেল।"),
    h(`${SB} 552`, `${SBb} ৫৫২`, "https://sunnah.com/bukhari:552", "Whoever misses the Asr prayer, it is as if he has lost his family and his wealth.", "যার আসরের নামাজ ছুটে গেল, সে যেন তার পরিবার আর সম্পদ সব হারিয়ে ফেলল।"),
    h(`${SB} 555`, `${SBb} ৫৫৫`, "https://sunnah.com/bukhari:555", "Angels of the night and angels of the day come to you in turns, and they meet at the Fajr prayer and the Asr prayer.", "রাতের ফেরেশতা আর দিনের ফেরেশতারা পালা করে তোমাদের কাছে আসেন, আর ফজর ও আসরের নামাজে তাঁরা একসাথে হন।"),
    q(50, 39),
    q(2, 153),
    h(`${SB} 574`, `${SBb} ৫৭৪`, "https://sunnah.com/bukhari:574", "Whoever prays the two cool prayers (Fajr and Asr) will enter Paradise.", "যে দুই ঠান্ডা সময়ের নামাজ (ফজর ও আসর) পড়বে, সে জান্নাতে যাবে।"),
    // 18 Dec 2026: added "before sunset" (20:130) and Anas on the time of Asr.
    q(20, 130),
    h(`${SB} 550`, `${SBb} ৫৫০`, "https://sunnah.com/bukhari:550", "Anas said: the Prophet ﷺ prayed Asr while the sun was still high and bright, and someone who then set off for the villages around Madinah would arrive with the sun still high.", "আনাস বলেন: সূর্য তখনো উঁচুতে আর ঝলমলে, এমন সময় নবী ﷺ আসর পড়তেন; এরপর কেউ মদিনার আশপাশের গ্রামে রওনা দিলেও পৌঁছাত সূর্য উঁচুতে থাকতেই।")
  ],
  maghrib: [
    q(11, 114),
    h("Sunan Abi Dawud 418", "সুনান আবু দাউদ ৪১৮", "https://sunnah.com/abudawud:418", "My community will stay upon good as long as they do not delay Maghrib until the stars come out thickly.", "আমার উম্মত ততদিন কল্যাণের ওপর থাকবে, যতদিন তারা মাগরিবকে আকাশ তারায় ভরে যাওয়া পর্যন্ত দেরি না করবে।", "Hasan Sahih (Al-Albani)"),
    q(33, 41, 42),
    q(76, 25),
    q(30, 17, 18),
    h("Sunan Abi Dawud 521", "সুনান আবু দাউদ ৫২১", "https://sunnah.com/abudawud:521", "A dua made between the adhan and the iqamah is not turned away.", "আজান আর ইকামতের মাঝে করা দোয়া ফিরিয়ে দেওয়া হয় না।", "Sahih (Al-Albani)"),
    q(40, 55),
    h(`${SB} 561`, `${SBb} ৫৬১`, "https://sunnah.com/bukhari:561", "Salamah said: We used to pray Maghrib with the Prophet ﷺ as soon as the sun had disappeared below the horizon.", "সালামা বলেন: সূর্য দিগন্তের নিচে হারিয়ে যেতেই আমরা নবী ﷺ-এর সাথে মাগরিব পড়তাম।"),
    // 18 Dec 2026: the voluntary prayer before Maghrib (Bukhari 1183) left this list; added Rafi' on how early Maghrib was prayed.
    h(`${SB} 559`, `${SBb} ৫৫৯`, "https://sunnah.com/bukhari:559", "Rafi' ibn Khadij said: we would pray Maghrib with the Prophet ﷺ, and afterwards one of us could still see where his arrow landed.", "রাফে ইবনে খাদিজ বলেন: আমরা নবী ﷺ-এর সাথে মাগরিব পড়তাম, তারপরও আমাদের কেউ তীর ছুড়লে কোথায় গিয়ে পড়ল, তা দেখতে পেত।")
  ],
  // 29 Nov 2026 (owner): Isha keeps only texts about Isha itself; night-prayer texts moved to NIGHT (the Tahajjud reminder).
  isha: [
    h(`${SM} 656`, `${SMb} ৬৫৬`, "https://sunnah.com/muslim:656a", "Whoever prays Isha in congregation, it is as if he stood in prayer for half the night; and whoever prays Fajr in congregation, it is as if he prayed the whole night.", "যে জামাতে এশার নামাজ পড়ল, সে যেন অর্ধেক রাত নামাজে দাঁড়িয়ে থাকল; আর যে জামাতে ফজর পড়ল, সে যেন সারা রাত নামাজ পড়ল।"),
    h(`${SB} 657`, `${SBb} ৬৫৭`, "https://sunnah.com/bukhari:657", "No prayer is heavier on the hypocrites than Fajr and Isha. If they knew what is in them, they would come even if they had to crawl.", "মুনাফিকদের কাছে ফজর আর এশার চেয়ে ভারী কোনো নামাজ নেই। এ দুটোতে কী আছে তা যদি তারা জানত, তাহলে হামাগুড়ি দিয়ে হলেও আসত।"),
    h(`${SB} 568`, `${SBb} ৫৬৮`, "https://sunnah.com/bukhari:568", "The Prophet ﷺ disliked sleeping before Isha and talking after it.", "নবী ﷺ এশার আগে ঘুমানো আর এশার পরে গল্পগুজব করা অপছন্দ করতেন।"),
    h(`${SB} 572`, `${SBb} ৫৭২`, "https://sunnah.com/bukhari:572", "The Prophet ﷺ delayed Isha until midnight, then prayed and said: “People have prayed and gone to sleep, but you have been in prayer for as long as you waited for it.”", "নবী ﷺ এশা মাঝরাত পর্যন্ত দেরি করে পড়লেন, তারপর বললেন: “লোকেরা নামাজ পড়ে ঘুমিয়ে গেছে, কিন্তু তোমরা যতক্ষণ নামাজের অপেক্ষায় ছিলে, ততক্ষণ নামাজের মধ্যেই ছিলে।”"),
    q(11, 114),
    h(`${SB} 569`, `${SBb} ৫৬৯`, "https://sunnah.com/bukhari:569", "The Prophet ﷺ used to pray Isha between the fading of the twilight and the end of the first third of the night.", "নবী ﷺ এশার নামাজ পড়তেন সন্ধ্যার লালিমা মিলিয়ে যাওয়ার পর থেকে রাতের প্রথম তৃতীয়াংশ শেষ হওয়ার মধ্যে।"),
    h(`${SM} 647`, `${SMb} ৬৪৭`, "https://sunnah.com/muslim:647c", "The Prophet ﷺ would put off Isha until about a third of the night had passed, and he disliked sleeping before it and talking after it.", "নবী ﷺ এশা রাতের প্রায় এক-তৃতীয়াংশ পর্যন্ত দেরি করে পড়তেন, আর এশার আগে ঘুমানো ও পরে গল্প করা অপছন্দ করতেন।"),
    h("Sunan Abi Dawud 421", "সুনান আবু দাউদ ৪২১", "https://sunnah.com/abudawud:421", "Pray this prayer (Isha) once it is dark, for by it you have been honoured above all other nations; no nation before you prayed it.", "এই নামাজ (ইশা) অন্ধকার হলে পড়ো, কারণ এর মাধ্যমে তোমাদের অন্য সব জাতির ওপর মর্যাদা দেওয়া হয়েছে; তোমাদের আগে কোনো জাতি এই নামাজ পড়েনি।", "Sahih (Al-Albani)"),
    // 18 Dec 2026: added the end of Isha's time (Muslim 612, 'Abdullah ibn 'Amr).
    h(`${SM} 612`, `${SMb} ৬১২`, "https://sunnah.com/muslim:612a", "The time of Isha lasts until half of the night has passed.", "এশার ওয়াক্ত থাকে রাতের অর্ধেক পার হওয়া পর্যন্ত।")
  ],
  jumuah: [
    q(62, 9),
    h(`${SM} 854`, `${SMb} ৮৫৪`, "https://sunnah.com/muslim:854a", "The best day on which the sun rises is Friday. On it Adam was created, on it he was admitted to Paradise, and on it he was sent out of it.", "যত দিনে সূর্য ওঠে, তার মধ্যে সেরা দিন জুমআর দিন। এ দিনেই আদমকে সৃষ্টি করা হয়েছে, এ দিনেই তাঁকে জান্নাতে নেওয়া হয়েছে, আর এ দিনেই তাঁকে সেখান থেকে বের করা হয়েছে।"),
    h(`${SM} 233`, `${SMb} ২৩৩`, "https://sunnah.com/muslim:233c", "The five daily prayers, Friday to Friday and Ramadan to Ramadan wipe out what comes between them, as long as the major sins are avoided.", "পাঁচ ওয়াক্ত নামাজ, এক জুমআ থেকে আরেক জুমআ, এক রমজান থেকে আরেক রমজান — মাঝের সময়ের গুনাহ মুছে দেয়, যদি কবিরা গুনাহ থেকে বেঁচে থাকা হয়।"),
    h(`${SB} 935`, `${SBb} ৯৩৫`, "https://sunnah.com/bukhari:935", "On Friday there is an hour in which, if a Muslim stands in prayer and asks Allah for something, Allah gives it to him.", "জুমআর দিনে এমন একটা সময় আছে, তখন কোনো মুসলিম নামাজে দাঁড়িয়ে আল্লাহর কাছে কিছু চাইলে আল্লাহ তাকে তা দিয়ে দেন।"),
    h(`${SM} 857`, `${SMb} ৮৫৭`, "https://sunnah.com/muslim:857b", "Whoever makes wudu well, then comes to the Friday prayer and listens in silence, is forgiven what lies between that Friday and the next, and three days more.", "যে সুন্দর করে অজু করে, তারপর জুমআয় এসে চুপ করে মন দিয়ে শোনে, তার এই জুমআ থেকে পরের জুমআ পর্যন্ত, আর বাড়তি তিন দিনের গুনাহ মাফ করে দেওয়া হয়।"),
    h(`${SB} 883`, `${SBb} ৮৮৩`, "https://sunnah.com/bukhari:883", "Whoever bathes on Friday, cleans himself as well as he can, puts on oil or perfume, comes to the mosque without pushing between two people, prays what is written for him and listens quietly while the imam speaks, is forgiven what lies between that Friday and the one before.", "যে জুমআর দিন গোসল করে, যতটা পারে পরিচ্ছন্ন হয়, তেল বা সুগন্ধি লাগায়, তারপর দুজনের মাঝে ঠেলাঠেলি না করে মসজিদে আসে, তার জন্য যা নির্ধারিত তা পড়ে, আর ইমাম কথা বললে চুপ করে শোনে, তার এই জুমআ আর আগের জুমআর মাঝের গুনাহ মাফ করে দেওয়া হয়।"),
    h(`${SB} 881`, `${SBb} ৮৮১`, "https://sunnah.com/bukhari:881", "Whoever bathes on Friday and goes in the first hour is like one who offers a camel; in the second hour, a cow; in the third, a horned ram; in the fourth, a hen; in the fifth, an egg. When the imam comes out, the angels come in to listen to the reminder.", "যে জুমআর দিন গোসল করে প্রথম প্রহরে যায়, সে যেন একটা উট কুরবানি করল; দ্বিতীয় প্রহরে গেলে গরু; তৃতীয় প্রহরে শিংওয়ালা দুম্বা; চতুর্থ প্রহরে মুরগি; পঞ্চম প্রহরে একটা ডিম। ইমাম বের হলে ফেরেশতারা খুতবা শুনতে ভেতরে চলে আসেন।"),
    h("Sunan Abi Dawud 1047", "সুনান আবু দাউদ ১০৪৭", "https://sunnah.com/abudawud:1047", "Friday is among the best of your days, so send many blessings on me on that day, for your blessings are shown to me.", "জুমআর দিন তোমাদের সেরা দিনগুলোর একটা, তাই এ দিনে আমার ওপর বেশি বেশি দরুদ পড়ো, কারণ তোমাদের দরুদ আমার কাছে পেশ করা হয়।", "Sahih (Al-Albani)"),
    // 18 Dec 2026: 62:10 (after the prayer) left this list, as the reminder comes before it; added listening in silence
    // to the sermon and the warning about leaving Jumu'ah.
    h(`${SB} 934`, `${SBb} ৯৩৪`, "https://sunnah.com/bukhari:934", "If you tell the person next to you to be quiet while the imam is giving the Friday sermon, you have yourself spoken idly.", "জুমার খুতবা চলার সময় পাশের জনকে “চুপ করো” বললেও তুমি নিজেই অনর্থক কথা বললে।"),
    h("Sunan Abi Dawud 1052", "সুনান আবু দাউদ ১০৫২", "https://sunnah.com/abudawud:1052", "Whoever leaves three Friday prayers out of carelessness, Allah sets a seal on his heart.", "যে অবহেলা করে তিনটা জুমা ছেড়ে দেয়, আল্লাহ তার অন্তরে মোহর মেরে দেন।", "Hasan Sahih (Al-Albani)")
  ]
};

// Hadith page hero: learning hadith and passing it on (the "forty hadith" narration is graded weak, so it is not used).
// 29 Nov 2026 (owner): texts for the voluntary-prayer reminders, in assets/remind.js (loaded only when those reminders
// are on, so the first screen does not carry them). NIGHT: Tahajjud, at the start of the night's last third.
export const NIGHT = [
    q(17, 79),
    h(`${SB} 1145`, `${SBb} ১১৪৫`, "https://sunnah.com/bukhari:1145", "Every night, when the last third of the night remains, our Lord comes down to the nearest heaven and says: “Who is calling on Me, so that I may answer? Who is asking of Me, so that I may give? Who is seeking My forgiveness, so that I may forgive?”", "প্রতি রাতে, রাতের শেষ তৃতীয়াংশ বাকি থাকতে আমাদের রব দুনিয়ার আসমানে নেমে আসেন আর বলেন: “কে আমাকে ডাকছে, আমি সাড়া দেব? কে আমার কাছে চাইছে, আমি দেব? কে ক্ষমা চাইছে, আমি ক্ষমা করব?”"),
    q(73, 6),
    h(`${SM} 1163`, `${SMb} ১১৬৩`, "https://sunnah.com/muslim:1163a", "After the obligatory prayers, the best prayer is the prayer in the night.", "ফরজ নামাজের পর সবচেয়ে উত্তম নামাজ হলো রাতের নামাজ।"),
    q(32, 16),
    h(`${SM} 757`, `${SMb} ৭৫৭`, "https://sunnah.com/muslim:757a", "There is an hour in every night in which no Muslim asks Allah for any good of this world or the next without Allah giving it to him.", "প্রতি রাতে এমন একটা সময় আছে, তখন কোনো মুসলিম দুনিয়া বা আখিরাতের যেকোনো কল্যাণ আল্লাহর কাছে চাইলে আল্লাহ তা দিয়ে দেন।"),
    q(51, 17, 18),
    q(76, 26),
    h(`${SB} 1142`, `${SBb} ১১৪২`, "https://sunnah.com/bukhari:1142", "When you sleep, Satan ties three knots at the back of your head. If you wake and remember Allah, one knot comes undone; if you make wudu, another; and if you pray, the last one does, and you start the morning lively and in good spirits.", "ঘুমালে শয়তান মাথার পেছনে তিনটা গিঁট দেয়। জেগে উঠে আল্লাহকে স্মরণ করলে একটা গিঁট খুলে যায়, অজু করলে আরেকটা, আর নামাজ পড়লে শেষটাও খুলে যায়; তখন সকালটা শুরু হয় প্রাণবন্ত আর ভালো মনে।"),
    // 18 Dec 2026: added standing at night (39:9), seeking forgiveness before dawn (3:17) and how the night prayer is prayed.
    q(39, 9),
    q(3, 17),
    h(`${SB} 1137`, `${SBb} ১১৩৭`, "https://sunnah.com/bukhari:1137", "The night prayer is two rak'ahs at a time; and when you fear dawn is near, pray one rak'ah as witr.", "রাতের নামাজ দুই রাকাত দুই রাকাত করে; আর ফজর হয়ে যাওয়ার ভয় হলে এক রাকাত বিতর পড়ে নাও।")
];
// DUHA: the forenoon prayer, halfway from sunrise to Dhuhr.
export const DUHA = [
    h(`${SM} 720`, `${SMb} ৭২০`, "https://sunnah.com/muslim:720", "Each morning, every joint of your body owes a charity. Every “SubhanAllah” is a charity, every “Alhamdulillah” is a charity, enjoining good is a charity; and two rak'ahs prayed in the forenoon are enough for all of it.", "প্রতিদিন সকালে তোমাদের শরীরের প্রতিটি জোড়ার জন্য একটা করে সদকা দেওয়ার আছে। প্রতিটি “সুবহানাল্লাহ” সদকা, প্রতিটি “আলহামদুলিল্লাহ” সদকা, ভালো কাজের কথা বলাও সদকা; আর দুহার দুই রাকাত নামাজ এর সবকিছুর জন্য যথেষ্ট।"),
    h(`${SB} 1178`, `${SBb} ১১৭৮`, "https://sunnah.com/bukhari:1178", "Abu Hurairah said: My dear friend (the Prophet ﷺ) advised me to keep three things until I die: fasting three days every month, the Duha prayer, and praying Witr before I sleep.", "আবু হুরায়রা বলেন: আমার প্রিয় বন্ধু (নবী ﷺ) আমাকে তিনটি কাজের উপদেশ দিয়েছেন, মৃত্যু পর্যন্ত ছাড়ব না: প্রতি মাসে তিন দিন রোজা, দুহার নামাজ, আর ঘুমানোর আগে বিতর।"),
    h(`${SM} 748`, `${SMb} ৭৪৮`, "https://sunnah.com/muslim:748a", "The prayer of those who keep turning back to Allah is when the young camels feel the heat of the sun (the Duha prayer, once the morning has warmed up).", "আল্লাহর দিকে বারবার ফিরে আসা মানুষদের নামাজ হলো যখন উটের বাচ্চারা রোদের তাপ টের পায় (অর্থাৎ সকাল ভালোভাবে গরম হলে দুহার নামাজ)।"),
    // 18 Dec 2026: added Umm Hani's report and the hadith qudsi of four rak'ahs at the start of the day.
    h(`${SB} 1176`, `${SBb} ১১৭৬`, "https://sunnah.com/bukhari:1176", "Umm Hani said: on the day Makkah was opened, the Prophet ﷺ came to her house, bathed and prayed eight rak'ahs of Duha.", "উম্মে হানি বলেন: মক্কা বিজয়ের দিন নবী ﷺ তাঁর ঘরে এসে গোসল করলেন, তারপর দুহার আট রাকাত নামাজ পড়লেন।"),
    h("Jami` at-Tirmidhi 475", "জামে তিরমিজি ৪৭৫", "https://sunnah.com/tirmidhi:475", "Allah says: Son of Adam, pray four rak'ahs for Me at the start of the day, and I will suffice you for the rest of it.", "আল্লাহ বলেন: হে আদমসন্তান, দিনের শুরুতে আমার জন্য চার রাকাত পড়ো; দিনের বাকিটার জন্য আমিই তোমার জন্য যথেষ্ট হব।", "Hasan Gharib (al-Tirmidhi); Sahih (Darussalam)")
];
// 11 Dec 2026 (owner, review): between sunrise and Dhuhr no prayer is current, and the Today hero showed
// Dhuhr's line all morning. It now shows these forenoon lines: the Duha hadiths and Ad-Duha's oath by the forenoon.
// 18 Dec 2026: the forenoon line has its own identity, morning remembrance, with one Duha hadith (Muslim 720); the
// other Duha reports stay with the Duha reminder.
export const FORENOON = [q(93, 1, 2), DUHA[0], q(33, 41, 42),
  h(`${SM} 2692`, `${SMb} ২৬৯২`, "https://sunnah.com/muslim:2692", "Whoever says “SubhanAllahi wa bihamdihi” a hundred times in the morning and in the evening, no one will bring anything better on the Day of Resurrection, except someone who said the same or more.", "যে সকালে আর সন্ধ্যায় একশোবার “সুবহানাল্লাহি ওয়া বিহামদিহি” বলে, কিয়ামতের দিন কেউ এর চেয়ে ভালো কিছু নিয়ে আসবে না; শুধু সে ছাড়া, যে এর সমান বা বেশি বলেছে।"),
  h(`${SB} 6306`, `${SBb} ৬৩০৬`, "https://sunnah.com/bukhari:6306", "Whoever says the master prayer for forgiveness (Sayyid al-Istighfar) during the day with firm belief, and dies that day before evening, will be among the people of Paradise.", "যে দৃঢ় বিশ্বাস নিয়ে দিনের বেলা সাইয়্যিদুল ইস্তিগফার পড়ে, আর সেদিন সন্ধ্যার আগেই মারা যায়, সে জান্নাতিদের একজন।")];
export const HADITH_HERO = h("Sunan Abi Dawud 3660", "সুনান আবু দাউদ ৩৬৬০", "https://sunnah.com/abudawud:3660",
  "May Allah brighten the face of a person who hears a hadith from us, memorises it and passes it on to others. Many a carrier of knowledge takes it to someone who understands it better than he does.",
  "আল্লাহ সেই মানুষের চেহারা উজ্জ্বল করুন, যে আমাদের কাছ থেকে একটা হাদিস শুনল, তা মুখস্থ রাখল, তারপর অন্যের কাছে পৌঁছে দিল। অনেক সময় জ্ঞান বহনকারী তা এমন কারও কাছে পৌঁছে দেয়, যে তার চেয়ে ভালো বোঝে।", "Sahih").h;

// Qur'an page hero: understanding and reflecting, not only reading or listening. One per week, in this order.
export const QURAN = [
  q(38, 29), q(47, 24), q(4, 82), q(54, 17), q(12, 2),
  h(`${SB} 5027`, `${SBb} ৫০২৭`, "https://sunnah.com/bukhari:5027", "The best of you are those who learn the Qur'an and teach it.", "তোমাদের মধ্যে সেরা সে, যে কুরআন শেখে আর অন্যকে শেখায়।"),
  q(16, 44), q(2, 121), q(25, 30), q(59, 21), q(8, 2),
  h(`${SM} 2699`, `${SMb} ২৬৯৯`, "https://sunnah.com/muslim:2699a", "Whenever people gather in one of the houses of Allah, reciting the Book of Allah and studying it together, calm comes down on them, mercy covers them, the angels surround them, and Allah mentions them to those who are with Him.", "যখনই কিছু মানুষ আল্লাহর কোনো ঘরে একসাথে হয়ে আল্লাহর কিতাব পড়ে আর নিজেদের মধ্যে তা নিয়ে চর্চা করে, তখন তাদের ওপর প্রশান্তি নেমে আসে, রহমত তাদের ঢেকে নেয়, ফেরেশতারা তাদের ঘিরে রাখেন, আর আল্লাহ তাঁর কাছের ফেরেশতাদের সামনে তাদের কথা বলেন।"),
  q(39, 23), q(17, 9), q(7, 204), q(73, 4), q(10, 57), q(14, 1)
];
