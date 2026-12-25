# Integrations

| Service | Environment | Behaviour when missing |
| --- | --- | --- |
| PostgreSQL | `DATABASE_URL` | API cannot start usefully |
| Google Play Billing | `GOOGLE_PLAY_PACKAGE_NAME`, `GOOGLE_PLAY_SERVICE_ACCOUNT_JSON` | Unused while memberships are not on sale. Play confirm returns 503 if called without credentials |
| Razorpay | `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` | Unused for membership checkout. Legacy confirm/webhook remain for old orders |
| Gemini | `GEMINI_API_KEY` | Career agent returns 503 |
| OpenAI-compatible | `OPENAI_API_KEY`, `OPENAI_BASE_URL` | Used when Gemini is not selected |
| Google login | `GOOGLE_CLIENT_ID` | Google endpoint returns 503 |
| Comnexa OTP | `COMNEXA_API_KEY`, `COMNEXA_BASE_URL`, admin setting `comnexa` | Production OTP send returns 503 until a key is saved. Development falls back to a server-logged local OTP |
| SMTP | `SMTP_URL` | Unused for login. Accounts sign in with mobile OTP |
| FCM | `FCM_SERVER_KEY` | In-app notifications still work |
| S3 | `S3_*` | Local private disk storage is used |

AdMob belongs in the native Android app. The web UI keeps labelled ad slots and does not invent impressions or revenue.

| AdMob item | Value |
| --- | --- |
| Publisher ID | `pub-1475323931624357` |
| App ID | `ca-app-pub-1475323931624357~8178753084` |
| Banner | `ca-app-pub-1475323931624357/3890501206` |
| Native advanced | `ca-app-pub-1475323931624357/2142305261` |
| Rewarded | `ca-app-pub-1475323931624357/3056940843` |
| Interstitial | `ca-app-pub-1475323931624357/5698406893` |

Local builds keep `VITE_ADMOB_USE_TEST_ADS=true` so Google sample units are used. The Android debug APK also uses Google sample units, with the real app ID in the manifest. A release APK uses the live unit IDs above. App-open and app-close ads are not configured. `public/app-ads.txt` and `public/ads.txt` authorise this publisher. The Android app exposes `window.NearKaamAds` for banner, native, interstitial and rewarded ads.

Never mark a payment, payout or application successful without provider or employer confirmation.
