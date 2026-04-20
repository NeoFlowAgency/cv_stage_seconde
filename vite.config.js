import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main:            resolve(__dirname, 'index.html'),
        portfolio:       resolve(__dirname, 'portfolio.html'),
        timeline:        resolve(__dirname, 'timeline.html'),
        'neoflow-bos':   resolve(__dirname, 'projects/neoflow-bos.html'),
        'neoflow-agency':resolve(__dirname, 'projects/neoflow-agency.html'),
        'jarvis':        resolve(__dirname, 'projects/jarvis.html'),
        'horizon-drone': resolve(__dirname, 'projects/horizon-drone.html'),
        'bras-robotique':resolve(__dirname, 'projects/bras-robotique.html'),
      },
    },
  },
});
