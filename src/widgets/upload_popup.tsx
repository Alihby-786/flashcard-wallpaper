import { renderWidget, usePlugin } from '@remnote/plugin-sdk';
import { useEffect, useState } from 'react';
import '../style.css';

const IMAGE_KEY = 'wallpaper-image';
const MAX_SIDE = 2560;

// Shrink big photos so they store and load quickly.
function toDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, MAX_SIDE / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(img.src);
      resolve(canvas.toDataURL('image/jpeg', 0.88));
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}

function UploadPopup() {
  const plugin = usePlugin();
  const [preview, setPreview] = useState<string | undefined>();
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    plugin.storage.getLocal<string>(IMAGE_KEY).then((v) => setPreview(v || undefined));
  }, []);

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      const url = await toDataUrl(file);
      await plugin.storage.setLocal(IMAGE_KEY, url);
      setPreview(url);
      await plugin.app.toast('Wallpaper saved');
    } catch {
      await plugin.app.toast('Could not read that image');
    }
    setBusy(false);
  };

  const remove = async () => {
    await plugin.storage.setLocal(IMAGE_KEY, '');
    setPreview(undefined);
  };

  return (
    <div className="p-4 flex flex-col gap-3" style={{ width: 360 }}>
      <h2 className="text-lg font-semibold">Flashcard wallpaper</h2>
      {preview ? (
        <img src={preview} style={{ width: '100%', borderRadius: 8, maxHeight: 200, objectFit: 'cover' }} />
      ) : (
        <div className="text-sm opacity-70">No wallpaper set.</div>
      )}
      <label className="px-3 py-2 rounded text-center cursor-pointer" style={{ background: '#6366f1', color: 'white' }}>
        {busy ? 'Saving…' : preview ? 'Change image' : 'Choose image'}
        <input type="file" accept="image/*" onChange={onFile} style={{ display: 'none' }} />
      </label>
      {preview && (
        <button className="px-3 py-2 rounded" style={{ border: '1px solid #888' }} onClick={remove}>
          Remove wallpaper
        </button>
      )}
      <div className="text-xs opacity-60">Adjust opacity in Settings → Plugins → Flashcard Wallpaper.</div>
    </div>
  );
}

renderWidget(UploadPopup);
