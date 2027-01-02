import { copyFileSync, cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('../', import.meta.url).pathname;
const output = process.env.BARCANTO_PUBLIC_OUTPUT || join(root, 'public');
const files = [
  '404.html',
  'app.js',
  'director.css',
  'herms-video.css',
  'herms-video.html',
  'index.html',
  'plan-with-antonia/index.html',
  'plan-with-antonio/index.html',
  'plan-with-antonio/intake.js',
  'plan-with-antonio/samples/make-the-first-cast.mp4',
  'plan-with-antonio/samples/make-the-first-cast.jpg',
  'plan-with-antonio/samples/breaking-the-scroll.mp4',
  'plan-with-antonio/samples/breaking-the-scroll.jpg',
  'plan-with-antonio/samples/corvette-after-dark.mp4',
  'plan-with-antonio/samples/corvette-after-dark.jpg',
  'plan-with-antonio/samples/chat-news-brief.mp4',
  'plan-with-antonio/samples/chat-news-brief.jpg',
  'plan-with-antonio/samples/chat-news-brief-closeup.webp',
  'plan-with-antonio/samples/nola-living-podcast.mp4',
  'plan-with-antonio/samples/nola-living-podcast.jpg',
  'plan-with-antonio/samples/your-move.mp4',
  'plan-with-antonio/samples/your-move.jpg',
  'plan-with-antonio/antonio-headshot.webp',
  'plan-with-antonio/avatars/chat.webp',
  'plan-with-antonio/avatars/luna.webp',
  'plan-with-antonio/avatars/nova.webp',
  'plan-with-antonio/avatars/nova-studio.webp',
  'plan-with-antonio/avatars/barcanto.webp',
  'plan-with-antonio/avatars/herms.webp',
  'plan-with-antonio/avatars/sammy.webp',
  'plan-with-antonio/thumbnails/product-ads.webp',
  'plan-with-antonio/thumbnails/local-service.webp',
  'plan-with-antonio/thumbnails/restaurant-promos.webp',
  'plan-with-antonio/thumbnails/real-estate-listings.webp',
  'plan-with-antonio/thumbnails/short-stories.webp',
  'plan-with-antonio/thumbnails/explainer-videos.webp',
  'plan-with-antonio/thumbnails/event-promos.webp',
  'plan-with-antonio/thumbnails/social-video-series.webp',
  'plan-with-antonio/thumbnails/news-briefs-navy.webp',
  'plan-with-antonio/thumbnails/car-videos.webp',
  'plan-with-antonio/thumbnails/brand-videos.webp',
  'plan-with-antonio/thumbnails/brand-videos-chat-roastery.webp',
  'plan-with-antonio/thumbnails/cartoon-style-videos.webp',
  'plan-with-bob/index.html',
  'privacy.html',
  'robots.txt',
  'sitemap.xml',
  'styles.css',
  'terms.html',
  'tiktokNSA6WrjEbFUJYjgT1fOTYWDkHca40oPk.txt',
  'tiktokO50zu9Bbrg0HO5HFjcPgyiiDFJIUZ2T4.txt',
  'tiktokWuHCOtIQQmStvGPmBxaJvTKGicsgdl5W.txt',
  'oauth2callback/index.html',
  'assets/images/barcanto-b-metal-city-20260929.jpg',
  'assets/images/barcanto-b-header-cutout-20260929.png',
  'assets/images/barcanto-cinematic-coast-2026.png',
];

if (existsSync(output)) throw new Error(`Refusing to overwrite existing output: ${output}`);
mkdirSync(output, { recursive: true });
for (const file of files) {
  const destination = join(output, file);
  mkdirSync(join(destination, '..'), { recursive: true });
  copyFileSync(join(root, file), destination);
}
for (const dir of ['playground', 'playground-assets', 'playground-media', 'brand', 'jelly-lab', 'websites', 'games']) {
  cpSync(join(root, dir), join(output, dir), { recursive: true });
}
writeFileSync(join(output, '.nojekyll'), '');
console.log(`Built public site with ${files.length} files.`);
