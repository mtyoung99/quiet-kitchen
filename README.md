# Quiet Kitchen

A calm cooking game for the phone. Make Mexican home dishes one step at a time with your fingers: chop the onion, squeeze the limes, press the tortillas, stir the beans, fold the enchiladas, score the conchas. Each ingredient, tool and action shows its Spanish name, and you can hear it spoken in Mexican Spanish.

There is no timer and no way to fail. Every step waits for you, and the game saves as you go, so you can put the phone down halfway through a recipe and pick it up later. Finished dishes go into your cookbook, garnished the way you plated them.

## Recipes
18 recipes in four chapters:
- **Lo básico**: tortillas de maíz, salsa roja asada, guacamole, frijoles de la olla, salsa verde, pico de gallo
- **Antojitos**: quesadillas, huevos a la mexicana, molletes, enchiladas verdes, plátanos fritos
- **Bebidas**: agua de limón (the first lesson), agua de jamaica, chocolate caliente, horchata
- **Pan dulce y postres**: conchas, polvorones, arroz con leche

Also: a recipe of the day, a word list of everything you have met (with speech), results and time spent, Copy CSV and Import. Five looks (Talavera, Terracota, Jardín, Noche, High contrast), optional English, hint hand, gentle music, kitchen sounds and soft vibration. Works offline.

Play: https://mtyoung99.github.io/quiet-kitchen/ (Samsung Internet: ≡ > Add page to > Apps screen; Chrome: Add to Home screen)

Android app: https://github.com/mtyoung99/quiet-kitchen/releases/latest (download QuietKitchen.apk on the phone and open it).

Everything here (name, recipes as written, drawings, sounds and music) is original to this game. Fonts: Outfit and Fraunces (SIL Open Font License, in fonts/).

## How it's organised
```
index.html          page and styles
js/words.js         the Spanish words: ingredients, tools and actions, with English and notes
js/recipes.js       chapters and the 18 recipes, as lists of steps
js/art.js           drawing the ingredients and garnishes (canvas, no images)
js/vessels.js       pots, bowls, molcajete, comal, tortilla press, oven, plates; finished dishes
js/steps.js         each kind of step (chop, stir, press, pour...): touch handling, progress, drawing (no DOM)
js/kitchen.js       running a recipe: input, hint hand, word pop-ups, autosave
js/app.js           screens, cookbook, words, results, settings, sync when run as a Claude artifact
js/voice.js         Spanish speech (phone voice, Android app voice, or Claude)
js/sound.js         music, kitchen sounds and effects (Web Audio, no sound files)
js/coach.js         first-time tips for each kind of step
js/settings.js      saved settings and helpers
sw.js               offline support (bump CACHE with every update)
android/            the Android app: shows the web app from inside the APK
test/               node test/play.test.js cooks every recipe; ui.js plays the app in a headless phone (serve on :8800)
tools/icons.js      draws the icons
```
