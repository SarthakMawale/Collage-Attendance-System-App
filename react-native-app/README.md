# Campus Attendance — React Native

This Expo app is a new mobile client for the existing College Attendance backend. It does not replace or modify the Node.js / Express / PostgreSQL backend or the Flutter app.

## Setup

1. Install Node.js 20 LTS or newer and the Expo Go app on your Android device.
2. From this directory run:
   ```bash
   npm install
   ```
3. Copy `.env.example` to `.env` and set `EXPO_PUBLIC_API_URL` to the deployed backend origin (for example, the Render service URL). Do not put database credentials or JWT secrets in this file.
4. Start Expo:
   ```bash
   npx expo start
   ```
5. Scan the Expo QR code with Expo Go.

For a local backend, Android emulator uses `http://10.0.2.2:4000`; a physical phone must use the computer's LAN IP address, e.g. `http://192.168.1.20:4000`.

## Included in this starter

- JWT login and session restoration using Expo SecureStore
- Role-aware home experience for ADMIN, TEACHER and STUDENT
- Admin user/class directory and teacher class list
- Student attendance history and admin daily/weekly/monthly report requests
- Campus notices and profile
- QR scanner connected to the existing `POST /attendance/scan` endpoint

## Backend compatibility notes

The app calls the existing routes and sends the existing `emailOrRoll` login field. QR scanning currently sends `{ "qrData": "..." }`; confirm the exact body accepted by your deployed `/attendance/scan` route before production use. If the backend expects a different field or additional class/session information, update only the client request adapter after checking the server contract.

Some admin/teacher workflows (create users/classes, assign teachers, manual attendance and CSV file download) are planned next; this initial migration scaffold deliberately avoids guessing their request payloads. The backend remains unchanged.

## Security

- Keep `.env` out of Git.
- Never put PostgreSQL credentials, JWT secrets, or service admin credentials in the mobile app.
- Use HTTPS for deployed API traffic.
- Keep authorization decisions on the backend; client-side role checks are only for navigation and presentation.
