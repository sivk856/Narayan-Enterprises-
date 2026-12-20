export interface AndroidProjectFile {
  path: string;
  name: string;
  language: 'java' | 'xml' | 'gradle' | 'markdown' | 'yaml' | 'properties' | 'text';
  description: string;
  content: string;
  showInCodeTab?: boolean;
}

const mainActivityJava = `package com.narayanjeepaanwale.app;

import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.Color;
import android.graphics.drawable.GradientDrawable;
import android.net.ConnectivityManager;
import android.net.Network;
import android.net.NetworkCapabilities;
import android.net.NetworkInfo;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.view.inputmethod.EditorInfo;
import android.view.inputmethod.InputMethodManager;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.TextView;
import android.widget.Toast;

import androidx.activity.OnBackPressedCallback;
import androidx.appcompat.app.AlertDialog;
import androidx.appcompat.app.AppCompatActivity;
import androidx.swiperefreshlayout.widget.SwipeRefreshLayout;

import com.google.android.material.bottomnavigation.BottomNavigationView;

import org.json.JSONObject;

public class MainActivity extends AppCompatActivity {

    private static final String LOCAL_APP_URL = "file:///android_asset/index.html";
    private static final String CONTACT_PHONE = "tel:+917209836553";

    private WebView webView;
    private SwipeRefreshLayout swipeRefreshLayout;
    private ProgressBar progressBar;
    private BottomNavigationView bottomNav;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_main);

        if (getSupportActionBar() != null) {
            getSupportActionBar().hide();
        }

        webView = findViewById(R.id.webView);
        swipeRefreshLayout = findViewById(R.id.swipeRefreshLayout);
        progressBar = findViewById(R.id.progressBar);
        bottomNav = findViewById(R.id.bottomNavigation);

        setupBottomNavigation();
        setupCarousel();
        setupHeaderActions();
        setupSearch();
        setupWebView();
        setupBackNavigation();

        // Entrance animation for header
        View header = findViewById(R.id.header);
        header.setAlpha(0f);
        header.setTranslationY(-40f);
        header.animate()
                .alpha(1f)
                .translationY(0f)
                .setDuration(600)
                .setInterpolator(new android.view.animation.OvershootInterpolator())
                .start();

        // Reset Zoom FAB
        findViewById(R.id.btnResetZoom).setOnClickListener(v -> {
            webView.zoomOut();
            webView.zoomOut();
            webView.setInitialScale(100);
            webView.reload();
            Toast.makeText(MainActivity.this, R.string.zoom_reset_msg, Toast.LENGTH_SHORT).show();
        });

        // Pull to refresh
        swipeRefreshLayout.setColorSchemeColors(Color.parseColor("#2D6A4F"), Color.parseColor("#1B4332"));
        swipeRefreshLayout.setOnRefreshListener(() -> webView.reload());

        // Initial load (standalone local asset - works without any external domain)
        webView.loadUrl(LOCAL_APP_URL);
    }

    private void setupBottomNavigation() {
        bottomNav.setOnItemSelectedListener(item -> {
            int id = item.getItemId();
            if (id == R.id.nav_home) {
                navigateSection("home");
                return true;
            } else if (id == R.id.nav_categories) {
                navigateSection("categories");
                return true;
            } else if (id == R.id.nav_notifications) {
                navigateSection("notifications");
                return true;
            } else if (id == R.id.nav_account) {
                navigateSection("account");
                return true;
            } else if (id == R.id.nav_cart) {
                navigateSection("cart");
                return true;
            }
            return false;
        });
    }

    private void setupHeaderActions() {
        findViewById(R.id.btnContact).setOnClickListener(v -> {
            Intent intent = new Intent(Intent.ACTION_DIAL, Uri.parse(CONTACT_PHONE));
            startActivity(intent);
        });

        findViewById(R.id.btnShare).setOnClickListener(v -> {
            Intent intent = new Intent(Intent.ACTION_SEND);
            intent.setType("text/plain");
            intent.putExtra(Intent.EXTRA_SUBJECT, getString(R.string.app_name));
            intent.putExtra(Intent.EXTRA_TEXT, "Narayan Jee Paan Wale — Call or WhatsApp: +91 7209836553");
            startActivity(Intent.createChooser(intent, "Share via"));
        });

        findViewById(R.id.btnAbout).setOnClickListener(v -> new AlertDialog.Builder(MainActivity.this)
                .setTitle(R.string.about_title)
                .setMessage(R.string.about_message)
                .setPositiveButton("OK", null)
                .show());
    }

    private void setupSearch() {
        EditText etSearch = findViewById(R.id.etSearch);
        Runnable performSearch = () -> {
            String query = etSearch.getText().toString().trim();
            webView.evaluateJavascript("window.appSearch && window.appSearch(" + JSONObject.quote(query) + ");", null);
            InputMethodManager imm = (InputMethodManager) getSystemService(Context.INPUT_METHOD_SERVICE);
            if (imm != null) {
                imm.hideSoftInputFromWindow(etSearch.getWindowToken(), 0);
            }
        };

        findViewById(R.id.btnSearch).setOnClickListener(v -> performSearch.run());
        etSearch.setOnEditorActionListener((v, actionId, event) -> {
            if (actionId == EditorInfo.IME_ACTION_SEARCH) {
                performSearch.run();
                return true;
            }
            return false;
        });
    }

    private void setupWebView() {
        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setSupportZoom(true);
        settings.setBuiltInZoomControls(true);
        settings.setDisplayZoomControls(false);
        settings.setUseWideViewPort(true);
        settings.setLoadWithOverviewMode(true);
        settings.setCacheMode(WebSettings.LOAD_DEFAULT);
        settings.setLoadsImagesAutomatically(true);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            settings.setSafeBrowsingEnabled(true);
        }

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public void onPageStarted(WebView view, String url, Bitmap favicon) {
                progressBar.setVisibility(View.VISIBLE);
                super.onPageStarted(view, url, favicon);
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                progressBar.setVisibility(View.GONE);
                swipeRefreshLayout.setRefreshing(false);
                super.onPageFinished(view, url);
            }

            @Override
            public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                if (request.isForMainFrame()) {
                    progressBar.setVisibility(View.GONE);
                    swipeRefreshLayout.setRefreshing(false);
                    showOfflineMessage();
                }
                super.onReceivedError(view, request, error);
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                String url = request.getUrl().toString();

                if (url.startsWith("whatsapp://") || url.startsWith("https://wa.me/") || url.startsWith("https://api.whatsapp.com/")) {
                    try {
                        startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url)));
                    } catch (Exception e) {
                        Toast.makeText(MainActivity.this, "WhatsApp is not installed", Toast.LENGTH_SHORT).show();
                    }
                    return true;
                }

                if (url.startsWith("tel:")) {
                    startActivity(new Intent(Intent.ACTION_DIAL, Uri.parse(url)));
                    return true;
                }

                if (url.startsWith("mailto:")) {
                    startActivity(new Intent(Intent.ACTION_SENDTO, Uri.parse(url)));
                    return true;
                }

                return false;
            }
        });
    }

    private void setupBackNavigation() {
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                if (webView.canGoBack()) {
                    webView.goBack();
                } else {
                    setEnabled(false);
                    getOnBackPressedDispatcher().onBackPressed();
                }
            }
        });
    }

    private void setupCarousel() {
        LinearLayout carouselContainer = findViewById(R.id.carouselItems);
        String[][] items = {
                {"Meetha Paan", "Authentic Banarasi flavors", "categories"},
                {"Wedding Catering", "Premium stalls & counters", "categories"},
                {"Mocktails", "Refreshing event drinks", "categories"}
        };

        float density = getResources().getDisplayMetrics().density;
        int cardWidth = (int) (180 * density);
        int margin = (int) (6 * density);
        int padH = (int) (14 * density);
        int padV = (int) (10 * density);

        for (String[] item : items) {
            LinearLayout card = new LinearLayout(this);
            card.setOrientation(LinearLayout.VERTICAL);
            card.setGravity(Gravity.CENTER_VERTICAL);
            card.setPadding(padH, padV, padH, padV);

            GradientDrawable bg = new GradientDrawable();
            bg.setColor(Color.parseColor("#2D6A4F"));
            bg.setCornerRadius(12 * density);
            card.setBackground(bg);

            LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(cardWidth, LinearLayout.LayoutParams.MATCH_PARENT);
            lp.setMargins(margin, margin, margin, margin);
            card.setLayoutParams(lp);

            TextView title = new TextView(this);
            title.setText(item[0]);
            title.setTextColor(Color.WHITE);
            title.setTextSize(13f);
            title.setTypeface(title.getTypeface(), android.graphics.Typeface.BOLD);

            TextView subtitle = new TextView(this);
            subtitle.setText(item[1]);
            subtitle.setTextColor(Color.parseColor("#D8F3DC"));
            subtitle.setTextSize(11f);

            card.addView(title);
            card.addView(subtitle);
            card.setOnClickListener(v -> navigateSection(item[2]));
            carouselContainer.addView(card);
        }
    }

    private void navigateSection(String section) {
        webView.evaluateJavascript("window.appNavigate && window.appNavigate(" + JSONObject.quote(section) + ");", null);
    }

    private void showOfflineMessage() {
        String offlineHtml = "<html><body style='font-family:sans-serif;text-align:center;padding:48px 24px;background:#f5f5f0;color:#1b4332;'>"
                + "<h2>No Internet Connection</h2>"
                + "<p>Please check your connection and pull down to retry.</p>"
                + "</body></html>";
        webView.loadDataWithBaseURL(null, offlineHtml, "text/html", "UTF-8", null);
    }

    @SuppressWarnings("deprecation")
    private boolean isNetworkAvailable() {
        ConnectivityManager cm = (ConnectivityManager) getSystemService(Context.CONNECTIVITY_SERVICE);
        if (cm == null) return false;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            Network network = cm.getActiveNetwork();
            if (network == null) return false;
            NetworkCapabilities caps = cm.getNetworkCapabilities(network);
            return caps != null && (caps.hasTransport(NetworkCapabilities.TRANSPORT_WIFI)
                    || caps.hasTransport(NetworkCapabilities.TRANSPORT_CELLULAR)
                    || caps.hasTransport(NetworkCapabilities.TRANSPORT_ETHERNET));
        } else {
            NetworkInfo info = cm.getActiveNetworkInfo();
            return info != null && info.isConnected();
        }
    }
}
`;

const activityMainXml = `<?xml version="1.0" encoding="utf-8"?>
<androidx.constraintlayout.widget.ConstraintLayout xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:app="http://schemas.android.com/apk/res-auto"
    xmlns:tools="http://schemas.android.com/tools"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="@color/surface_bg"
    tools:context=".MainActivity">

    <!-- Top Brand Header & Search -->
    <LinearLayout
        android:id="@+id/header"
        android:layout_width="0dp"
        android:layout_height="wrap_content"
        android:background="@color/brand_dark"
        android:elevation="8dp"
        android:orientation="vertical"
        android:padding="8dp"
        app:layout_constraintEnd_toEndOf="parent"
        app:layout_constraintStart_toStartOf="parent"
        app:layout_constraintTop_toTopOf="parent">

        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="54dp"
            android:gravity="center_vertical"
            android:orientation="horizontal"
            android:paddingStart="6dp"
            android:paddingEnd="6dp">

            <FrameLayout
                android:layout_width="38dp"
                android:layout_height="38dp"
                android:background="@android:color/white"
                android:padding="2dp">

                <TextView
                    android:layout_width="match_parent"
                    android:layout_height="match_parent"
                    android:background="@color/brand_primary"
                    android:gravity="center"
                    android:text="NJ"
                    android:textColor="@android:color/white"
                    android:textSize="13sp"
                    android:textStyle="bold" />
            </FrameLayout>

            <TextView
                android:layout_width="0dp"
                android:layout_height="wrap_content"
                android:layout_marginStart="10dp"
                android:layout_weight="1"
                android:fontFamily="sans-serif-medium"
                android:text="@string/header_title"
                android:textColor="@android:color/white"
                android:textSize="17sp" />

            <ImageView
                android:id="@+id/btnShare"
                android:layout_width="34dp"
                android:layout_height="34dp"
                android:layout_marginEnd="4dp"
                android:background="?attr/selectableItemBackgroundBorderless"
                android:contentDescription="@string/share"
                android:padding="5dp"
                android:src="@android:drawable/ic_menu_share"
                app:tint="@android:color/white" />

            <ImageView
                android:id="@+id/btnAbout"
                android:layout_width="34dp"
                android:layout_height="34dp"
                android:layout_marginEnd="6dp"
                android:background="?attr/selectableItemBackgroundBorderless"
                android:contentDescription="@string/about_title"
                android:padding="5dp"
                android:src="@android:drawable/ic_menu_info_details"
                app:tint="@android:color/white" />

            <com.google.android.material.button.MaterialButton
                android:id="@+id/btnContact"
                style="@style/Widget.MaterialComponents.Button.OutlinedButton"
                android:layout_width="wrap_content"
                android:layout_height="36dp"
                android:insetTop="0dp"
                android:insetBottom="0dp"
                android:minWidth="0dp"
                android:paddingStart="10dp"
                android:paddingEnd="10dp"
                android:text="@string/contact"
                android:textColor="@android:color/white"
                android:textSize="10sp"
                android:textStyle="bold"
                app:cornerRadius="6dp"
                app:icon="@android:drawable/ic_menu_call"
                app:iconPadding="4dp"
                app:iconSize="14dp"
                app:iconTint="@android:color/white"
                app:strokeColor="#66FFFFFF" />
        </LinearLayout>

        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginStart="6dp"
            android:layout_marginTop="4dp"
            android:layout_marginEnd="6dp"
            android:layout_marginBottom="4dp"
            android:background="@android:color/white"
            android:gravity="center_vertical"
            android:orientation="horizontal"
            android:padding="2dp">

            <EditText
                android:id="@+id/etSearch"
                android:layout_width="0dp"
                android:layout_height="38dp"
                android:layout_weight="1"
                android:background="@android:color/transparent"
                android:hint="@string/search_hint"
                android:imeOptions="actionSearch"
                android:importantForAutofill="no"
                android:inputType="text"
                android:paddingStart="10dp"
                android:paddingEnd="10dp"
                android:textColor="#1E293B"
                android:textColorHint="#94A3B8"
                android:textSize="13sp" />

            <ImageView
                android:id="@+id/btnSearch"
                android:layout_width="40dp"
                android:layout_height="38dp"
                android:background="@color/brand_primary"
                android:contentDescription="@string/search"
                android:padding="8dp"
                android:src="@android:drawable/ic_menu_search"
                app:tint="@android:color/white" />
        </LinearLayout>
    </LinearLayout>

    <!-- Featured Highlights Carousel -->
    <HorizontalScrollView
        android:id="@+id/carouselContainer"
        android:layout_width="0dp"
        android:layout_height="76dp"
        android:background="@color/brand_deep"
        android:scrollbars="none"
        app:layout_constraintEnd_toEndOf="parent"
        app:layout_constraintStart_toStartOf="parent"
        app:layout_constraintTop_toBottomOf="@id/header">

        <LinearLayout
            android:id="@+id/carouselItems"
            android:layout_width="wrap_content"
            android:layout_height="match_parent"
            android:orientation="horizontal"
            android:paddingStart="6dp"
            android:paddingEnd="6dp" />
    </HorizontalScrollView>

    <!-- WebView with Pull-to-Refresh -->
    <androidx.swiperefreshlayout.widget.SwipeRefreshLayout
        android:id="@+id/swipeRefreshLayout"
        android:layout_width="0dp"
        android:layout_height="0dp"
        app:layout_constraintBottom_toTopOf="@id/bottomNavigation"
        app:layout_constraintEnd_toEndOf="parent"
        app:layout_constraintStart_toStartOf="parent"
        app:layout_constraintTop_toBottomOf="@id/carouselContainer">

        <WebView
            android:id="@+id/webView"
            android:layout_width="match_parent"
            android:layout_height="match_parent" />
    </androidx.swiperefreshlayout.widget.SwipeRefreshLayout>

    <!-- Top Loading Progress Bar -->
    <ProgressBar
        android:id="@+id/progressBar"
        style="?android:attr/progressBarStyleHorizontal"
        android:layout_width="0dp"
        android:layout_height="4dp"
        android:indeterminate="true"
        android:indeterminateTint="@color/brand_accent"
        android:visibility="gone"
        app:layout_constraintEnd_toEndOf="parent"
        app:layout_constraintStart_toStartOf="parent"
        app:layout_constraintTop_toBottomOf="@id/header" />

    <!-- Reset Zoom Floating Action Button (positioned above bottom bar) -->
    <com.google.android.material.floatingactionbutton.FloatingActionButton
        android:id="@+id/btnResetZoom"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:layout_margin="16dp"
        android:contentDescription="@string/reset_zoom"
        android:src="@android:drawable/ic_menu_revert"
        app:backgroundTint="@color/brand_primary"
        app:fabSize="mini"
        app:layout_constraintBottom_toTopOf="@id/bottomNavigation"
        app:layout_constraintEnd_toEndOf="parent"
        app:tint="@android:color/white" />

    <!-- Flipkart-Style Bottom Navigation -->
    <com.google.android.material.bottomnavigation.BottomNavigationView
        android:id="@+id/bottomNavigation"
        android:layout_width="0dp"
        android:layout_height="64dp"
        android:background="@android:color/white"
        app:elevation="12dp"
        app:itemIconSize="22dp"
        app:itemIconTint="@color/nav_item_color"
        app:itemTextColor="@color/nav_item_color"
        app:labelVisibilityMode="labeled"
        app:layout_constraintBottom_toBottomOf="parent"
        app:layout_constraintEnd_toEndOf="parent"
        app:layout_constraintStart_toStartOf="parent"
        app:menu="@menu/bottom_nav_menu" />

</androidx.constraintlayout.widget.ConstraintLayout>
`;

const androidManifestXml = `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />

    <queries>
        <package android:name="com.whatsapp" />
        <package android:name="com.whatsapp.w4b" />
        <intent>
            <action android:name="android.intent.action.DIAL" />
            <data android:scheme="tel" />
        </intent>
    </queries>

    <application
        android:allowBackup="true"
        android:icon="@mipmap/ic_launcher"
        android:label="@string/app_name"
        android:roundIcon="@mipmap/ic_launcher_round"
        android:supportsRtl="true"
        android:theme="@style/Theme.NarayanJeePaanWale"
        android:usesCleartextTraffic="false">

        <activity
            android:name=".MainActivity"
            android:configChanges="orientation|screenSize|keyboardHidden"
            android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>
`;

const bottomNavMenuXml = `<?xml version="1.0" encoding="utf-8"?>
<menu xmlns:android="http://schemas.android.com/apk/res/android">
    <item
        android:id="@+id/nav_home"
        android:icon="@android:drawable/ic_menu_today"
        android:title="@string/nav_home" />
    <item
        android:id="@+id/nav_categories"
        android:icon="@android:drawable/ic_menu_agenda"
        android:title="@string/nav_categories" />
    <item
        android:id="@+id/nav_notifications"
        android:icon="@android:drawable/ic_popup_reminder"
        android:title="@string/nav_notifications" />
    <item
        android:id="@+id/nav_account"
        android:icon="@android:drawable/ic_menu_myplaces"
        android:title="@string/nav_account" />
    <item
        android:id="@+id/nav_cart"
        android:icon="@android:drawable/ic_menu_view"
        android:title="@string/nav_cart" />
</menu>
`;

const navItemColorXml = `<?xml version="1.0" encoding="utf-8"?>
<selector xmlns:android="http://schemas.android.com/apk/res/android">
    <item android:color="@color/brand_primary" android:state_checked="true" />
    <item android:color="#64748B" />
</selector>
`;

const stringsXml = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">Narayan Jee Paan Wale</string>
    <string name="header_title">Narayan Jee</string>
    <string name="contact">CONTACT</string>
    <string name="share">Share</string>
    <string name="search">Search</string>
    <string name="search_hint">Search premium products…</string>
    <string name="reset_zoom">Reset zoom</string>
    <string name="zoom_reset_msg">Zoom reset to 100%</string>
    <string name="no_internet_msg">No internet connection</string>
    <string name="about_title">About Narayan Jee Paan Wale</string>
    <string name="about_message">Premium Online Paan Store and Wedding Service Booking.\\n\\n• Premium Paan Counter Setup\\n• Fruit Stalls &amp; Mocktail Counters\\n• Online Product Delivery\\n\\nLocation: Aurangabad, Bihar</string>
    <string name="nav_home">Home</string>
    <string name="nav_categories">Categories</string>
    <string name="nav_notifications">Alerts</string>
    <string name="nav_account">Account</string>
    <string name="nav_cart">Cart</string>
</resources>
`;

const colorsXml = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="brand_deep">#081C15</color>
    <color name="brand_dark">#1B4332</color>
    <color name="brand_primary">#2D6A4F</color>
    <color name="brand_accent">#52B788</color>
    <color name="surface_bg">#F5F5F0</color>
</resources>
`;

const themesXml = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <style name="Theme.NarayanJeePaanWale" parent="Theme.MaterialComponents.DayNight.NoActionBar">
        <item name="colorPrimary">@color/brand_primary</item>
        <item name="colorPrimaryVariant">@color/brand_dark</item>
        <item name="colorOnPrimary">@android:color/white</item>
        <item name="colorSecondary">@color/brand_accent</item>
        <item name="android:statusBarColor">@color/brand_dark</item>
    </style>
</resources>
`;

const icLauncherBgXml = `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path
        android:fillColor="#1B4332"
        android:pathData="M0,0h108v108h-108z" />
</vector>
`;

const icLauncherFgXml = `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path
        android:fillColor="#2D6A4F"
        android:pathData="M54,18C34.12,18 18,34.12 18,54C18,73.88 34.12,90 54,90C73.88,90 90,73.88 90,54C90,34.12 73.88,18 54,18z" />
    <path
        android:fillColor="#FEF08A"
        android:pathData="M54,30C44,44 36,52 36,63C36,72.94 44.06,81 54,81C63.94,81 72,72.94 72,63C72,52 64,44 54,30z" />
    <path
        android:fillColor="#1B4332"
        android:pathData="M54,39C48,49 43,55 43,63C43,69.08 47.92,74 54,74C60.08,74 65,69.08 65,63C65,55 60,49 54,39z" />
</vector>
`;

const icLauncherXml = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@drawable/ic_launcher_background" />
    <foreground android:drawable="@drawable/ic_launcher_foreground" />
</adaptive-icon>
`;

const appBuildGradle = `plugins {
    id 'com.android.application'
}

android {
    namespace 'com.narayanjeepaanwale.app'
    compileSdk 34

    defaultConfig {
        applicationId "com.narayanjeepaanwale.app"
        minSdk 26
        targetSdk 34
        versionCode 1
        versionName "1.0.0"
        testInstrumentationRunner "androidx.test.runner.AndroidJUnitRunner"
    }

    buildTypes {
        release {
            minifyEnabled false
            proguardFiles getDefaultProguardFile('proguard-android-optimize.txt'), 'proguard-rules.pro'
        }
    }

    compileOptions {
        sourceCompatibility JavaVersion.VERSION_17
        targetCompatibility JavaVersion.VERSION_17
    }
}

dependencies {
    implementation 'androidx.appcompat:appcompat:1.6.1'
    implementation 'com.google.android.material:material:1.11.0'
    implementation 'androidx.constraintlayout:constraintlayout:2.1.4'
    implementation 'androidx.swiperefreshlayout:swiperefreshlayout:1.1.0'
}
`;

const rootBuildGradle = `plugins {
    id 'com.android.application' version '8.2.2' apply false
}
`;

const settingsGradle = `pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "NarayanJeePaanWale"
include ':app'
`;

const gradleProperties = `org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8
android.useAndroidX=true
android.nonTransitiveRClass=true
`;

const proguardRules = `# Add project specific ProGuard rules here.
`;

const githubWorkflowYaml = `name: Build Android APK

on:
  push:
    branches: [ main, master ]
  workflow_dispatch:

jobs:
  build-apk:
    runs-on: ubuntu-latest
    permissions:
      contents: read

    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Set up JDK 17
        uses: actions/setup-java@v4
        with:
          distribution: 'temurin'
          java-version: '17'

      - name: Set up Gradle
        uses: gradle/actions/setup-gradle@v4
        with:
          gradle-version: '8.5'

      - name: Install Android SDK 34
        run: |
          yes | $ANDROID_HOME/cmdline-tools/latest/bin/sdkmanager --licenses > /dev/null 2>&1 || true
          $ANDROID_HOME/cmdline-tools/latest/bin/sdkmanager "platforms;android-34" "build-tools;34.0.0"

      - name: Build Debug APK
        run: gradle assembleDebug --no-daemon

      - name: Upload APK artifact
        uses: actions/upload-artifact@v4
        with:
          name: NarayanJeePaanWale-debug-apk
          path: app/build/outputs/apk/debug/app-debug.apk
          if-no-files-found: error
`;

const localAssetsIndexHtml = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Narayan Jee Paan Wale</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: system-ui, -apple-system, sans-serif; background: #f5f5f0; color: #1b4332; padding: 14px; padding-bottom: 32px; }
    .card { background: #fff; border-radius: 14px; padding: 14px; margin-bottom: 12px; border: 1px solid #e2e8f0; }
    .hero { background: linear-gradient(135deg, #1b4332, #2d6a4f); color: #fff; }
    .hero h2 { font-size: 18px; margin-bottom: 4px; }
    .hero p { font-size: 12px; opacity: 0.9; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
    .item h4 { font-size: 13px; margin-bottom: 3px; color: #0f172a; }
    .item p { font-size: 11px; color: #64748b; margin-bottom: 8px; }
    .price { font-weight: 700; font-size: 13px; color: #2d6a4f; }
    .row { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
    .btn { background: #2d6a4f; color: #fff; border: none; border-radius: 8px; padding: 7px 11px; font-size: 11px; font-weight: 700; text-decoration: none; display: inline-block; }
    .btn-wa { background: #25d366; color: #fff; width: 100%; text-align: center; padding: 11px; font-size: 13px; margin-top: 8px; }
    .muted { font-size: 12px; color: #64748b; }
    .title { font-size: 15px; font-weight: 700; margin-bottom: 10px; color: #0f172a; }
    .section { display: none; }
    .section.active { display: block; }
  </style>
</head>
<body>
  <div id="home" class="section active">
    <div class="card hero">
      <h2>Narayan Jee Paan Wale</h2>
      <p>Premium Paan, Wedding Catering &amp; Mocktail Counters — Aurangabad, Bihar</p>
    </div>
    <div class="title" id="searchHeading">Popular Items</div>
    <div class="grid" id="productGrid"></div>
  </div>

  <div id="categories" class="section">
    <div class="title">Categories</div>
    <div class="card"><strong>Classic &amp; Meetha Paan</strong><p class="muted">Banarasi, Kolkata &amp; Chocolate specials</p></div>
    <div class="card"><strong>Wedding Paan Counters</strong><p class="muted">Live stalls for weddings &amp; receptions</p></div>
    <div class="card"><strong>Fruit Stalls &amp; Mocktails</strong><p class="muted">Chilled seasonal drinks &amp; event bars</p></div>
  </div>

  <div id="notifications" class="section">
    <div class="title">Alerts &amp; Updates</div>
    <div class="card"><strong>Wedding Season Bookings Open</strong><p class="muted">Call or message on WhatsApp to reserve your event date.</p></div>
    <div class="card"><strong>Fresh Banarasi Paan Available</strong><p class="muted">Daily handmade batches prepared to order.</p></div>
  </div>

  <div id="account" class="section">
    <div class="title">Contact &amp; Store Info</div>
    <div class="card">
      <strong>Narayan Jee Paan Wale</strong>
      <p class="muted" style="margin:6px 0">Location: Aurangabad, Bihar</p>
      <p class="muted" style="margin-bottom:10px">Phone: +91 7209836553</p>
      <a class="btn" href="tel:+917209836553">Call Now</a>
      <a class="btn btn-wa" href="https://wa.me/917209836553?text=Namaste%20Narayan%20Jee%2C%20I%20want%20to%20book%20or%20order.">Order on WhatsApp</a>
    </div>
  </div>

  <div id="cart" class="section">
    <div class="title">Your Cart</div>
    <div id="cartList"></div>
  </div>

  <script>
    const PRODUCTS = [
      { id: 1, name: 'Banarasi Meetha Paan', desc: 'Gulkand & aromatic mix', price: 40 },
      { id: 2, name: 'Chocolate Paan', desc: 'Chilled sweet crunch', price: 60 },
      { id: 3, name: 'Fire Paan Special', desc: 'Signature party favorite', price: 80 },
      { id: 4, name: 'Wedding Counter', desc: 'Full live event setup', price: 15000 }
    ];
    let cart = [];

    function renderProducts(query) {
      const q = (query || '').trim().toLowerCase();
      const filtered = q ? PRODUCTS.filter(p => (p.name + ' ' + p.desc).toLowerCase().includes(q)) : PRODUCTS;
      document.getElementById('searchHeading').textContent = q ? 'Results for "' + query + '"' : 'Popular Items';
      const grid = document.getElementById('productGrid');
      if (!filtered.length) {
        grid.innerHTML = '<div class="card" style="grid-column:span 2"><p class="muted">No items matched your search.</p></div>';
        return;
      }
      grid.innerHTML = filtered.map(p =>
        '<div class="card item">' +
        '<h4>' + p.name + '</h4>' +
        '<p>' + p.desc + '</p>' +
        '<div class="row"><span class="price">₹' + p.price + '</span>' +
        '<button class="btn" onclick="addToCart(' + p.id + ')">Add</button></div>' +
        '</div>'
      ).join('');
    }

    function addToCart(id) {
      const item = PRODUCTS.find(p => p.id === id);
      if (!item) return;
      const existing = cart.find(c => c.id === id);
      if (existing) existing.qty += 1;
      else cart.push({ id: item.id, name: item.name, price: item.price, qty: 1 });
      renderCart();
      window.appNavigate('cart');
    }

    function renderCart() {
      const el = document.getElementById('cartList');
      if (!cart.length) {
        el.innerHTML = '<div class="card"><p class="muted">Your cart is empty. Add items from Home.</p></div>';
        return;
      }
      const total = cart.reduce((s, c) => s + c.price * c.qty, 0);
      const summary = cart.map(c => c.name + ' x' + c.qty).join(', ');
      el.innerHTML = cart.map(c =>
        '<div class="card row"><div><strong>' + c.name + '</strong><p class="muted">Qty: ' + c.qty + '</p></div><span class="price">₹' + (c.price * c.qty) + '</span></div>'
      ).join('') +
      '<div class="card"><div class="row"><strong>Total</strong><span class="price">₹' + total + '</span></div>' +
      '<a class="btn btn-wa" href="https://wa.me/917209836553?text=' + encodeURIComponent('Order: ' + summary + ' (Total ₹' + total + ')') + '">Send Order on WhatsApp</a></div>';
    }

    window.appNavigate = function (section) {
      document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
      const target = document.getElementById(section) || document.getElementById('home');
      target.classList.add('active');
    };

    window.appSearch = function (query) {
      window.appNavigate('home');
      renderProducts(query);
    };

    renderProducts('');
    renderCart();
  </script>
</body>
</html>
`;

const readmeMd = `# Narayan Jee Paan Wale — Android App Project

Complete, standalone, ready-to-build Android Studio project for **Narayan Jee Paan Wale** (works offline with no external domain required).

---

## Option 1: Build APK with Android Studio (Recommended)
1. Extract (Unzip) this archive.
2. Open **Android Studio** and click **Open**, then select the extracted folder.
3. Wait for Gradle Sync to finish.
4. Click **Build → Build Bundle(s) / APK(s) → Build APK(s)**.
5. Click **locate** in the notification popup to get \`app/build/outputs/apk/debug/app-debug.apk\`.
6. Transfer \`app-debug.apk\` to your Android phone and install it.

### हिंदी में निर्देश:
1. इस ZIP फ़ाइल को Extract (Unzip) करें।
2. **Android Studio** खोलें और **Open** पर क्लिक करके एक्सट्रेक्ट किया हुआ फ़ोल्डर चुनें।
3. Gradle Sync पूरा होने दें।
4. टॉप मेनू में **Build → Build Bundle(s) / APK(s) → Build APK(s)** पर क्लिक करें।
5. नोटिफिकेशन में **locate** दबाकर \`app-debug.apk\` निकालें और अपने Android फ़ोन में Install कर लें।

---

## Option 2: Build APK in the Cloud (No Android Studio Needed)
This project includes \`.github/workflows/build-apk.yml\`.
1. Upload the extracted files to a new **GitHub repository**.
2. Open the **Actions** tab and run **Build Android APK** (or push to \`main\`).
3. Download the compiled **NarayanJeePaanWale-debug-apk** artifact directly on your phone.
`;

export const ANDROID_PROJECT_FILES: AndroidProjectFile[] = [
  {
    path: 'app/src/main/java/com/narayanjeepaanwale/app/MainActivity.java',
    name: 'MainActivity.java',
    language: 'java',
    description: 'Standalone WebView shell, bottom navigation, search, share & WhatsApp/tel links',
    content: mainActivityJava,
    showInCodeTab: true,
  },
  {
    path: 'app/src/main/assets/index.html',
    name: 'assets/index.html',
    language: 'xml',
    description: 'Built-in offline storefront UI (Home, Categories, Alerts, Account, Cart)',
    content: localAssetsIndexHtml,
    showInCodeTab: true,
  },
  {
    path: 'app/src/main/res/layout/activity_main.xml',
    name: 'activity_main.xml',
    language: 'xml',
    description: 'Complete ConstraintLayout with header, carousel, WebView, FAB & bottom bar',
    content: activityMainXml,
    showInCodeTab: true,
  },
  {
    path: 'app/src/main/AndroidManifest.xml',
    name: 'AndroidManifest.xml',
    language: 'xml',
    description: 'Permissions, WhatsApp/dialer queries, launcher activity & app theme',
    content: androidManifestXml,
    showInCodeTab: true,
  },
  {
    path: 'app/src/main/res/menu/bottom_nav_menu.xml',
    name: 'bottom_nav_menu.xml',
    language: 'xml',
    description: '5 Flipkart-style bottom tabs (Home, Categories, Alerts, Account, Cart)',
    content: bottomNavMenuXml,
    showInCodeTab: true,
  },
  {
    path: 'app/build.gradle',
    name: 'app/build.gradle',
    language: 'gradle',
    description: 'Module Gradle config (compileSdk 34, minSdk 26, Material Components)',
    content: appBuildGradle,
    showInCodeTab: true,
  },
  {
    path: 'app/src/main/res/values/themes.xml',
    name: 'themes.xml',
    language: 'xml',
    description: 'MaterialComponents NoActionBar theme required for MaterialButton',
    content: themesXml,
    showInCodeTab: true,
  },
  {
    path: 'app/src/main/res/values/strings.xml',
    name: 'strings.xml',
    language: 'xml',
    description: 'App name, labels, search hint, and About dialog copy',
    content: stringsXml,
  },
  {
    path: 'app/src/main/res/values/colors.xml',
    name: 'colors.xml',
    language: 'xml',
    description: 'Narayan Jee emerald & ivory brand palette',
    content: colorsXml,
  },
  {
    path: 'app/src/main/res/color/nav_item_color.xml',
    name: 'nav_item_color.xml',
    language: 'xml',
    description: 'Active/inactive tint selector for bottom navigation bar',
    content: navItemColorXml,
  },
  {
    path: 'app/src/main/res/drawable/ic_launcher_background.xml',
    name: 'ic_launcher_background.xml',
    language: 'xml',
    description: 'Adaptive launcher icon background',
    content: icLauncherBgXml,
  },
  {
    path: 'app/src/main/res/drawable/ic_launcher_foreground.xml',
    name: 'ic_launcher_foreground.xml',
    language: 'xml',
    description: 'Adaptive launcher icon leaf emblem',
    content: icLauncherFgXml,
  },
  {
    path: 'app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml',
    name: 'ic_launcher.xml',
    language: 'xml',
    description: 'Standard launcher adaptive icon definition',
    content: icLauncherXml,
  },
  {
    path: 'app/src/main/res/mipmap-anydpi-v26/ic_launcher_round.xml',
    name: 'ic_launcher_round.xml',
    language: 'xml',
    description: 'Round launcher adaptive icon definition',
    content: icLauncherXml,
  },
  {
    path: 'build.gradle',
    name: 'build.gradle',
    language: 'gradle',
    description: 'Root Gradle build file (AGP 8.2.2)',
    content: rootBuildGradle,
  },
  {
    path: 'settings.gradle',
    name: 'settings.gradle',
    language: 'gradle',
    description: 'Gradle project repositories & module include',
    content: settingsGradle,
    showInCodeTab: true,
  },
  {
    path: 'gradle.properties',
    name: 'gradle.properties',
    language: 'properties',
    description: 'AndroidX & JVM settings',
    content: gradleProperties,
  },
  {
    path: 'app/proguard-rules.pro',
    name: 'proguard-rules.pro',
    language: 'text',
    description: 'ProGuard placeholder rules',
    content: proguardRules,
  },
  {
    path: '.github/workflows/build-apk.yml',
    name: 'build-apk.yml',
    language: 'yaml',
    description: 'Optional GitHub Actions cloud APK builder (no Android Studio required)',
    content: githubWorkflowYaml,
    showInCodeTab: true,
  },
  {
    path: 'README.md',
    name: 'README.md',
    language: 'markdown',
    description: 'English & Hindi build and installation instructions',
    content: readmeMd,
  },
];

export const getAndroidFileByName = (name: string): string => {
  return ANDROID_PROJECT_FILES.find((f) => f.name === name)?.content ?? '';
};
