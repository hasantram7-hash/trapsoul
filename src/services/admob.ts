// AdMob Service - Web compatible version
// This service works both on web (with fallback) and native (with Capacitor)

export interface AdMobPlugin {
  showBanner(): Promise<void>;
  hideBanner(): Promise<void>;
  showRewardedInterstitial(): Promise<{ rewarded: boolean; error?: string }>;
  setGameplayActive(active: boolean): Promise<void>;
}

declare global {
  interface Window {
    Capacitor?: {
      isNativePlatform?: () => boolean;
      Plugins?: {
        AdMob: AdMobPlugin;
      };
    };
  }
}

class AdMobService {
  private plugin: AdMobPlugin | null = null;
  private isNative: boolean = false;

  constructor() {
    // Check if we're in a Capacitor environment
    try {
      this.isNative = typeof window !== 'undefined' &&
        window.Capacitor?.isNativePlatform?.() === true;
      if (this.isNative && window.Capacitor?.Plugins?.AdMob) {
        this.plugin = window.Capacitor.Plugins.AdMob;
      }
    } catch {
      this.isNative = false;
      this.plugin = null;
    }
  }

  async showBanner(): Promise<void> {
    if (this.plugin) {
      try {
        await this.plugin.showBanner();
      } catch (error) {
        console.warn('Failed to show banner:', error);
      }
    }
  }

  async hideBanner(): Promise<void> {
    if (this.plugin) {
      try {
        await this.plugin.hideBanner();
      } catch (error) {
        console.warn('Failed to hide banner:', error);
      }
    }
  }

  async showRewardedInterstitial(): Promise<boolean> {
    if (this.plugin) {
      try {
        const result = await this.plugin.showRewardedInterstitial();
        return result.rewarded;
      } catch (error) {
        console.warn('Failed to show rewarded interstitial:', error);
        return false;
      }
    }
    // Fallback for web - simulate reward after a short delay
    return new Promise((resolve) => {
      setTimeout(() => resolve(true), 1000);
    });
  }

  async setGameplayActive(active: boolean): Promise<void> {
    if (this.plugin) {
      try {
        await this.plugin.setGameplayActive(active);
      } catch (error) {
        console.warn('Failed to set gameplay active:', error);
      }
    }
  }

  isAvailable(): boolean {
    return this.plugin !== null;
  }
}

export const admob = new AdMobService();