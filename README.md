# Four Kings (com.fourkings.game)
## Build APK via GitHub Actions
1. Buat repo baru, unggah seluruh isi folder ini (termasuk `.github/`) ke branch utama.
2. Buka tab Actions > "Build APK" (jalan otomatis saat push, atau Run workflow).
3. Unduh artifact `app-debug`, ekstrak, pasang `app-debug.apk`.

Build lokal: JDK 17, Android SDK 34, Gradle 8.7, lalu `gradle :app:assembleDebug`.
Gradle wrapper tidak disertakan. Debug keystore dibuat otomatis, jadi APK dari run CI berbeda
bisa perlu uninstall dulu sebelum dipasang.

## Kontrol
Geser kiri: gerak. Geser kanan: bidik (tanpa bidik, otomatis ke musuh terdekat). Serangan otomatis. PC: WASD + mouse.
