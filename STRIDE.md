# Stride 2.0

## Run

Use Node 20 or later. Run `npm start` and open http://127.0.0.1:4188. Run `npm test` to exercise the source or `npm run pack` to create a standalone preview. No package installation is required for these commands. For Chromium checks, install Playwright as specified in the build workflow and run `node browser-check.cjs`.

## Android

The Android Studio project in android packages the dist directory with WebViewAssetLoader. It supports Android 8 or newer, local history, JSON and CSV import/export, external product links and approximate scheduled reminders. Use the Today reminders button to enable or reschedule notifications on each device after changing training days. Calendar downloads are available in the web version. Use a current Android System WebView.

Build from the project root with JDK 17, SDK 35 and Gradle 8.11.1 using `gradle -p android :app:assembleDebug :app:lintDebug`. The debug APK is in android/app/build/outputs/apk/debug. This is a development build. Store publication and release signing are separate. The included Actions workflow runs Node tests, Chromium checks at four widths and the Android build on GitHub.

## Training and meals

Drag the figure in Muscle map or use its arrow controls. Pick a region to find exercises. Front, Both and Back retain the earlier two-dimensional atlas. The procedural model has nine simplified muscle groups. Color and recency reflect logs only. Movement guides provide 17 illustrative animations and text cues. The other catalogue entries have written instructions. Default workout targets respond to two recent work sessions. Custom routine rules retain priority. Open Coach for local summaries. AI explanations require an installed browser LanguageModel. No hosted AI service is used.

Fuel includes 18 original recipes plus 192 combinations of 12 Indian bases and 16 sides. Weekly planning covers one dish per day. It shares packs across all planned servings, suggests substitutions and shows groceries left over. It does not track the safety or lifespan of cooked food. Recommendations are general meal ideas. Prices exclude delivery charges.

## Optional retailer integration

For a server with an authorized retailer feed, set STRIDE_PRICE_FEED to an HTTPS endpoint and optionally STRIDE_FEED_TOKEN to a server-only bearer token. The Node server forwards only the pin query parameter. Return JSON with pin as a six-digit string, asOf as an ISO timestamp and items as an array of {key,store,qty,unit,available,price}. Match the pack sizes and stores in dist/food.js. Prices are in rupees. A complete, in-stock response less than 15 minutes old is required to replace the reference basket. Without this provider, use product links and manual prices. Standalone and Android builds use reference and manual prices.

## Data

Profiles, food logs, training and body measurements live in the current browser or app storage. Use Progress → Cloud backup to opt into Supabase. After a confirmed backup or restore makes both copies match, choose Enable session sync on both devices. Sync checks every 30 seconds while visible, outside workouts and dialogs. Conflicts pause sync. No automatic merge occurs. The account session ends on reload or token expiry. Signing out retains local data. Do not share a browser profile. Never bundle a service role key.



## Start here

1. Use the profile button to set your training days, equipment, experience, default sets and rest interval. Choose RPE, RIR or no effort tracking. Turn off Interface motion to skip the launch reveal, page transitions and chart animations. The app also respects the system setting for reduced motion.
2. Select Training and choose a template or build a routine. Search by muscle, equipment or exercise name. Open a movement in the editor to adjust targets, write a note or pair it with the previous movement as a superset. Reordering removes pairings so you can confirm the new order.
3. Under Schedule, choose Weekly for fixed days or Rotation for a repeating sequence. Weekly slots left blank become recovery days once you assign a slot. Rotations advance when you finish the expected routine. A routine can override a single date. Quick sessions also have a one-day option.
4. Start a session. Log reps, weight in kg or seconds and cardio distance in km. Check the previous set and use Options to change rest, notes or the log date. End session lets you save for later, log only the completed sets or discard your workout. A partial workout leaves the rotation in place.
5. Open Progress to correct logged sets, enter a past workout, check records or log body weight. Selecting a date in the activity chart opens that day's sessions. Deleting a session removes its XP but leaves the current rotation position in place.

## How to read your data

- The library includes 17 Stride entries and 897 public-domain exercise entries. Similar names can refer to variations. You can create and favourite exercises. Text cues are included. There are no exercise videos.
- Choose Hold, Linear or Double progression in a saved routine. Linear adds a step after all working sets meet the previous target. Double increases reps up to three above the starting count, then increases weight and returns to the starting count. The lighter option uses 80% of the load or a reduced target. Targets are editable suggestions.
- The plate calculator takes matching pairs. Repeat a size to include more pairs. It shows a combination per side at or below the requested total, including bar weight.
- Activity covers 52 weeks. The muscle map highlights the current plan, seven-day working sets, untrained areas and recent load. The load estimate halves every two days and uses logged effort when available. It does not measure recovery. Warm-ups count as logged sets for XP and are excluded from volume, strength estimates and muscle load. Volume sums added kg times reps. Estimated one-rep max uses Epley for 2–12 reps and actual singles. These are descriptive trends.
- Each finished set earns five XP when you save a session. The next level costs floor(100 × level^1.5). Ranks E, D, C, B, A and S start at levels 1, 4, 7, 10, 13 and 16. The streak uses current training days. Changing the plan can recalculate the streak.

## Data and migration

- In the original Stride app, export your JSON data. In this version open Progress → Data → Restore a Stride backup. Check the totals and download a backup of your current data before confirming replacement. JSON files under 5 MB are supported, subject to available browser storage.
- Progress → Data also accepts common English Strong, Hevy, FitNotes and Stride CSV columns under 3 MB. Choose the unit for unlabelled weights first. Use ISO dates or English dates such as 14 Jan 2024. Review the preview before importing. Rows without usable reps or duration are skipped. Previously saved title and date matches are treated as duplicates. Unknown movements are saved without muscle classification. Imports give no XP. Exported workout and weight CSVs are for analysis. Use JSON for a complete backup.
- Browser storage holds all data locally. Cloud sync and in-browser AI explanations are optional. The dashboard works in phone and desktop browsers.

## Nutritionist

- Fuel accepts dry pantry amounts, dietary exclusions, a basket budget in rupees and a serving count. Choose Pantry only to shop for nothing. Plan three meals combines three recipes and shares packs between them. Save one set and log servings individually. Select the deduction checkbox when logging to subtract up to one serving from stock. Undo restores those quantities unless you manually changed the corresponding pantry item. A saved plan is recalculated against current servings, diet, pantry and budget. Cooking times flag soaking, with overnight counted as 12 hours for sorting. Search and the snack filter apply to single recipes. Three-meal plans use breakfast and main dishes.
- Costs are whole retail packs for ingredients you lack at one merchant. Per-serving ingredient values include food you already have. Reference prices reflect public BigBasket and Blinkit listings reviewed on 25 December 2026. Tap the product links to check the local listing and update the pack price under Prices. Delivery, fees, optional oil, seasoning and water are outside the budget. Offers may use different brands. No automatic stock, location or real-time price service is connected.
- Protein estimates use rounded averages for the specified ingredients. Sizes vary. Check product labels for allergens. Meal ideas are not a prescription or a full-day nutrition target. No weight-loss goal is prescribed.
## Installable web app

Serve the contents of dist as a static site over HTTPS, preserving the directory structure. Open the hosted page in Chrome on Android, then use Add to Home screen or Install app. The service worker caches the interface after the first successful online visit. Local HTML files do not enable service workers or installation.

For local development use Node.js 20+ to run `node test.cjs` and `node pack.cjs`. For browser testing run `python -m http.server 8080 --bind 127.0.0.1 --directory dist` and open http://127.0.0.1:8080. There are no package dependencies.

The standalone build command creates Stride-Spatial.html. Run `node test.cjs Stride-Spatial.html` to check the embedded app. The tests execute real scripts with simulated browser elements and events. They do not render a browser or verify a physical device.

## Source guide

- dist/index.html loads the scripts in dependency order. app.js handles navigation, profile, session state and food views. style.css and atlas.css define the interface.
- gym.js contains training calculations. studio.js, atlas.js, actions.js and journal.js implement planning, training, anatomy and progress. importer.js reads workout CSVs.
- model.js, food.js, basket.js and menus.js contain session defaults, recipes and the INR price comparison.
- test.cjs and spatial-tests.js exercise the app with Node. pack.cjs embeds the app and licenses into a single file.
- The planning, logging and analysis workflows draw on [OpenGym](https://github.com/DuarteSantos8/openGym). Stride uses its own implementation and artwork.
- catalog.js contains text from [Free Exercise DB](https://github.com/yuhonas/free-exercise-db), distributed with Catalog-LICENSE.txt. Display.ttf and Manrope.ttf are Barlow Condensed Bold Italic and Manrope, distributed with their SIL Open Font Licenses.

## Shortcuts and navigation

Tap + for recipe search, shortcuts and the theme switch. Hold a tab for its shortcut. Swipe across the main views to switch tabs. Active sets stay in place. Swipe between three-meal options or tap Different meals. Drag saved meal handles or tap them to swap slots. Swipe a log entry left or use Undo. Reduced motion follows device and app preferences. The theme changes instantly when circular transitions are unavailable.

## Optional Supabase backups

Use Progress → Data → Account & cloud backup. Register with email and password, confirm the email and sign in again. Confirm Back up this device to upload. On another device sign in, review the saved totals and choose Restore from cloud. The initial transfer replaces the chosen copy. Export first to keep separate changes. Sign out before leaving. Local history remains visible after sign-out. Use a private browser profile.

Run node test.cjs and node pack.cjs. The schema in supabase/migrations is already applied to the linked project. For an independent deployment, apply it to your own project, update dist/cloud.js with your URL and publishable key, and configure Auth email confirmation and Site URL. Never embed server keys. Run supabase/test.sql in an isolated test project with rollback.
