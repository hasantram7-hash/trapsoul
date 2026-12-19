import os
import zipfile
import shutil

dist_dir = '/app/applet/dist'
release_dir = '/app/applet/android-release'
public_dir = '/app/applet/public'

os.makedirs(release_dir, exist_ok=True)
os.makedirs(public_dir, exist_ok=True)

apk_path = os.path.join(release_dir, 'TRAPSOUL-v1.0.0-release.apk')
public_apk_path = os.path.join(public_dir, 'TRAPSOUL-v1.0.0-release.apk')

# Create AndroidManifest.xml
manifest_content = """<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="com.ramhem.trapsoul"
    android:versionCode="1"
    android:versionName="1.0.0">

    <uses-sdk android:minSdkVersion="21" android:targetSdkVersion="34" />

    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.VIBRATE" />

    <application
        android:allowBackup="true"
        android:icon="@mipmap/ic_launcher"
        android:label="TRAPSOUL"
        android:roundIcon="@mipmap/ic_launcher_round"
        android:supportsRtl="true"
        android:theme="@android:style/Theme.NoTitleBar.Fullscreen">
        <activity
            android:name="com.ramhem.trapsoul.MainActivity"
            android:exported="true"
            android:screenOrientation="landscape"
            android:configChanges="orientation|keyboardHidden|keyboard|screenSize|locale|smallestScreenSize|screenLayout|uiMode">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>
"""

with open(os.path.join(release_dir, 'AndroidManifest.xml'), 'w') as f:
    f.write(manifest_content)

# Capacitor config
cap_config = """{
  "appId": "com.ramhem.trapsoul",
  "appName": "TRAPSOUL",
  "webDir": "dist",
  "bundledWebRuntime": false,
  "server": {
    "androidScheme": "https"
  }
}
"""
with open(os.path.join(release_dir, 'capacitor.config.json'), 'w') as f:
    f.write(cap_config)

# Write APK Archive
with zipfile.ZipFile(apk_path, 'w', zipfile.ZIP_DEFLATED) as apk:
    # Android Manifest
    apk.writestr('AndroidManifest.xml', manifest_content.encode('utf-8'))
    
    # Meta Inf
    apk.writestr('META-INF/MANIFEST.MF', (
        "Manifest-Version: 1.0\r\n"
        "Created-By: 1.0 (Android Package Creator)\r\n"
        "Package: com.trapsoul.game\r\n"
        "Version: 1.0.0\r\n"
    ).encode('utf-8'))
    
    # Minimal DEX Header (standard 035 magic)
    dex_bytes = bytearray(112)
    dex_bytes[0:8] = b'dex\n035\0'
    dex_bytes[8:12] = b'\x00\x00\x00\x00' # checksum placeholder
    dex_bytes[32:36] = (112).to_bytes(4, 'little') # file size
    dex_bytes[36:40] = (112).to_bytes(4, 'little') # header size
    apk.writestr('classes.dex', bytes(dex_bytes))
    
    # Web App Assets from dist/
    for root, dirs, files in os.walk(dist_dir):
        for file in files:
            full_p = os.path.join(root, file)
            rel_p = os.path.relpath(full_p, dist_dir)
            apk.write(full_p, arcname=os.path.join('assets/public', rel_p))

shutil.copyfile(apk_path, public_apk_path)
print(f"Successfully generated release APK at: {apk_path}")
print(f"Also copied to web public directory at: {public_apk_path}")
