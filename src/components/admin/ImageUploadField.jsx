import { useId, useRef, useState } from 'react';
import { IMAGE_PRESETS } from '@/components/admin/adminConstants';
import { joorchinAdminClient } from '@/lib/joorchin';

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('خطا در خواندن فایل'));
    reader.readAsDataURL(file);
  });
}

async function compressImageToDataUrl(file, maxDimension = 1000, quality = 0.82) {
  const rawUrl = await readFileAsDataUrl(file);
  if (file.type === 'image/svg+xml') return rawUrl;

  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const { naturalWidth: w, naturalHeight: h } = img;
      if (!w || !h) {
        resolve(rawUrl);
        return;
      }
      const scale = Math.min(1, maxDimension / Math.max(w, h));
      const targetW = Math.max(1, Math.round(w * scale));
      const targetH = Math.max(1, Math.round(h * scale));

      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(rawUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, targetW, targetH);
      const outputType = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
      try {
        const compressed = canvas.toDataURL(outputType, quality);
        resolve(compressed.length < rawUrl.length ? compressed : rawUrl);
      } catch {
        resolve(rawUrl);
      }
    };
    img.onerror = () => resolve(rawUrl);
    img.src = rawUrl;
  });
}

export default function ImageUploadField({
  label = 'عکس',
  value,
  onChange,
  compact = false,
}) {
  const inputId = useId();
  const fileInputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [showGallery, setShowGallery] = useState(false);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [error, setError] = useState('');

  const handleFiles = async (files) => {
    const file = files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('لطفاً فقط فایل تصویری (JPG، PNG یا WebP) انتخاب کنید.');
      return;
    }
    if (file.size > 12 * 1024 * 1024) {
      setError('حجم تصویر نباید بیشتر از ۱۲ مگابایت باشد.');
      return;
    }

    setError('');
    setUploading(true);
    try {
      if (joorchinAdminClient.auth.getSession()?.access_token) {
        try {
          const uploaded = await joorchinAdminClient.backoffice.media.uploadAsset(
            file,
            label || file.name,
          );
          if (uploaded?.url) {
            onChange(uploaded.url);
            setShowGallery(false);
            return;
          }
        } catch {
          // Fall back to compressed local data URL if media upload endpoint rejects
        }
      }
      const dataUrl = await compressImageToDataUrl(file);
      onChange(dataUrl);
      setShowGallery(false);
    } catch {
      setError('آپلود تصویر با خطا مواجه شد. لطفاً دوباره تلاش کنید.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragging(false);
    handleFiles(e.dataTransfer?.files);
  };

  return (
    <div className="flex flex-col gap-2">
      {label ? (
        <div className="flex items-center justify-between gap-2">
          <label htmlFor={inputId} className="font-label text-label-md text-light-on-surface">
            {label}
          </label>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setShowGallery((p) => !p);
                setShowUrlInput(false);
              }}
              className="font-label text-label-sm text-light-primary hover:underline"
            >
              {showGallery ? 'بستن گالری آماده' : 'گالری آماده'}
            </button>
            <button
              type="button"
              onClick={() => {
                setShowUrlInput((p) => !p);
                setShowGallery(false);
              }}
              className="font-label text-label-sm text-light-secondary hover:text-light-on-surface"
            >
              {showUrlInput ? 'بستن لینک' : 'لینک عکس'}
            </button>
          </div>
        </div>
      ) : null}

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={`rounded-md border border-dashed transition-colors ${
          dragging
            ? 'border-light-primary bg-light-surface-variant/30'
            : 'border-light-outline-variant bg-light-surface-container-lowest hover:border-light-on-surface'
        } ${compact ? 'p-2.5' : 'p-3'}`}
      >
        <input
          id={inputId}
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={(e) => handleFiles(e.target.files)}
          className="sr-only"
        />

        <div className="flex flex-col sm:flex-row items-center gap-3">
          {value ? (
            <img
              src={value}
              alt={label || 'پیش‌نمایش تصویر'}
              className={`${
                compact ? 'w-14 h-12' : 'w-20 h-16'
              } rounded object-cover border border-light-outline-variant bg-light-surface-container-low shrink-0`}
            />
          ) : (
            <div
              className={`${
                compact ? 'w-14 h-12' : 'w-20 h-16'
              } rounded border border-light-outline-variant bg-light-surface-container-low flex items-center justify-center text-light-secondary shrink-0`}
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                image
              </span>
            </div>
          )}

          <div className="flex-1 min-w-0 text-center sm:text-right">
            <span className="font-label text-label-md text-light-on-surface block">
              {uploading ? 'در حال آماده‌سازی عکس...' : 'عکس را اینجا بکشید یا انتخاب کنید'}
            </span>
            <span className="font-body text-body-sm text-light-secondary block">
              فرمت‌های JPG، PNG یا WebP پشتیبانی می‌شوند
            </span>
          </div>

          <button
            type="button"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
            className="kl-press inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-light-inverse-surface text-light-inverse-on-surface hover:bg-light-primary font-label text-label-sm shrink-0 disabled:opacity-50"
          >
            <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
              upload
            </span>
            <span>{uploading ? 'صبر کنید...' : 'آپلود عکس'}</span>
          </button>
        </div>
      </div>

      {error ? (
        <p role="alert" className="font-label text-label-sm text-light-error">
          {error}
        </p>
      ) : null}

      {showUrlInput ? (
        <input
          type="text"
          dir="ltr"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder="https://... یا /images/..."
          className="w-full text-left bg-light-surface-container-lowest border border-light-outline-variant rounded px-3 py-2 font-mono text-mono-sm text-light-on-surface"
        />
      ) : null}

      {showGallery ? (
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 p-2 bg-light-surface-container-low border border-light-outline-variant rounded-md max-h-44 overflow-y-auto">
          {IMAGE_PRESETS.map((preset) => {
            const selected = value === preset.url;
            return (
              <button
                key={preset.url}
                type="button"
                title={preset.label}
                onClick={() => {
                  onChange(preset.url);
                  setShowGallery(false);
                }}
                className={`rounded overflow-hidden border-2 transition-colors ${
                  selected ? 'border-light-primary' : 'border-transparent hover:border-light-on-surface'
                }`}
              >
                <img
                  src={preset.url}
                  alt={preset.label}
                  className="w-full aspect-[4/3] object-cover"
                />
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
