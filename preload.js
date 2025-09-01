// preload.js - Secure IPC bridge between main and renderer processes
const { contextBridge, ipcRenderer } = require('electron');

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
  // Configuration methods
  getConfig: () => ipcRenderer.sendSync('get-config'),
  updateConfig: (config) => ipcRenderer.sendSync('update-config', config),
  
  // TTS methods
  speakText: (text, options) => {
    return new Promise((resolve, reject) => {
      ipcRenderer.once('speak-text-complete', () => resolve());
      ipcRenderer.once('speak-text-error', (_event, error) => reject(new Error(error)));
      ipcRenderer.send('speak-text', text, options);
    });
  },
  stopSpeech: () => {
    return new Promise((resolve) => {
      ipcRenderer.once('stop-speech-complete', () => resolve());
      ipcRenderer.send('stop-speech');
    });
  },
  
  // Voice methods
  getNeuralVoices: () => {
    return new Promise((resolve) => {
      ipcRenderer.once('neural-voices-response', (_event, voices) => resolve(voices));
      ipcRenderer.send('get-neural-voices');
    });
  },
  
  // Event listeners
  onNeuralVoicesLoaded: (callback) => {
    ipcRenderer.on('neural-voices-loaded', (_event, voices) => callback(voices));
  },
  
  // Remove listeners
  removeAllListeners: (channel) => {
    ipcRenderer.removeAllListeners(channel);
  },
  
  // System methods
  getSystemInfo: () => ({
    platform: process.platform,
    arch: process.arch,
    version: process.version
  })
});

// Log that preload script has loaded
console.log('Preload script loaded successfully');