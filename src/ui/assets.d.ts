// Imagens viram data URL no empacotamento (tools/build.ts), para o jogo funcionar offline e em arquivo único.
declare module '*.png' { const src: string; export default src; }
