// Imagens importadas pela interface: o build (esbuild, loader dataurl) as embute no HTML.
declare module '*.png' { const src: string; export default src; }
