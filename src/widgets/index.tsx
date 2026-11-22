import { declareIndexPlugin, type ReactRNPlugin, AppEvents, WidgetLocation } from '@remnote/plugin-sdk';
import { IMAGE_KEY, IN_QUEUE_KEY } from '../apply';
import '../style.css';
import '../index.css';
import { showWallpaper, clearWallpaper, OPACITY_ID } from '../apply';

async function onActivate(plugin: ReactRNPlugin) {
  await plugin.settings.registerNumberSetting({
    id: OPACITY_ID,
    title: 'Wallpaper opacity (0-100)',
    defaultValue: 30,
  });

  await plugin.app.registerCommand({
    id: 'set-wallpaper',
    name: 'Flashcard Wallpaper: Upload image',
    action: async () => plugin.widget.openPopup('upload_popup'),
  });

  // The upload window.
  await plugin.app.registerWidget('upload_popup', WidgetLocation.Popup, {
    dimensions: { height: 'auto', width: 400 },
  });

  // Shown only while practising flashcards.
  await plugin.app.registerWidget('queue_hook', WidgetLocation.QueueToolbar, {
    dimensions: { height: 0, width: 0 },
  });

  // Backup in case the toolbar slot isn't shown.
  let inQueue = false;
  const refresh = () => (inQueue ? showWallpaper(plugin) : clearWallpaper(plugin));
  const setQueue = (v: boolean) => {
    inQueue = v;
    refresh();
  };
  plugin.event.addListener(AppEvents.QueueEnter, undefined, () => setQueue(true));
  plugin.event.addListener(AppEvents.QueueExit, undefined, () => setQueue(false));
  plugin.event.addListener(AppEvents.StorageSessionChange, IN_QUEUE_KEY, async () =>
    setQueue(!!(await plugin.storage.getSession<boolean>(IN_QUEUE_KEY)))
  );
  plugin.event.addListener(AppEvents.StorageLocalChange, IMAGE_KEY, refresh);
  plugin.event.addListener(AppEvents.SettingChanged, OPACITY_ID, refresh);
}

async function onDeactivate(plugin: ReactRNPlugin) {
  await clearWallpaper(plugin);
}

declareIndexPlugin(onActivate, onDeactivate);
