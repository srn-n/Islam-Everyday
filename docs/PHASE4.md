# Islam Everyday — Phase 4

Phase 4 is the final web-app polish and release-preparation pass before the owner's first commit and GitHub upload. The public application name is **Islam Everyday**; `DinSathi-Web` is the current project folder name. This brief is for the implementation agent. The owner will make the first Git commit and publish the web project.

## Design research and proposed logo

I reviewed more than 30 Islamic app icon examples across prayer, Qur'an, daily companion, Hijri calendar, and Names of Allah apps. Common patterns included green/teal and gold palettes, crescents, mosque silhouettes, Qur'an imagery, Arabic calligraphy, Kaaba symbols, and prayer figures. These are recognizable, but many icons use the same few symbols. The proposed Islam Everyday mark uses a simpler, more distinctive idea tied to the existing app: a **mihrab-shaped open doorway framing a sunrise, with a restrained arc suggesting the daily prayer cycle**. Use deep teal, evergreen, soft gold, and cream. Avoid text inside the icon, ornate motifs, and copying any listed app's composition.

The generated visual concept is saved at `brand/islam-everyday-icon-concept.png`. Treat it as creative direction, not a final production asset: redraw a clean scalable master mark in SVG, then export the required PWA and app icon sizes. Keep the app name as a separate text wordmark.

Representative icon references reviewed:

- [MyAdhan app icon and product site](https://myadhanapp.com/)
- [Qur'an app listing on Apple's App Store](https://apps.apple.com/us/app/%D8%AA%D8%B7%D8%A8%D9%8A%D9%82-%D8%A7%D9%84%D9%82%D8%B1%D8%A2%D9%86-%D8%A7%D9%84%D9%83%D8%B1%D9%8A%D9%85/id385990290)
- [Salatuk app listing](https://apps.apple.com/iq/app/salatuk-%D8%B5%D9%84%D8%A7%D8%AA%D9%83/id686077611)
- [Step By Step Salat app listing](https://apps.apple.com/us/app/step-by-step-salat/id566539691)
- [99 Names of Allah app listing](https://apps.apple.com/mr/app/99-names-of-allah/id1317625776)
- [Salah Prayer Reminder Tracker listing](https://apps.apple.com/au/app/salah-prayer-reminder-tracker/id6762531410)
- [Hijri calendar app icon reference](https://app.smartassistants.org/index.php)

## Phase 4 scope

1. Rebrand every public-facing surface to **Islam Everyday**, including web title, visible wordmark, PWA manifest, install metadata, icons, README, and archive name. Keep the existing folder/repository name unless the owner separately asks to rename it.
2. Create and integrate an original app logo based on the attached concept. Provide a scalable SVG master and all required PWA/icon outputs, including standard and maskable variants. Keep the icon readable at small sizes and ensure the safe-area composition works when platforms apply their own rounded masks.
3. Add a simple Prayer Guide in the existing More/sections navigation. Clearly explain the rakah for Fajr, Dhuhr, Asr, Maghrib, and Isha, identifying fard, sunnah mu'akkadah, other sunnah/nafl, and Witr. Explain each label and show when rakah are prayed. Make school-specific differences clear and source the guidance; do not present disputed classifications as universal.
4. Refine motion so cards/interactive sections respond with a small lift or emphasis on hover and keyboard focus. Keep the interface calm, quick, and easy to use. Respect reduced-motion settings and do not rely on hover on touch screens.
5. Simplify the 99 Names verification/review wording. Remove repeated global warning banners from the sidebar/list/dialog header. Put accurate, entry-specific source and review information at the end of each name explanation. Never claim “globally verified”; explain when a particular explanation has not had independent qualified-scholar review, and cite the sources actually used.
6. Audit and finish any Phase 3 gaps found in the actual checkout, especially the nine Names reported as incomplete. Do not invent material or pad citations. Every entry must contain useful, nonblank content and transparent source/review status. Keep the app simple and avoid adding unrelated features.
7. Perform release-readiness checks, fix issues found, document the result, and create one complete, publish-ready ZIP of the web project. The owner will make the first commit and upload it to GitHub, so do not create a commit, push, or publish on the owner's behalf.
