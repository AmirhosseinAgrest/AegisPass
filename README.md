# AegisPass

A professional, secure, modern password manager and generator browser extension.

## Features

- 🔐 **Secure Password Generator** - Generate strong passwords with customizable options
- 🔒 **Encrypted Vault** - Store passwords securely with AES-256-GCM encryption
- 🔑 **Master Password** - All data protected by a single master password
- 🎨 **Beautiful UI** - Modern, minimal design with dark/light themes
- ⚡ **Fast & Lightweight** - Built with React + Vite for optimal performance
- 🌐 **Autofill** - Seamlessly fill login forms on websites

## Installation

### Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

Load Extension
Run npm run build
Open Chrome and go to chrome://extensions
Enable "Developer mode"
Click "Load unpacked"
Select the dist folder
Security
AES-256-GCM encryption for all stored data
PBKDF2 key derivation from master password
Master password is never stored
All encryption happens locally
If master password is forgotten, data is unrecoverable
Architecture
text

aegispass/
├── public/           # Static assets & manifest
├── src/
│   ├── background/   # Service worker
│   ├── components/   # React components
│   ├── context/      # React context providers
│   ├── hooks/        # Custom hooks
│   ├── pages/        # Page components
│   ├── types/        # TypeScript types
│   └── utils/        # Utility functions
Tech Stack
React 18 - UI framework
TypeScript - Type safety
Vite - Build tool
TailwindCSS - Styling
Manifest V3 - Chrome extension API
Screenshots
Generator
Vault
Settings

Roadmap
 Phase 1: Project setup + UI shell
 Phase 2: Password generator + strength analyzer
 Phase 3: Master password + encryption + vault
 Phase 4: Autofill system
 Phase 5: Backup/restore + final polish
License
MIT
