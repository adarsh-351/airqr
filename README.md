# AirQR — Offline Device-to-Device Data Transfer

Privacy-first offline data transfer application that allows users to transfer data between two devices without internet access.

## Features

- QR-based pairing and device discovery
- Direct local file transfer via WebRTC
- Support for multiple file types (documents, images, videos, audio, etc.)
- Quick Data mode for text/URL sharing via QR
- Transfer progress tracking with speed and ETA
- Transfer history with local storage
- Dark/light theme support
- Responsive design for desktop and mobile

## Tech Stack

- React 18 + TypeScript
- Vite
- TailwindCSS
- Zustand (state management)
- WebRTC (peer-to-peer data channels)
- QRCode.react (QR generation)
- Html5Qrcode (QR scanning)
- Lucide React (icons)

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

### Build

```bash
npm run build
```

### Preview

```bash
npm run preview
```

## Architecture

```
src/
├── app/           # Page components
├── components/    # Reusable UI components
├── core/          # Core logic (store, connection, QR, security)
├── services/      # Connection services (WebRTC, local network)
├── types/         # TypeScript interfaces
└── utils/         # Utility functions
```

## Security

- No cloud upload for core transfer
- No permanent credentials in QR codes
- Encrypted transport via WebRTC DTLS
- Temporary pairing sessions
- Automatic session cleanup

## License

MIT
