# 🎤 Neural TTS Reader

An enhanced Text-to-Speech Electron application with neural voice detection and advanced features.

## ✨ Features

- **Neural Voice Detection**: Automatically detects and prioritizes high-quality neural voices
- **Global Hotkeys**: Control TTS from anywhere on your system
- **Modern UI**: Beautiful, responsive interface with real-time controls
- **Type Safety**: Built with TypeScript and Zod for robust type validation
- **Cross-Platform**: Works on macOS, Windows, and Linux
- **System Tray**: Minimize to tray for quick access
- **Clipboard Integration**: Read text directly from clipboard

## 🚀 Quick Start

### Prerequisites

- Node.js v22+ (for native TypeScript support)
- npm or yarn

### Installation

1. **Clone or download the project files**

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the application** (no build step needed with Node.js v22)
   ```bash
   npm start
   ```

### Development Mode

For development with auto-rebuild:
```bash
npm run dev
```

## 🎯 Usage

### Main Interface

1. **Text Input**: Enter text in the textarea or use global hotkeys
2. **Voice Selection**: Choose from detected neural voices
3. **Controls**: Adjust speed, pitch, and volume
4. **Playback**: Use play, stop, and pause/resume buttons

### Global Hotkeys

- **Cmd+Shift+R** (Ctrl+Shift+R on Windows/Linux): Read selected text
- **Cmd+Shift+C**: Read clipboard content
- **Cmd+Shift+S**: Stop speech
- **Cmd+Shift+P**: Pause/Resume speech

### System Tray

The app minimizes to the system tray for quick access:
- Right-click the tray icon for context menu
- Quick actions for reading clipboard and stopping speech

## 🔧 Configuration

The app automatically detects and configures neural voices. Configuration is managed through:

- **Auto Voice Selection**: Prioritizes local neural voices in your system language
- **Persistent Settings**: Voice and playback preferences are saved
- **Real-time Updates**: Changes apply immediately

## 🏗️ Project Structure

```
localreader/
├── types.ts          # Zod schemas and TypeScript types
├── main.ts           # Main Electron process with neural voice detection
├── preload.js        # Secure IPC bridge
├── index.html        # Renderer UI with modern interface
├── package.json      # Dependencies and scripts
├── tsconfig.json     # TypeScript configuration
└── README.md         # This file
```

## 🧠 Neural Voice Detection

The app uses intelligent heuristics to detect neural/high-quality voices:

- **Pattern Matching**: Identifies neural voices by name patterns
- **Quality Indicators**: Prioritizes local and enhanced voices
- **Auto Selection**: Chooses the best available voice for your language
- **Fallback Support**: Works with standard voices if neural ones aren't available

## 📦 Building for Distribution

### Create distributable packages:

```bash
# Build and package
npm run dist

# Package only (without rebuild)
npm run pack
```

This creates platform-specific installers in the `release/` directory.

## 🛠️ Development

### Tech Stack

- **Electron**: Cross-platform desktop framework
- **TypeScript**: Type-safe JavaScript
- **Zod**: Runtime type validation
- **Modern CSS**: Responsive design with backdrop filters

### Code Style

- Uses Biome code standards
- Prefers `async/await` over promises
- Prefers `for...of` over `forEach`
- TypeScript strict mode enabled

### Adding Features

1. **Types**: Add new schemas to `types.ts`
2. **Main Process**: Extend `main.ts` for system integration
3. **Renderer**: Update `index.html` for UI changes
4. **IPC**: Use `preload.js` for secure communication

## 🐛 Troubleshooting

### No Neural Voices Found
- Ensure your system has modern TTS voices installed
- On macOS: Check System Preferences > Accessibility > Spoken Content
- On Windows: Install additional voices from Microsoft Store
- On Linux: Install `espeak-ng` or `festival` packages

### Global Hotkeys Not Working
- Check if other apps are using the same shortcuts
- Run the app with administrator/sudo privileges if needed
- Verify hotkey permissions in system settings

### Build Errors
- Ensure Node.js 18+ is installed
- Clear `node_modules` and reinstall: `rm -rf node_modules && npm install`
- Check TypeScript compilation: `npm run build`

## 📄 License

MIT License - feel free to use and modify as needed.

## 🤝 Contributing

Contributions welcome! Please:

1. Follow the existing code style
2. Add types for new features
3. Test on multiple platforms
4. Update documentation

---

**Enjoy your enhanced text-to-speech experience! 🎉**