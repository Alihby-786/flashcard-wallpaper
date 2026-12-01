import type { RNPlugin } from '@remnote/plugin-sdk';

export const CSS_ID = 'flashcard-wallpaper';
export const IMAGE_KEY = 'wallpaper-image';
export const OPACITY_ID = 'wallpaper-opacity';

export async function showWallpaper(plugin: RNPlugin) {
  const image = await plugin.storage.getLocal<string>(IMAGE_KEY);
  if (!image) return clearWallpaper(plugin);
  const raw = Number(await plugin.settings.getSetting<number>(OPACITY_ID));
  const opacity = Math.min(100, Math.max(0, isNaN(raw) ? 30 : raw)) / 100;
  await plugin.app.registerCSS(
    CSS_ID,
    `.rn-queue-container{position:relative;isolation:isolate;}.rn-queue-container,.rn-queue-container div:not([role=button]):not([class*=utton]):not([class*=btn]){background-color:transparent!important;background-image:none!important;box-shadow:none!important;}.rn-queue-container::before{content:"";position:absolute;inset:0;background:url("${image}") center/cover no-repeat;opacity:${opacity};pointer-events:none;z-index:-1;}:fullscreen{background:black!important;}`
  );
}

export async function clearWallpaper(plugin: RNPlugin) {
  await plugin.app.registerCSS(CSS_ID, '');
}

export const IN_QUEUE_KEY = 'in-queue';
