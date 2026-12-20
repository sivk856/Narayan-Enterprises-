# Android App for Narayan Jee Paan Wale

This folder contains the complete source code for an Android application that wraps the `narayanjeepaanwale.in` website in a professional WebView container.

## Features
- **Professional Header**: Custom branded header with business name.
- **Pull-to-Refresh**: Modern data refresh functionality using SwipeRefreshLayout.
- **WebView Integration**: Seamlessly loads your existing business website.
- **Deep Linking**: Handles WhatsApp and Phone Dialing links correctly.
- **State Handling**: Back-button navigation support.

## How to use:
1. Create a new Android Project in Android Studio (Empty Activity).
2. Use Package Name: `com.narayanjeepaanwale.app`.
3. Replace your `MainActivity.java`, `activity_main.xml`, and `AndroidManifest.xml` with the provided files.
4. Add the SwipeRefreshLayout dependency in your `build.gradle` (Module:app):
   ```gradle
   implementation 'androidx.swiperefreshlayout:swiperefreshlayout:1.1.0'
   ```
5. Build and Run!
