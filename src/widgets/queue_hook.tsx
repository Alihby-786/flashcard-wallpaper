import { renderWidget, usePlugin } from '@remnote/plugin-sdk';
import { useEffect } from 'react';
import { IN_QUEUE_KEY } from '../apply';

// Invisible widget in the flashcard toolbar: tells the main plugin when practice is open.
function QueueHook() {
  const plugin = usePlugin();
  useEffect(() => {
    plugin.storage.setSession(IN_QUEUE_KEY, true);
    return () => {
      plugin.storage.setSession(IN_QUEUE_KEY, false);
    };
  }, []);
  return null;
}

renderWidget(QueueHook);
