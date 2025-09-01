// main.ts - Enhanced main process with neural voice detection
import { app, BrowserWindow, globalShortcut, clipboard, ipcMain, Menu, Tray, nativeImage } from 'electron';
import { AppConfigSchema } from './types';
import path from 'path';
const { join } = path;

type TTSOptions = any;
type Voice = any;
type AppConfig = any;

class EnhancedTTSApp {
  private mainWindow: Electron.BrowserWindow | null = null;
  private tray: Electron.Tray | null = null;
  private config: AppConfig;

  constructor() {
    // Default configuration with Zod validation
    this.config = AppConfigSchema.parse({
      hotkeys: {},
      tts: { rate: 1.2, volume: 0.8 },
      preferNeuralVoices: true,
      autoSelectBestVoice: true
    });
    
    this.setupApp();
  }

  private setupApp(): void {
    app.on('ready', async () => {
      this.setupIPC();
      await this.createWindow();
      this.setupGlobalShortcuts();
      this.setupSystemTray();
    });

    app.on('window-all-closed', () => {
      if (process.platform !== 'darwin') {
        app.quit();
      }
    });

    app.on('before-quit', () => {
      this.destroyTray();
    });
  }

  private destroyTray(): void {
    if (this.tray) {
      this.tray.destroy();
      this.tray = null;
    }
  }

  private async createWindow(): Promise<void> {
    this.mainWindow = new BrowserWindow({
      width: 500,
      height: 400,
      show: false,
      center: true,
      resizable: true,
      minimizable: true,
      maximizable: true,
      closable: true,
      alwaysOnTop: false,
      skipTaskbar: false,
      webPreferences: {
        nodeIntegration: false,
        contextIsolation: true,
        preload: join(__dirname, 'preload.js')
      } as Electron.WebPreferences,
      title: 'Neural TTS Reader'
    });

    if (this.mainWindow) {
      await this.mainWindow.loadURL(`file://${join(__dirname, 'index.html')}`);
      
      // Show the window once it's ready
      this.mainWindow.once('ready-to-show', () => {
        this.showWindow();
      });
    }
    
    // Wait for voices to load, then filter neural ones
    setTimeout(async () => {
      await this.initializeNeuralVoices();
    }, 1000);
  }

  private async initializeNeuralVoices(): Promise<void> {
    try {
      const allVoices = await this.getAllVoices();
      const neuralVoices = this.filterNeuralVoices(allVoices);
      
      console.log(`Found ${neuralVoices.length} neural voices out of ${allVoices.length} total`);
      
      // Auto-select best neural voice
      if (this.config.autoSelectBestVoice && neuralVoices.length > 0) {
        const bestVoice = this.selectBestNeuralVoice(neuralVoices);
        this.config.tts.voiceName = bestVoice.name;
        console.log(`Auto-selected neural voice: ${bestVoice.name}`);
      }
      
      // Send neural voices to renderer
      this.mainWindow?.webContents.send('neural-voices-loaded', neuralVoices);
      
    } catch (error) {
      console.error('Error initializing neural voices:', error);
    }
  }

  private async getAllVoices(): Promise<Voice[]> {
    return await this.mainWindow?.webContents.executeJavaScript(`
      new Promise((resolve) => {
        const getVoices = () => {
          const voices = speechSynthesis.getVoices().map(voice => ({
            name: voice.name,
            lang: voice.lang,
            voiceURI: voice.voiceURI,
            default: voice.default,
            localService: voice.localService,
            isNeural: false // Will be determined by filtering logic
          }));
          
          if (voices.length > 0) {
            resolve(voices);
          } else {
            // Voices not loaded yet, try again
            speechSynthesis.onvoiceschanged = () => getVoices();
          }
        };
        getVoices();
      })
    `) || [];
  }

  private filterNeuralVoices(voices: Voice[]): Voice[] {
    // Neural voice detection patterns - these are heuristics based on common naming
    const neuralPatterns = [
      /neural/i,
      /natural/i,
      /enhanced/i,
      /premium/i,
      // Microsoft neural voices
      /aria/i, /davis/i, /guy/i, /jane/i, /jason/i, /jenny/i, /nancy/i, /tony/i,
      // Google neural voices  
      /wavenet/i, /standard/i, /studio/i,
      // Apple neural voices (newer ones)
      /enhanced/i, /premium/i,
      // Edge-specific neural voices
      /edge/i
    ];

    const qualityIndicators = [
      'localService', // Local voices are often higher quality
      'premium',
      'enhanced',
      'neural'
    ];

    return voices.map(voice => {
      // Check if voice name matches neural patterns
      const isNeural = neuralPatterns.some(pattern =>
        pattern.test(voice.name) || pattern.test(voice.voiceURI)
      ) ||
      // Additional quality checks
      (voice.localService && qualityIndicators.some(indicator =>
        voice.name.toLowerCase().includes(indicator)
      ));

      return { ...voice, isNeural };
    }).filter(voice => voice.isNeural);
  }

  private selectBestNeuralVoice(neuralVoices: Voice[]): Voice {
    // Prioritize local neural voices in user's language
    const userLang = app.getLocale();
    
    // First preference: local neural voices matching user language
    const localUserLangVoices = neuralVoices.filter(voice => 
      voice.localService && voice.lang.startsWith(userLang)
    );
    
    if (localUserLangVoices.length > 0) {
      return localUserLangVoices[0];
    }
    
    // Second preference: any local neural voices
    const localVoices = neuralVoices.filter(voice => voice.localService);
    if (localVoices.length > 0) {
      return localVoices[0];
    }
    
    // Third preference: neural voices matching user language
    const userLangVoices = neuralVoices.filter(voice => 
      voice.lang.startsWith(userLang)
    );
    
    if (userLangVoices.length > 0) {
      return userLangVoices[0];
    }
    
    // Fallback: first available neural voice
    return neuralVoices[0];
  }

  private setupGlobalShortcuts(): void {
    // Register global shortcuts
    if (this.config.hotkeys.readSelection) {
      globalShortcut.register(this.config.hotkeys.readSelection, () => {
        this.readSelectedText();
      });
    }

    if (this.config.hotkeys.readClipboard) {
      globalShortcut.register(this.config.hotkeys.readClipboard, () => {
        this.readClipboard();
      });
    }

    if (this.config.hotkeys.stopSpeech) {
      globalShortcut.register(this.config.hotkeys.stopSpeech, () => {
        this.stopSpeech();
      });
    }

    if (this.config.hotkeys.pauseResume) {
      globalShortcut.register(this.config.hotkeys.pauseResume, () => {
        this.pauseResumeSpeech();
      });
    }
  }

  private setupSystemTray(): void {
    // Create system tray icon
    const icon = nativeImage.createFromPath(join(__dirname, 'assets', 'tray-icon.png'));
    this.tray = new Tray(icon);
    
    const contextMenu = Menu.buildFromTemplate([
      { label: 'Show App', click: () => this.showWindow() },
      { label: 'Read Clipboard', click: () => this.readClipboard() },
      { label: 'Stop Speech', click: () => this.stopSpeech() },
      { type: 'separator' },
      { label: 'Quit', click: () => app.quit() }
    ]);
    
    this.tray.setContextMenu(contextMenu);
    this.tray.setToolTip('Neural TTS Reader');
  }

  private setupIPC(): void {
    // IPC handlers for renderer communication
    ipcMain.on('get-config', (event: any) => {
      event.returnValue = this.config;
    });
    
    ipcMain.on('update-config', (event: any, newConfig: Partial<AppConfig>) => {
      this.config = { ...this.config, ...newConfig };
      event.returnValue = this.config;
    });
    
    ipcMain.on('speak-text', (event: any, text: string, options?: Partial<TTSOptions>) => {
      this.speakText(text, options).then(() => {
        event.sender.send('speak-text-complete');
      }).catch((error) => {
        event.sender.send('speak-text-error', error.message);
      });
    });
    
    ipcMain.on('stop-speech', (event: any) => {
      this.stopSpeech().then(() => {
        event.sender.send('stop-speech-complete');
      });
    });
    
    ipcMain.on('get-neural-voices', (event: any) => {
      this.getAllVoices().then(voices => {
        const neuralVoices = this.filterNeuralVoices(voices);
        event.sender.send('neural-voices-response', neuralVoices);
      });
    });
  }

  private showWindow(): void {
    if (this.mainWindow) {
      this.mainWindow.show();
      this.mainWindow.focus();
      
      // macOS specific: ensure the app is activated
      if (process.platform === 'darwin') {
        app.focus({ steal: true });
      }
    }
  }

  private async readSelectedText(): Promise<void> {
    // This would require additional implementation to get selected text from active window
    console.log('Reading selected text...');
  }

  private async readClipboard(): Promise<void> {
    const text = clipboard.readText();
    if (text) {
      await this.speakText(text);
    }
  }

  private async speakText(text: string, options?: Partial<TTSOptions>): Promise<void> {
    const ttsOptions = { ...this.config.tts, ...options };
    
    return this.mainWindow?.webContents.executeJavaScript(`
      new Promise((resolve, reject) => {
        try {
          // Stop any current speech
          speechSynthesis.cancel();
          
          const utterance = new SpeechSynthesisUtterance(${JSON.stringify(text)});
          
          // Apply TTS options
          utterance.rate = ${ttsOptions.rate};
          utterance.pitch = ${ttsOptions.pitch};
          utterance.volume = ${ttsOptions.volume};
          
          // Set voice if specified
          if (${JSON.stringify(ttsOptions.voiceName)}) {
            const voices = speechSynthesis.getVoices();
            const selectedVoice = voices.find(voice => voice.name === ${JSON.stringify(ttsOptions.voiceName)});
            if (selectedVoice) {
              utterance.voice = selectedVoice;
            }
          }
          
          utterance.onend = () => resolve();
          utterance.onerror = (error) => reject(error);
          
          speechSynthesis.speak(utterance);
        } catch (error) {
          reject(error);
        }
      })
    `);
  }

  private async stopSpeech(): Promise<void> {
    return this.mainWindow?.webContents.executeJavaScript(`
      speechSynthesis.cancel();
    `);
  }

  private async pauseResumeSpeech(): Promise<void> {
    return this.mainWindow?.webContents.executeJavaScript(`
      if (speechSynthesis.speaking && !speechSynthesis.paused) {
        speechSynthesis.pause();
      } else if (speechSynthesis.paused) {
        speechSynthesis.resume();
      }
    `);
  }
}

// Initialize the app
new EnhancedTTSApp();