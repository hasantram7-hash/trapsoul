import React from 'react';
import { GameSettings, ColorBlindMode } from '../types/game';
import { retroAudio } from '../audio/retroAudio';
import { gameStorage } from '../storage/gameStorage';
import { X, Volume2, VolumeX, Music, Monitor, Eye, Sliders, ShieldCheck, FileText, Shield } from 'lucide-react';

interface Props {
  settings: GameSettings;
  adsRemoved: boolean;
  onUpdate: () => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<Props> = ({ settings, adsRemoved, onUpdate, onClose }) => {
  const lang = settings.language;
  const [showPrivacyPolicy, setShowPrivacyPolicy] = React.useState(false);

  const handleToggleSound = () => {
    const next = !settings.soundEnabled;
    retroAudio.setSoundEnabled(next);
    gameStorage.saveSettings({ soundEnabled: next });
    retroAudio.playClick();
    onUpdate();
  };

  const handleToggleMusic = () => {
    const next = !settings.musicEnabled;
    retroAudio.setMusicEnabled(next);
    gameStorage.saveSettings({ musicEnabled: next });
    retroAudio.playClick();
    onUpdate();
  };

  const handleSoundVolume = (val: number) => {
    retroAudio.setSfxVolume(val);
    gameStorage.saveSettings({ sfxVolume: val });
    onUpdate();
  };

  const handleMusicVolume = (val: number) => {
    retroAudio.setMusicVolume(val);
    gameStorage.saveSettings({ musicVolume: val });
    onUpdate();
  };

  const handleToggleCrt = () => {
    const next = !settings.crtFilter;
    gameStorage.saveSettings({ crtFilter: next });
    retroAudio.playClick();
    onUpdate();
  };

  const handleToggleScreenShake = () => {
    const next = !settings.screenShake;
    gameStorage.saveSettings({ screenShake: next });
    retroAudio.playClick();
    onUpdate();
  };

  const handleChangeLanguage = (newLang: 'en' | 'hi') => {
    gameStorage.saveSettings({ language: newLang });
    retroAudio.playClick();
    onUpdate();
  };

  const handleChangeColorBlind = (mode: ColorBlindMode) => {
    gameStorage.saveSettings({ colorBlindMode: mode });
    retroAudio.playClick();
    onUpdate();
  };

  const handleChangeTouchSize = (size: 'compact' | 'normal' | 'large') => {
    gameStorage.saveSettings({ touchControlsSize: size });
    retroAudio.playClick();
    onUpdate();
  };

  const handleRemoveAds = () => {
    gameStorage.removeAds();
    retroAudio.playDoorEnter();
    onUpdate();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4 select-none">
      <div className="relative w-full max-w-2xl bg-[#190b06] border-2 border-amber-600 rounded-2xl shadow-[0_0_35px_rgba(234,88,12,0.3)] overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-amber-900 bg-[#261008]">
          <h2 className="text-base sm:text-lg font-bold font-['Press_Start_2P'] text-amber-400">
            {lang === 'hi' ? 'सेटिंग्स (विकल्प)' : 'GAME SETTINGS'}
          </h2>
          <button
            onClick={() => {
              retroAudio.playClick();
              onClose();
            }}
            className="p-1.5 rounded-lg bg-red-950 hover:bg-red-800 text-amber-200 border border-red-700 cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-6">
          {/* Audio Section */}
          <div className="space-y-3">
            <h3 className="font-['Press_Start_2P'] text-xs text-amber-500 flex items-center gap-2">
              <Volume2 size={14} />
              <span>{lang === 'hi' ? 'ध्वनि और संगीत' : 'AUDIO CONTROLS'}</span>
            </h3>

            {/* Sound FX */}
            <div className="flex items-center justify-between bg-[#130703] p-3 rounded-lg border border-amber-950">
              <div className="flex items-center gap-2 text-xs font-['Silkscreen'] text-amber-200">
                <button
                  onClick={handleToggleSound}
                  className="p-1.5 rounded bg-amber-900/60 hover:bg-amber-800 cursor-pointer"
                >
                  {settings.soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} className="text-red-400" />}
                </button>
                <span>{lang === 'hi' ? 'ध्वनि प्रभाव (SFX)' : 'Sound Effects (SFX)'}</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={settings.soundEnabled ? settings.sfxVolume : 0}
                onChange={(e) => handleSoundVolume(parseFloat(e.target.value))}
                className="w-32 accent-amber-500 cursor-pointer"
              />
            </div>

            {/* Chiptune Music */}
            <div className="flex items-center justify-between bg-[#130703] p-3 rounded-lg border border-amber-950">
              <div className="flex items-center gap-2 text-xs font-['Silkscreen'] text-amber-200">
                <button
                  onClick={handleToggleMusic}
                  className="p-1.5 rounded bg-amber-900/60 hover:bg-amber-800 cursor-pointer"
                >
                  <Music size={16} className={settings.musicEnabled ? 'text-amber-300' : 'text-stone-600'} />
                </button>
                <span>{lang === 'hi' ? 'चिपट्यून संगीत (Music)' : 'Chiptune Music'}</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={settings.musicEnabled ? settings.musicVolume : 0}
                onChange={(e) => handleMusicVolume(parseFloat(e.target.value))}
                className="w-32 accent-amber-500 cursor-pointer"
              />
            </div>
          </div>

          {/* Visuals & Accessibility */}
          <div className="space-y-3">
            <h3 className="font-['Press_Start_2P'] text-xs text-amber-500 flex items-center gap-2">
              <Monitor size={14} />
              <span>{lang === 'hi' ? 'डिस्प्ले और सुगमता' : 'DISPLAY & ACCESSIBILITY'}</span>
            </h3>

            {/* CRT Scanline Filter */}
            <div className="flex items-center justify-between bg-[#130703] p-3 rounded-lg border border-amber-950">
              <span className="text-xs font-['Silkscreen'] text-amber-200">
                {lang === 'hi' ? 'सीआरटी स्कैनलाइन फ़िल्टर (CRT Filter)' : 'CRT Retro Scanline Filter'}
              </span>
              <button
                onClick={handleToggleCrt}
                className={`px-3 py-1 rounded text-xs font-['Silkscreen'] cursor-pointer transition ${
                  settings.crtFilter ? 'bg-amber-600 text-black font-bold' : 'bg-stone-800 text-stone-400'
                }`}
              >
                {settings.crtFilter ? 'ON' : 'OFF'}
              </button>
            </div>

            {/* Screen Shake */}
            <div className="flex items-center justify-between bg-[#130703] p-3 rounded-lg border border-amber-950">
              <span className="text-xs font-['Silkscreen'] text-amber-200">
                {lang === 'hi' ? 'मौत पर स्क्रीन कंपन (Screen Shake)' : 'Death Screen Shake Effect'}
              </span>
              <button
                onClick={handleToggleScreenShake}
                className={`px-3 py-1 rounded text-xs font-['Silkscreen'] cursor-pointer transition ${
                  settings.screenShake ? 'bg-amber-600 text-black font-bold' : 'bg-stone-800 text-stone-400'
                }`}
              >
                {settings.screenShake ? 'ON' : 'OFF'}
              </button>
            </div>

            {/* Color Blind Mode */}
            <div className="flex items-center justify-between bg-[#130703] p-3 rounded-lg border border-amber-950">
              <span className="text-xs font-['Silkscreen'] text-amber-200 flex items-center gap-1.5">
                <Eye size={14} />
                <span>{lang === 'hi' ? 'रंग-अंधता मोड' : 'Color-Blind Palette'}</span>
              </span>
              <div className="flex gap-1.5">
                {(['normal', 'high_contrast', 'deuteranopia'] as ColorBlindMode[]).map((mode) => (
                  <button
                    key={mode}
                    onClick={() => handleChangeColorBlind(mode)}
                    className={`px-2 py-1 rounded text-[10px] font-['Silkscreen'] cursor-pointer capitalize ${
                      settings.colorBlindMode === mode
                        ? 'bg-amber-500 text-black font-bold'
                        : 'bg-stone-800 text-stone-300'
                    }`}
                  >
                    {mode.replace('_', ' ')}
                  </button>
                ))}
              </div>
            </div>

            {/* Touch Controls Scale */}
            <div className="flex items-center justify-between bg-[#130703] p-3 rounded-lg border border-amber-950">
              <span className="text-xs font-['Silkscreen'] text-amber-200 flex items-center gap-1.5">
                <Sliders size={14} />
                <span>{lang === 'hi' ? 'टच बटन का आकार' : 'Touch Controls Size'}</span>
              </span>
              <div className="flex gap-1.5">
                {(['compact', 'normal', 'large'] as const).map((sz) => (
                  <button
                    key={sz}
                    onClick={() => handleChangeTouchSize(sz)}
                    className={`px-2 py-1 rounded text-[10px] font-['Silkscreen'] cursor-pointer capitalize ${
                      settings.touchControlsSize === sz
                        ? 'bg-amber-500 text-black font-bold'
                        : 'bg-stone-800 text-stone-300'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Language Selection */}
          <div className="space-y-3">
            <h3 className="font-['Press_Start_2P'] text-xs text-amber-500">
              {lang === 'hi' ? 'भाषा (LANGUAGE)' : 'LANGUAGE'}
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => handleChangeLanguage('en')}
                className={`py-2 rounded-lg border font-['Silkscreen'] text-xs cursor-pointer transition ${
                  lang === 'en'
                    ? 'bg-amber-600 text-black font-bold border-amber-400'
                    : 'bg-[#130703] text-amber-200 border-amber-950'
                }`}
              >
                English
              </button>
              <button
                onClick={() => handleChangeLanguage('hi')}
                className={`py-2 rounded-lg border font-['Silkscreen'] text-xs cursor-pointer transition ${
                  lang === 'hi'
                    ? 'bg-amber-600 text-black font-bold border-amber-400'
                    : 'bg-[#130703] text-amber-200 border-amber-950'
                }`}
              >
                हिन्दी (Hindi)
              </button>
            </div>
          </div>

          {/* Android APK for APKPure Section */}
          <div className="pt-3 border-t border-amber-950 space-y-2">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-xs font-['Press_Start_2P'] text-[#FFD84D]">
                  {lang === 'hi' ? 'एंड्रॉयड APK पैकेज (APKPure)' : 'ANDROID APK (APKPURE)'}
                </h4>
                <p className="text-[10px] text-amber-200/70 font-['Silkscreen'] mt-0.5">
                  {lang === 'hi'
                    ? 'फ़ाइल स्थान: /android-release/TRAPSOUL-v1.0.0-release.apk'
                    : 'File Location: /android-release/TRAPSOUL-v1.0.0-release.apk'}
                </p>
              </div>
              <a
                href="/TRAPSOUL-v1.0.0-release.apk"
                download="TRAPSOUL-v1.0.0-release.apk"
                onClick={() => retroAudio.playDoorEnter()}
                className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-black font-bold text-xs font-['Silkscreen'] flex items-center gap-1.5 shadow-md cursor-pointer"
              >
                <span>{lang === 'hi' ? 'APK डाउनलोड' : 'DOWNLOAD APK'}</span>
              </a>
            </div>
          </div>

          {/* Monetization / Remove Ads */}
          <div className="pt-2 border-t border-amber-950 flex items-center justify-between">
            <div className="text-xs font-['Silkscreen'] text-amber-300/80">
              <div>{lang === 'hi' ? 'विज्ञापन हटाएँ' : 'Remove Interstitial Ads'}</div>
              <div className="text-[10px] text-amber-400/50">
                {adsRemoved
                  ? (lang === 'hi' ? 'विज्ञापन हटा दिए गए हैं! पूर्ण अनुभव सक्रिय।' : 'Ads are permanently removed!')
                  : (lang === 'hi' ? 'एकमुश्त अनलॉक (सिमुलेटेड)' : 'One-time upgrade (Free simulated unlock)')}
              </div>
            </div>
            {adsRemoved ? (
              <span className="px-3 py-1.5 rounded bg-emerald-900/60 text-emerald-300 border border-emerald-700 text-xs font-['Silkscreen'] flex items-center gap-1">
                <ShieldCheck size={14} /> {lang === 'hi' ? 'हटा दिया गया' : 'REMOVED'}
              </span>
            ) : (
              <button
                onClick={handleRemoveAds}
                className="px-3 py-1.5 rounded bg-amber-600 hover:bg-amber-500 text-black font-bold text-xs font-['Silkscreen'] cursor-pointer shadow-md"
              >
                {lang === 'hi' ? 'विज्ञापन हटाएं' : 'REMOVE ADS'}
              </button>
            )}
          </div>

          {/* Privacy Policy */}
          <div className="pt-3 border-t border-amber-950 flex items-center justify-between">
            <div className="text-xs font-['Silkscreen'] text-amber-300/80">
              <div className="flex items-center gap-2">
                <FileText size={14} className="text-amber-400" />
                <span>{lang === 'hi' ? 'गोपनीयता नीति' : 'Privacy Policy'}</span>
              </div>
              <div className="text-[10px] text-amber-400/50 mt-0.5">
                {lang === 'hi'
                  ? 'हम आपके डेटा को कैसे एकत्रित और उपयोग करते हैं'
                  : 'How we collect and use your data'}
              </div>
            </div>
            <button
              onClick={() => {
                retroAudio.playClick();
                setShowPrivacyPolicy(true);
              }}
              className="px-3 py-1.5 rounded bg-stone-800 hover:bg-stone-700 text-amber-200 border border-stone-700 text-xs font-['Silkscreen'] cursor-pointer flex items-center gap-1.5"
            >
              <Shield size={14} />
              <span>{lang === 'hi' ? 'देखें' : 'VIEW'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Privacy Policy Modal */}
      {showPrivacyPolicy && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm p-4 select-none" onClick={() => setShowPrivacyPolicy(false)}>
          <div className="relative w-full max-w-3xl bg-[#1a0c07] border-2 border-amber-600 rounded-2xl shadow-[0_0_40px_rgba(245,158,11,0.4)] overflow-hidden flex flex-col max-h-[90vh]" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-4 border-b border-amber-900 bg-[#261008]">
              <h2 className="text-base sm:text-lg font-bold font-['Press_Start_2P'] text-amber-400">
                {lang === 'hi' ? 'गोपनीयता नीति' : 'PRIVACY POLICY'}
              </h2>
              <button
                onClick={() => {
                  retroAudio.playClick();
                  setShowPrivacyPolicy(false);
                }}
                className="p-1.5 rounded-lg bg-red-950 hover:bg-red-800 text-amber-200 border border-red-700 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            <div className="p-6 overflow-y-auto space-y-4 text-amber-200 font-['Silkscreen'] text-xs leading-relaxed">
              <p className="text-amber-400 font-bold">
                {lang === 'hi' ? 'TRAPSOUL: कर्सड एडिशन - गोपनीयता नीति' : 'TRAPSOUL: Cursed Edition - Privacy Policy'}
              </p>
              <p className="text-amber-200/70">
                {lang === 'hi'
                  ? 'अंतिम अद्यतन: 19 दिसंबर, 2026'
                  : 'Last Updated: December 19, 2026'}
              </p>

              <div className="border-t border-amber-950 pt-4 space-y-3">
                <h3 className="text-amber-500 font-['Press_Start_2P'] text-xs">
                  {lang === 'hi' ? '1. हम कौन सा डेटा एकत्रित करते हैं' : '1. Information We Collect'}
                </h3>
                <p>
                  {lang === 'hi'
                    ? 'TRAPSOUL एक स्थानीय-प्रथम गेम है। हम कोई व्यक्तिगत पहचान योग्य जानकारी (PII) एकत्रित नहीं करते। गेम स्थानीय रूप से संग्रहीत करता है:'
                    : 'TRAPSOUL is a local-first game. We do not collect personally identifiable information (PII). The game stores locally:'}
                </p>
                <ul className="list-disc list-inside space-y-1 text-amber-200/70 ml-4">
                  <li>{lang === 'hi' ? 'खेल प्रगति (स्तर पूर्ण, मृत्यु, आत्माएं, सितारे)' : 'Game progress (levels cleared, deaths, souls, stars)'}</li>
                  <li>{lang === 'hi' ? 'कस्टमाइज़ेशन प्राथमिकताएं (स्किन, हैट, सेटिंग्स)' : 'Customization preferences (skins, hats, settings)'}</li>
                  <li>{lang === 'hi' ? 'विज्ञापन प्राथमिकताएं और सहमति स्थिति' : 'Ad preferences and consent state'}</li>
                </ul>
              </div>

              <div className="border-t border-amber-950 pt-4 space-y-3">
                <h3 className="text-amber-500 font-['Press_Start_2P'] text-xs">
                  {lang === 'hi' ? '2. तृतीय-पक्ष सेवाएं' : '2. Third-Party Services'}
                </h3>
                <p>
                  {lang === 'hi'
                    ? 'TRAPSOUL विज्ञापन और विश्लेषण के लिए Google AdSense / AdMob का उपयोग करता है। ये सेवाएं संसाधित कर सकती हैं:'
                    : 'TRAPSOUL uses Google AdSense / AdMob for advertising and analytics. These services may process:'}
                </p>
                <ul className="list-disc list-inside space-y-1 text-amber-200/70 ml-4">
                  <li>{lang === 'hi' ? 'गुमनाम डिवाइस पहचानकर्ता (विज्ञापन आईडी)' : 'Anonymous device identifiers (Ad ID)'}</li>
                  <li>{lang === 'hi' ? 'IP पता (भौगोलिक लक्ष्यीकरण के लिए)' : 'IP address (for geo-targeting)'}</li>
                  <li>{lang === 'hi' ? 'विज्ञापन इंटरैक्शन डेटा (इंप्रेशन, क्लिक)' : 'Ad interaction data (impressions, clicks)'}</li>
                </ul>
                <p className="text-amber-200/70">
                  {lang === 'hi'
                    ? 'Google की गोपनीयता नीति: <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" className="underline text-amber-400 hover:text-amber-300">policies.google.com/privacy</a>'
                    : "Google's Privacy Policy: <a href=\"https://policies.google.com/privacy\" target=\"_blank\" rel=\"noopener noreferrer\" className=\"underline text-amber-400 hover:text-amber-300\">policies.google.com/privacy</a>"}
                </p>
              </div>

              <div className="border-t border-amber-950 pt-4 space-y-3">
                <h3 className="text-amber-500 font-['Press_Start_2P'] text-xs">
                  {lang === 'hi' ? '3. विज्ञापन वैयक्तिकरण और सहमति' : '3. Ad Personalization & Consent'}
                </h3>
                <p className="text-amber-200/70">
                  {lang === 'hi'
                    ? 'डिफ़ॉल्ट रूप से, गैर-वैयक्तिकृत विज्ञापन दिखाए जाते हैं। यदि आप क्षेत्रीय नियमों (जैसे GDPR, CCPA) के अधीन हैं, तो Google सहमति प्रबंधन प्लेटफ़ॉर्म (CMP) के माध्यम से वैयक्तिकृत विज्ञापनों के लिए सहमति का अनुरोध करेगा। आप किसी भी समय सेटिंग्स में विज्ञापन वैयक्तिकरण ऑप्ट-आउट प्रबंधित कर सकते हैं।'
                    : 'By default, non-personalized ads are shown. If you are subject to regional regulations (e.g., GDPR, CCPA), Google will request consent for personalized ads via the Consent Management Platform (CMP). You can manage ad personalization opt-outs in Settings at any time.'}
                </p>
              </div>

              <div className="border-t border-amber-950 pt-4 space-y-3">
                <h3 className="text-amber-500 font-['Press_Start_2P'] text-xs">
                  {lang === 'hi' ? '4. डेटा प्रतिधारण और हटाना' : '4. Data Retention & Deletion'}
                </h3>
                <p className="text-amber-200/70">
                  {lang === 'hi'
                    ? 'सभी गेम डेटा आपके डिवाइस पर स्थानीय रूप से संग्रहीत होता है। गेम को अनइंस्टॉल करने या ब्राउज़र डेटा साफ़ करने से सभी प्रगति मिट जाती है। हम कोई सर्वर-साइड डेटा संग्रहीत नहीं करते।'
                    : 'All game data is stored locally on your device. Uninstalling the game or clearing browser data erases all progress. We store no server-side data.'}
                </p>
              </div>

              <div className="border-t border-amber-950 pt-4 space-y-3">
                <h3 className="text-amber-500 font-['Press_Start_2P'] text-xs">
                  {lang === 'hi' ? '5. संपर्क' : '5. Contact'}
                </h3>
                <p className="text-amber-200/70">
                  {lang === 'hi'
                    ? 'गोपनीयता संबंधी प्रश्नों के लिए: <a href="mailto:privacy@trapsoul.game" className="underline text-amber-400 hover:text-amber-300">privacy@trapsoul.game</a>'
                    : 'For privacy inquiries: <a href="mailto:privacy@trapsoul.game" className="underline text-amber-400 hover:text-amber-300">privacy@trapsoul.game</a>'}
                </p>
              </div>

              <div className="border-t border-amber-950 pt-4 space-y-3">
                <h3 className="text-amber-500 font-['Press_Start_2P'] text-xs">
                  {lang === 'hi' ? '6. AdSense / AdMob प्रकाशक जानकारी' : '6. AdSense / AdMob Publisher Info'}
                </h3>
                <p className="text-amber-200/70 text-[10px]">
                  {lang === 'hi'
                    ? 'वेब AdSense: pub-4647159990347590 | Android AdMob: pub-1352153538954102'
                    : 'Web AdSense: pub-4647159990347590 | Android AdMob: pub-1352153538954102'}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
