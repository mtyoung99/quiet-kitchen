# Quiet Kitchen for Android

Quiet Kitchen as a real Android app. It runs fully offline, and recipes in progress and results stay on the phone.

## Install or update
GitHub builds the app every time the game or this folder changes.

1. On your phone, open **https://github.com/mtyoung99/quiet-kitchen/releases/latest**.
2. Tap **QuietKitchen.apk** to download it, then open it.
3. The first time, Android asks you to allow installs from your browser. Allow it, then tap **Install**.

Later builds install over the old one and keep your progress.

## How it works
The game is the web app at the top of the repo. The build copies `index.html`, `js/` and `fonts/` into the app, and `MainActivity.kt` shows it in a WebView with the back button and long-press shortcuts to carry on cooking, the recipe of the day and the cookbook.

The signing key (`app/quietkitchen.keystore`) is kept in the repo so that every build can update the installed app. That's fine for a personal app; it would need to move to a private GitHub secret before publishing on the Play Store.

A small bridge (window.QuietApp) gives the game the phone's own text-to-speech for the Spanish words (Mexican Spanish if installed, else US Spanish) and a soft vibration. Leaving the app saves the recipe in progress.
