package com.ramhem.trapsoul;

import android.os.Bundle;
import android.util.Log;
import android.view.View;
import android.widget.FrameLayout;
import android.widget.LinearLayout;

import com.getcapacitor.BridgeActivity;
import com.google.android.gms.ads.AdError;
import com.google.android.gms.ads.AdListener;
import com.google.android.gms.ads.AdRequest;
import com.google.android.gms.ads.AdSize;
import com.google.android.gms.ads.AdView;
import com.google.android.gms.ads.FullScreenContentCallback;
import com.google.android.gms.ads.LoadAdError;
import com.google.android.gms.ads.MobileAds;
import com.google.android.gms.ads.initialization.InitializationStatus;
import com.google.android.gms.ads.initialization.OnInitializationCompleteListener;
import com.google.android.gms.ads.rewardedinterstitial.RewardItem;
import com.google.android.gms.ads.rewardedinterstitial.RewardedInterstitialAd;
import com.google.android.gms.ads.rewardedinterstitial.RewardedInterstitialAdLoadCallback;

public class MainActivity extends BridgeActivity {

    private static final String TAG = "TRAPSOUL_AdMob";
    private static final String BANNER_AD_UNIT_ID = "ca-app-pub-1352153538954102/3653885417";
    private static final String REWARDED_INTERSTITIAL_AD_UNIT_ID = "ca-app-pub-1352153538954102/7491545306";

    private AdView bannerAdView;
    private RewardedInterstitialAd rewardedInterstitialAd;
    private boolean isGameplayActive = false;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        // Initialize Mobile Ads SDK
        MobileAds.initialize(this, new OnInitializationCompleteListener() {
            @Override
            public void onInitializationComplete(InitializationStatus initializationStatus) {
                Log.d(TAG, "MobileAds initialized");
            }
        });

        // Create banner ad
        createBannerAd();

        // Load rewarded interstitial ad
        loadRewardedInterstitialAd();
    }

    private void createBannerAd() {
        bannerAdView = new AdView(this);
        bannerAdView.setAdUnitId(BANNER_AD_UNIT_ID);
        bannerAdView.setAdSize(AdSize.SMART_BANNER);

        // Add banner to the layout
        FrameLayout layout = (FrameLayout) findViewById(android.R.id.content);
        if (layout != null) {
            LinearLayout.LayoutParams params = new LinearLayout.LayoutParams(
                    LinearLayout.LayoutParams.MATCH_PARENT,
                    LinearLayout.LayoutParams.WRAP_CONTENT);
            params.gravity = android.view.Gravity.BOTTOM | android.view.Gravity.CENTER_HORIZONTAL;
            bannerAdView.setLayoutParams(params);
            layout.addView(bannerAdView);
        }

        // Load banner ad
        loadBannerAd();

        // Initially show banner (will be hidden during gameplay)
        setBannerVisibility(true);
    }

    private void loadBannerAd() {
        AdRequest adRequest = new AdRequest.Builder().build();
        bannerAdView.loadAd(adRequest);

        bannerAdView.setAdListener(new AdListener() {
            @Override
            public void onAdLoaded() {
                Log.d(TAG, "Banner ad loaded");
                if (!isGameplayActive) {
                    bannerAdView.setVisibility(View.VISIBLE);
                }
            }

            @Override
            public void onAdFailedToLoad(LoadAdError adError) {
                Log.e(TAG, "Banner ad failed to load: " + adError.getMessage());
            }

            @Override
            public void onAdClicked() {
                Log.d(TAG, "Banner ad clicked");
            }
        });
    }

    private void loadRewardedInterstitialAd() {
        RewardedInterstitialAd.load(this, REWARDED_INTERSTITIAL_AD_UNIT_ID,
                new AdRequest.Builder().build(),
                new RewardedInterstitialAdLoadCallback() {
                    @Override
                    public void onAdLoaded(RewardedInterstitialAd ad) {
                        rewardedInterstitialAd = ad;
                        Log.d(TAG, "Rewarded interstitial ad loaded");

                        rewardedInterstitialAd.setFullScreenContentCallback(new FullScreenContentCallback() {
                            @Override
                            public void onAdDismissedFullScreenContent() {
                                Log.d(TAG, "Rewarded interstitial ad dismissed");
                                // Preload next ad
                                loadRewardedInterstitialAd();
                            }

                            @Override
                            public void onAdFailedToShowFullScreenContent(AdError adError) {
                                Log.e(TAG, "Rewarded interstitial ad failed to show: " + adError.getMessage());
                                loadRewardedInterstitialAd();
                            }
                        });
                    }

                    @Override
                    public void onAdFailedToLoad(LoadAdError loadAdError) {
                        Log.e(TAG, "Rewarded interstitial ad failed to load: " + loadAdError.getMessage());
                        rewardedInterstitialAd = null;
                    }
                });
    }

    public void showRewardedInterstitialAd(final RewardCallback callback) {
        runOnUiThread(new Runnable() {
            @Override
            public void run() {
                if (rewardedInterstitialAd != null) {
                    rewardedInterstitialAd.show(MainActivity.this, new com.google.android.gms.ads.OnUserEarnedRewardListener() {
                        @Override
                        public void onUserEarnedReward(RewardItem rewardItem) {
                            Log.d(TAG, "User earned reward: " + rewardItem.getAmount() + " " + rewardItem.getType());
                            if (callback != null) {
                                callback.onRewardEarned();
                            }
                        }
                    });
                } else {
                    Log.w(TAG, "Rewarded interstitial ad not ready");
                    if (callback != null) {
                        callback.onRewardFailed("Ad not ready");
                    }
                    loadRewardedInterstitialAd();
                }
            }
        });
    }

    public void setGameplayActive(boolean active) {
        isGameplayActive = active;
        setBannerVisibility(!active);
    }

    private void setBannerVisibility(boolean visible) {
        runOnUiThread(new Runnable() {
            @Override
            public void run() {
                if (bannerAdView != null) {
                    bannerAdView.setVisibility(visible ? View.VISIBLE : View.GONE);
                }
            }
        });
    }

    public interface RewardCallback {
        void onRewardEarned();
        void onRewardFailed(String error);
    }

    @Override
    protected void onDestroy() {
        if (bannerAdView != null) {
            bannerAdView.destroy();
        }
        super.onDestroy();
    }
}