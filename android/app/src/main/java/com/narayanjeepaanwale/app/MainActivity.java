package com.narayanjeepaanwale.app;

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

public class MainActivity extends AppCompatActivity {

    private static final String BASE_URL = "https://narayanjeepaanwale.in";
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
        swipeRefreshLayout.setOnRefreshListener(() -> {
            if (isNetworkAvailable()) {
                webView.reload();
            } else {
                Toast.makeText(MainActivity.this, R.string.no_internet_msg, Toast.LENGTH_SHORT).show();
                swipeRefreshLayout.setRefreshing(false);
            }
        });

        // Initial load
        if (isNetworkAvailable()) {
            webView.loadUrl(BASE_URL);
        } else {
            showOfflineMessage();
        }
    }

    private void setupBottomNavigation() {
        bottomNav.setOnItemSelectedListener(item -> {
            int id = item.getItemId();
            if (id == R.id.nav_home) {
                loadUrlSafe(BASE_URL);
                return true;
            } else if (id == R.id.nav_categories) {
                loadUrlSafe(BASE_URL + "/categories.php");
                return true;
            } else if (id == R.id.nav_notifications) {
                loadUrlSafe(BASE_URL + "/notifications.php");
                return true;
            } else if (id == R.id.nav_account) {
                loadUrlSafe(BASE_URL + "/account.php");
                return true;
            } else if (id == R.id.nav_cart) {
                loadUrlSafe(BASE_URL + "/cart.php");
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
            String urlToShare = webView.getUrl() != null ? webView.getUrl() : BASE_URL;
            Intent intent = new Intent(Intent.ACTION_SEND);
            intent.setType("text/plain");
            intent.putExtra(Intent.EXTRA_SUBJECT, getString(R.string.app_name));
            intent.putExtra(Intent.EXTRA_TEXT, "Check out Narayan Jee Paan Wale: " + urlToShare);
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
            if (!query.isEmpty()) {
                loadUrlSafe(BASE_URL + "/products.php?search=" + Uri.encode(query));
                InputMethodManager imm = (InputMethodManager) getSystemService(Context.INPUT_METHOD_SERVICE);
                if (imm != null) {
                    imm.hideSoftInputFromWindow(etSearch.getWindowToken(), 0);
                }
            } else {
                Toast.makeText(MainActivity.this, "Please enter a search term", Toast.LENGTH_SHORT).show();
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
                {"Meetha Paan", "Authentic Banarasi flavors", BASE_URL + "/categories.php"},
                {"Wedding Catering", "Premium stalls & counters", BASE_URL + "/categories.php"},
                {"Mocktails", "Refreshing event drinks", BASE_URL + "/categories.php"}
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
            card.setOnClickListener(v -> loadUrlSafe(item[2]));
            carouselContainer.addView(card);
        }
    }

    private void loadUrlSafe(String url) {
        if (isNetworkAvailable()) {
            webView.loadUrl(url);
        } else {
            showOfflineMessage();
        }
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
