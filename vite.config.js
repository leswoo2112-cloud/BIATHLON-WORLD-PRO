
/* ==================================================
   BIATHLON WORLD PRO
   FILE 04 / 37 - vite.config.js
   ADVANCED BUILD CONFIGURATION
   VERSION 0.1.0
================================================== */

import { defineConfig } from 'vite';
import { fileURLToPath, URL } from 'node:url';

/* ==================================================
   01. PROJECT PATH
================================================== */

const ROOT = fileURLToPath(
  new URL('.', import.meta.url)
);

const resolvePath = (path) => {
  return fileURLToPath(
    new URL(path, import.meta.url)
  );
};

/* ==================================================
   02. GAME CONFIGURATION
================================================== */

const GAME = Object.freeze({

  name: 'BIATHLON WORLD PRO',

  version: '0.1.0',

  edition: 'TEAM BETA',

  defaultLanguage: 'ko',

  developmentPort: 5173,

  previewPort: 4173,

  supportedPlatforms: [
    'desktop',
    'laptop',
    'tablet',
    'mobile'
  ],

  gameModeCount: 28

});

/* ==================================================
   03. VITE CONFIGURATION
================================================== */

export default defineConfig(({ command, mode }) => {

  const isDevelopment = command === 'serve';

  return {

    /* ==============================================
       PROJECT ROOT
    ============================================== */

    root: ROOT,

    base: './',

    appType: 'spa',

    publicDir: 'public',

    cacheDir: 'node_modules/.vite',

    /* ==============================================
       GLOBAL GAME CONSTANTS
    ============================================== */

    define: {

      __BWP_NAME__: JSON.stringify(
        GAME.name
      ),

      __BWP_VERSION__: JSON.stringify(
        GAME.version
      ),

      __BWP_EDITION__: JSON.stringify(
        GAME.edition
      ),

      __BWP_LANGUAGE__: JSON.stringify(
        GAME.defaultLanguage
      ),

      __BWP_MODE_COUNT__: JSON.stringify(
        GAME.gameModeCount
      ),

      __BWP_DEV__: JSON.stringify(
        isDevelopment
      ),

      __BWP_BUILD_MODE__: JSON.stringify(
        mode
      )

    },

    /* ==============================================
       MODULE PATH ALIASES
    ============================================== */

    resolve: {

      alias: {

        '@': ROOT,

        '@core': resolvePath('./core'),

        '@world': resolvePath('./world'),

        '@race': resolvePath('./race'),

        '@career': resolvePath('./career'),

        '@presentation': resolvePath('./presentation'),

        '@assets': resolvePath('./assets')

      },

      dedupe: [

        'three',

        '@dimforge/rapier3d-compat'

      ]

    },

    /* ==============================================
       GAME RESOURCE SUPPORT
    ============================================== */

    assetsInclude: [

      // 3D MODELS

      '**/*.glb',
      '**/*.gltf',
      '**/*.fbx',
      '**/*.obj',
      '**/*.mtl',

      // MODEL DATA

      '**/*.bin',
      '**/*.bvh',
      '**/*.dae',

      // TEXTURES

      '**/*.ktx2',
      '**/*.dds',
      '**/*.hdr',
      '**/*.exr',
      '**/*.webp',
      '**/*.avif',

      // AUDIO

      '**/*.mp3',
      '**/*.wav',
      '**/*.ogg',
      '**/*.m4a',
      '**/*.flac',

      // VIDEO

      '**/*.mp4',
      '**/*.webm',

      // SHADERS

      '**/*.glsl',
      '**/*.vert',
      '**/*.frag',

      // DATA

      '**/*.csv',
      '**/*.geojson',

      // FONT RESOURCES

      '**/*.woff',
      '**/*.woff2'

    ],

    /* ==============================================
       DEVELOPMENT SERVER
    ============================================== */

    server: {

      host: '0.0.0.0',

      port: GAME.developmentPort,

      strictPort: true,

      open: false,

      cors: false,

      fs: {

        strict: true,

        allow: [
          ROOT
        ],

        deny: [

          '.env',
          '.env.*',
          '*.{crt,pem,key}',
          '**/.git/**',
          '**/server/**'

        ]

      },

      watch: {

        ignored: [

          '**/dist/**',
          '**/server/**',
          '**/.git/**',
          '**/coverage/**'

        ]

      }

    },

    /* ==============================================
       PREVIEW SERVER
    ============================================== */

    preview: {

      host: '0.0.0.0',

      port: GAME.previewPort,

      strictPort: true,

      open: false,

      cors: false

    },

    /* ==============================================
       DEPENDENCY OPTIMIZATION
    ============================================== */

    optimizeDeps: {

      include: [

        'three',

        '@dimforge/rapier3d-compat'

      ]

    },

    /* ==============================================
       PRODUCTION BUILD
    ============================================== */

    build: {

      // Modern browser compatibility

      target: [

        'es2022',

        'chrome107',

        'edge107',

        'firefox104',

        'safari16'

      ],

      cssTarget: [

        'chrome107',

        'safari16'

      ],

      // GitHub Pages output folder

      outDir: 'dist',

      assetsDir: 'assets',

      emptyOutDir: true,

      copyPublicDir: true,

      // Small resource embedding

      assetsInlineLimit: 4096,

      // Separate CSS resources

      cssCodeSplit: true,

      cssMinify: true,

      // Production JavaScript optimization

      minify: true,

      // Debugging information

      sourcemap: false,

      // Module preloading

      modulePreload: {

        polyfill: true

      },

      // Build statistics

      reportCompressedSize: true,

      chunkSizeWarningLimit: 1000,

      // Build entry

      rolldownOptions: {

        input: resolvePath('./index.html'),

        output: {

          entryFileNames:
            'assets/js/[name]-[hash].js',

          chunkFileNames:
            'assets/js/[name]-[hash].js',

          assetFileNames: (assetInfo) => {

            const name = (
              assetInfo.names?.[0] ||
              'resource'
            ).toLowerCase();

            /* CSS */

            if (/\.css$/.test(name)) {

              return 'assets/css/[name]-[hash][extname]';

            }

            /* 3D MODELS */

            if (
              /\.(glb|gltf|fbx|obj|mtl|bin|dae|bvh)$/
                .test(name)
            ) {

              return 'assets/models/[name]-[hash][extname]';

            }

            /* IMAGES AND TEXTURES */

            if (
              /\.(png|jpg|jpeg|webp|avif|svg|gif|hdr|exr|ktx2|dds)$/
                .test(name)
            ) {

              return 'assets/textures/[name]-[hash][extname]';

            }

            /* AUDIO */

            if (
              /\.(mp3|wav|ogg|m4a|flac)$/
                .test(name)
            ) {

              return 'assets/audio/[name]-[hash][extname]';

            }

            /* VIDEO */

            if (
              /\.(mp4|webm)$/
                .test(name)
            ) {

              return 'assets/video/[name]-[hash][extname]';

            }

            /* FONTS */

            if (
              /\.(woff|woff2|ttf|otf)$/
                .test(name)
            ) {

              return 'assets/fonts/[name]-[hash][extname]';

            }

            /* WEBASSEMBLY */

            if (/\.wasm$/.test(name)) {

              return 'assets/wasm/[name]-[hash][extname]';

            }

            /* DEFAULT */

            return 'assets/resources/[name]-[hash][extname]';

          }

        }

      }

    },

    /* ==============================================
       WEB WORKER CONFIGURATION
    ============================================== */

    worker: {

      format: 'es'

    },

    /* ==============================================
       JSON DATA CONFIGURATION
    ============================================== */

    json: {

      namedExports: true,

      stringify: 'auto'

    },

    /* ==============================================
       ENVIRONMENT VARIABLES
    ============================================== */

    envPrefix: 'VITE_',

    /* ==============================================
       DEVELOPMENT LOGGING
    ============================================== */

    logLevel: 'info',

    clearScreen: false

  };

});

/* ==================================================
   BIATHLON WORLD PRO
   END OF FILE 04 / 37
================================================== */
