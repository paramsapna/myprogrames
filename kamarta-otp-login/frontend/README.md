Kamarta OTP Login System - Frontend

Setup:

```bash
cd frontend
cp .env.example .env # fill Firebase + API base
npm install
npm run dev
```

Build mobile with Capacitor:

```bash
npm run build
npx cap sync
npx cap add android # once
npx cap add ios     # once (macOS)

npx cap open android
# npx cap open ios
```

Notes:
- Web uses invisible reCAPTCHA automatically via Firebase.
- Native uses `@capacitor-firebase/authentication` for phone verification.
