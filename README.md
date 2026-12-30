# UPI Smart QR

A premium, privacy-first web application for Indian merchants, shopkeepers, freelancers, and businesses to generate, customize, display, and share branded UPI payment QR codes.

## Features

- **Manual & Import Workflows**: Enter UPI details manually or upload an existing UPI QR code image (PNG, JPG, JPEG, WEBP) to decode and extract `pa`, `pn`, `am`, `cu`, `tn`, and `tr` client-side.
- **Official UPI Payment URI Generation**: Encodes the requested amount directly inside the newly generated QR code (`upi://pay?pa=...&pn=...&cu=INR&am=...`). Supports fixed amounts as well as open ("Any Amount") QRs.
- **Live Branded Standee Preview**: Real-time payment card preview with business logo, payee name, formatted INR amount (`₹1,250.00`), scannable QR code, UPI ID, and scanability verification.
- **Export & Share**: Download full branded standee PNG (2x/3x/4x), raw QR PNG, SVG vector, copy UPI URI/ID, native Web Share API, and WhatsApp payment request sharing.
- **Full-Screen Counter Display**: Dedicated customer-facing digital standee mode with browser Fullscreen API support and optional branding toggle.
- **Multiple QR Profiles**: Save, search, sort, filter, edit, duplicate, export, import, and delete QR profiles locally in `localStorage`.
- **Light / Dark / System Themes**: Complete fintech color system persisted locally.
- **100% Client-Side Privacy**: Uploaded QR images, logos, and profiles never leave your device. Never collects UPI PINs, OTPs, or banking credentials.

## Tech Stack

- React 18 + TypeScript + Vite
- Tailwind CSS
- Lucide React icons
- Framer Motion (respects `prefers-reduced-motion`)
- Zustand (persisted state)
- `qrcode` (QR generation)
- `@zxing/browser` (client-side QR image decoding & verification)
- `html-to-image` (high-resolution PNG card export)

## Local Development

```bash
npm install
npm run dev
```

## Type Check & Production Build

```bash
npm run lint
npm run build
```

## Deployment on Vercel

This project includes a `vercel.json` SPA rewrite configuration and is ready for zero-config deployment on Vercel:

1. Push this repository to GitHub.
2. Import the repository in Vercel.
3. Keep the default Vite settings (`npm run build`, output directory `dist`).
4. Deploy.

> **Disclaimer**: UPI Smart QR generates payment request QR codes only and does not process or verify payments.
