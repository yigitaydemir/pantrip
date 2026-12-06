# Design decisions

Decisions in the prototype that go beyond or differ from `CLAUDE.md`, grouped by screen, each with the reason.
Updated at the end of every milestone. "(M1)" etc. marks the milestone in which a decision was made.

## Project 3 redesign

The priorities come from the four main Project 2 sessions and the redesign proposals in Tables 24 and 25. The two pilots informed the test procedure. In the main sessions, T1 was completed by 3 of 4 participants, T2 and T4 by 4 of 4, and T3 by 2 of 4. Several successful attempts required detours. The changes below describe the prototype. A follow-up usability study would be needed to measure their effect on completion or satisfaction.

| Project 2 observation | Project 3 change and rationale |
| --- | --- |
| **UT1 and UT10.** A participant added `yogurt` as a duplicate, and another asked what the star meant. | Put the words **Use first** beside the pantry star. Both ingredient search and the add sheet recognise `yogurt` as `yoghurt`. Older browser data combines the two entries while retaining both pantry flags. This resolves the recorded failure at either entry point. |
| **UT2 and UT3.** T3 had two failed attempts. One participant shared from the wrong dish. The other selected the wrong recipient. | Add direct dish search on Home and Dishes, covering the sample catalogue independently of Tonight's filters. Show the recipient's role beside their name in both the picker and preview. **Change recipient** keeps the chosen items. This lets users verify the dish, list and recipient before simulating the send. |
| **UT4 and UT7.** One participant needed help getting back after a detour and initially looked in the wrong place for the pantry. | Back from a dish opened on Home returns to Home. Back from household settings opened during meal planning returns to the originating screen. Secondary screens with a different Back destination also expose Home. **Open pantry** makes the pantry reachable directly from the Use soon section. |
| **UT5 and UT6.** Three participants were unsure whether dislikes applied, and two looked in the wrong place to edit them. | Show the selected household's applied dislikes on Tonight and its recommendations. Provide **Edit dislikes** at both points. After saving, show feedback next to the member and keep the saved choices visible on their row. This connects the setting to the recommendation labels and shows that it persisted. The **30 min** label also matches the inclusive time limit used in T2. |
| **UT8 and UT9.** All four participants tapped **See recipe**. One participant asked for better guidance after successfully swapping an ingredient. | Replace the recipe placeholder with short cooking steps for the eight sample dishes. The recipe shows any chosen substitutions, and the swap sheet explains what choosing an ingredient does. This completes the workflow from choosing a dish to deciding how to cook it. Meat and poultry temperatures follow [FoodSafety.gov](https://www.foodsafety.gov/food-safety-charts/safe-minimum-internal-temperatures). |

Turkish localisation and broader work on text size and catalogue layout are follow-up items. The tests surfaced those needs in a small sample, and they would benefit from testing with less confident phone users. Preference-save feedback now appears beside the action that caused it. WhatsApp sharing, reminders and online ordering remain prototype features. Recipe instructions are short previews for the sample dishes, and the pantry still uses seeded data. Record team contributions from work each member actually performed.

### Visual design and nutrition

- Cream surfaces and deep green actions give the app a warmer palette. Terracotta marks nutrition, and the existing status text and icons explain readiness, missing items and household dislikes alongside colour.
- Dish search and the recommendations show estimated calories per serving. Dish detail adds protein, fibre and the ingredient weights used for the four-serving batch. Estimates cover the complete sample recipe and recalculate when a valid substitute is selected. The displayed amounts are measured before cooking. The calculations scale representative values by ingredient weight and divide the totals by the serving count. Actual values vary with the ingredient and portion. [USDA FoodData Central SR Legacy](https://fdc.nal.usda.gov/download-datasets/) · [Pepper paste package values](https://www.kolisiyle.com/oncu-tatli-biber-salcasi--4-3-kg-en-az-yuzde28-briks-1647)
- Built-in ImageGen produced the two square food-photo sheets in `public/dish-photos`. The interface shows one quadrant for each dish.

<details>
<summary>ImageGen prompts</summary>

**Menu A.** Use case: photorealistic-natural. Asset: one exact 2x2 square contact sheet for Pantrip, four independent editorial food photographs. Fill the entire image with four exactly equal square quadrants, meeting precisely at center; no gaps, collage overlaps, dividers, borders, lettering or watermarks. Each dish stays wholly centered within its own quadrant, visible when used as either a square thumbnail or a wide crop of the middle 55%. Top left: Turkish menemen, softly scrambled eggs with tomato and green sweet pepper in a dark skillet. Top right: chicken sauté, golden bite-size chicken cubes in a thick rust-red tomato and onion sauce, small dollop of white yoghurt and bread at the side. Bottom left: baked stuffed courgette halves filled with rice, chopped tomato and onion on a ceramic plate. Bottom right: red lentil soup, a rustic bowl of smooth warm orange soup with a modest sprinkling of red pepper flakes. Consistent 45-degree overhead camera, close crop, soft daylight, subtle shadows, real home cooking texture, clean tables in pale cream or natural warm stone tones. Keep each dish clearly recognizable, generous open margin inside each cell, no other dishes, no text.

**Menu B.** Use case: photorealistic-natural. Asset: one exact 2x2 square contact sheet for Pantrip, four independent editorial food photographs. Fill the image with four exactly equal square quadrants meeting at center; no gaps, collage overlaps, dividers, borders, lettering or watermark. Each dish stays centered in its own quadrant and visible in the middle 55% for a wide crop. Top left: a golden potato omelette with tender diced potatoes, egg and small crumble of white cheese on a ceramic plate. Top right: Turkish pasta with garlic yoghurt, penne lightly coated in white yoghurt in a light bowl. Bottom left: Turkish köfte with rice, browned small oval ground-meat patties and a mound of white rice on a cream plate. Bottom right: rich pepper-paste bean stew with tender white beans in deep tomato-red sauce, spooned into a rustic shallow bowl with a tiny side of rice. Consistent 45-degree overhead camera, home-cooked realistic texture, warm pale stone surfaces and soft natural daylight. Generous margin inside each quarter. No people, packaging, logos or text.

</details>

## Whole app
- **Saved progress is loaded before anything is shown** (M0). The app never flashes the seed data for a moment before the participant's saved state appears.
- **Sheets, dialogs and the Pantry search reset when the participant leaves a screen** (M0, M1). Next.js keeps visited screens alive in the background, so without this a sheet or search could still be open when the participant comes back.
- **Toasts and the "Under development" dialog are not saved** (M0). They are feedback rather than data, so they live outside the saved app state.
- **Back arrows always go to the same parent screen** (M0): Dish detail → Dishes → Tonight → Home, and My household → Home. This keeps behaviour predictable however the participant got to the screen.

## Seed data
- **Oil and salt added to Menemen and Potato omelette, oil to Chicken sauté; Stuffed courgette needs the oven, all other dishes the stove** (M1, also in `CLAUDE.md`). Without this, the "Always at home" and kitchen equipment settings on F7 would have no visible effect on the dish list. None of the four tasks changes.
- **Ingredient catalogue of 40 items in six categories** (M0). Milk is included so the seed shopping list item has a matching ingredient.

## F1 Home
- **Visible "Household" label next to the gear icon; both form one button** (M2). In the cognitive walkthrough, one participant first looked for the household settings elsewhere.
- **Each "Use soon" item has the star toggle, so it can be unstarred on Home** (M1). This makes the "use first" star behave the same on F1 and F2 (I5).
- **"Use soon" is sorted alphabetically** (M1). The order stays stable whatever order items were starred in.

## F2 Pantry
- **"+ Add ingredient" sits in the header, not below the list** (M1). With 15 or more items, a button below the list would be off screen.
- **The pantry list is alphabetical; a newly added item is outlined and scrolled into view** (M1). The participant can see straight away where the new item went.
- **Search covers all categories, and the category chips are hidden while searching** (M1). A forgotten category filter can't hide the item being searched for.
- **Search results come in two groups, "In your pantry" and "Not in your pantry yet" (with Add buttons). Items already in the pantry are never offered for adding** (M1). This makes duplicates impossible (I2).
- **Only one "Already in your pantry" card per search: the exact name, or the only item containing the typed text** (M1). Broad searches such as "pe" would otherwise show many highlighted cards.
- **Picking an item that is already in the pantry from the "+ Add ingredient" sheet closes the sheet and highlights the existing item with "Already in your pantry"** (M1). The I2 feedback is then the same as for searching.
- **Custom ingredients: when the typed text is not exactly a known ingredient, "Add '<text>'" adds it in an "Other" category; pressing Enter does the same** (M2). Participants may type names such as "chicken breast" that are not in the catalogue.
- **Suggestions also match on word beginnings, so "chicken breast" suggests Chicken and "tomato" suggests Fresh tomatoes** (M2). Participants still see the closest known ingredient.
- **Names are compared ignoring letter case and extra spaces, so "Chicken Breast" finds the existing "Chicken breast"** (M2). The no-duplicate rule (I2) also covers custom items.
- **The "Other" category chip only appears once the pantry has custom items** (M2). The chip row matches the paper prototype until it is needed.
- **Tapping a row opens its sheet; choosing an action closes the sheet and shows a toast** (M1). Each action gives one clear result.

## F3 Tonight
- **No time chip is selected at the start, which shows all dishes ("Any time"). Tapping the selected chip again unselects it** (M2, also in `CLAUDE.md`). In T2, participants have to choose "< 30 min" themselves.
- **All four household members are selected at the start** (M2). This matches the T2 scenario and the paper prototype.
- **"Show dishes" is disabled when nobody is selected, with the message "Select at least one person"** (M2). An empty selection cannot give meaningful suggestions.
- **Selecting people, a time or "No prep" shows no toast** (M2). The change is visible immediately on the button itself, and toasts on every tap would be noise. This is an exception to "every action that changes data shows a toast".
- **Choices are saved, so they survive going back from F4 and reloading the page** (M2). Participants don't lose their selection when they go back to change one thing.
- **The heading "How much time do you have?" is added above the time chips** (M2). The chips needed a label.

## F4 Dishes
- **The summary line is a link to F3 with a "Change" label** (M2). Participants can adjust their choices directly from the result.
- **Dishes in the same group with the same number of missing items are ordered by cooking time, quickest first** (M2). `CLAUDE.md` does not define a tie-break, and quicker dishes suit a weeknight dinner.
- **Several dislikes are combined, e.g. "Ayşe and Ahmet won't eat"** (M2). A dish card then needs only one red label.
- **Dishes that need thawing or soaking show "Needs prep" when "No prep" is not ticked** (M2). This explains what the "No prep" option hides.
- **Dishes needing kitchen equipment that is unticked on F7 are hidden** (M2, also in `CLAUDE.md`). This follows the M4 requirement in `MILESTONES.md`.
- **"Uses: … ★" also counts an ingredient used through a swap** (M2). The star means the same thing everywhere (I5).
- **If no dish matches, an empty state offers "Change choices"** (M2). The participant is never stuck on an empty screen.

## F5 Dish detail
- **The same Ready / missing / won't eat labels and "Uses: … ★" as on F4 are shown under the dish name** (M2). The participant can confirm that the opened dish is the one they chose.
- **Basic ingredients (oil, salt) show a tick and "Always at home"** (M2). This explains why they never count as missing.
- **Dishes that need thawing or soaking show what is needed, e.g. "Mince is frozen and needs thawing"** (M2). This gives the reason behind "Needs prep".
- **"Add all missing to list (N)" and "See recipe" stay pinned at the bottom of the screen** (M2). The main action stays visible without scrolling.
- **"Add all missing to list" is hidden when nothing is missing** (M2). There is nothing to add.
- **The number in "Add all missing to list (N)" counts only items that are still missing and not on the list yet. When that is zero, the button reads "All missing items are on your list", is disabled, and has a "View list" link below** (M3). The button shows exactly what a tap will do and can never add something twice.
- **An item counts as "on the list" even when it is ticked as bought** (M3). Ticking does not add the item to the pantry (see F8), so this keeps the rule simple.
- **Choosing a substitute in the swap sheet closes it and shows "Swapped: Tomato paste → Fresh tomatoes"; "Keep as missing" closes it with a toast too** (M3). Every choice in the sheet gives visible feedback.
- **The swapped row reads "Tomato paste → Fresh tomatoes" with a tick, and "Undo swap" sits on the line below** (M3). The swap stays readable on a phone-width screen.
- **The swap sheet marks a substitute that is starred in the pantry with "★ use first"** (M3). It points the participant towards items that should be used soon (I5).
- **Swaps are saved per dish, so the count on F4 and F5 stays updated after going back and after a reload** (M3). This is required for I3 and T3.

## F7 My household
- **One save model: kitchen equipment and "Always at home" checkboxes apply immediately, each with a toast that states the effect (e.g. "Oven unticked – dishes that need an oven are hidden", "Oil unticked – oil will count as missing"). The page-level Save button from the paper prototype is removed** (M4). Dislikes are saved in the member sheet, so a second Save on the page would mean two save models. Immediate feedback follows the walkthrough finding I1.
- **Each member row shows "won't eat: courgette" in red, or "No dislikes"** (M4). The household's preferences are visible without opening each member.
- **The member sheet only applies changes when "Save" is tapped. Closing it with unsaved changes (backdrop, close button, Escape or the phone's back gesture) asks "Save changes?" with "Save" and "Discard"; tapping outside that dialog returns to the sheet** (M4). Changes are never lost or applied by accident.
- **With no unsaved changes, the back gesture closes the member sheet and stays on F7; the next back gesture leaves the page** (M4). This matches how sheets behave in phone apps.
- **"+ Add" opens a text field plus suggestion chips (spicy, courgette, mushroom, fish, onion, garlic). Free text is allowed and stored in lower case; suggestions already chosen are hidden** (M4). Participants can add their own words without creating duplicates.
- **The save toast names only the newly added dislikes: "Saved. Spicy dishes will show 'Ahmet won't eat'.", or "Saved. Dishes with spicy or mushroom will show 'Ahmet won't eat'." for several. When dislikes are only removed it says "… will no longer show …"; with no changes it says "No changes to save"** (M4). The toast stays short and states the effect (I1).
- **A dislike affects F4 only for members selected on F3** (M4). This follows the rule in `CLAUDE.md`. With Ahmet unselected, Spicy lentil soup shows "Everyone eats".

## F8 Shopping list
- **Ticking an item only marks it as bought on the list (struck through), with a toast. It is not added to the pantry** (M3). This keeps the prototype simple; moving bought items into the pantry is not part of any task.
- **The list has one entry per ingredient. If a second dish needs an item that is already listed, that dish is added to the same entry, e.g. "Bread – Chicken sauté, Köfte with rice"** (M3). The same name never appears twice, while each dish's items can still be shared separately.
- **The dish name is shown under the item in small text, not in brackets** (M3). This is easier to read in a checkbox row; the shared message still uses "Bread (Chicken sauté)".
- **An empty list shows a short explanation of how to add items** (M3). This was planned for M5 but was needed with the new list.

## Sharing the list (I4)
- **Sharing runs as three steps in one sheet ("Share · step 1 of 3"), with a back arrow** (M3). Participants can see how far along they are and can correct a choice.
- **Step 1 lists one "Only items for <dish>" option per dish on the list, then "Whole list". Each option shows the items it will send** (M3). Participants can see the result before choosing.
- **Items ticked as bought are not shared; when nothing is left to buy, "Share…" is disabled with "Nothing left to buy right now"** (M3). Sending items that were already bought would be confusing.
- **Recipients are the household members except "Me", shown with their role ("Partner")** (M3). You don't send the list to yourself.
- **The preview reads "Sending to Ahmet via WhatsApp" above a neutral chat bubble ("Shopping list for Chicken sauté: • Bread"), with the note "This is a prototype: nothing is really sent." No WhatsApp logo or colours** (M3). The message looks realistic without copying another app's branding.
- **After Send, the sheet closes, a "Sent to Ahmet" toast appears, and the share is written to the facilitator event log with the option, recipient and items** (M3). The facilitator can check afterwards exactly what was shared.

## Facilitator tools
- **"Reset everything" clears the event log; the T1–T4 start states keep it** (M0). The facilitator can still review the whole session after moving to the next task.
- **"Reset everything" and "Clear log" ask for confirmation first, and the dialog suggests copying the log beforehand. The start states apply straight away** (M5). Losing a session log by accident can't be undone; a start state is routine between tasks.
- **Every button on the facilitator page leaves it with `replace`, so it disappears from the browser history and a participant's back gesture can never reach it. A "Back to the app without changes" button is included** (M5). The page must never be shown to a participant.
- **The page is not linked from any participant screen. Its HTML is cached only as an empty shell; everything on it is read from the phone's own storage when it opens** (M5). Nothing from one session can be served to anyone else.
- **Each log entry records the clock time, the screen (e.g. "F5 Chicken sauté") and the action. "Reset everything" and the start states are markers, and each event shows the time since the last marker ("+01:23")** (M5). Task durations can be checked against the stopwatch.
- **The log records screen visits, sheet openings, F3 choices, swaps, list changes, each share step, saves on F7, and taps on "Under development" buttons with the button's name** (M5). The facilitator can reconstruct the path a participant took, including detours.
- **"Copy log" copies plain text: a header line, then one tab-separated line per event (time, since start, screen, action). If the browser blocks copying, the text is shown in a box for manual copying** (M5). The text pastes cleanly into notes and into spreadsheets.
- **Facilitator actions and visits to the facilitator page are not logged as participant actions; only the reset and start-state markers are** (M5). The log reflects only what the participant did.
- **An identical screen visit logged twice within one second is recorded once** (M5). In development, React runs effects twice, which would otherwise double every visit.
- **Hidden access: tapping the "Good evening" title on Home five times within two seconds opens /facilitator. The page also stays reachable by URL** (M6). When the app runs full screen from the home screen there is no address bar, and on an iPhone the home-screen app keeps its data separate from Safari, so the facilitator needs a way in from inside the app.
- **The gesture gives no feedback: the title is not a button and shows no tap highlight, cursor change or text selection. Single, double and four quick taps, or five taps spread over more than two seconds, do nothing. The gesture is not logged** (M6). Participants must not notice it or trigger it by accident.
- **Double-tap zoom is turned off for the whole app (`touch-action: manipulation`); pinch zoom still works** (M6). Fast taps on the title would otherwise zoom the page, which participants would notice.
- **Each start state (T1–T4) rebuilds the complete seed state: pantry, stars, household (dislikes, equipment, basics), F3 choices (all four members, no time chip, "No prep" unticked), swaps and shopping list (T3 adds chicken). It then returns to Home; open sheets and search text on screens visited earlier are cleared. "Back to the app without changes" keeps the current state** (M6). A failed or unusual task must not affect the next one. Verified after changing all of these.

## Screenshots (report)
- **Screenshots use the full iPhone 13 screen (390 × 844) at device scale factor 2, rather than Playwright's "iPhone 13" browser viewport (390 × 664, which excludes the Safari toolbars)** (M6). This matches the design viewport in `CLAUDE.md` and the full-screen home-screen app used in the tests.
- **Animations are turned off for screenshots, and toasts are captured only in images named "…-toast". Long lists (F2, F4) are captured as full-page images** (M6). The images are sharp, and toasts don't cover content unless that is the point of the image.
- **File names are numbered in the order of the tasks and include the screen or revision ID (e.g. `18-F5-dish-detail-after-swap.png`, `05-I2-already-in-pantry.png`)** (M6). They can be used in the report in sequence.
- **The script runs with Node's built-in TypeScript support, with no extra tool, and starts its own production server unless `BASE_URL` is given** (M6). This keeps dependencies minimal: Playwright is the only addition.

## Accessibility
- **All tappable elements are at least 44 × 44 px; icon-only buttons (back arrow, close, star, clear search, remove chip) have text labels for screen readers; avatar initials are hidden from screen readers** (M5). These were checked on every screen and sheet in the M5 audit.
- **Text colours have at least 4.5:1 contrast: muted text #59645f on white, amber "missing" #b45309, red "won't eat" #b91c1c, and white on the green buttons #15803d** (M0–M5). This keeps text readable on the shared test phone.
