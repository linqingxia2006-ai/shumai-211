const DB_NAME = 'shumai_media_v2';
const STORE_NAME = 'images';
const DB_VERSION = 1;

export interface StoredImageRecord {
  id: string;
  dataUrl: string;
  createdAt: string;
  bytes: number;
}

function openMediaDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('当前环境不支持 IndexedDB'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('打开图片数据库失败'));
  });
}

export async function saveImageToDb(id: string, dataUrl: string): Promise<void> {
  const db = await openMediaDb();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const rec: StoredImageRecord = {
        id,
        dataUrl,
        createdAt: new Date().toISOString(),
        bytes: dataUrl.length,
      };
      store.put(rec);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error || new Error('写入图片数据库失败'));
      tx.onabort = () => reject(tx.error || new Error('图片存储空间不足或事务中止'));
    });
  } finally {
    db.close();
  }
}

export async function getImageFromDb(id: string): Promise<string | null> {
  let db: IDBDatabase | null = null;
  try {
    db = await openMediaDb();
    return await new Promise((resolve, reject) => {
      const tx = db!.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(id);
      req.onsuccess = () => {
        const rec = req.result as StoredImageRecord | undefined;
        resolve(rec ? rec.dataUrl : null);
      };
      req.onerror = () => reject(req.error);
      tx.onabort = () => reject(tx.error || new Error('读取图片事务中止'));
    });
  } catch {
    return null;
  } finally {
    db?.close();
  }
}

export async function getManyImagesFromDb(ids: string[]): Promise<Record<string, string>> {
  const out: Record<string, string> = {};
  if (ids.length === 0) return out;
  let db: IDBDatabase | null = null;
  try {
    db = await openMediaDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db!.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      let pending = ids.length;
      ids.forEach((id) => {
        const req = store.get(id);
        req.onsuccess = () => {
          const rec = req.result as StoredImageRecord | undefined;
          if (rec?.dataUrl) out[id] = rec.dataUrl;
          pending -= 1;
          if (pending === 0) resolve();
        };
        req.onerror = () => {
          pending -= 1;
          if (pending === 0) resolve();
        };
      });
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
  } catch {
    // ignore in non-browser tests
  } finally {
    db?.close();
  }
  return out;
}

export async function getAllImagesFromDb(): Promise<Record<string, string>> {
  const out: Record<string, string> = {};
  let db: IDBDatabase | null = null;
  try {
    db = await openMediaDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db!.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).getAll();
      req.onsuccess = () => {
        const rows = (req.result || []) as StoredImageRecord[];
        for (const r of rows) {
          out[r.id] = r.dataUrl;
        }
        resolve();
      };
      req.onerror = () => reject(req.error);
      tx.onabort = () => reject(tx.error);
    });
  } catch {
    // ignore
  } finally {
    db?.close();
  }
  return out;
}

export async function deleteImageFromDb(id: string): Promise<void> {
  let db: IDBDatabase | null = null;
  try {
    db = await openMediaDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db!.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
  } catch {
    // ignore
  } finally {
    db?.close();
  }
}

export async function getMediaStorageStats(): Promise<{ count: number; totalKB: number }> {
  let db: IDBDatabase | null = null;
  try {
    db = await openMediaDb();
    return await new Promise((resolve) => {
      const tx = db!.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).getAll();
      req.onsuccess = () => {
        const rows = (req.result || []) as StoredImageRecord[];
        const bytes = rows.reduce((acc, r) => acc + (r.bytes || r.dataUrl.length), 0);
        resolve({ count: rows.length, totalKB: Math.round(bytes / 1024) });
      };
      req.onerror = () => resolve({ count: 0, totalKB: 0 });
      tx.onabort = () => resolve({ count: 0, totalKB: 0 });
    });
  } catch {
    return { count: 0, totalKB: 0 };
  } finally {
    db?.close();
  }
}

/**
 * Compress an uploaded image File via HTML5 Canvas to crisp JPEG DataURL
 * (max edge 1500px, quality 0.78) to preserve readability of handwriting/exam sheets
 * while keeping IndexedDB & JSON transfer bundles lean and releasing Safari GPU memory.
 */
export async function compressImageFile(
  file: File,
  maxEdge = 1500,
  quality = 0.78,
): Promise<{ dataUrl: string; width: number; height: number }> {
  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('读取图片文件失败'));
    reader.readAsDataURL(file);
  });

  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      let width = img.naturalWidth || img.width;
      let height = img.naturalHeight || img.height;
      if (width <= 0 || height <= 0) {
        reject(new Error('图片尺寸异常，请换一张清晰的 JPEG/PNG 照片'));
        return;
      }
      if (width > maxEdge || height > maxEdge) {
        if (width >= height) {
          height = Math.round((height * maxEdge) / width);
          width = maxEdge;
        } else {
          width = Math.round((width * maxEdge) / height);
          height = maxEdge;
        }
      }
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, width);
      canvas.height = Math.max(1, height);
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        canvas.width = 0;
        canvas.height = 0;
        resolve({ dataUrl: rawDataUrl, width, height });
        return;
      }
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const compressed = canvas.toDataURL('image/jpeg', quality);
      // Release backing store immediately to avoid iPadOS Safari Canvas memory exhaustion
      canvas.width = 0;
      canvas.height = 0;
      resolve({ dataUrl: compressed, width, height });
    };
    img.onerror = () => reject(new Error('解析图片失败，请尝试换一张 JPEG/PNG 图片'));
    img.src = rawDataUrl;
  });
}

/**
 * Share JSON file via Web Share API when supported (iPad Safari / Android Chrome),
 * automatically falling back to standard anchor file download.
 */
export async function shareOrDownloadJson(
  filename: string,
  payload: unknown,
  shareTitle: string,
): Promise<'shared' | 'downloaded'> {
  const jsonText = JSON.stringify(payload, null, 2);
  const blob = new Blob([jsonText], { type: 'application/json;charset=utf-8' });

  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      const file = new File([blob], filename, { type: 'application/json' });
      const navWithCanShare = navigator as Navigator & {
        canShare?: (data: ShareData) => boolean;
      };
      if (!navWithCanShare.canShare || navWithCanShare.canShare({ files: [file] })) {
        await navigator.share({
          title: shareTitle,
          text: `${shareTitle}（可直接微信发给学习搭子导入）`,
          files: [file],
        });
        return 'shared';
      }
    } catch (err) {
      // If user canceled native share sheet, don't force duplicate download
      if (err instanceof Error && err.name === 'AbortError') {
        return 'shared';
      }
    }
  }

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
  return 'downloaded';
}
