# Stride 3.9.0

## Running Stride

Run `npm start` with Node 20 or newer, or run `npm run pack` and open the generated Stride-Spatial.html offline. The Android project bundles the same files from dist. Download the Stride-Android artifact from a successful Stride build for a debug APK. Different debug signing keys can prevent an in-place update. Export a full backup from Progress before replacing any installation. Review and restore that JSON file on the welcome screen.

## Changes in 3.9

The muscle map stays visible during rotation. Movement guides support pause, position and half speed. Workout logging includes a stopwatch, timed sets and corrections. Progress charts support touch inspection. The diary can repeat earlier meals and undo a copy or deletion. Device storage checks guard against overwrites from stale windows.

The browser suites accept the packed HTML and a Chromium executable as arguments. Run diary-browser.cjs, studio-browser.cjs, resume-browser.cjs, motion-browser.cjs and nutrition-browser.cjs with Node. They use isolated profiles and sample data.

## Earlier offline builds

Open Stride-Sync.html for the standalone app or extract the full project and run Start-Stride.cmd on Windows. Import an existing JSON backup from Progress if switching browser origins. Export before replacing data. No APK is bundled.

## Sync and progress in 3.8

Use the cloud button or Progress → Account & sync. Sign in on your own device. A new account gets its first private snapshot on sign-in. Matching copies enable sync. When copies differ, export a local backup and compare both before choosing one. Keep device version writes the local state to Supabase. Keep cloud version replaces device data. Sync pauses on conflicting changes and makes no automatic merges.

Supabase Auth and the existing public.stride_backups table store one private, revision-controlled JSON snapshot per signed-in user. The snapshot includes active and completed training, preferences, diary, pantry, planned meals, imported food values, check-ins and measurements. The server limit is 5 MiB. The local cache enables offline use. Uploads are debounced, with periodic remote checks and retry on reconnect. Sign in again after reload or session expiry. Sign-out retains the device copy. Only the current snapshot is stored. Export before changing accounts or deleting data.

Device permissions, raw import files, error diagnostics, temporary chat, damaged data recovery and authentication credentials are excluded. The exercise library and recipe definitions ship with the app for offline use. Earlier notes below describe older versions. Use the current sync instructions above.

Run npm test, npm run pack, then node test.cjs Stride-Spatial.html. The browser tests use a separate temporary profile. The production project already has the initial schema. Use supabase/migrations only for a fresh project.

## Changes in 3.7

Start with Today to see your session. Choose a date to see the plan, then use Start workout to log sets. The new condensed display type is Barlow Condensed Bold Italic, included under the SIL Open Font License. The dumbbell, the meal photograph and the runner are bundled locally. The interface responds to tab changes, changes of date and logging sets. Profile and system reduced motion settings suppress transitions.

AI coaching, generative meal planning and automatic retailer searches are marked Coming soon in this build. The offline coach, pantry and budget planner, manual pack comparisons and reference listings are active. Historical developer notes below describe optional integrations. Tests use fixtures and do not spend store credits. The diary, planner and shopping basket now share the same recipe protein calculation. The estimates depend on the generic ingredients and portions. No nutrient database or store prices were reverified against live sources for this update.

If a damaged save is detected, Today offers the original bytes for export. Use Progress > Data to restore a known backup. Remove the unreadable copy only after confirming your recovery. A second damaged save will block writes to protect both copies. Export your current records before moving to a new browser or file.

Run `.\Build-Android.ps1 -Check -EmulatorTest` in PowerShell to check installed build tools without downloading packages or changing system settings. Android compilation and authenticated cloud recovery still require separate verification.

## Changes in 3.6

- Today refreshes water and diary totals after an edit. The plate calculator rounds down to a load that can be balanced on the bar.
- Warm-ups no longer replace the final working set. Finishing a partial session and copying a routine use working sets. Progress lets you review, cancel or confirm deleting a session.
- Unlogged values stay with their exercise across pause, exercise changes and Save for later. They count only after Log set. Older interrupted sessions that lost their last working target regain one.
- Back works even when an exercise and a workout share a title.

Run `node test.cjs` for the source tests including audit-tests.js. Run `node pack.cjs Stride-Sync.html` and `node test.cjs Stride-Sync.html` for the standalone build. The Edge scripts diary-browser.cjs and nutrition-browser.cjs accept the HTML path and browser executable path. Provider checks use fixtures. No live service accounts or Android devices are required for these checks.

## How to use me

Tap the question mark in the header or inside a panel. The guide is also available from Shortcuts and the profile. Its 39 offline articles cover setup, exercise logging, plans, shopping, nutrition, coaching, progress and data management. Search by a word or select a section. Use the suggested article for the current screen.

Back and × return one level inside a panel. At the first panel × closes it. Escape, Alt + Left, the existing right swipe on simple panels and the Android back handler use the same navigation. The app keeps parent screens in memory to preserve searches, scrolling and unsaved inputs. Save actions can finish a workflow. Back does not reverse changes already saved. A page reload clears the navigation stack. The browser toolbar remains under browser control.

## Quests and progression

Today → Daily quests opens today’s three goals. Progress contains Quests, Skills, Records and Trends.

- Checking in, logging food and recording a session or intentional rest day earn one star each. Each category counts once per day. Record any category on three distinct days in the same calendar week for three bonus stars for that category. Selecting rest is reversible. It leaves the training schedule and XP intact.
- Progress → Quests → Achievements lists twelve badges. Feature an earned badge on the dashboard. The initial choice follows the last eligible badge in display order. Your existing XP still determines rank.
- Five skill paths each have a first step, two branches for practice days and set counts, a foundation and a crest. Tap a milestone for the remaining counts. These are activity milestones, not assessments of technique. Primary movement groups are estimates based on the exercise catalog. Unclassified exercises can still have records.
- Open a personal record and enter your own goal. Up to 30 goals can be tracked. They do not change exercise prescriptions. First results set baselines. Stride compares unloaded reps, external weight, duration and cardio distance separately. Ties keep the earliest date. Distance is logged per set. Training totals include partial sessions, saved manual entries and imported logs. Future dates, warm-ups and recovery sessions are excluded from records and skills.
- Trends shows twelve calendar weeks or months including the current partial period. Choose days, sets, weight lifted or time. Select a bar for the full breakdown. Weight lifted sums external kilograms multiplied by reps. Missing durations add zero.
- All earned progress is calculated from current history. Correcting or deleting an entry recalculates totals and can reverse a milestone. Changing the calendar start day regroups weekly stars. Only rest markers, goals and the featured badge choice add data to a backup. Older backups remain supported.

## Coach

From Today open Ask Stride. Progress → Week opens a rolling seven-day review, including today. It compares the preceding seven days. The review counts distinct training days and recorded working sets, including logged work from partial sessions. It excludes warm-ups and recovery sessions. Logged protein averages use days with entries and known protein values. They do not estimate missing meals.

Try these short requests in English.

- “Why this workout?” shows the active or scheduled session. “Make today’s workout easier” applies only to an eligible generated session today. Rest recommendations take priority.
- “Use 20 minute workouts” changes the usual duration. “Avoid push-ups” and “Allow push-ups” update the generated exercise pool. Custom routines, recovery work and manual overrides keep their programming.
- “Plan 7 days for ₹2500” previews a replacement menu. Use 1, 7 or 30 days with one total budget for the household. “Why lunch?” checks how the saved dish fits your current pantry, diet and budget. “Swap it” proposes a replacement within the budget. You can also say “Swap tomorrow’s dinner”.
- “Exclude peanuts”, “Allow peanuts”, “Switch to vegan” and “My preferences” use your profile. Rebuild incompatible menus. Ingredient filters cannot check allergens, labels or cross-contact.

Review previews before applying. You can undo the most recent applied change while the underlying data is unchanged and the chat remains in memory. New changes, a reload or clearing the chat discard undo history. Saved preferences persist with your local profile and any backups you make. To move from an older standalone file, export from the previous app under Progress and import that backup into the new app before logging new entries.

Ask uses local rules plus a small intent classifier. Examples & local AI offers optional read-only topic recognition. On the desktop launcher this uses Ollama with llama3.2:latest on localhost. The standalone file needs a browser with an already available LanguageModel. The optional model receives the typed question and topic instructions. Stride builds the answer from your logs and plans. A model cannot approve edits. Keep sensitive details out of your questions. No model or new cloud service is bundled.

Run node local-model-check.cjs with Ollama and the model already installed to test the local desktop integration. Run node providers-test.cjs for simulated responses.

The Today hero displays the original dumbbell. The interactive 3D anatomy model is in the muscle map. Use Full body, Upper or Lower on the muscle map. Drag to turn and tilt, or use the arrow keys. Tap a muscle to isolate it. Reset returns to the full front view. Areas and training loads are illustrative estimates.

## Adaptive training

Open Training and use the sliders beside Your program. Choose your training days, style, available equipment, maximum working sets and a time limit of 10–60 minutes. Existing profiles start in Home with a 30-minute limit and keep their previous dumbbell preference. No previous data is overwritten by the standalone download. If the new file opens with a blank history, use the old file to export a backup and import it from Progress.

Next seven days previews scheduled sessions. On Today, expand Why this session? for the reasoning. The default plan uses a curated pool of movements and estimates workout time from reps, timed intervals, rest and transitions. Pauses, extra warm-ups, manual changes, custom routines and explicit overrides can extend the time. Gym machines and cables are broad equipment categories. Verify that the actual station is available before training. Custom schedules, quick sessions and rotations retain their own programming. To switch back to the generator, use the clear overrides checkbox in training preferences.

An unfinished training day leaves its place in the adaptive sequence open. The next scheduled day resumes that sequence without doubling the work. After a longer break the first scheduled session uses fewer sets. Training review displays seven-day working sets and estimated recent load by muscle. Logged effort contributes to load and its influence halves every two days. The planner prefers less heavily used muscles. These scores do not measure physiological recovery.

Generated plans adjust reps or timed targets after two comparable results. They preserve a previously logged external load for weighted movements and do not automatically add weight. Custom Linear and Double methods keep their own increment settings. Partial and lighter sessions, out-of-date future records, warm-ups and non-working sets cannot advance the default target. Dropping below the target or logging high effort can reduce the next target. A plateau flag uses five or six results with matching set count and load. Edit an incorrect record in Progress to update the next calculation. The planner works locally without AI or a subscription.

## Offline graphics

The software renderer in dist/sculpt.js uses procedural noise to generate displacement, normal and roughness maps. It builds a floating-point panoramic HDR studio environment from virtual softboxes. The renderer approximates soft contact shadows and subsurface scattering in screen space and uses a fitted ACES curve. A low-resolution fog volume, a granular sand simulation, airborne particles and velocity-based motion blur run behind the hero. Reduced motion uses a still frame. A lighter mesh is used while dragging. The renderer has no external asset or GPU requirement.

## Daily use

The session is directly below the calendar. Expand Session stats below the exercise list for time, set distribution and the weekly goal. On phones the muscle map follows the list. In Fuel, open Daily meals → Personalized & AI options to see the extra planning modes.

- Today → Ask Stride handles short English questions about your training, recovery, food budget, nutrition, muscle load and history. It classifies the intent on-device with a small vocabulary and formats answers from local data. It is not a general-purpose language model. It keeps the ten most recent chat entries in memory. Clear the conversation before sharing your device.
- Fuel → Daily meals → Personal day, Personal week or Personal month ranks recipes using 28 days of meal history, availability, prep time and protein. It respects pantry-only mode and diet filters. Prices exclude delivery fees. This is decision support, not medical advice.
- Fuel → Food diary → Add → Import Indian foods or CSV maps per-100-gram data from a user-provided file. Accepts a local XLSX worksheet with a selectable header row or UTF-8 comma or semicolon delimited CSV with a header and up to 3000 valid foods. The full imported list stays local. Diary entries carry their portion and composition into backups. No third-party Indian database is preloaded.
- Android only: Health Connect reads steps, exercise time and sleep with permission on Android 14+. Copy sleep manually to a check-in before saving. Meal photo labels use ML Kit's general classifier on-device. Check the food and enter the portion yourself. The standalone preview has neither native feature.
- Progress → Privacy offers export, local erasure and account deletion. Account deletion requires a confirmed sign-in within ten minutes and explicit confirmation. Deleting the cloud account leaves local copies. Session sync is opt-in and attempts uploads on visibility changes and reconnect. Android may suspend or kill the app before a background request finishes. A revision mismatch pauses sync. Refresh and compare before choosing which copy to keep. Error categories are local only.

## Android configuration

Requires Node 20+, Java 17, Gradle 8.11.1, Android SDK 35, Android build tools, platform-tools and access to Google Maven and Maven Central. Build-Android.ps1 runs local tests, assemble and lint. Pass -EmulatorTest for an existing test emulator. This only checks launch. Check runtime permissions, login, photo handling, signed upgrade, offline startup and notifications on a device before publishing. No emulator or native compiler was available during this update.

For Google login configure Supabase Google OAuth and Android package app.stride.training with the certificate fingerprint and web client ID. Set STRIDE_GOOGLE_WEB_CLIENT_ID before building. The login button stays hidden without it. For -Release set STRIDE_KEYSTORE to the private signing file outside this folder, STRIDE_STORE_PASSWORD, STRIDE_KEY_ALIAS and STRIDE_KEY_PASSWORD in a trusted local environment. Keep the signing key backed up securely. No production key or Google credentials are included.

Supabase: stride-account uses server-side Auth.getUser equivalent and accepts no account ID. It is deployed to the existing project. Test destructive operations only with disposable accounts. Optional stride-prices is supplied as source only. It requires a server-side QUICKCOMMERCE_API_KEY plus STRIDE_PRICE_USERS (comma-separated authorized Supabase UUIDs). It checks the caller before queries, with a short per-instance throttle. Enforce a provider spending cap before enabling. No retailer credits were used.

## Desktop connections

Extract the whole folder. On Windows, open Start-Stride.cmd. Requires Node.js 20 or newer. Alternatively run node desktop.cjs. The launcher serves only 127.0.0.1:4188. Keep the terminal open. Use Ctrl+C to stop. The standalone HTML supports offline planning, manual store comparisons, browser AI where available and direct nutrition requests. The desktop controls require the local server.

### Daily meals

Fuel → Daily meals → AI today or AI week. Requires Ollama with llama3.2:latest installed locally. The launcher checks the local Ollama service and can start an offline instance. No model is downloaded. The server submits at most 40 candidate dishes, approximate protein estimates, and a training/rest flag to the local model. Returned IDs influence planning. Stride calculates purchase quantities, enforces diet settings and checks the whole budget. The planner can use zero suggestions if constraints require. Use Plan today or Plan 7 days independently of AI.

### Food diary

Fuel → Food diary → Add → Barcode & USDA. Searches send only the requested food or barcode to USDA FoodData Central or Open Food Facts. The local server caches responses in memory for up to one hour. The USDA demo key has shared limits. To supply a private key set FDC_API_KEY in the desktop process environment before launching. Open Food Facts data is community-maintained. Verify the package and serving size.

### Grocery prices

Fuel → Compare groceries. Select a food, open a store site and enter the price and actual pack quantity. No key needed for this mode. For automatic search use the optional third-party QuickCommerceAPI service (https://quickcommerceapi.com/docs) with QUICKCOMMERCE_API_KEY in the server environment. Read its pricing before enabling it. No credentials are bundled. Do not paste keys into a chat, the browser or app files. Enter approximate area coordinates. Use Search selected store or Compare all three. A comparison may use three credits. Results are ordered by unit price. Check product variants, current stock and order fees. The provider receives only a generic item search, platform and coordinates rounded to three decimals. Results are cached in local process memory for ten minutes. One new platform search may consume a credit. Confirm the correct product manually. No purchasing or background polling.

Daily meals applies selected packs for 15 minutes. Check pack size, type and locality. If multiple stores are selected for one ingredient, the app minimizes the whole-pack cost among those choices. Unselected ingredients may use older reference or edited prices. Delivery and handling are excluded. The separate Kitchen cards still use the original two-store comparison. Reference prices are never presented as automatic Instamart results.

### Verification

Run node providers-test.cjs for local API fixture tests. Run node local-model-check.cjs to exercise the local server with the installed Llama model on a temporary port. Browser and project tests are described below. Full backups can move your data between file-based and desktop versions. They use different local storage.



## Today and recovery

Use Daily check-in for sleep, energy, soreness, age group and optional touch feedback. Recovery adjustments affect upcoming scheduled sessions only. A high-fatigue check-in or pain redirects the Today launch to a rest message. Check-ins are subjective. The workout algorithm ignores partial and recovery-adjusted workouts for default progression and considers up to six comparable sessions. The under-18 or unspecified profile hides calorie goals.

## Daily meals

The 30-day window starts today. The planner ranks dishes separately for training and recovery days. Set a prep limit in minutes per dish. Soaking time appears separately. Open Edit budget & replan to change settings. Replanning replaces the menu and preserves logs. Favourites, prior meals and ingredients already at home affect ranking. Budget estimates count whole packs. When a purchase is recorded, the planner uses the updated pantry and adds the recorded cost for purchases within the plan period.

Record groceries bought opens a review. Change prices and pack counts to match the actual receipt. Leave items you skipped at zero packs. Saving adds only the confirmed quantities. Nothing is ordered. Use Purchases to undo an entry if the stock is still available.

Cook & log requires all ingredients for the household. It records one serving in the diary and can reserve uneaten portions under Cooked leftovers. Log one uses a reserved serving without reducing ingredients a second time. Undo the leftover entries before undoing the original cooking entry. Manually corrected pantry levels take precedence on undo. Check freshness separately.

Nutrition totals are estimates. Missing micronutrients remain unknown. The four suggestions for each day are meal ideas and cannot establish that a diet is complete. Youth mode omits calorie goals. Confirm the recipe ingredients against actual products and individual needs.

Select Fuel then Daily meals. Set one budget for all meals and servings. The offline search chooses four meal ideas for one, seven or 30 days from 210 recipes. It is a heuristic search, so failure does not prove that a basket is impossible. Confirm actual portions, dietary needs, ingredients and prices individually. Estimates are not a complete nutrition prescription. The budget shares packs across meals. It uses one reference store unless you select prices from other stores. A lower split-store quote is shown when available. Optional on-device AI shortlists recipes only if the LanguageModel API is available. AI does not set nutrient goals or calculate costs. For current prices see Retailer integration.

## Food sources and quick log

Food diary → Add → Quick log accepts quantities such as 2 eggs, 1 cup rice and 150 g curd. This parser has a limited vocabulary and requires review. The 54 additional household recipes are calculated estimates. Check their ingredient quantities in the portion view. Barcode & USDA sends explicit searches to FoodData Central (https://fdc.nal.usda.gov/api-guide/ with a rate-limited DEMO_KEY) or Open Food Facts (https://world.openfoodfacts.org/data under ODbL). Barcode photo detection requires BarcodeDetector. Network, service limits and CORS can prevent live results. Typed barcode and manual label entry are available. Verify package units.

For a separately acquired Anuvaad Indian Nutrient Databank workbook (https://www.anuvaad.org.in/indian-nutrient-databank/), run python import-indb.py FILE.xlsx --sheet 1 to inspect columns. Run again with --columns followed by the 13 one-based indices listed in --help, using 0 for unavailable optional values. Map only per 100 g columns and use the specified units. This writes a local snapshot at the end of dist/diary.js. Run node pack.cjs and follow the data provider's terms before distributing any imported data. The workbook is not included. You can also import it from the food diary without Python. Select the recipe sheet, header and per-100-g columns, then review before replacing the local imported list. Local imported foods are searchable in the diary. They do not automatically become recipes with shopping quantities.

## Android shortcuts and exercise library

Add Stride shortcuts from Android widgets after building. Its Today, Diary and Check in buttons open the corresponding screens. Select smaller muscle regions on the 3D figure to see their names. Set counts still use nine broader groups. Catalogue exercises include a step reader, with illustrative motion for selected movements only.


## Food diary

Open Fuel and select Food diary, or use the central + shortcut. Log portions for any day. For package labels, create a custom food with the amount shown on the label. Save a meal as a recipe to divide a batch into servings for future use. Kitchen logs count automatically and can be assigned to meal groups. Only the Kitchen log flow adjusts pantry inventory. Full JSON backups include the diary.

The 29 generic food profiles are estimates. Recipe totals scale the listed raw ingredients and omit unlisted extras. Asterisks mark partial nutrient totals. Weekly averages include days with known values for the selected nutrient. Targets are optional and user-defined. There is no live barcode database or AI diet prescription.

Run node diary-browser.cjs Stride-Spatial.html <browser-executable> after packing to check four viewport widths with a Chromium browser.

## Run

Use Node 20 or later. Run `npm start` and open http://127.0.0.1:4188. Run `npm test` to exercise the source or `npm run pack` to create a standalone preview. No package installation is required for these commands. For Chromium checks, install Playwright as specified in the build workflow and run `node browser-check.cjs`.

## Android

The Android Studio project in android packages the dist directory with WebViewAssetLoader. It supports Android 8 or newer, local history, JSON and CSV import/export, external product links and approximate scheduled reminders. Use the Today reminders button to enable or reschedule notifications on each device after changing training days. Calendar downloads are available in the web version. Use a current Android System WebView.

Build from the project root with JDK 17, SDK 35 and Gradle 8.11.1 using `gradle -p android :app:assembleDebug :app:lintDebug`. The debug APK is in android/app/build/outputs/apk/debug. This is a development build. Store publication and release signing are separate. The included Actions workflow runs Node tests, Chromium checks at four widths and the Android build on GitHub.

## Training and meals

Drag the figure in Muscle map or use its arrow controls. Pick a region to find exercises. Front, Both and Back retain the earlier two-dimensional atlas. The procedural model has nine muscle groups and 16 named subdivisions. Color and recency reflect logs only. Movement guides provide 23 illustrative animations and text cues. The other catalogue entries have written instructions. Default workout targets use up to six comparable sessions. Custom routine rules retain priority. Open Coach for local summaries. AI explanations require an installed browser LanguageModel. No hosted AI service is used.

Fuel includes 18 original recipes plus 192 combinations of 12 Indian bases and 16 sides. The separate Kitchen weekly planner covers one dish per day. It shares packs across all planned servings, suggests substitutions and shows groceries left over. It does not track the safety or lifespan of cooked food. Recommendations are general meal ideas. Prices exclude delivery charges.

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

### Additional local checks

Run node test.cjs for nutrition and training checks. Run node diary-browser.cjs Stride-Spatial.html EDGE_PATH and node nutrition-browser.cjs Stride-Spatial.html EDGE_PATH after node pack.cjs. The latter uses a synthetic workbook and simulated store responses.
