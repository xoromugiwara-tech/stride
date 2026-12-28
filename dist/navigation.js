// Retain the actual controls of each parent panel. Returning never clicks the
// original launch action, so purchases, log entries and confirmations cannot replay.
const panels=(()=>{
 const stack=[]
 let current=null,opener=null,stamp=0
 const local=()=>({picker,filterZone,searchLimit,slot,mealId,bundleIndex,diary:diary.capture(),focus:document.activeElement})
 function begin(button){
  if(!modal.open){opener=button;return}
  if(current&&modal.childNodes){current.state=local();current.state.focus=button}
 }
 function header(title,key,depth){
  const back=depth?B('panelBack',icon('chevron')+'<span>Back</span>','panelPrev','Back to '+stack.at(-1).label):''
  const help=key.startsWith('manual/')?'':manual.iconButton()
  return '<div class="between panelHead">'+back+'<h2 id="panelHeading" tabindex="-1">'+title+'</h2>'+help+B('close',icon('close'),'square panelExit',depth?'Close this screen':'Close')+'</div>'
 }
 function position(node,top){
  const n=++stamp
  const place=()=>{
   if(n!==stamp||!modal.open)return
   if(node?.isConnected&&modal.contains?.(node))node.focus?.({preventScroll:true})
   else $('panelHeading')?.focus?.({preventScroll:true})
   modal.scrollTop=top
  }
  place()
  if(typeof requestAnimationFrame==='function')requestAnimationFrame(()=>{if(n===stamp&&modal.open&&modal.scrollTop===0&&top)modal.scrollTop=top})
 }
 function clear(){stack.length=0;current=null;stamp++}
 function close(){
  clear()
  const original=opener;opener=null
  if(modal.open)modal.close()
  if(original?.isConnected)original.focus?.({preventScroll:true})
 }
 function show(title,html,key='panel/'+title,raw=false){
  const level=!modal.open?0:current?.key===key?null:stack.some(frame=>frame.key===key)?-1:1
  if(!modal.open)clear()
  if(current&&current.db!==db)clear()
  if(current?.key==='panel/Custom food'&&key==='panel/Log food')current=null
  if(current&&key!==current.key){
   const prev=stack.findIndex(v=>v.key===key)
   if(prev>=0)stack.splice(prev)
   else if((current.key==='panel/Stride account'&&!key.startsWith('manual/'))||key==='panel/Stride account'&&current.key==='panel/Cloud backup')clear()
   else if(modal.childNodes){
    const scroll=modal.scrollTop,fragment=document.createDocumentFragment()
    const state=current.state||local()
    while(modal.firstChild)fragment.appendChild(modal.firstChild)
    stack.push({...current,fragment,scroll,state})
    if(stack.length>32)stack.splice(1,1)
   }
  }
  modal.innerHTML=header(title,key,stack.length)+(raw?html:'<div class="pad">'+html+'</div>')
  modal.setAttribute?.('aria-labelledby','panelHeading')
  if(!modal.open)modal.showModal()
  current={key,label:$('panelHeading')?.textContent||title,db}
  position(null,0)
  if(level!==null)enterPanel(level)
 }
 function back(){
  if(!modal.open)return false
  if(!stack.length||current?.db!==db){close();return true}
  const child=current,frame=stack.pop(),s=frame.state
  current={key:frame.key,label:frame.label,db}
  modal.replaceChildren(frame.fragment)
  ;({picker,filterZone,searchLimit,slot,mealId,bundleIndex}=s)
  diary.resume(s.diary)
  // Refresh only read-only views that the child can actually have changed.
  if(!child.key.startsWith('manual/')){
   if($('lookup'))listMoves()
   if($('routineName')&&draft&&child.key==='panel/Choose exercises')editRoutine()
   if($('fdSearch'))diary.refreshSearch()
   if(current.key==='panel/Daily meals'&&['panel/Compare groceries','panel/Purchases','panel/Ask Stride'].includes(child.key)){
    const fields=[$('allCap')?.value,$('prepCap')?.value]
    const details=[...modal.querySelectorAll('details')].map(d=>d.open)
    pulse.redraw()
    ;['allCap','prepCap'].forEach((id,i)=>{if($(id)&&fields[i]!=null)$(id).value=fields[i]})
    modal.querySelectorAll('details').forEach((el,i)=>el.open=!!details[i])
   }
   if(current.key==='panel/Ask Stride'&&child.key==='panel/Training coach')mobile.handle('chat')
   if(current.key==='panel/Quests')journey.page('0')
   if(current.key==='panel/Records'&&child.key.startsWith('record/'))journey.page('2')
  }
  const pose=$('poseDemo')
  if(pose?.dataset.run==='true')playGuide(pose.dataset.pose)
  if(modal.querySelector('.anatomy'))updatePlate()
  const id=s.focus?.dataset?.do
  const target=s.focus?.isConnected?s.focus:[...modal.querySelectorAll('[data-do]')].find(el=>el.dataset.do===id)
  position(target,frame.scroll)
  enterPanel(-1)
  return true
 }
 function attach(){
  modal.addEventListener?.('cancel',e=>{e.preventDefault();back()})
  modal.addEventListener?.('close',()=>{if(!modal.open)clear()})
  document.addEventListener('keydown',e=>{
   if(e.defaultPrevented||!modal.open||!e.altKey||e.key!=='ArrowLeft')return
   e.preventDefault();back()
  })
 }
 return {show,back,close,attach,begin,clear,get key(){return current?.key},get depth(){return stack.length}}
})()

const manual=(()=>{
 const items=[],categories=[]
 let section
 for(const row of `
Start here
Your first day|Today → Profile|Choose a name if you want one. Pick your goal, experience, time, location and equipment. Select the days you train and save the plan. On first setup you can also set a diet and a meal basket budget.|Open Recovery on Today, save a check-in, then look at the calendar and the workout overview. Tap any movement for instructions. Start the session when you are ready.|For a first food entry, open Fuel → Food diary. Choose a meal, tap Add, search for the food, check the unit and save the amount you ate.|Open Progress to see the saved session, quests and records. Before switching files or devices, export your existing backup.
Back, close and shortcuts|Any screen → ?|The bottom bar on phones and the navigation on larger screens open Today, Training, Fuel and Progress. Tap the centre plus for Shortcuts, a recipe search and the theme switch. Hold a tab for its shortcut.|Inside a detail screen, Back and × both go up one level. At the first panel × returns to the page. Escape and Alt + Left also go back. On a simple panel you can swipe right. Panels with editable fields use the buttons instead.|The question mark opens this guide. Search a word such as “pantry” or “rest”, then open a result. Back keeps your search. The guide never applies changes to your plan.|Swipe across the main pages to switch tabs. In a workout the session stays put. Use a screen’s Save, Apply or Finish action to commit edits before leaving. Back never undoes a completed save.
Move your data to a new build|Progress → Data|On the old copy, select Export full backup. The file captures active workout time at export. A restored session starts paused. Keep the downloaded JSON file somewhere private. You can keep the old app until you have checked the new one.|Open the new copy. Choose Restore your backup on the setup screen, or close setup. Go to Progress → Data → Restore a Stride backup and select that JSON. Check the session and meal counts, then confirm replacement.|Check History and the food diary after restoring. Different browsers, standalone file paths and the desktop launcher can have separate storage. Restore replaces the destination. Export its data first if it has anything you need.
Profile, appearance and accessibility|Profile → Your plan|Open Sets, rest & display to change set limits, rest, effort, week start or motion. Use the profile circle in the header or Training → Training preferences. Choose Balance, Strength or Stamina and set a maximum of one, two or three sets per exercise for generated training.|Set default rest in seconds, effort tracking and a Sunday or Monday calendar start. Changing the start day also regroups weekly quests. Save plan leaves an active session intact.|Choose Interface motion → Off to reduce animation. Stride also follows reduced motion on your device. Use + → Dark mode or Light mode to switch the theme. Vibration is optional in the check-in where supported.
Calendar and reminders|Today → Calendar|The selected day controls the session preview. Tap a date or the week arrows. A check indicates a saved session. On a logged day, Review session opens your actual sets. Multiple sessions appear together in Completed work. Use Today before starting another workout.|Use Schedule for a training plan. Use Reminders to choose an alert time for your selected days. In a browser, import the downloaded calendar file into your calendar. Manage those events in that calendar.|In the Android build, allow notifications and use Enable Android reminders or Turn off reminders. After changing training days, set your reminder again.
Training
Adaptive training and missed sessions|Training → Your program|Set Home, Gym, Calisthenics or Mixed and choose equipment you can actually use. Leaving equipment unchecked gives bodyweight choices. The generator also uses your goal, time, experience, recent work and saved exclusions.|Open Next seven days to check the schedule. Today → Why this session? explains movement choices and target changes. Estimates include working time, transitions and rest. Additional warm-ups or pauses can lengthen a session.|An unfinished training day can move forward to the next training day. Work does not double. A longer break can reduce the first session. Recent muscle load can reduce or replace work.|The generator checks up to six relevant past sessions. Comparable completed work and effort inform the next reps or seconds. Recovery-adjusted and partial sessions do not advance default targets. To remove custom scheduling, use Clear schedule overrides in your profile and save.
Daily check-in and recovery|Today → Recovery|Enter sleep, energy and soreness, review the age group and save. Reopen the check-in to correct today’s values. Open Last seven days to review entries. Clear today’s check-in removes only today’s entry. Sleep is entered in quarter-hour steps, so 7.5 means 7 hours 30 minutes.|A low-energy, high-soreness or shorter-sleep entry can reduce today’s generated workload. Pain or very low energy can show Rest suggested. This does not edit a session already underway.|These are log-based suggestions. Stride cannot diagnose symptoms. A quest can also be completed by marking intentional rest.
Exercise library and movement guides|Training → Exercise library|Search by name, muscle or equipment. Filter the list, tap a name, read the setup and movement cues, then open the step-by-step guide if available. Use Previous and Next to move between cues.|Some movements include an illustrative loop. Drag the slider to inspect any position. Play resumes there. Use 1× for half speed and ½× to return to normal speed. Equipment and variations can differ from the illustration. Check the written instructions for the selected exercise.|Use the star or Save favourite, then Favourites in the library. Create exercise lets you name a movement, choose a muscle and tracking type, and write a personal cue. Choose weight and reps, reps only, time or cardio as appropriate.|Inside a routine picker, the plus selects a movement. Tapping its name opens the guide. Back returns to the filtered list.
Muscle map, volume and gaps|Today or Progress → Muscle map|Choose 3D and drag to turn or tilt the model. Use the view controls to reset, turn to the back, or inspect the full, upper or lower body. Expand for more room. Front, Back and Both show the flat map.|Tap a muscle or its label to isolate it. Tap again to clear. Open related exercises to see options in the library.|Today highlights muscles in the selected session. Volume counts seven days of primary-muscle working sets. Peach is 1–7 and orange is 8 or more. Gaps highlights areas without a logged set in seven days.|Load weights recent work and logged effort more heavily. Its influence halves every two days. Warmer colours indicate more recent load. This is a visualization of training history, not a measurement of physical recovery.
Build a routine or use a template|Training → Routine|Give the routine a name. Add exercises, select them with the plus buttons and return to the editor. Use Up to reorder or remove a movement you do not want.|Tap each movement to set working sets, reps or seconds, rest, optional weight and progression. Add a form note if useful. Apply targets updates the draft. Save routine stores it under My routines.|For a superset, select the second exercise and choose Alternate sets with previous exercise when available. Recheck pairing after reordering.|You can also open a starter template, review the routines and load it. Open any saved routine to start, use the lighter option, edit, schedule or delete it. Deleting a routine leaves completed history in place.
Progression and lighter sessions|Training → My routines → Edit routine|Choose a movement and use Keep target for fixed targets. Linear progression can add a rep, five seconds or the configured weight step after qualifying work.|Double progression on a loaded movement adds reps up to three above the base, then advances weight and resets reps. Incomplete work can repeat the prior target. Apply targets, then save the routine.|Lighter session uses about 80% of the prescribed external weight or target. Generated workouts use their own adaptation rules. A saved personal milestone never automatically changes working weight.
Weekly schedule, rotation and quick picks|Training → Schedule|In Weekly, assign routines to selected weekdays or choose Recovery. Once a custom weekly schedule is active, blank slots become recovery days. Save the schedule.|Rotation follows the order of your chosen routines. A completed matching routine advances the rotation. A partial or manually logged workout does not. Open a saved routine to assign it to a specific date.|For a one-off workout, use Quick sessions. Preview a session before starting or assigning it. Quick pick lets you select from a shorter list. A session already in progress must be resumed or ended first.
Workout log
Log your first set|Today → Start workout|Review the current movement, suggested target and previous result. Use the minus and plus controls or type a value. For timed moves, Start countdown uses the seconds shown. Pausing the session freezes the countdown. Stop copies the elapsed time, Reset restores the starting time. Confirm your result with Log set. Reps are counts, weights are kilograms, timed moves use seconds, and cardio distance uses kilometres.|Choose the type and optional effort. Tap Log set once. Tap a logged set to correct its numbers, type or effort without restarting rest. Undo removes the set. Rest begins when more work remains. Skip ends the rest timer and the extra time control extends it.|Use Next exercise or select a movement in the session list. Paired movements can alternate automatically. Tap Undo beside an incorrect set, then log the corrected result.|When every set is complete, tap Finish. Check the recap for XP, new records, badges and quest progress. Open Progress → History to review the saved session.
Set types, RPE and RIR|Active session → Set type|Work is a regular set. A Warm-up adds a preparation set without consuming a working target. Warm-ups are excluded from records and working-set XP.|Drop is a follow-on set with no automatic rest. Rest-pause uses a short timer. These can count in work totals. Adaptive progression checks ordinary Work sets separately.|RPE is a 1–10 effort rating. RIR is how many more reps you estimate you could have done. Stride converts RIR to effort in history. Leave effort blank when unsure, or turn effort tracking off in your profile.
Adjust a live session|Active session → Options|Update rest for this movement, a note or the session date. Choose today or a past date and save. Add set and Remove set adjust the planned count. Logged sets must be undone before removing them.|Use Swap before logging the movement. If necessary undo its sets first. Filter the library, then choose a replacement. Use the permanent option only if you want a remembered swap. Profile → Clear remembered swaps removes those defaults.|Add exercise adds a movement to the current workout. Use the plate calculator for matching pairs. Enter total weight including the bar, bar weight and available plate sizes. Repeat a size for extra pairs. Read the result per side.
Pause, resume, finish or discard|Active session → End session|Pause stops the session clock. Stride remembers unfinished entries separately for each exercise through pauses, exercise changes and Save for later. Only Log set counts the entry. Swapping the exercise or discarding the session clears its unfinished entry. Resume before logging another set. Save for later keeps the active workout on this device. Resume workout on Today returns to it.|If you have logged working sets, Finish with logged sets saves the work you completed and removes empty movements. It can contribute to records and totals without advancing normal progression.|Confirming Discard workout removes the active session without adding a history entry or XP. Closing the End session panel just returns to the workout.
Meals and shopping
Find a recipe and set your pantry|Fuel → Plan a meal|Filter by meals, snacks, or your saved recipes. The 30-minute filter includes soaking time. Open a recipe and use Save recipe to add it to Saved. Tap again to remove it. Multi-part recipes list ingredient quantities for each dish.|Choose Budget to allow extra purchases or Pantry only to use food on hand. Set your total basket budget in rupees, servings, diet and preference for a lower bill, more protein or less time.|Open Edit pantry. Enter quantities in the units shown. Grains and pulses use dry weights. Save, then use Exclude ingredients to remove unwanted foods. Filters depend on the listed ingredients. Check labels and unlisted ingredients yourself.|Tap Find meals, filter the results or search from +. Open a recipe for the quantities, method, time, soaking and shopping estimate. Find a substitute lists alternatives.|Log one serving records one person’s portion. The optional pantry checkbox uses only available quantities. For a full household batch with leftovers, use Cook & log in Daily meals instead.
Plan today, a week or 30 days|Fuel → Daily meals|Set one budget for everyone across the whole period. For example, a seven-day plan for two people uses the entire amount you typed for both people together. Prep time is per dish and excludes soaking.|Select Plan today, 7 days or 30 days. Each day includes breakfast, lunch, dinner and a snack. The planner uses your food settings, pantry, recent choices, training dates and shared grocery packs.|Expand a day to see dishes and nutrients per person. Tap a dish for instructions. Save marks a favourite. Swap tries a different dish within the remaining budget. Use Earlier and Later to move through a 30-day menu.|Edit budget & replan replaces the menu. Logs and purchases remain. A failed search leaves the saved plan in place. If your diet or household size changes, rebuild the plan. The menu offers meal ideas and does not guarantee complete nutrition.
Personalized plans|Fuel → Daily meals → Meal preferences|Personal day, week and month give more weight to the last 28 days of meal choices and your pantry. You can start with little history. The ordinary offline planner also works without an account.|AI meal planning is coming soon. For now, Stride uses your saved preferences, available ingredients and budget to suggest recipes.
Three meals or one weekly dish|Fuel → Plan three meals|This option finds three dishes sharing one basket. Swipe between combinations or tap Different meals. Save a combination to make Saved meals available. Drag a meal handle or tap it to exchange slots.|Open a saved dish to inspect the recipe. Clear saved meals removes the combination. Diet changes can make an older combination unavailable.|Use Weekly dish for one planned recipe per day over a week. Review quantities and pack costs, swap a day as needed and check leftovers. Use Daily meals for four ideas per day.
Read a basket and compare prices|Fuel → Prices or Compare groceries|Basket costs subtract pantry stock, combine shared ingredients, then round up to whole packs. Buying half a pack’s contents can still require paying for a full pack. Reference prices are estimates. Delivery, handling and extra ingredients can change your actual bill.|Live store prices are coming soon. Open a product at your store, check its pack size and enter the matching price. Stride compares your entries and reference prices. Delivery charges are extra.
Record a purchase and track the budget|Fuel → Daily meals → Shopping list|The total combines recorded purchases within the period and packs still needed. Split stores shows a possible alternative before separate delivery fees. Check which estimate the menu actually uses.|After shopping, tap Record groceries bought. Adjust the number of packs and actual price per pack. Set skipped items to zero. Save purchase adds the confirmed quantities and records the cost. Planning by itself never fills the pantry.|Use Purchases to review or undo a receipt. If the required stock is gone, undo the related meal logs first. Replanning can still include spending already recorded for those dates.
Cook, save leftovers and undo|Fuel → Daily meals → Cook & log|Open today’s dish or a past planned dish. Cook & log requires enough pantry stock for the whole household. Update missing quantities or record a purchase first.|Choose how many extra portions to keep. Confirm & log deducts the full batch and logs one personal serving. Other portions count as served to others unless you reserve them.|Under Cooked leftovers, Log one adds one portion to your diary without deducting stock again. Leftover counts do not track spoilage or establish freshness.|To reverse a batch, undo its leftover servings first, then the cooking log. Pantry quantities you corrected by hand take precedence when undoing. Avoid logging the same serving through both the diary and planner.
Food diary
Log food, water and corrections|Fuel → Food diary|Select a date using the arrows or date field. Under Breakfast, Lunch, Dinner or Snacks, choose Add. Repeat meal lets you copy selected foods from an earlier day. Matching portions are unchecked. Undo reverses the copy or restores a deleted diary food. Repeating a meal leaves water and pantry stock alone. Pick a recently logged amount or search by food or recipe name. Select a result, set the meal and amount in the stated unit, review the preview and save.|In Fuel, +250 ml adds water to today and Undo reverses the last tap. In the diary, tap +250 ml or Edit to set the day’s total in millilitres. Enter zero to clear it. The value is the full total for that date.|Tap a food entry to edit its portion or delete it. A linked Kitchen serving has separate controls to assign a meal or undo the log. In the kitchen log, swipe left or use Undo to remove a serving. Kitchen logs already contribute to your totals.
Quick log and custom recipes|Food diary → Add|Choose Quick log. Try “2 rotis, 1 katori dal, 150 g curd”. Separate foods with commas. Rice and dal here mean cooked portions. Household measures are estimates. Review the amounts before saving the batch.|For a missing food, choose Custom food. Copy the name, unit, label amount, energy, protein, carbs and fat for that amount. Add known micronutrients and leave missing values empty. Save and choose the portion you actually used.|To reuse a meal, first log the ingredients together in one meal group. Choose Save a meal as a recipe, pick the group and enter the number of servings the batch makes. Search for the saved recipe on future days. Avoid logging the recipe again on top of those original ingredients.
Nutrients, week view and targets|Food diary → Nutrients|Review energy, protein, carbs, fat, fibre, calcium, iron, potassium, sodium, vitamin C, magnesium and vitamin B12. Tap a nutrient for the food-by-food breakdown.|An asterisk means some food values are missing. Unknown means the value is unavailable. Added oils, salt and other extras affect totals only when included in an entry.|Choose 7 days and select a nutrient. The period ends on the selected date. Averages use days with values. Missing meals can make a logged total lower than what you ate.|Use Targets to add or edit optional goals in the listed units. A blank field removes that target when saved. Youth and unspecified profiles hide calorie goals. The diary is a log, not a diagnosis.
Barcode, online lookup and food photos|Food diary → Add → Barcode & USDA|Enter the product barcode or use an image when barcode detection is supported. Check the digits before lookup. Packaged food data comes from Open Food Facts. Search by name for USDA FoodData Central results.|These lookups need internet access and can be rate-limited. Confirm the product, units and portion against the label. When offline, use the built-in foods or enter a custom food.|The Android Food photo option suggests labels for a selected image. Choose the right food and enter the amount yourself. A photo cannot measure portion size.
Import Indian foods or a CSV|Food diary → Add → Import Indian foods or CSV|Use a locally obtained Indian Nutrient Databank workbook or a UTF-8 CSV with a header. Select the recipe worksheet and header row when importing XLSX. Use values per 100 g only.|Map the food name, energy in kcal, protein, carbs and fat in grams to different columns. Check every optional nutrient’s unit. Leave unknown columns unmapped. Up to 3,000 valid foods can be imported.|Replace food list overwrites the local imported list. Keep your source file. Search the diary after import. Existing diary entries keep their recorded values. Imported foods do not automatically become shopping recipes. Clear imported list removes the searchable import.
Coach and progress
Ask Stride and change a plan|Today → Ask Stride|Use short English questions. Try “Why this workout?”, “How much water today?” or “Why lunch?”. With a saved menu, follow up with “Swap it” or ask “Swap tomorrow’s dinner”.|Try “Use 20 minute workouts”, “Make today’s workout easier”, “Avoid push-ups”, “Exclude peanuts” or “Plan 7 days for ₹2500”. Read the preview. Apply change saves it. Cancel leaves the plan alone. A changed session, price or record can require a fresh preview.|My preferences shows saved settings. Use “Allow push-ups” or “Allow peanuts” to reverse exclusions. Generated workout filters do not rewrite custom routines. Undo last change works while the underlying data is unchanged and the chat still has the previous state.|Ask Stride uses offline rules. The AI coach is coming soon. Chat clears on reload. Your saved changes remain. See Workout details to review your session and workload.
Review your week and month|Progress → Week or Month|Week compares the latest seven days including today with the seven before. It shows distinct training days, time, work sets, partial sessions, food logging, check-ins and water logging. Logged protein averages use days with values.|Ask “last week” for the preceding period. Week is a rolling review. Weekly quests instead follow your calendar start day.|Use Month for the monthly report and the arrows for earlier months. Training → Training review focuses on your exercise patterns and recent load. Low totals can reflect missing entries. Correct the original logs to update reports.
Quests, stars, ranks and badges|Today → Daily quests|Earn one star in each daily category by checking in, logging food, and training or marking a rest day. Repeat entries in a category on the same day do not add extra stars. Undo rest day reverses that marker without changing your schedule.|Each category earns three bonus stars when recorded on three different days in a calendar week. Progress → Quests → Achievements shows twelve badges. Choose Feature on an earned badge to display it on Progress.|XP is separate. Finishing a workout earns five XP per working set. Levels advance through ranks E, D, C, B, A and S. Rank milestones shows thresholds. The streak follows your schedule, including rest days. Editing or removing logs can change earned progress.
Use the five skill trees|Progress → Skills|Choose Push, Pull, Legs, Core or Cardio. Tap a milestone to see the days and sets remaining. A logged working set starts a path. Practice requires three training days and Volume requires ten sets.|Both branches lead to Foundation at six days and twenty sets. A crest takes twelve days and forty sets. The milestones accumulate across sessions. They track activity, not form or mastery.|Each exercise counts toward one estimated primary group. Warm-ups and recovery sessions do not count. An unclassified exercise can still have a personal record. Open a movement below the tree for its guide.
Personal records and goals|Progress → Records|A first result establishes a baseline. Only a higher value earns a new best. Ties keep the earliest date. Unloaded reps, external weight, timed seconds and cardio distance are separate records.|Choose an exercise result. Review the best by day and previous highs. Enter your own goal in its displayed unit and tap Save goal. A goal changes tracking only. You can edit or remove it and keep up to 30 goals.|Completed sets in saved partial sessions count. Warm-ups, future dates and recovery sessions do not. Correcting a log recalculates records. If the source log disappears, a goal can wait for a new entry or be removed.
Activity, long-term trends and body weight|Progress → Trends|In Activity, use the arrows to change months and tap a date for its sessions. Orange days show the number of working sets. Tap 52 weeks for the full year. In History, search by workout name, exercise or date when you have more than four sessions.|In Trends choose 12 weeks or 12 months, then Days, Sets, Kg or Time. Tap a bar for the date range and full breakdown. The current period may be incomplete. Days count distinct training dates. Weight lifted means external kg multiplied by reps. Missing durations add zero.|Activity shows 52 weeks. Tap a day to open its workouts. Darker orange represents more working sets. Exercise trends shows five recent movements. Use View all to search logged movements by exercise, muscle or equipment. Choose a movement and switch measures. Drag across a line chart or use the arrow keys to see the date and value of each entry. The line shows the latest 30 entries in order. Estimated 1RM uses working sets up to 12 reps. It is an estimate, not a suggested lift.|Body weight is optional. Choose Log weight or Update, set the date and kilograms, and save. Tap an entry or choose its date to load the saved value. Updating it replaces that date only. Use Remove for an incorrect entry or export weight history from Data.
Correct history or log a past workout|Progress → History|Open a session and tap Correct on the movement. Fix reps, weight, seconds or distance where applicable. Save corrections, then check the record again. Use Update date to move a session to its actual date.|Use Save as routine to copy the working sets. To delete a session, open it, choose Delete session and review the confirmation. Use Keep session to cancel. Deletion removes those sets and XP. For a missing workout, choose Log past workout, choose an earlier date and routine, enter the completed sets and finish. Complete or discard any active session first.|Past manual sessions have no recorded timer duration. Log entries only once. Earlier workouts can change future targets, activity, quest counts and records.
Data and troubleshooting
Backups, exports and CSV import|Progress → Data|Export full backup creates a JSON copy of your profile, workouts, meal settings and logs. Keep it private. If another window changes your device data, export your current copy before reloading the newer save. Restore a Stride backup replaces local data after review. Keep a separate copy before importing.|Export workouts and Export weight create CSV files for spreadsheets. A CSV is not a full app backup. Import workouts accepts supported English columns from Stride, Strong, Hevy and FitNotes. Use a file under 3 MB, select the weight unit and review the preview before confirming.|If an import fails, check the date format, header and units. Use the food diary importer for nutrition files. Keep the original food import separately from your JSON backup. Unmatched exercise names can become custom, unclassified movements. Review the unit and skipped rows before importing.
Cloud account and sync|Progress → Sync|Use the cloud in the header to sign in. Confirm a new email before signing in with a password of at least 12 characters. Only sign in on a trusted device with your own data.|Signing in starts sync to Supabase. The first save includes your profile, measurements, workouts, active sets, check-ins, diary, imported foods, pantry, plans and settings. A copy stays on the device. After a reload or expiry, sign in again.|Pending means a save is waiting. Offline edits retry when connected. While open, the app checks for updates every 30 seconds. Remote changes wait during workouts and editing.|When two versions differ, use Compare changes. Export your device copy first. Keep device version replaces your account copy. Keep cloud version replaces this device’s data, including any unfinished session. These actions require confirmation.|Pause sync to use manual backups. Signing out leaves local data on the device. Avoid switching accounts with personal information on screen.
Privacy, Health Connect and erasing data|Progress → Privacy|A local copy stays on your device. Sign in to sync your records with Supabase. Local diagnostics lists up to ten recent error categories. Clear diagnostics clears that list without erasing workouts. Export before clearing site data, changing app copies or uninstalling. Use Clear conversation in Ask Stride to remove the current chat.|The Android build can request steps, exercise time and recent sleep through Health Connect on supported Android 14+ devices. Permissions are optional. Use Today → Health to request readings. Copy sleep into a check-in and save if you want to retain it.|Erase this device and Delete cloud account are separate actions. Export what you need first. Review the confirmation screen and type DELETE only if you intend to proceed. Cloud deletion can require a recent sign-in. Neither action removes previously exported files.
What works offline and common fixes|Any screen → ?|The standalone HTML includes workouts, local planning, diary entries, quests, charts and this guide. Save the file and open it in a regular browser with storage enabled. A preview window may limit storage, downloads or model access.|For the Windows version extract the whole source ZIP. With Node.js 20 or newer installed, run Start-Stride.cmd and keep its terminal open. The optional desktop model must already be installed. The HTML is not an Android installer.|If a menu has no matches, check Pantry only, available quantities, diet, exclusions, prep time, servings and the total budget. Try a shorter period. If prices are unavailable, use a store link and enter the current pack price yourself.|If a screen looks empty after moving files, open the previous copy and export its JSON backup. If a session will not finish, check remaining sets or use Finish with logged sets. If changes cannot be saved, export your data before clearing any storage.
`.trim().split('\n')){
  const [title,path,...steps]=row.split('|')
  if(!path){section=title;categories.push(title);continue}
  items.push({title,path,section,steps,id:items.length,body:(section+' '+row).toLowerCase()})
 }
 const question='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="9.4"/><path d="M9 9a3 3 0 1 1 5 2.3c-1.5 1.2-2 1.4-2 2.8M12 17v.1"/></svg>'
 const iconButton=()=>B('help',question,'helpQuestion','How to use me')
 const entry=()=>B('help',question+'How to use me'+icon('chevron'),'helpEntry')
 const link=(r,featured=false)=>B('help:read:'+r.id,'<span><b>'+esc(r.title)+'</b><small>'+esc(r.path)+'</small></span>'+icon('chevron'),featured?'helpRow helpLead':'helpRow')
 const aliases={pr:'records',backup:'backup',backups:'backup',macro:'nutrient',macros:'nutrient',protein:'protein',reminder:'reminder',price:'price',cost:'price',groceries:'grocery',money:'budget',ai:'ai',steps:'steps',sets:'set',calorie:'calorie',import:'import',sync:'sync',muscles:'muscle',xp:'xp',history:'history',streak:'streak',undo:'undo',rank:'rank',gym:'gym',theme:'theme',export:'export',exercise:'exercise',android:'android',rest:'rest',navigation:'back',diet:'diet',warmup:'warm-up',quit:'discard',stop:'pause',excel:'xlsx',water:'water',password:'password',delete:'delet',remove:'remove',recipes:'recipe',stats:'trends',dark:'dark',dietitian:'meal',injury:'recovery'}
 const suggest=()=>{
  const title=modal.open?$('panelHeading')?.textContent||'':''
  const hints=[
   [/your plan|make stride yours/i,3],[/shortcuts/i,1],[/next seven|training review/i,5],[/check-in|rest suggested|seven days/i,6],[/anatomy|reading the map/i,8],[/exercise library|choose exercises|movement guides|new exercise/i,7],
   [/routine editor|remove routine/i,9],[/weekly plan|custom session/i,11],[/session options|plate calculator|swap exercise|replace exercise/i,14],[/session complete/i,32],[/end session/i,15],[/pantry|exclude ingredients|swap this recipe/i,16],[/daily meals/i,17],[/three meals|saved meals|your week/i,19],[/compare groceries|pack prices|local prices/i,20],[/purchases|record groceries/i,21],[/cook & log|kitchen serving/i,22],
   [/food diary|water|breakfast|lunch|dinner|snacks|log food/i,23],[/custom food|quick log|save recipe/i,24],[/food lookup|food photo/i,26],[/food database/i,27],[/ask stride|training coach/i,28],[/monthly report/i,29],[/quests|achievements/i,30],[/skills/i,31],[/records/i,32],[/trends|body weight/i,33],[/past workout/i,34],[/your data|restore backup|review import|import training/i,35],[/stride account|cloud backup|compare changes/i,36],[/privacy|health connect|erase this device/i,37],[/reminders/i,4]
  ]
  if(modal.open&&modal.querySelector?.('#fdTrend,#tg1,[data-do^="diary:source:"]'))return 25
  if(modal.open&&modal.querySelector?.('[data-do^="measure:"]'))return 33
  if(modal.open&&modal.querySelector?.('#coachReply'))return 28
  if(panels.key?.startsWith('guide/')||panels.key?.startsWith('steps/'))return 7
  if(modal.open&&modal.querySelector?.('#correctDate,#correctRep0'))return 34
  if(modal.open&&modal.querySelector?.('#setCount'))return 10
  if(modal.open&&modal.querySelector?.('[data-do^="logmeal:"]'))return 16
  if(modal.open&&modal.querySelector?.('#once'))return 11
  return hints.find(([p])=>p.test(title))?.[1]??({Active:12,Today:0,Training:9,Progress:30,Fuel:17}[tab]??0)
 }
 const words=q=>q.toLowerCase().replace(/[^a-z0-9₹]+/g,' ').split(' ').filter(v=>v&&!/^(how|to|do|i|a|my|can|the|what|is|of|for|on|in|me|and)$/.test(v)).map(v=>Object.hasOwn(aliases,v)?aliases[v]:v)
 function search(q,c=-1){
  const terms=words(q)
  return items.filter(t=>(c<0||t.section===categories[c])&&terms.every(v=>t.body.includes(v))).sort((a,b)=>terms.filter(v=>b.title.toLowerCase().includes(v)).length-terms.filter(v=>a.title.toLowerCase().includes(v)).length)
 }
 function list(){
  const el=$('manualSearch'),out=$('manualList')
  if(!el||!out)return
  const category=Number(el.dataset.filter),q=el.value.trim(),all=search(q,category)
  const sections=categories.map(cat=>[cat,all.filter(a=>a.section===cat)]).filter(([,a])=>a.length)
  const lead=q||category>=0?'':'<div class="helpHint">For this screen</div>'+link(items[+el.dataset.lead],true)
  $('manualCount').textContent=all.length+' '+(all.length===1?'guide':'guides')
  out.innerHTML=lead+(all.length?(q?all.map(t=>link(t)).join(''):sections.map(([name,rows])=>'<h3>'+esc(name)+'</h3>'+rows.map(t=>link(t)).join('')).join('')):'<p>No results. Try a shorter term or clear the filter.</p>'+B('help:clear','Show all guides','secondary'))
 }
 function show(action,n){
  if(action==='read'){
   const t=items[+n]
   if(!t)return
   openBox('How to use me','<article class="helpArticle"><div class="helpHint">'+esc(t.section)+'</div><h3>'+esc(t.title)+'</h3><p class="helpPath">'+esc(t.path)+'</p><ol>'+t.steps.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ol>'+B('panelBack','Back to guides','secondary')+'</article>','manual/read')
   return
  }
  if(action==='clear'){
   $('manualSearch').value='';$('manualSearch').dataset.filter='-1';$('manualFilter').value='-1';list();$('manualSearch').focus();return
  }
  const lead=suggest()
  openBox('How to use me','<section class="helpIndex"><div class="helpControls"><input type="search" autocomplete="off" id="manualSearch" data-lead="'+lead+'" data-filter="-1" aria-label="Search all guides" placeholder="Search workouts, meals, backups…"><div class="between"><select id="manualFilter" aria-label="Filter by section"><option value="-1">All sections</option>'+categories.map((s,i)=>'<option value="'+i+'">'+esc(s)+'</option>').join('')+'</select><small id="manualCount" aria-live="polite"></small></div></div><div id="manualList"></div></section>','manual/index')
  if(modal.querySelector?.('#manualSearch'))list()
 }
 document.addEventListener('input',e=>{if(e.target.id==='manualSearch')list()})
 document.addEventListener('change',e=>{if(e.target.id==='manualFilter'){$('manualSearch').dataset.filter=e.target.value;list()}})
 return {show,entry,iconButton,items,search}
})()

