# Islam Everyday change log

Phases 1–3 were built under the working name DinSathi; the project folder is still `DinSathi-Web`.

## Reminders rechecked, 25 more surahs, gentler "Mark as read" (29 November 2026)

### Fixed
- **Prayer reminders: every verse and hadith now matches its prayer.** The Isha reminder sometimes showed texts about the night prayer (Tahajjud), such as "after the obligatory prayers, the best prayer is the prayer in the night" (Sahih Muslim 1163). Those texts, and the hadith about Satan's knots on a sleeper (Sahih al-Bukhari 1142, from Fajr), now belong to the Tahajjud reminder. Isha gained texts about Isha itself (Sahih al-Bukhari 569, 572 and 247, Sahih Muslim 647, Qur'an 11:114), and Maghrib gained Sahih al-Bukhari 561. Every new reference was checked on sunnah.com.

### Added
- **Tahajjud and Duha reminders now show a different verse or hadith each day**, chosen for that prayer: eight for Tahajjud (including Sahih al-Bukhari 1145 on the last third of the night) and three for Duha (Sahih Muslim 720 and 748, Sahih al-Bukhari 1178). They are kept in `assets/remind.js`, which loads only when those reminders are on.
- **Qur'an study: 25 more surahs, 70 in all.** All of Juz 28 and 29 (Al-Mujadila to Al-Mursalat, with Al-Mulk and Al-Insan moved into that group) plus Yusuf, Ibrahim, Maryam, Luqman, Al-Hujurat, Qaf and Al-Hadid. Each has the same overview, how the surah unfolds, key ideas, takeaways and everyday example as the others, in English and Bangla. They were checked for structure and verse ranges; like all the study notes, they are drafts not reviewed by a scholar.

### Changed
- **"Mark as read" no longer moves anything.** The card stays where it is and its button shows "✓ Read". When the list is opened again, anything marked in the last three days sits at the bottom, so it never appears in the top three. After three days it is shuffled in with the rest again. The separate "Read" section is gone. This applies to hadith, duas and the Qur'an study list.

## Qibla compass made reliable (29 November 2026)

### Fixed
- **Qibla compass pointed several degrees off in many places.** The phone's compass reads magnetic north, but the Qibla direction is measured from true north. In Sydney the two are about 13° apart, so the compass was about 13° wrong there. The app now reads Android's combined motion sensor (gyroscope, accelerometer and compass together) and corrects it to true north using the magnetic declination at your chosen place, worked out on the phone. The page shows the correction it applied.
- **Jumpy or stuck readings.** Readings are now smoothed, and "You are facing the Qibla" stays on until you are 8° off instead of flickering at 5°.
- **Compass kept running after leaving the page.** The sensors now stop as soon as you leave the Qibla page or put the app in the background, and start again when you come back.

### Added
- **Calibration and tilt hints.** When the phone's compass is unreliable, the page asks you to move the phone in a figure 8. When the phone is tilted too far, it asks you to hold it flatter. Held upright, it follows the way the back of the phone faces.

### Changed
- **Android versionCode is now 3**, for the next upload to Google Play.

## Developer message and privacy page for Google Play (19 November 2026)

### Added
- **More → Developer message:** the page was blank; it now has the developer's own note in English and Bangla (why the app exists, keep learning, nothing here is checked by a scholar, free forever with no ads, accounts or subscriptions), with a Feedback button. The text lives in `assets/legal.js` and loads with that page, so the first screen is no bigger.
- **`privacy.html`:** the Privacy Policy as a plain web page (English and Bangla, no scripts) at https://islam-everyday.vercel.app/privacy.html, for Google Play's privacy policy link. Google's reviewers need a normal page; the old link opened a screen inside the app. The page is built from `assets/legal.js` by `tools/build-privacy.mjs`, and a test fails if the two ever differ. The Android app does not carry the page.

### Changed
- **Android versionCode is now 2.** Google Play already holds the first upload (versionCode 1), and every new upload needs a higher number. The version people see stays 1.0.0.
- **Privacy Policy → Children:** the app is now described as made for everyone, including children from about 7 years old, and the section says plainly that there are no accounts, ads, analytics or tracking. "Last updated" is now 19 November 2026.

## Language name (19 November 2026)

### Changed
- **Settings → Language:** "English (India)" is now called "English (UK)". Only the name changed: spelling, dates and number formats are exactly as before, and anyone who had it selected keeps it.

## Title bar fix (19 November 2026)

### Fixed
- **Android app opened under a black "Islam Everyday" title bar** (build #23). The status bar change touched the app window too early, before the app had set its theme, so Android built the window with the plain app theme and its title bar. The status bar colours are now set right after the app's theme is in place (still before the first frame), and the title bar is gone.

## Theme-matched status bar, a quick reopen, even Today boxes on the website, Go to the tracker fixed (19 November 2026)

### Fixed
- **"Go to the tracker" on Today** no longer looks like the app refreshing: it glides down to the Prayer tracker. The "more" link on a calendar day had the same problem and works the same way now.
- **Phone status bar at the opening (Android app):** the status bar and navigation bar take the theme's background, with light or dark icons to match, from the very first frame and whenever the appearance changes. Before, the icons followed the phone until the app had started.

### Changed
- **Reopening soon after use (Android app):** if the app was in use in the last 30 minutes and Android had closed it in the background, it now opens with a quick version of the opening in your theme (about three quarters of a second) instead of the full four seconds. Only the time of last use is kept on the phone.
- **Today on the website (computers only, never in the app):** the boxes now sit in three columns that each stack evenly, with the same space between every box and the columns ending level. They rearrange by themselves when a box changes size.

## The landing on Today, reworked (18 November 2026, evening)

### Changed
- **From the opening to Today (in the app and on phones):** rebuilt as two clean steps on one colour. First the doorway, the words and the bar drift forward a little and fade, leaving the plain background. Then Today fades in and glides up into place, with the top and tab bars fading in alongside. Before, the whole opening faded out over the page while the page moved under it, and the phone also had to draw the page for the first time in those same frames, which is what made it feel sticky. Now the page is drawn quietly during the opening's last moments and is ready before the door opens. The computer website is unchanged.

## A smoother opening and landing (18 November 2026, later)

### Changed
- **Opening:** it no longer stands still for a moment just after it appears. The app's scripts now start only once the opening is already playing, so its animations run on the phone's graphics chip while the app gets ready underneath (in the app; the website loads as before).
- **Landing on Today (in the app and on phones):** the doorway and words drift forward and fade as if you pass through the door, the background fades a little later and more slowly, and the page glides up evenly (no overshoot, no zoom). The top and tab bars stay solid while the page moves and the tab bar's glass comes back gently once it is still. The sun's path starts after the page has settled, and reminders and widget updates wait until the landing is over.

## Shuffled lists with a Read section, shorter previews, a Qibla compass, widget share and save, an opening that starts at once (18 November 2026)

### Added
- **Mark as read:** each hadith, dua and Qur'an study surah has a "Mark as read" button. Marked ones move to a "Read" section under the list (closed until you open it) and stay there after the app is closed; "Move back to the list" returns one. Saved on the phone only.
- **Qibla compass (Android app, More):** the direction of the Ka'bah from the place chosen in Settings, in degrees from north, with a compass that turns as you turn the phone. The ring lights up and the phone buzzes once when you face the Qibla. If the phone has no compass, the direction in degrees is still shown. Nothing is saved or sent. Not on the website.
- **Large Verse for today widget: share and save.** Two small buttons under the verse: Share opens the phone's share sheet with the verse and its reference; Save puts a picture of the verse (in your theme's colours, with "Simply Made Studio") in Pictures › Islam Everyday. Neither opens the app. (On Android 7 to 9 Save opens the share sheet with the picture instead, since saving there would need a storage permission.)

### Changed
- **Hadith, duas and Qur'an study lists** come in a new order each time the app is opened (the opening duas stay first). The order holds while the app is open; searching shows the usual order.
- **Hadith and dua cards** show two lines of the Arabic, then three lines of the meaning, then Read more.
- **Large Verse for today widget:** the reference is at the top in the middle, with "Verse for today" under it, and the verse is centred in the box.
- **Prayer widget:** only the current prayer and its time are in colour, in a soft colour (gold over the pictures); the mint is gone, and the next prayer is plain text.
- **Verse for today** changes at 00:01 every day, in the app (on any page) and in the widgets, which now wake on time for it when the phone allows exact alarms.
- **Opening (Android app):** Android's launch screen is now just your theme's colour with no picture, and it ends as soon as the app draws, so the opening animation starts straight away and always in your theme's colours (on Android 12 it used to begin in the default colours for a moment). The doorway comes in on the page itself, the page rises as one piece when the door opens, and the sun's path starts after it has risen, so the hand-over no longer stutters.
- **For the believing women:** more room under the "I'm a woman" box.
- **Faster first screen:** the Prayer guide's words now load with the Prayer guide, and the unused zakat file no longer loads at start.

## Four new themes, the app's own calendar, shared pictures in your theme, a smoother opening (17 November 2026)

### Added
- **Four new themes:** Sage Green and Dusty Rose for the light appearance, Ember Night and Violet Night for the dark one (five of each now). Every one meets the same contrast checks as the others, and the Android launch screen has a version for each light and dark pair.
- **A verse on the shared prayer tracker:** each tracker picture carries a verse from the Qur'an about answering Allah's call and keeping the prayer (8:24, 2:186, 20:14, 62:9, 2:238, 2:43; one a day, in turn), word for word from the app's sources.
- **For the believing women and Developer message in the website's side menu**, as in the app's More list.
- **"For women" is now "For the believing women"** (Bangla: মুমিন নারীদের জন্য), the way the Qur'an addresses women (al-mu'minat, for example An-Nur 24:31 and Al-Ahzab 33:35), with a new mark: a woman in a hijab, a solid silhouette with no face.

### Changed
- **Calendar (tracker "Go to date"):** the app's own month calendar on the website and in the Android app: the week runs Monday to Sunday, in the theme's colours, with only the kept days (today and the 119 before it) to pick. Days with all five prayers recorded get a filled dot and days with some get a hollow one.
- **Shared pictures (a Name of Allah, a dua, a hadith, a story, the prayer tracker):** they use the theme you have set, light or dark, and are as tall as your phone's screen: the card is the same, on the theme's page colour. On a computer the picture is 9:16. Saving as a PDF uses the theme's colours too.
- **Tracker picture:** the web address is gone; "Simply Made Studio" is picked out in the theme's accent.
- **Prayer widget:** the current prayer has its own colour too (a soft mint over the pictures), different from the next prayer's.
- **Website:** the page behind a sheet (a Name of Allah, the location list, sharing) is blurred, as in the app.
- **Opening:** smoother. Every moving part is ready from the first frame, the doorway settles in on the website and then breathes slowly until the page opens, and the doorway and words leave more gently. The glow behind the doorway now grows together with the sun, evenly, instead of in a quick burst just before it (it looked laggy on phones).

## For women, a new widget layout, widget pictures of their own, a calendar in the app's colours, smoother motion (16 November 2026)

### Added
- **For women (More):** a page only for women who choose it. After confirming, it shows a verse on the worth of women (Qur'an 3:195) and turns on:
  - **Period days in the prayer tracker:** mark a day as a period day; prayers not prayed that day show as excused (a ring in a soft rose colour of the theme, not filled), and the streak does not break.
  - **Gentle reminders on period days:** instead of the prayer reminders, three a day (at Dhuhr, Asr and Isha time): the worth of women and daughters, a remembrance, and a good deed, all from the Qur'an and authentic hadith (Sahih al-Bukhari, Sahih Muslim), word for word. The reminders never mention the period.
  - Period days stay on the phone only and can be deleted at any time. The page is marked as not reviewed by a scholar.
- **Share the tracker as an image:** the last seven days and the streak, with "simplymadestudio.net" at the bottom.

### Changed
- **Prayer widget:** the current prayer is on the left and the next prayer on the right; the place and the next-prayer time are gone. Before Fajr the current prayer is Isha; between sunrise and Dhuhr it says "No prayer now".
- **Android opening:** the doorway on Android's own launch screen draws itself in, so the screen is never still while the app starts.
- **Calendar in the app's colours (Android):** the calendar that opens from the tracker's date field now uses the theme you see (its card colour, text and accent), in light and dark.
- **Widget pictures:** each widget has its own seven pictures (14 new ones for the Prayer times and Verse widgets; the large Verse keeps the first seven), so two widgets on one home screen never show the same picture. They move to the next picture at each prayer time, in order. The picture choices in Settings are gone; Settings now just says how this works.
- **Smoother page changes:** a page change no longer makes the whole page restyle first, so the slide starts sooner; the Qur'an and Hadith tabs' data is read while the phone is idle after the opening, so their first visit slides straight in without "Loading…".
- **Smoother landing:** the faded opening screen is taken away only after the page has risen, and a redraw during the rise no longer cuts it short.
- AGENTS.md is no longer in the repository; it is kept on the owner's computer.

## No blink when the app opens (15 November 2026)

### Fixed
- **Blink after opening:** the page no longer disappears for a moment and fades in again just after the opening ends.
- **Opening:** it starts moving right away instead of waiting on a still doorway, and it hands over cleanly: the doorway and name fade first, then the page appears, so the sun no longer shows over the picture.
- **About (Bangla):** the credit for the Today pictures now says twelve pictures.

## Smoother opening and coming back (14 November 2026, night)

### Fixed
- **Opening colour:** the app now opens on your theme's own colour, with no white screen first and no colour change (Android 13 and later, and Android 11 and older). Android 12 opens on Sandstone or Jade.
- **Coming back to the app:** Today no longer blinks when you return from recent apps; only what changed is updated.

## Simple English verses, time left on the widget, five new pictures (14 November 2026, evening)

### Added
- **Five new pictures for the Today card:** a red-rock river canyon, a mountain meadow, a mangrove river at dawn, a hillside village and a forest waterfall, made in Picsart.

### Changed
- **Verses in simple English:** the verse at the top of Today and of the Qur'an page, the prayer and Thursday reminders and the widgets now use the same plain modern English as the Verse for today (Rowwad Translation Center, QuranEnc.com), word for word. The Qur'an reader still uses Pickthall.
- **Rowwad translation** updated to QuranEnc's newest version (1.0.21).
- **Prayer times widget:** shows the time left to the next prayer instead of its clock time, and shows when voluntary prayer is avoided (after sunrise, before Dhuhr, before Maghrib).

## Widget previews, new widget pictures, a large verse widget (14 November 2026, afternoon)

### Added
- **Verse for today (large):** a 4×4 widget with bigger text, so long verses show in full more often.

### Changed
- **Widget list:** each widget now shows a real preview instead of a blank card.
- **Widget pictures:** seven new scenes (lavender fields, bamboo forest, glacier lake, olive grove, northern lights, green valley, spring blossom), made in Picsart.

## A new opening, Prayer guide icon, How to pray removed (14 November 2026)

### Changed
- **Opening:** a new four-second opening. The sky fills the doorway, the sun rises, a soft glow and two slow ripples spread, then the name, the studio and the line appear. It is built to stay smooth while the app starts underneath. A tap skips it; with reduced motion it shows the still picture for a moment.
- **Prayer guide** has a new icon: a prayer mat.

### Removed
- **How to pray**, with its player, figures and files.

## Home-screen widgets, clearer avoided times, today's scene (13 November 2026, evening)

### Added
- **Pictures for the widgets:** seven scenes of their own (a forest waterfall, a river at sunset, a snowy valley, wheat fields, a courtyard garden, a crescent moon and stars, an autumn path). In Settings ▸ Home-screen widgets choose the theme colour, one picture, or "Change automatically" for a new picture at each prayer time.
- **Android widgets:** "Prayer times" shows the next prayer and the five times of its day; "Verse for today" shows the day's verse with its reference. They use the app's language and theme colours, work offline, and stay right for a week without opening the app. Tap either to open the app.

### Changed
- **Times when voluntary prayer is avoided:** while one is on, the top of Today now says so plainly ("Voluntary prayer is avoided now") with the time left, above the explanation.
- **Settings ▸ Scene:** with "Change every day" on, the card marked is the scene showing today ("✓ Today"), not the last one you tapped.

## How to pray in 3D, the earlier Today, a clean first second (13 November 2026, later)

### Changed
- **How to pray** now shows a three-dimensional figure, a man or a woman in loose clothes on a prayer mat, moving through every step from one steady angle. In sujud, seven small dots mark where the body rests, in place of the large rings. The words, order, schools and the "not reviewed by a scholar" notice are unchanged. Where 3D cannot run, the earlier drawing is shown. Everything is inside the app; nothing is downloaded.
- **Today** is back to the earlier page, without the row of five prayers and the shortcuts.

### Fixed
- **Android:** the app could open on a very dark screen for about a second when the phone was in dark mode but the app was set to light (or the other way round). The launch screen now follows the app's own setting (Android 12 and later). On Android 11 and older, where the phone decides that colour, the launch picture is skipped and the app's own first screen appears instead.
- **Android 14 and later:** reminders could arrive minutes late because the phone holds back exact alarms for new apps. Settings ▸ Notifications now says so when it happens and offers a button to allow on-time reminders.

## New opening, a fresh Today, pictures, softer sounds (13 November 2026)

### Added
- **A five-second opening** when the app starts: a starry night in the doorway with a crescent moon, then dawn and the sunrise, the name and the three promises. Tap anywhere to skip. It takes the colours of your theme.
- **Today (phones):** the five prayers in one row under the current prayer: see each time, which is now and next, and tick a prayer to record it. Shortcuts to Duas, 99 Names, How to pray and the Calendar.
- **Pictures behind the prayer:** seven landscape pictures (a mosque at dawn, a desert oasis, a mountain lake, rice fields, a quiet coast, misty pines, tea garden hills); with "Change every day" the mosque is Friday's picture, as an alternative to the drawn scenes, tinted for the time of day. They were made for this app and are not photographs of real places.
- **New sounds:** Ripple and Soft bubble for notifications (Water drop stays), and Soft bubble as a touch sound.

### Changed
- New installs start on the Sandstone Teal theme.
- Only the theme you are using now has the strong outline in Settings.
- With "Change every day" on, picking a scene asks whether to turn the daily change off.
- Switches slide smoothly; page changes no longer show two pages on top of each other.
- How to pray: a clearer angle, better sujud and sitting, and a better headscarf and dress in the women's version. On wide screens the steps sit beside the video.

### Fixed
- An-Nawawi's Forty on phones no longer runs off the side of the screen.
- The close button of a sheet no longer overlaps "Use my current location".

### Tests
- `npm test`: 201 pass.

## Hadith tab, softer sounds, new scenes, more places, How to pray for men and women (12 November 2026, second update)

### Added
- **Hadith is now a main tab** (Today, Qur'an, Hadith, More). Duas moved into More, which now starts with Duas, 99 Names, Prayer guide, Calendar and a Developer message page (to be written).
- **Notification sound** (app): the phone's own sound, or water drop, soft tap or breeze. Only the chosen one plays.
- **Tahajjud and Duha reminders**: when the last third of the night begins, and mid-morning.
- **Six new scenes** for the Today picture (desert dunes, mountain lake, sea cliffs, pine forest, rice fields, red-rock canyon), and **Change every day**, with the mosque on Fridays.
- **Many more places**: every country in Asia and major cities around the world, grouped by country, searchable by city or country. Choosing a city sets that country's usual calculation method.
- **More prayer lines**: 8 to 9 verses and authentic hadiths for each prayer and for Jumu'ah.
- **How to pray** now shows the figure from the front at an angle, with a men's and a women's version (headscarf and long dress; the positions commonly taught for women in the Hanafi school, and a gathered prostration in the others).

### Changed
- Touch sounds: choose soft touch, water drop or light air. Background sounds were removed.
- Motion: **Slide** or **Fade** (Playful removed). Settings suggests the smoother one for your phone's Android version. Page changes and lists settle without the bounce.
- Themes: Emerald Ivory is now **Sky Blue**, Plum Dusk is now **Deep Teal**; your choice moves over automatically.
- Prayer guide: the How to pray link no longer takes a whole column; each prayer and term opens in a pop-up over the blurred page.

### Tests
- `npm test`: 191 pass.

## Faster opening, moving tab bar, How to pray as a video (12 November 2026)

### Changed
- **Opening (app):** Android's launch screen hands over as soon as the first screen is painted (it used to wait for the fonts and the Verse for today too), and the opening runs 1.6 s instead of 3.1 s on top of that. In a phone-speed test the Today page now appears at 4.0 s instead of 5.9 s. On phones, Today's cards below the first screen are laid out only when they come near it.
- **Opening (fix):** the Today page used to show fully as the splash faded, blink out and rise again. It now stays drawn behind the splash and settles into place as the door opens, with no repaint at that moment.
- **Tab bar:** the pill now really slides from section to section (it was rebuilt on every change and just reappeared), stretching a little on the way and settling with a spring; the new icon pops.
- **Segmented controls** (Settings, Hadith, Qur'an): one pill slides under the chosen option. Filter chips pop when chosen; every button gives a quick squeeze when pressed (phones and the app).
- **How to pray, rebuilt:** a proportioned figure in a long shirt and trousers, with real hands and feet (heel, sole and bendable toes), both arms and legs, and a head with a cap. Hands are placed exactly: on the knees in ruku, palms flat beside the head in sujud, on the thighs when sitting. Close-ups show the hand position from the front for each school (below/above the navel, at the sides, takbir height, qunut, the tashahhud finger as each school moves it) and the feet from behind; the seven points of sujud light up. It plays like a short video (about 2 to 2½ minutes): subtitles under the picture, play/pause, previous/next, a scrub bar with a mark per step, speed (1×, 0.75×, 0.5×, 1.25×) and full screen. A camera frames each position.
- Ja'fari sitting now shows that school's recommended way (on the left thigh, the top of the right foot over the left sole).

### Tests
- `npm test`: 184 pass (new: the figure stands on the ground with knees, toes and forehead touching where they should; hands reach the knees in ruku; the player; the tab bar; the opening).

## Interface rework: slides, reminders, sounds, hero lines, How to pray (11 November 2026)

### Added
- **A verse or hadith for the current prayer** on the Today card, a different one every day (5 to 6 for each prayer, and 6 for Jumu'ah on Fridays), with its reference. It replaces the note about adhan times, which moved to the foot of the Prayer times card. Qur'an verses are the app's own translations, unchanged; hadiths are given as their meaning in plain words and say so (`assets/heroes.js`, built by `tools/heroes/build.mjs`).
- **Hadith page:** a hero hadith on learning and passing on hadith (Sunan Abi Dawud 3660, sahih). The well-known "forty hadiths" narration was not used: hadith scholars grade it weak, as an-Nawawi says in the introduction to his Forty.
- **Qur'an page:** a weekly line on understanding the Qur'an, not only reading or listening (16 verses and 2 hadiths, in order, changing each Thursday).
- **Reminders** (Settings → Reminders, and a card on Today): the five prayers with that day's line, the three times to avoid voluntary prayer with when each ends, and the week's Qur'an line every Thursday at 8 pm. In the Android app they are scheduled on the phone for 10 days ahead and renewed on every open, so they arrive when the app is closed. On the website there is no server, so they appear only while the site is open.
- **Sound and vibration** (Settings): vibration strength (off, light, medium, strong); touch sounds; five background sounds (wind, rain, water drops, river, ocean waves) with an on/off switch; volume. All sound is generated on the device from filtered noise: no audio files, no music, no instruments (`assets/sound.js`). In the Android app, sound follows the phone's sound profile (silent or vibrate mutes it); vibration is independent.
- **How to pray** (More → How to pray, also linked from the Prayer guide): an animated figure walks through a two-rak'ah prayer, with captions, Play/Pause and step controls, for the Hanafi, Maliki, Shafi'i, Hanbali and Ja'fari schools (`assets/salah.js`). Labelled as a draft that no scholar has reviewed.
- The splash shows the three promises at the foot of the screen: No account · No ads · No data collected (English and Bangla).

### Changed (phones and the Android app; desktop layout unchanged)
- **Section changes are a real slide with a small spring**; the tab marker, switches and cards answer a press with the same spring. Every press gives a light tick and, in the app, a light buzz (both can be turned off).
- **Opening:** the doorway is on screen from the first frame (it used to draw itself over an empty screen for the first second), the names follow sooner, and the door opens at 3.1 s instead of 4.45 s with a simpler fade. In the Android app the launch screen now shows the same doorway in the same place, so the hand-over is continuous.
- A sheet (a Name of Allah, sharing, location) now blurs the page behind it.

### Fixed
- **Filter rows (Duas, Hadith, Qur'an):** the first chip ("All") was pulled to the very edge of the screen by scroll snapping; it now lines up with the page margin.
- **Android (from a security review):** only the folder used for "Share as image" can be handed to another app (it was all of external storage and the cache); the privacy policy now says plainly that a saved location is part of Android's backup, and covers reminders and sounds.

### Tests
- `tests/rework.test.mjs` (11 tests); `npm test`: 180 pass.

## Bangla that sounds like people talk (9 November 2026)

### Changed
- **Interface Bangla rewritten in an everyday register.** About 300 of the 620 interface strings, plus the Prayer guide's own text, now use the words people actually use ("সেভ করুন", "আপডেট", "লোকেশন", "যাচাই করেননি") instead of formal or literal ones ("সংরক্ষণ করুন", "হালনাগাদ", "অবস্থান", "স্বতন্ত্রভাবে পর্যালোচনা করেননি"). Still "আপনি", still precise about sources and review status.
- **One spelling per word** across the interface and the app's own writing: নামাজ (not নামায), হাদিস, সহিহ, বুখারি, যিকির, নাজিল, আজান. Text inside “ ” quoted from published Qur'an and hadith translations, and the Qur'an, hadith and tafsir data files, are unchanged.
- **Times in Bangla say the part of the day** as people say it: "ভোর ৪:৫৪", "বিকাল ৪:২৩", "রাত ৮:৫৭" instead of "৪:৫৪ এএম". English is unchanged.
- Counts read naturally: "৫ ওয়াক্তের মধ্যে ৩ ওয়াক্ত আজ পড়া হয়েছে"; the Duas filter chip reads "সেভ করা".
- Tests: `tests/bangla.test.mjs` (one spelling, matching placeholders).

## Android app support and smoother navigation (7 November 2026)

### Fixed
- **Duas page on narrow phones (360px wide, common on Android):** the list sized itself to its widest line and ran 13px past the screen, pushing the tab bar labels off the bottom. It now shrinks to fit. The About page credits had the same problem at 320px.
- **Tapping between sections no longer floods the history.** Before, every tab tap added a Back step (80 quick taps = 50 Back presses to leave). Now switching sections keeps one step above Today, tapping the page you are on adds nothing, and a tap made while a Back is in progress waits for it.

### Changed (phones and the Android app only; desktop unchanged)
- **Sections slide:** the page leaves quickly and the next one settles in, while the header and tab bar stay still. Quick repeated taps finish the current slide instead of queueing; reduced motion and Motion: off keep the instant change.
- **The opening:** after the splash's door opens, the first page rises into place instead of having drawn itself unseen behind the splash.

### Added (inside the Android app only)
- Back button: closes an open sheet, steps back through pages, returns to Today, then closes the app with a short fade into the doorway (reversed on reopening).
- The splash waits under Android's launch screen and starts from its colour; status bar icons follow the theme; safe areas come from the app.
- Share an image through Android's share sheet; links point to the website; copy uses the app clipboard. Save as JPG and PDF are not offered in the app (Android's web view cannot download or print).
- Light haptics on section changes and prayer ticks (off with Motion: off).
- Tests: `tests/android.test.mjs`.

## Face 7.2: stories, duas, Prayer guide and 99 Names examples (25 October 2026)

Local working-tree edits only: nothing was staged, committed, pushed or deployed.

### Changed
- **Qur'an Stories layout:** the search box, the group filters and the story count now sit in their own spaced group, with wider gaps between filter chips and between story cards.
- **Every story now opens with "The story"** — one continuous, plain-language retelling that joins the story's parts in order without adding anything they do not say — followed by **"References"**, the existing source-labelled parts (Qur'an account / Prophetic hadith / Tafsir explanation), "What the sources do not tell us", "Why this matters" and the modern example. A "Jump to the references" link moves focus to them. The retellings live in `tools/stories/narr_*.py`; `build.py` now requires one for every story and checks that any words in double quotation marks are copied from the story's own parts.
- **Prayer guide:** "Other sunnah / nafl" is split into **Other sunnah (ghayr mu'akkadah)** (dashed green) and **Nafl** (dotted violet). Checked against Shaykh Yusuf Badat (Hanafi), Darul Uloom Deoband fatwa 12335 (Hanafi) and the Shafi'i answer citing Mughni al-Muhtaj: the four rak'ahs before Asr are other sunnah (ghayr mu'akkadah), not nafl, in both schools. Following Deoband, the Hanafi column adds 2 nafl after Dhuhr and, at Isha, 4 other sunnah before, 2 nafl after the sunnah and 2 nafl after Witr. The Shafi'i column has no set nafl. On phones the table's pills now wrap instead of being cut off.
- The leper, bald and blind man story's ending now follows the wording of Sahih al-Bukhari 3464.

### Added
- **Eleven new stories** (39 in total), each checked against sunnah.com on 25 October 2026: eight more that the Prophet ﷺ told (the loan and the piece of wood; the jar of gold; the merchant who let debts go; the man who feared his Lord; the thorny branch; Sulayman and the two mothers; charity that seemed to go wrong; the cloud that watered one garden) and a new group, **Lives of the Companions** (the guest in the dark; the Bedouin in the mosque; the one who swept the mosque).
- **Twelve short duas** in two new groups, **Prayer & purity** (entering and leaving the toilet, after wudu, after the prayer, Laylat al-Qadr) and **Everyday moments** (sneezing and the reply, rain, visiting the sick, anger), plus three under Worry & asking (guidance and contentment, a steady heart, great distress). Arabic and references checked on sunnah.com; appended so saved favourites are unchanged.
- **99 Names — "A story to understand it":** every name now has an everyday story in English and Bangla (`assets/name-stories.js`, built from `tools/name-stories/`), shown after the reflection and labelled as an illustration written for this app, not a source-based claim or tafsir. Each story follows its name's sourced explanation; for names with no located explanation it says so.
- About & sources credits for the name stories and the new duas; `docs/scholar-review-checklist.md` §6b.

### Checks (scratchpad, not added to the repo)
- User-journey test on phone (390px) and desktop (1366px): 102 checks pass, including the new story layout and references jump, the Hanafi nafl/other-sunnah split, the name story and the new dua groups.
- Overflow and clipping sweep at 320, 390, 768 and 1366px in light English and dark Bangla: no horizontal scroll, no console errors.

## Face 7.1: final worship, Qur'an and UI pass (24 October 2026)

Local working-tree edits only: nothing was staged, committed, pushed or deployed. As requested, no test suite was run and no tests were added; the review was visual and interactive.

### Changed
- **Prayer tracker and Extra worship are separate cards again.** The prayer-times list has no completion marks at all; the Prayer tracker is the only place fard prayers are marked.
- **Prayer tracker history:** a 7-day × 5-prayer grid (square cells, information only) with labelled day headings that pick the date to edit, today and selected days marked by frame and bar, a daily total row and a text alternative.
- **Extra worship history:** each practice has its own small gold strip of its own records (7 days; voluntary fasting 30 days), with a count. No combined score; nothing touches the fard count or streak. Undo and saved data unchanged.
- **Qur'an study:** every one of the 45 surahs (all of 78–114, so all of 95–114, plus 1, 18, 32, 36, 55, 56, 67, 76) now has an overview, how the surah unfolds (verse ranges that open the reader), key ideas and terms (tagged "From the verses" or "Al-Mukhtasar (tafsir)"), takeaways, and an everyday example labelled as an illustration (`assets/study-notes.js`, built by `tools/study-notes/build.py`).
- **Verse for today (English):** the Rowwad Translation Center's plain modern English (QuranEnc.com, version 1.0.20) replaces Pickthall for the 267 scheduled verses, with its translators' notes, unchanged (`assets/en-rwwad.js`, built by `tools/import-rwwad-subset.py` from QuranEnc's own download). Word help is now "Word guide" and appears only in the Pickthall reader. Ayat al-Kursi in Duas uses the same translation.

### Added
- **Qur'an Stories** (`assets/stories.js`, built by `tools/stories/build.py`): 28 stories — 15 prophets, 7 peoples and communities, 6 stories the Prophet ﷺ told — each split into parts labelled Qur'an account / Prophetic hadith / Tafsir explanation, with references, "What the sources do not tell us", "Why this matters" and a labelled modern example. Reached from a switch on the Qur'an study page, the sidebar, and `#stories`.

### Release check (24 October 2026)
- **Terms of Use and Privacy Policy added** (`assets/legal.js`, English and Bangla) at `#more/terms` and `#more/privacy`, linked from a footer on every page (© notice, Privacy Policy, Terms of Use, About & sources), the desktop sidebar and the More menu. Operator: Samiur Rahman (individual, NSW, Australia); contact: GitHub Issues (public, so users are told not to post personal information). Drafted; not legal advice.
- **User-journey test (phone 390px and desktop 1366px)** covering location search and denied GPS, tracker, extra worship, language switch, study → reader → Back, stories search/filter/Back, duas, calendar, settings persistence, legal pages and offline use. Fixed: opening the stories list from a `#stories` link and then a story, Back did not return to the list (hash changes and history entries without saved state are now routed properly).
- The web app manifest description no longer mentions zakat (that view is not reachable since Face 7).

### UI review fixes
- The brand name no longer runs under the header controls (truncates; logo only below 375px).
- Tablet widths (700–1023px) use a 720px column instead of the phone-width strip.
- ﷺ is drawn from the bundled Arabic font everywhere (it showed a placeholder box on systems without a suitable font).
- Calendar month labels fit on 320px screens; the Qur'an section switch keeps a sensible width on desktop.

## Face 7: facelift (24 October 2026)

Local working-tree edits only: nothing was staged, committed, pushed or deployed.

### Changed
- **Worship tracker:** fard prayers are ticked only in one merged card (the prayer-times list now shows a read-only mark and links to it); extra worship is a separate group in the same card, counted separately. `log`/`xlog` unchanged.
- **Qur'an tab → Qur'an study:** a curated library of 45 surahs (Juz 'Amma + 1, 18, 32, 36, 55, 56, 67, 76) with search, collections and themes; draft study notes clearly labelled; classification from Tanzil Quran Metadata 1.0. The full reader is "All 114 surahs" (`#quran/all`); progress and bookmarks unchanged.
- **Themes:** Classic Teal, Emerald Ivory, Sandstone Teal (light); Midnight Jade, Indigo Moon, Plum Dusk (dark), as grouped preview cards; `lightTheme`/`darkTheme` with an idempotent migration from `mode`/`palette`/`theme` (also in `assets/theme-boot.js`). Burgundy is no longer a light theme.
- **Hijri calendar:** today, selected, focus, hover, events and White Days are distinct by shape and border as well as colour.
- **Header** rounded; **Prayer guide** polished in dark themes.
- **Friday:** "Jumu'ah" label for Dhuhr with a caveat note; calculation and saved key unchanged.

### Added
- Core remembrance: Ayat al-Kursi (2:255) and the Shahada, with content labels and sources (Sahih Muslim 810, 403a, 8a); appended so favourites keep their indexes.
- Settings: Glass (Subtle/Balanced/High/Solid), Interaction motion (Off/Subtle/Playful), Prayer scene (Scenic landscape/Open sky/Mosque silhouette).
- `assets/study.js`, `assets/votd-day.js` (Thursday/Friday verse; one Friday draft, not shown until reviewed).

### Removed
- Zakat from the interface (menu, sidebar, route, About credit). `assets/zakat.js` and saved `zk` values are kept; `#more/zakat` opens More.

### Tests
- Existing assertions were updated only where behaviour changed on purpose (each marked "Face 7" in the test): palette names and sets, theme-boot migration, the Friday label in the countdown, the Subtle/Playful motion split, the zakat credit and page, and `#quran` → `#quran/all` for the full reader. No test files were added.
- Results this session: `npm test` 126 passed; browser `phase52` 52, `phase53` 63 (four zakat checks replaced by three removal checks), `phase54` 14, `offline` 36 (with the v4, v5 and Phase 5.2 builds) — all passed, 0 failed. axe-core: no WCAG A/AA violations in the six themes; the three known best-practice findings remain.

## Phase 5.4: release audit (19 October 2026)

Nothing was committed, pushed or deployed. An audit of the Phase 4–5.3 build; only demonstrable technical defects were fixed. See `docs/release-readiness.md`.

### Fixed
- Accessibility: the primary light theme's gold (#9C6210 → #996010) now meets 4.5:1 on its pale background (was 4.38:1, the one recorded exception; the "Next" label and the Witr legend failed WCAG AA). Two unnamed complementary landmarks on the Qur'an page now have names (sidebar, surah list).
- Hadith data: Bangla notes on the 16 Phase 5.3 narrations used Latin digits; now Bangla digits like the rest. Muslim 2318 and 1893 relabelled 2318a and 1893a, the numbers sunnah.com itself shows.
- Wording: the advance notices for the zenith and sunset periods now say "From about …" (the margins are approximations); the zakat warning names every reason a value is ignored (it omitted "unrealistically large").

### Verified (no change needed)
- All 720 hadith fields (40 general + 40 an-Nawawi entries) identical to HadeethEnc today; all 154 sunnah.com links open at the stated numbers with Arabic text.
- Solar times within 1 minute of an independent NOAA calculation; DST change days and high latitudes behave as documented.
- English translation records, verse ids across languages, attribution; service worker updates from v4, v5 and the Phase 5.2 build, interrupted saves and shared-origin caches.

### Added
- `tests/phase54.test.mjs` (8 checks), `tests/browser/phase54.cjs` (14), `tests/browser/offline.cjs` (36), `docs/scholar-review-checklist.md`, `docs/release-readiness.md`.

## Phase 5.3: countdown, prohibited times, chart labels, appearance, zakat, calendar layout, an-Nawawi's Forty, interactions (19 October 2026)

Nothing was committed, pushed or deployed.

### Today card
- Hero background follows the time of day, now including a short sunrise and a golden-hour period, with the moon's phase at night. The Verse card has its own quiet background (faint eight-point star pattern and soft wash; off with "more contrast").
- A live countdown under the current prayer's start time: "{next prayer} begins in HH:MM:SS", always to the next prayer's actual start, never to an invented end. Updates every second, switches at each prayer, runs across midnight, falls back to a plain note when the day's times are unreliable.
- Prohibited-time line (compact, not bold) with a "Why?" sheet: sunrise to +15 min, Dhuhr −10 min to Dhuhr, Maghrib −15 min to Maghrib, a 10-minute advance notice, and after-Fajr/after-Asr notes only once that prayer is ticked. Sources: Sahih Muslim 831, Sahih al-Bukhari 586, Ibn Baz fatwa 18495. Sunrise, solar noon and sunset are calculated locally (there is no prayer-time API). Nothing is shown when the times are unreliable.

### Day chart
- All labels in one chronological row above the chart, each over its own event with a leader line; collisions resolved by moving groups as little as possible inside the chart (`assets/dayviz.js`). The draw-in animation is kept.

### Appearance
- Separate **Appearance** (System/Light/Dark) and **Theme** (palette) settings. New palettes: Sandstone & Deep Teal, Burgundy & Warm Parchment; Classic, Emerald & Ivory and Midnight Indigo & Gold kept; every palette has light and dark sets. `assets/theme-boot.js` applies the choice before first paint; System follows device changes live; Phase 5.2 settings migrate.

### Zakat
- The verbatim disclaimer (and Bangla), grouped inputs with hints, a visible formula and breakdown, validation, a choice of nisab weights (87.48/612.36 g or 85/595 g), no built-in prices, Learn sections in both languages, references to Sahih al-Bukhari 8 and Islamic Relief Australia (labelled apart). Formula unchanged (`assets/zakat.js`).

### Hijri calendar
- Rebalanced: month on the left; selected day and a compact "Fasting planner and upcoming dates" panel (your planned fasts as shortcuts, the next four Islamic dates) on the right, level top and bottom; White Days and its evidence full width below in two aligned rows. Personal notes and saved plans unchanged.

### Hadith
- General library: 16 more narrations from al-Bukhari and Muslim (40 in all), same verification as before.
- New, separate collection: **Imam an-Nawawi's Forty Hadith**, all 42, in his numbering, from HadeethEnc's dedicated entries (texts, takhrij, grades unchanged; every field hash-checked), each linked to sunnah.com/nawawi40 and the underlying collection numbers. Sahih and Hasan shown apart; nine grades flagged for review; context notes on nos. 8 and 14; translation note on no. 35. Collection selector, numbered jump list, previous/next, Mark as read with progress, both languages.
- Scholar review pack extended with the an-Nawawi verification table, prohibited times and zakat (`docs/scholar-review.md`).

### Interaction
- Spring lift on hover and keyboard focus, brief press scale for touch, on controls and card shells only; never on religious texts; off with reduced motion.

### Tests
- `tests/phase53.test.mjs` (28 checks) and `tests/browser/phase53.cjs` (64 checks). Phase 5.2 tests updated where the brief changed the behaviour (one countdown to the next start; themes split into mode and palette; 40 general hadith), keeping their other assertions.

## Phase 5.2: Today card, English variants and explanations, Hadith cards, themes, calendar, day chart (18 October 2026)

Nothing was committed, pushed or deployed.

### Today card
- Countdowns and ending times removed. The card shows the current prayer period and when it started, the next prayer and when it starts (Today/Tomorrow), and the local Gregorian and Hijri dates. Isha that began before midnight is labelled "yesterday". A note distinguishes start (adhan) times from iqamah. The sidebar's next prayer shows its time instead of a countdown.

### Languages
- Settings → Language: English (India) (default), English (US), Bangla. The variants change Intl date/number formats, am/pm vs AM/PM and US spelling of interface strings; religious texts are never respelled. All hard-coded `en-AU` formats replaced. Switching language keeps the page, filters, date and the card or verse being read (Hadith, Duas, Qur'an reader, 99 Names), including while fonts load.

### Verse for today: English explanation
- All 180 entries (267 verses) show the published English *Al-Mukhtasar* (Tafsir Center for Quranic Studies, QuranEnc.com, `english_mokhtasar`, retrieved 18 October 2026) in English, as a separate labelled layer with its source line and Read more. Texts are stored unchanged and were checked one by one against SHA-256 hashes of the publisher's text; only the leading verse number is hidden. Seven sensitive explanations carry an editorial note. Pickthall and the Bangla layers are unchanged.

### Hadith cards
- Same shell as the Dua cards: reference heading and categories, a preview of the Arabic and translation, Read more/Show less in place (no truncation), open state kept across filtering and language; equal heights on desktop.

### Themes and glass
- Two optional themes, Emerald & Ivory and Midnight Indigo & Gold, beside the unchanged System/Light/Dark. Theme picker with swatches. System dark mode no longer overrides a chosen theme.
- Restrained glass on the header, tab bar, segmented controls, tracker date control, sidebar box and calendar popover; reading surfaces stay opaque; solid fallbacks without `backdrop-filter`, with reduced transparency or more contrast.

### Hijri calendar
- Days are buttons: mouse hover and keyboard focus show a popover; click/tap/Enter shows details (Gregorian and Hijri date, calculated label, White Day, key dates, the maghrib rule); arrows, Page Up/Down, Home/End move across days and months with roving focus; touch selects without a popover; Go to today.
- White Days card in English and Bangla with sunnah.com references checked on 18 October 2026 (Abu Dawud 2449 sahih per al-Albani; Bukhari 1981; Muslim 1160; Muslim 1141 for the Tashriq exception). 13 Dhul-Hijjah flagged as not fasted. Next White Days as shortcuts.
- Optional per-day fasting plan (checkbox and note), stored on the device.
- Method stated: Umm al-Qura plus the adjustment; calculated, not sighted.

### Day chart
- The ribbon in Prayer times is replaced by a chart of the sun's altitude through the local day, with the horizon, sunrise and sunset as events (not prayers), the five prayer starts and the sun now; text equivalent; reduced motion; fallback note at high latitudes when the formulas fail (for example London in June).

### Docs and tests
- `docs/scholar-review.md` (generator updated): sections D (English explanation notes and publisher slips) and E (White Days), new checklist items and open question 5.
- New `tests/phase52.test.mjs` (20 tests). `npm test`: 90 tests, 90 pass (baseline 70).
- New `tests/browser/phase52.cjs` (Playwright, run separately): 52 checks, all pass. The Phase 4–5 tracker (33) and service-worker (23) browser checks still pass.

## Phases 4 and 5: final review before release (18 October 2026)

Nothing was committed, pushed or deployed.

### Edition decision (English Qur'an)
- Provenance established: the Tanzil text names no printed source and matches the USC-MSA electronic text (Project Gutenberg #16955), an edited text of unidentified origin. Nine scanned printings were compared (three 1930 first-edition copies, the 1948 and 1957 impressions, three later typesettings); none has the electronic text's wording. The earlier "later revised edition" explanation is withdrawn.
- Decision: one edition, the 1930 first edition (public domain). 242 more verses restored to the 1930 wording (round 3), 10 earlier entries extended or revised; 393 in total. Nothing reverted. The Phase 4 "God", "Owner" and "Mecca" restorations are confirmed by all three 1930 copies.
- 4:135 (Phase 5) had mixed the two texts; now the 1930 "(than ye are)".
- Not reproduced: 10 misprints of the 1930 printing; 2:57 and 82:9 held back for review. 24 adopted readings flagged for a qualified reviewer (13 where 1930 leaves an element of the Arabic untranslated).
- Modern spellings and the digital text's punctuation kept as a separate, documented normalisation.
- `en-corrections.json` records the witnesses, policy, reasons, checks and review notes; `docs/translation-audit.md` rewritten with the evidence; importer notice, licence and attribution updated; About page credits updated.

### Religious content audit
- Hadith: all 216 stored fields re-checked against HadeethEnc (identical), all 24 HadeethEnc pages and 39 sunnah.com references open at the stated numbers. 24 pass source checks; none withheld; two flagged for reviewer attention (h15, h23).
- Verse for today: all 180 entries re-read with the updated English; 9 entries include verses changed by the edition decision, none became misleading. Day 132 (35:28 starts mid-sentence) and day 6 (6:54) flagged for the reviewer. Schedule and anchor unchanged.
- New `docs/scholar-review.md` (built by `tools/build-scholar-review.cjs`): the 24 hadith, 180 passages, context notes, flagged verses, open questions and a reviewer checklist. No reviewer or approval is claimed.

### Tracker and offline
- Extra worship is labelled "Today", and a note explains that earlier dates apply to the five fard prayers only.
- Service worker: activation now deletes only its own caches (it previously deleted every cache on the origin, including other GitHub Pages projects'); precaching and data fetches bypass the HTTP cache; a partial "save for offline" is no longer reported as saved; users who had saved an older copy are told to save again (Qur'an page and Settings). A data fingerprint in `sw.js` is test-guarded so changed data cannot hide behind an old cache.

### Tests
- New `tests/review.test.mjs` (10 tests). `npm test`: 70 tests, 70 pass (baseline 60).
- Browser checks (Playwright, controlled clock): 33 tracker and cross-feature checks; 23 service-worker checks covering first install, update from the released v4 and from Phase 4 (v5), returning users offline; Phase 4 dua and extra-worship checks. All pass.

## Phase 5: hadith library, 180-day Verse for today, English corrections round 2, tracker dates (17 October 2026)

Worked on top of the uncommitted Phase 4 changes (base `2cbe798`). Nothing was committed, pushed or deployed.

### Hadith library (Task 1)
- New `assets/hadith.js`: 24 narrations from Sahih al-Bukhari and Sahih Muslim, all graded Authentic by HadeethEnc.com. Arabic, English and Bangla texts, attribution and grade reproduced unchanged from HadeethEnc (retrieved 17 October 2026; no version number is exposed, so the date is recorded).
- Every collection number was opened on sunnah.com and the Arabic compared. Where the collection's wording differs from the HadeethEnc text, the reference is marked "close" or "similar" and a note explains it (10 narrations).
- 12 categories with the brief's English and Bangla labels; each narration is stored once and linked to one or more categories.
- New More → Hadith page (also in the desktop sidebar): category chips, cards with right-to-left Arabic, narrator, grade, clickable sunnah.com and HadeethEnc links, and a review notice. Switching language keeps the category and the card being read.
- Withheld: HadeethEnc 4810 (too long for a card), 6267 (hasan, not in Bukhari or Muslim), 10411 (duplicate of an included narration), 3762 and 5797 (left out to stay at 24).

### Verse for today (Task 2)
- `assets/votd.js` rewritten as a fixed 180-day schedule: anchor 1 January 2026 = day 1, `index = ((dayNumber mod 180) + 180) mod 180`, using the selected city's calendar date. No randomness.
- Six 30-day themes. 180 entries (45 short passages of 2–8 verses), each referring to the bundled Qur'an data by surah and verse. Each was read with the surrounding verses and the Al-Mukhtasar explanation; 57 have a context note in both languages. Passages easily misread on their own were left out.
- The card shows the day and theme, all verses of a passage, the translation, the short tafsir (Bangla), word help (English), the context note and footnotes.

### English translation (Task 3)
- All 6,236 verses aligned word by word with both 1930 OCR copies; 750 differences that both copies agree on (651 verses) were classified by hand.
- 60 more verses corrected (151 in total), each with three checks recorded in `en-corrections.json`: both 1930 witnesses, two independent translations used only for comparison (Yusuf Ali, Sahih International; not bundled), and the Arabic or the grammar.
- Spelling modernisations (judgment, steadfast, and others) left as they are.
- 185 verses with different but faithful wording escalated, not changed. They were thought to point to a later revised Pickthall edition (withdrawn in the final review above: no such printed edition was found). The Phase 4 "God", "Owner" and "Mecca" restorations may be affected in the same way; this is listed as an open decision in `docs/translation-audit.md`.
- New `assets/glossary.js`: word help for older English words, shown outside the translation in the Verse for today card, and in the reader when Settings → Explain older English words is on.
- `tools/import-quran.mjs` notice updated; `editions.json` and `coverage.json` regenerated. Only the 151 corrected English verses differ from the source; Arabic, Bangla and short tafsir unchanged.

### Prayer tracker dates (Task 4)
- Previous/next buttons, a date picker and a selectable week strip; Today / Yesterday / Earlier date label; Back to today link; count and empty state for the selected date.
- Each prayer is toggled per date (`IE_XTRACK.togglePrayer`); other dates are untouched. Future dates cannot be selected; the earliest is 119 days back, matching the 120-day retention.
- Calendar-date arithmetic (`shift`, `diff`, `clamp`, `valid`) instead of time arithmetic, so midnight, DST, month ends, year ends and 29 February are safe. Storage format unchanged; no records lost.

### Other
- `index.html` loads `hadith.js` and `glossary.js`; the service worker precaches them and moves to cache v6 (English data changed).
- About page credits for HadeethEnc and the Verse for today schedule; README updated.
- Tests: `tests/votd.test.mjs` rewritten (8 tests), new `tests/phase5.test.mjs` (10 tests); `npm test` 60/60 pass.

## Phase 4 implementation: translation audit, short tafsir, dua cards, extra worship (13 October 2026)

Worked from a clone of `srn-n/Islam-Everyday` at `2cbe798`. Nothing was committed, pushed or deployed.

### English translation (Task 1)
- Identified the text as Tanzil's `en.pickthall` (Pickthall, 1930), confirmed identical to the source file for all 6,236 verses.
- Compared every verse with two OCR copies of the 1930 first edition. 91 verses corrected where both copies agree on different wording: mostly Pickthall's word "God" that the digital text had replaced with "Allah", plus "Owner" (1:4), "Mecca", typos, a wrong word (31:14), missing or misplaced parentheses and quotation marks.
- New `data/quran/en-corrections.json` keeps each replaced text and reason; `tools/import-quran.mjs` re-applies it and refuses to run if the source changes.
- 632 flagged verses are unchanged and listed as unverified in `docs/translation-audit.md`. Arabic, Bangla and numbering untouched.

### Bangla short tafsir (Task 2)
- The Zakaria footnotes cannot be shortened under QuranEnc's terms, so the published short tafsir *Al-Mukhtasar* (Bengali v1.0.0) was added verbatim as `data/quran/bnt/` (6,236 entries).
- Shown under the translation in the reader and the Verse for today card, in a separate box labelled as an explanation and not the Qur'an text. Zakaria's footnotes stay collapsible.
- `assets/bnfix.js` repairs left-over legacy Bangla font characters (about 1,100 entries) on display only.
- No English summaries yet (deferred by the owner).

### Dua cards (Task 3)
- Equal-height previews with a Read more / Show less button; the reference stays visible; no inner scrolling; open state kept while filtering.

### Extra worship (Task 4)
- New Today section: Tahajjud, Duha, Sunnah rawatib, Witr (labelled by school as in the Prayer guide) and voluntary fast, stored per date in `xlog` (`assets/xtrack.js`), separate from the fard log. Undo by tapping again; 120-day retention; 7- and 30-day counts.
- Check animation, row highlight and a quiet message after the state update; reduced motion respected; focus stays on the button.

### Other
- `index.html` loads the two new scripts; the service worker precaches them, accepts `bnt` for offline saving and moves to cache v5 (the English data changed, so offline copies are refreshed).
- About page, README and offline-size text updated. Desktop Today grid gains an `extra` area.
- Tests: new `tests/phase4.test.mjs` (11 tests); the 2:255 spot check now expects Pickthall's "There is no God save Him".

## Phase 4: Islam Everyday 1.0.0, release preparation (11 October 2026)

Scope: as set out in `PHASE4.md`. All work is in `DinSathi-Web`. There was no `sources/` folder or root `AGENTS.md` in the workspace.

Before starting, I compared the owner's checkout (`Phase Three\DinSathi-Web`) with my Phase 3 copy. Only `assets/app.js` and `assets/data.js` differed: they carry the later small Android-detection update. All other Phase 3 files matched.

Nothing was committed, pushed or published.

### Brand
- The public name is now **Islam Everyday** in:
  - the HTML title and description, and the Apple and app-name meta tags;
  - the manifest name, short name and description, plus new `id` and `categories` fields;
  - the header and sidebar wordmark, in both languages;
  - the About text, the README and this change log's title.
- Internal identifiers were kept so existing users keep their data: the folder name, the `dinsathi.web.v1` storage key and the `window.DINSATHI*` globals.
- `RESEARCH.md` now has a historical note about the earlier name.
- `package.json` is now `islam-everyday-web` 1.0.0, and `package-lock.json` was regenerated.

### Logo
- New original vector logo: a mihrab-shaped open doorway framing a rising gold sun, with a restrained arc for the daily prayer cycle.
  - The SVG masters are in `brand/`: the icon, a maskable version (artwork inside the 80% safe zone), a 16–32px version and the mark alone.
- Rendered outputs:
  - `icons/icon-192.png` and `icon-512.png` (transparent corners)
  - `icons/maskable-192.png` and `maskable-512.png`
  - `icons/apple-touch-icon.png` (180px)
  - `favicon.ico` (16/32) and `icons/favicon.svg`
- The old star icons were replaced.
- The manifest now declares "any" and "maskable" icons and adds a Prayer guide shortcut.
- The in-app logo is inline SVG with the same geometry.
- The concept image named in the brief (`brand/islam-everyday-icon-concept.png`) was not present. The logo follows the brief's written description.

### Prayer guide (new)
- Added "Prayer guide" (নামাজ শিক্ষা) to the More menu, the desktop sidebar, the hash routes (`#guide`, `#more/guide`) and the manifest shortcuts.
- The page has:
  - a Hanafi / Shafi'i switch, saved locally, with the default following the Asr setting;
  - a summary table of the five prayers, with colour-coded units and screen-reader labels;
  - expandable sections for each prayer, showing the sequence, notes on where schools agree and differ, the sources used and a review-status sentence;
  - a glossary: rak'ah, fard, wajib, sunnah mu'akkadah, other sunnah/nafl, Witr;
  - notes on the Maliki and Hanbali positions, and on what is out of scope;
  - a numbered source list.
- Witr is shown as wajib (3 rak'ahs, one salam) in the Hanafi column, and as the majority view's confirmed sunnah (at least one, often 2+1) otherwise.
- Sources:
  - 10 hadith checked on sunnah.com;
  - 5 fatwa-service answers: Badat/Mathabah (Hanafi), the Shafiifiqh Fatwa Department (Shafi'i, citing *Mughni al-Muhtaj*), IslamWeb 84719, Darul Ifta Birmingham, and IslamQA.info 36793.
- The page is labelled as educational, not a fatwa, and not independently reviewed.
- Data lives in `assets/guide.js`.

### 99 Names
- Removed the collection-wide "awaiting scholar review" banners from the list page and every dialog. The review policy now appears once, under "About this list".
- Every explanation now ends with the citations it used (linked) and a review sentence specific to that entry. There are four statuses: commentary, related, text and none.
- Re-checked the nine names Phase 3 reported as incomplete:
  - **Now sourced as related commentary (3):**
    - al-Jalil: al-Sa'di on *jalal*, 55:27.
    - al-Majid (ماجد): al-Sa'di on *majd*, 11:73.
    - al-Mani': al-Bukhari 844, plus al-Sa'di on 35:2 about giving and withholding.
  - **Now explained from the hadith text (1):** as-Sabur, from the full wording of al-Bukhari 6099.
  - **Still without a scholarly explanation (5):** al-Khafid, al-Wajid, al-Muqaddim, al-Mu'akhkhir and ar-Rashid.
    - These now give nonblank, sourced content saying what the evidence shows, plus a clear "review needed" status.
    - The new evidence citations are 56:3, 93:6, 18:10 and al-Bukhari 1120.
- The final totals are 90 commentary, 3 related, 1 text and 5 none. That is 190 distinct citations from 9 works, with no padding.
- The names list shows a small "No explanation located" tag on the 5 `none` cards.

### Motion and interaction
- Interactive cards now lift 2px with a stronger shadow, on hover and on keyboard focus. The same feedback applies to both.
- Today cards get a shadow emphasis only.
- Press feedback is short.
- All hover rules moved under `(hover: hover) and (pointer: fine)`, so touch screens never keep a stuck hover.
- Reduced motion removes the transforms and transitions.

### Release checks
- The service worker caches are now `islam-everyday-app-v4` and `islam-everyday-data-v4`. They precache the new icons, the favicon and `guide.js`.
- The offline-saved flag is versioned to match, so old v3 caches are not reported as saved.
- New tests in `tests/brand.test.mjs` and `tests/guide.test.mjs`. The names tests were rewritten for per-entry status and content. `npm test` passes 36 of 36.
- The local server's messages and the advertising notice in `data/quran/editions.json` now use the new name.
- Visual checks with Playwright (Chromium):
  - 10 routes on a Pixel 7 and at 1440×960, in light and dark, in English and Bangla (80 screens): no console errors, failed requests or blank pages;
  - keyboard and hover lift on name cards, with no transform under reduced motion and no fine-hover on touch;
  - 99 Names status lines for each status type, and the Prayer guide table and details in both schools.
- Offline: after "Save the Qur'an for offline", with the browser offline, Today, the Prayer guide, 99 Names, the calendar and surah 2 (286 ayat) all load. Name dialogs load their verse translations.
- The release ZIP was extracted into a clean folder, where `npm test` passed 36/36 and `npm start` served the app with the new title.
- Searched for old-name strings and unfinished-work markers (and test-guarded both). Checked the manifest icon sizes, the service-worker precache list, the hash routes and the Bangla strings.

### Remaining limitations
- No qualified scholar has reviewed any of the religious content.
- 5 names still have no scholarly explanation, and sources come from 9 works.
- The Prayer guide's Hanbali extras are not separately sourced.
- 29 Bangla footnote gaps have not yet been reported to QuranEnc.
- No code licence has been chosen.


## Phase 3: npm workflow, full translations, Today and calendar, sourced 99 Names (11 October 2026)

Scope: `DinSathi-Web` only, Phase 3 scope. No `sources/` folder or root `AGENTS.md` was present in the workspace, so nothing outside `DinSathi-Web` was touched. The app is still static: no framework, no build step and no runtime dependencies.

### 1. npm workflow and checks
- Added `package.json` with no dependencies, and updated `package-lock.json` to match (root package only).
  - `npm start` runs `scripts/serve.mjs`, a small Node static server on **port 8090**. Set `PORT` to change the port. If the port is busy, the server prints a clear message.
  - The server sends `Cache-Control: no-store`.
- `npm test` runs `node --test` across 6 test files (29 tests). It covers:
  - Qur'an counts and alignment, editions metadata and the coverage report;
  - 99 Names structure, citations and Qur'an quote matching;
  - Verse-for-today determinism and full-cycle coverage;
  - script parsing, i18n completeness and local-only assets;
  - a server smoke test on a random port, closed afterwards.
- A negative check (removing an ayah, corrupting a surah file and breaking a citation) made 6 tests fail, as intended.
- The README's Python instructions are replaced by the npm workflow, with port and "one copy at a time" guidance.

### 2. Today page and calendar
- New order on phone and desktop:
  1. hero
  2. prayer times
  3. Verse for today
  4. prayer tracker
  5. forbidden and optional times
  6. Hijri tile
  7. fasting times (last)
- Markup order and the desktop grid (`"hero hero times" / "verse verse track" / "forb tiles fast"`) were changed together.
  - Verified by measured element positions on phone and desktop.
- Forbidden-times window labels and ranges are now regular weight. The heading stays bold.
  - The current window keeps its red "Now" badge and danger colour.
  - It gains a left bar, `aria-current="time"` and a screen-reader "(current window)" label.
- The Verse for today footer (surah name and reference) is now green and semi-bold: `--accent`, #0E6B5C in light and #58C8AD in dark.
- Fonts are now self-hosted. The Google Fonts links were removed.
  - Bangla uses Hind Siliguri everywhere, including headings, at weight 500 for Bangla headings.
  - Tiro Bangla is limited to Latin display headings.
  - Arabic stays on Scheherazade New.
  - Conjuncts and vowel signs were checked in screenshots (for example দ্দ, ক্ষ, ত্র, য়, ্য).
- The Hijri calendar page was redesigned:
  - larger month header with Hijri months;
  - Gregorian and Hijri numbers in tinted day cells, with the Hijri month name on its first day;
  - Friday highlighted;
  - a legend for today, white days and key dates;
  - per-cell screen-reader labels;
  - an upcoming list with date badges;
  - a note on the maghrib rollover.
- The More menu now uses the same after-maghrib Hijri date as the Today page.

### 3. Qur'an translations and Verse for today
- **English:** Pickthall (1930), public domain. Tanzil text via fawazahmed0/quran-api commit `47ca096`.
- **Bangla:** Dr. Abu Bakr Muhammad Zakaria **v1.1.1 (2021-05-22)**, QuranEnc.com, with footnotes, unmodified.
- Licence, attribution, version and input SHA-256 are stored in `data/quran/editions.json`.
- `tools/import-quran.mjs` (`npm run import:quran`) builds per-surah files for Arabic, English and Bangla, plus `coverage.json`.
- **Coverage:**
  - Arabic, English and Bangla each have 6,236 of 6,236 ayat across 114 surahs, with nothing missing or empty.
  - Bangla footnotes appear on 3,608 ayat.
  - 29 Bangla ayat have a footnote marker with no published note. They are listed in the report.
- The reader shows the selected translation for every ayah, with collapsible, sanitised translator's footnotes and a credit line.
  - Bookmarks, continue-reading, copy (now with credit), mark-read and text settings are unchanged.
  - The self-written 13-surah draft translations and the "Translated" filter were removed.
- `data/quran-ar.json` was replaced by per-surah files, loaded on demand from the site itself. There is no runtime API.
- Verse for today (`assets/votd.js`) selects deterministically from all 6,236 ayat by the selected city's calendar date (midnight boundary) using a 1009-step permutation. It shows the full ayah, never truncated.
- Service worker:
  - App code is now network-first (fixes the "old version keeps showing" problem).
  - Qur'an data and fonts are cache-first.
  - A new **Settings → Save the Qur'an for offline** option stores all 342 surah files (about 17 MB).
  - The cache is now `dinsathi-app-v3` / `dinsathi-data-v3`, and the Google Fonts caching was removed.

### 4. 99 Names
- `assets/names.js` holds structured, sourced data for all 99 names:
  - stable ids;
  - Arabic, transliteration, English and Bangla meanings;
  - Qur'an evidence, with each quoted phrase verified by the tests against the bundled Arabic;
  - hadith, with gradings;
  - attributed scholarly explanations in English and Bangla;
  - notes on differences of opinion;
  - labelled reflections;
  - a works registry with URLs.
- **Status:** 90 names are "sourced". 9 are marked **Incomplete** because no scholarly explanation has been sourced yet: al-Khafid, al-Jalil, al-Wajid, al-Majid (ماجد), al-Muqaddim, al-Mu'akhkhir, al-Mani', ar-Rashid and as-Sabur.
- **Sources:**
  - 185 distinct citations (101 Qur'an verses, 71 tafsir passages, 12 hadith, 1 journal article) from 9 works.
  - The works are the Qur'an, Tafsir al-Sa'di, Tafsir Ibn Kathir (abridged English), al-Bukhari, Muslim, at-Tirmidhi, Abu Dawud, Ibn Majah, and Wan Jamil et al. 2021 (Journal of Hadith Studies) on Ibn Hajar's view of the list.
  - The 200-distinct-source target was **not met**, and no sources were added just to raise the count.
- **Scholarly disagreements marked:**
  - the da'if grading of the Tirmidhi list and Ibn Hajar's view that it was added by a narrator;
  - names known only from that list;
  - differing early explanations: ar-Rahman/ar-Rahim, al-Quddus, al-Mu'min, al-Muqit, as-Samad, az-Zahir, an-Nur, al-Wadud.
- The whole collection is flagged **awaiting qualified-scholar review** in the data, the list page and every dialog.
- **UI:**
  - Cards are now buttons and the search also matches Arabic.
  - A detail dialog uses the existing sheet pattern, with a sticky close button, focus moved in and trapped, Esc and backdrop closing, and focus returned to the card.
  - Previous and Next buttons move between names.
  - Verse evidence shows the full Arabic and the selected translation from the bundled data.

### Checks run
- `npm test`: 29 of 29 pass.
- Playwright (Chromium) visual checks of Today and the Hijri calendar on a Pixel 7 and at 1440×960, in light and dark, in English and Bangla (16 screens):
  - no console errors, failed requests or 4xx responses;
  - Today order confirmed by measured positions.
- 99 Names: list, keyboard-opened dialog, an incomplete entry, focus-in and focus-return, and search, on phone and desktop in both themes and languages.
- Reader: surah 2 shows 286 ayat with 286 translations in both languages, and 211 Bangla footnote blocks.
- Offline:
  - after "Save the Qur'an for offline", with the browser offline, the app reloads;
  - surah 57 opens with its translation;
  - a 99 Names dialog loads verse translations.

### Remaining work
- Qualified-scholar review of the 99 Names, the duas and the pronunciation guide.
- Sourced explanations for the 9 incomplete names, plus more independent sources per name.
- Report the 29 Bangla footnote-marker gaps to QuranEnc, and check periodically for newer versions.
- Consider a modern English translation whose licence permits bundling.

## Phase 2: Website visual polish (11 October 2026)

Scope: the website only (`DinSathi-Web`). The app and the bot are untouched.

### Implemented

**1. Prayer hero background**
- Replaced the flat gradient with a layered landscape: sky, soft procedural clouds, three hazy ridgelines, a small mosque silhouette on the near ridge, and light film grain.
- The palette follows the existing six times of day (night, dawn, morning, noon, afternoon, dusk). A glow now follows the sun or moon along the existing arc, and the sun sets behind the hills.
- A dark scrim sits behind the text: a left-to-right gradient on desktop, and a stronger, more even one on phones.
  - Measured text contrast against the brightest 5% of background pixels behind each line is at least 5.6:1 at every time of day, on both phone and desktop (WCAG AA is 4.5:1).
- The hero content and layout are kept: label, prayer name, countdown, dates and arc.

**2. Current prayer and next prayer**
- New `prayerState()` derives both from the configured schedule (the existing `prayerTimes()` output for yesterday, today and tomorrow). Nothing is hard-coded.
- The hero now shows:
  - the **current prayer**, a live countdown to when its period ends, and the end time;
  - a **Next prayer** panel with the prayer's name, start time and its own countdown.
- Day boundaries:
  - Isha runs to the next day's Fajr.
  - After midnight the current period is still the previous evening's Isha, labelled "yesterday" in the list.
  - After Isha, the next prayer is tomorrow's Fajr, labelled "tomorrow".
- The page re-renders when either countdown reaches zero.

**3. Prayer-times chart**
- The current row gets a teal left bar, a tinted background and a solid **Current** badge. The next row gets a gold left bar and an outlined **Next** badge.
- The status is carried by text labels as well as colour. The current row also has `aria-current`.
- When the relevant instance is not today's, the row shows that instance's time with "yesterday" or "tomorrow", so it always matches the hero exactly.

**4. Section headings**
- These headings are now bold, ink-coloured `h3.sec-title` elements, replacing the muted uppercase labels:
  - Prayer tracker
  - Fasting times
  - Forbidden times for prayer
  - Optional prayers
  - Verse for today
- In Forbidden times, both the window labels and their time ranges are bold. The "now" marker is a red badge.

**5. Verse for today**
- The Arabic has `dir="rtl"`, `direction: rtl`, right alignment and bidi isolation.
- Card padding is 20px / 22px. This fixes an old rule that set the right padding to 0.
- The reference and the Read button sit in a wrapping footer row above a divider, and the button is a rounded pill. Measured gap between the Arabic and the card's right edge: 25px.

**6. Hijri calendar**
- The Today calendar tile is now a night-teal card with a faint eight-point star pattern, a large Hijri day, the month, the year and the Gregorian date, and a gold pill for the next key date.
- The card draws a moon matching the Hijri day's phase, mirrored for the southern hemisphere, so Sydney sees a waxing crescent lit on the left.
- It still opens the Hijri calendar page, and the Hijri date logic, including the after-Maghrib rollover and the ±2-day adjustment, is unchanged.

**Housekeeping**
- The service-worker cache moved from `dinsathi-web-v1` to `dinsathi-web-v2`, so installed copies pick up the new assets.
- New UI strings were added in English and Bangla.
- The README now describes the new Today screen and the prayer-period rules.

### Files changed
- `assets/app.js`: `prayerState()`, `hOf()`, hero landscape (`SCENE`, `heroScene()`), `moonSvg()`, the Today markup, and the countdown ticker.
- `assets/app.css`: hero layers, palettes and scrim; Current/Next badges; `.sec-title`; Forbidden-times weights; verse layout; Hijri card; desktop hero overrides.
- `assets/data.js`: new strings (`curp`, `curb`, `endsin`, `endsat`, `startsin`, `nocur`, `fajrended`, `yday`) in English and Bangla.
- `sw.js`: cache version.
- `README.md`: Today row, plus a new "Prayer periods" section.
- `CHANGELOG.md`: this file (new).

### Verified
- Fixed-clock browser tests in Sydney, with the browser itself set to Dhaka time to confirm the app uses the city's time zone:

  | Local time | Current | Next |
  |---|---|---|
  | 03:00 | Isha (since 8:25 pm yesterday), ends 4:54 am | Fajr |
  | 05:30 | Fajr, ends at sunrise, 6:19 am | Dhuhr, with a separate countdown |
  | 09:00 | No prayer in progress | Dhuhr |
  | 17:00 | Asr | Maghrib |
  | 21:00 | Isha | Fajr tomorrow |

  - Crossing midnight while the page is open, the "tomorrow" label correctly became "yesterday".
  - At 12:41:58 the hero switched to Dhuhr within the tick.
- No script errors and no horizontal overflow on any page, at phone width and at 1440px. Light, dark, English and Bangla were all checked.

### Assumptions
- **Prayer-period boundaries:**
  - Fajr ends at sunrise.
  - Isha ends at the next Fajr. The app also lists Islamic midnight separately as an optional-prayer time, but that is not used as Isha's end.
  - Sunrise to Dhuhr is a gap with no current prayer.
  - The calculation methods and angles are unchanged.
- **Time zone:** "the user's local time" is the selected city's IANA time zone, as before. With GPS it is the device's zone.
- **"Prayer Crossing Times":** no section has that name. The bold heading treatment was applied to every Today section heading, including "Optional prayers" and "Fasting times", which are the closest matches. Confirm which section was meant.
- **Source and log files:** the uploaded project had no `sources/` folder and no existing Phase 2 change log, so this file was created.

### Remaining
- Confirm the "Prayer Crossing Times" section name, and rename the heading if a specific label is wanted.
- The full Hijri calendar page (month grid) keeps its previous styling. Only the Today card was redesigned.
- The 24-hour ribbon still shows a single "now" marker. Current and Next are marked on the list rows, not on the ribbon.
- Out of scope for this pass:
  - the app and the bot;
  - the larger future website section, whose requirements are not provided yet;
  - the scholar review of the translations and duas, carried over from Phase 1.
