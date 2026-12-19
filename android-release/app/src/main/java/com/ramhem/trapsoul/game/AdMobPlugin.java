package com.ramhem.trapsoul;

import android.util.Log;
import android.webkit.JavascriptInterface;

import com.getcapacitor.Bridge;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "AdMob")
public class AdMobPlugin extends Plugin {

    private static final String TAG = "TRAPSOUL_AdMobPlugin";
    private MainActivity mainActivity;

    @Override
    public void load() {
        mainActivity = (MainActivity) getActivity();
    }

    @PluginMethod
    public void showBanner(PluginCall call) {
        if (mainActivity != null) {
            mainActivity.setGameplayActive(false);
            call.resolve();
        } else {
            call.reject("MainActivity not available");
        }
    }

    @PluginMethod
    public void hideBanner(PluginCall call) {
        if (mainActivity != null) {
            mainActivity.setGameplayActive(true);
            call.resolve();
        } else {
            call.reject("MainActivity not available");
        }
    }

    @PluginMethod
    public void showRewardedInterstitial(PluginCall call) {
        if (mainActivity != null) {
            mainActivity.showRewardedInterstitialAd(new MainActivity.RewardCallback() {
                @Override
                public void onRewardEarned() {
                    call.resolve(new com.getcapacitor.JSObject().put("rewarded", true));
                }

                @Override
                public void onRewardFailed(String error) {
                    call.resolve(new com.getcapacitor.JSObject().put("rewarded", false).put("error", error));
                }
            });
        } else {
            call.reject("MainActivity not available");
        }
    }

    @PluginMethod
    public void setGameplayActive(PluginCall call) {
        Boolean active = call.getBoolean("active");
        if (mainActivity != null && active != null) {
            mainActivity.setGameplayActive(active);
            call.resolve();
        } else {
            call.reject("MainActivity not available or missing 'active' parameter");
        }
    }
}