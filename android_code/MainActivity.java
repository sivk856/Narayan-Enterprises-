package com.narayanjeepaanwale.app;

import android.content.Context;
import android.content.Intent;
import android.net.ConnectivityManager;
import android.net.NetworkInfo;
import android.net.Uri;
import android.os.Bundle;
import android.view.View;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.ProgressBar;
import android.widget.Toast;
import androidx.appcompat.app.AppCompatActivity;
import androidx.swiperefreshlayout.widget.SwipeRefreshLayout;

public class MainActivity extends AppCompatActivity {

    private WebView webView;
    private SwipeRefreshLayout swipeRefreshLayout;
    private ProgressBar progressBar;
    private com.google.android.material.bottomnavigation.BottomNavigationView bottomNav;
    private String websiteUrl = "file:///android_asset/index.html";

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_main);

        // Hide ActionBar for a clean look
        if (getSupportActionBar() != null) {
            getSupportActionBar().hide();
        }

        webView = findViewById(R.id.webView);
        swipeRefreshLayout = findViewById(R.id.swipeRefreshLayout);
        progressBar = findViewById(R.id.progressBar);
        bottomNav = findViewById(R.id.bottomNavigation);

        // Handle Bottom Navigation (Flipkart Style)
        bottomNav.setOnNavigationItemSelectedListener(item -> {
            int id = item.getItemId();
            if (id == R.id.nav_home) {
                webView.evaluateJavascript("window.appNavigate && window.appNavigate('home');", null);
                return true;
            } else if (id == R.id.nav_categories) {
                webView.evaluateJavascript("window.appNavigate && window.appNavigate('categories');", null);
                return true;
            } else if (id == R.id.nav_notifications) {
                webView.evaluateJavascript("window.appNavigate && window.appNavigate('notifications');", null);
                return true;
            } else if (id == R.id.nav_account) {
                webView.evaluateJavascript("window.appNavigate && window.appNavigate('account');", null);
                return true;
            } else if (id == R.id.nav_cart) {
                webView.evaluateJavascript("window.appNavigate && window.appNavigate('cart');", null);
                return true;
            }
            return false;
        });

        // Setup Carousel
        setupCarousel();

        // Header Entrance Animation with Bounce
        View header = findViewById(R.id.header);
        header.setAlpha(0f);
        header.setTranslationY(-50f);
        header.animate()
                .alpha(1f)
                .translationY(0f)
                .setDuration(800)
                .setInterpolator(new android.view.animation.OvershootInterpolator())
                .start();

        // Staggered Search Bar Animation
        View searchBar = findViewById(R.id.etSearch).getParent() instanceof View ? (View)findViewById(R.id.etSearch).getParent() : null;
        if (searchBar != null) {
            searchBar.setAlpha(0f);
            searchBar.setScaleX(0.9f);
            searchBar.animate()
                    .alpha(1f)
                    .scaleX(1f)
                    .setStartDelay(400)
                    .setDuration(600)
                    .start();
        }

        // Handle Contact Button
        findViewById(R.id.btnContact).setOnClickListener(v -> {
            Intent intent = new Intent(Intent.ACTION_DIAL);
            intent.setData(Uri.parse("tel:+917209836553"));
            startActivity(intent);
        });

        // Handle Share Button
        findViewById(R.id.btnShare).setOnClickListener(v -> {
            Intent intent = new Intent(Intent.ACTION_SEND);
            intent.setType("text/plain");
            intent.putExtra(Intent.EXTRA_SUBJECT, "Check out Narayan Jee Paan Wale");
            intent.putExtra(Intent.EXTRA_TEXT, webView.getUrl());
            startActivity(Intent.createChooser(intent, "Share via"));
        });

        // Handle About Button
        findViewById(R.id.btnAbout).setOnClickListener(v -> {
            new android.app.AlertDialog.Builder(MainActivity.this)
                .setTitle("About Narayan Jee Paan Wale")
                .setMessage("Premium Online Paan Store and Wedding Service Booking.\n\n" +
                        "We offer: \n" +
                        "• Premium Paan Counter Setup\n" +
                        "• Fruit Stalls & Mocktail Counters\n" +
                        "• Online Product Delivery\n\n" +
                        "Location: Aurangabad, Bihar")
                .setPositiveButton("OK", null)
                .show();
        });

        // Handle Search
        android.widget.EditText etSearch = findViewById(R.id.etSearch);
        findViewById(R.id.btnSearch).setOnClickListener(v -> {
            String query = etSearch.getText().toString().trim();
            if (!query.isEmpty()) {
                webView.evaluateJavascript("window.appSearch && window.appSearch(" + org.json.JSONObject.quote(query) + ");", null);
                
                // Hide keyboard
                android.view.inputmethod.InputMethodManager imm = (android.view.inputmethod.InputMethodManager) getSystemService(Context.INPUT_METHOD_SERVICE);
                if (imm != null) imm.hideSoftInputFromWindow(etSearch.getWindowToken(), 0);
            } else {
                Toast.makeText(MainActivity.this, "Please enter a search term", Toast.LENGTH_SHORT).show();
            }
        });

        // Handle Reset Zoom Button
        findViewById(R.id.btnResetZoom).setOnClickListener(v -> {
            webView.zoomOut();
            webView.zoomOut();
            webView.setInitialScale(100);
            webView.reload();
            Toast.makeText(MainActivity.this, "Zoom reset", Toast.LENGTH_SHORT).show();
        });

        // WebView Settings - Performance & Caching Optimized
        WebSettings webSettings = webView.getSettings();
        webSettings.setJavaScriptEnabled(true);
        webSettings.setDomStorageEnabled(true);
        webSettings.setSupportZoom(true);
        webSettings.setBuiltInZoomControls(true);
        webSettings.setDisplayZoomControls(false);
        webSettings.setUseWideViewPort(true);
        webSettings.setLoadWithOverviewMode(true);
        
        // Cache Configuration
        webSettings.setCacheMode(WebSettings.LOAD_DEFAULT);
        webSettings.setDatabaseEnabled(true);
        webSettings.setAllowFileAccess(true);
        
        // Image Optimizations
        webSettings.setLoadsImagesAutomatically(true);
        if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.O) {
            webSettings.setSafeBrowsingEnabled(true);
        }
        
        webSettings.setUserAgentString("Mozilla/5.0 (Linux; Android 10; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/80.0.3987.99 Mobile Safari/537.36");

        // Custom WebViewClient to handle page loading and errors
        webView.setWebViewClient(new WebViewClient() {
            @Override
            public void onPageStarted(WebView view, String url, android.graphics.Bitmap favicon) {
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
                Toast.makeText(MainActivity.this, "Network Error. Please check your connection.", Toast.LENGTH_SHORT).show();
                super.onReceivedError(view, request, error);
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                String url = request.getUrl().toString();
                
                // Handle WhatsApp links
                if (url.startsWith("whatsapp://") || url.startsWith("https://wa.me/")) {
                    try {
                        Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
                        startActivity(intent);
                        return true;
                    } catch (Exception e) {
                        Toast.makeText(MainActivity.this, "WhatsApp not installed", Toast.LENGTH_SHORT).show();
                        return true;
                    }
                }
                
                // Handle Phone links
                if (url.startsWith("tel:")) {
                    Intent intent = new Intent(Intent.ACTION_DIAL, Uri.parse(url));
                    startActivity(intent);
                    return true;
                }

                return false; // Load inside WebView
            }
        });

        // Pull to Refresh Implementation
        swipeRefreshLayout.setOnRefreshListener(() -> {
            if (isNetworkAvailable()) {
                webView.reload();
            } else {
                Toast.makeText(MainActivity.this, "No Internet", Toast.LENGTH_SHORT).show();
                swipeRefreshLayout.setRefreshing(false);
            }
        });

        // Initial Load
        if (isNetworkAvailable()) {
            webView.loadUrl(websiteUrl);
        } else {
            Toast.makeText(this, "Please check your internet connection", Toast.LENGTH_LONG).show();
        }
    }

    private boolean isNetworkAvailable() {
        ConnectivityManager connectivityManager = (ConnectivityManager) getSystemService(Context.CONNECTIVITY_SERVICE);
        NetworkInfo activeNetworkInfo = connectivityManager.getActiveNetworkInfo();
        return activeNetworkInfo != null && activeNetworkInfo.isConnected();
    }

    private void setupCarousel() {
        LinearLayout carouselContainer = findViewById(R.id.carouselItems);
        String[] titles = {"Meetha Paan", "Wedding Catering", "Mocktails"};
        for (String title : titles) {
            android.widget.TextView tv = new android.widget.TextView(this);
            tv.setText(title);
            tv.setTextColor(android.graphics.Color.WHITE);
            tv.setBackgroundColor(android.graphics.Color.parseColor("#2D6A4F"));
            tv.setPadding(40, 40, 40, 40);
            LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(500, 200);
            lp.setMargins(20, 20, 20, 20);
            tv.setLayoutParams(lp);
            tv.setGravity(android.view.Gravity.CENTER);
            carouselContainer.addView(tv);
        }
    }

    @Override
    public void onBackPressed() {
        if (webView.canGoBack()) {
            webView.goBack();
        } else {
            super.onBackPressed();
        }
    }
}
