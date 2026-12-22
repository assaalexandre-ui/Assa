import type { MetadataRoute } from 'next';

// Permet d'ajouter l'application à l'écran d'accueil du téléphone (fidèles comme équipe).
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'EMCV – Gestion de l’église',
    short_name: 'EMCV',
    start_url: '/',
    display: 'standalone',
    background_color: '#15253c',
    theme_color: '#15253c',
    lang: 'fr',
    icons: [
      { src: '/icone-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icone-512.png', sizes: '512x512', type: 'image/png' },
    ],
  };
}
