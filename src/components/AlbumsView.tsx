import React, { useEffect, useMemo, useState } from 'react';
import {
  Camera,
  Download,
  FileUp,
  FolderOpen,
  Image as ImageIcon,
  Share2,
  Trash2,
  User,
  Users,
} from 'lucide-react';
import type { AlbumOwner, AlbumPhotoMeta, GradeId, SubjectId } from '../types';
import { GRADE_META, SUBJECT_LIST, SUBJECT_META } from '../data/curriculum';
import {
  compressImageFile,
  deleteImageFromDb,
  getManyImagesFromDb,
  saveImageToDb,
  shareOrDownloadJson,
} from '../utils/mediaDb';
import { importAlbumBundleAsPartner, type AlbumShareBundle } from '../utils/storage';

interface AlbumsViewProps {
  albums: AlbumPhotoMeta[];
  nickname: string;
  onChangeAlbums: (next: AlbumPhotoMeta[]) => void;
}

const GRADES: GradeId[] = ['g1', 'g2', 'g3'];

export const AlbumsView: React.FC<AlbumsViewProps> = ({
  albums,
  nickname,
  onChangeAlbums,
}) => {
  const [owner, setOwner] = useState<AlbumOwner>('mine');
  const [subject, setSubject] = useState<SubjectId>('math');
  const [grade, setGrade] = useState<GradeId>('g1');
  const [noteInput, setNoteInput] = useState('');
  const [imageMap, setImageMap] = useState<Record<string, string>>({});
  const [uploading, setUploading] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<AlbumPhotoMeta | null>(null);
  const [lightboxPhoto, setLightboxPhoto] = useState<{ meta: AlbumPhotoMeta; src: string } | null>(
    null,
  );
  const [notice, setNotice] = useState<string | null>(null);

  const visiblePhotos = useMemo(
    () =>
      albums.filter(
        (a) => a.owner === owner && a.subject === subject && a.grade === grade,
      ),
    [albums, owner, subject, grade],
  );

  const visibleIdsKey = useMemo(
    () => visiblePhotos.map((p) => p.id).join(','),
    [visiblePhotos],
  );

  useEffect(() => {
    const ids = visiblePhotos.map((p) => p.id);
    if (ids.length === 0) return;
    let alive = true;
    getManyImagesFromDb(ids).then((loaded) => {
      if (alive) setImageMap((prev) => ({ ...prev, ...loaded }));
    });
    return () => {
      alive = false;
    };
  }, [visibleIdsKey, visiblePhotos]);

  const ownerCounts = useMemo(
    () => ({
      mine: albums.filter((a) => a.owner === 'mine').length,
      partner: albums.filter((a) => a.owner === 'partner').length,
    }),
    [albums],
  );

  const handleUploadPhotos = async (fileList: File[]) => {
    if (fileList.length === 0) return;
    setUploading(true);
    setNotice(null);
    try {
      const additions: AlbumPhotoMeta[] = [];
      const newMap: Record<string, string> = {};
      for (const file of fileList) {
        const { dataUrl, width, height } = await compressImageFile(file, 1500, 0.78);
        const id = `alb_${owner}_${subject}_${grade}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
        await saveImageToDb(id, dataUrl);
        additions.push({
          id,
          owner,
          subject,
          grade,
          note: noteInput.trim() || `${SUBJECT_META[subject].name}·${GRADE_META[grade].label}笔记`,
          createdAt: new Date().toISOString(),
          width,
          height,
        });
        newMap[id] = dataUrl;
      }
      setImageMap((prev) => ({ ...prev, ...newMap }));
      onChangeAlbums([...additions, ...albums]);
      setNoteInput('');
      setNotice(
        `已上传 ${additions.length} 张压缩照片到「${owner === 'mine' ? '我的相册' : '搭子的相册'} · ${SUBJECT_META[subject].name} · ${GRADE_META[grade].label}」！`,
      );
    } catch (err) {
      setNotice(err instanceof Error ? err.message : '照片上传失败');
    } finally {
      setUploading(false);
    }
  };

  const confirmDeletePhoto = async () => {
    if (!pendingDelete) return;
    const delId = pendingDelete.id;
    await deleteImageFromDb(delId);
    onChangeAlbums(albums.filter((a) => a.id !== delId));
    if (lightboxPhoto?.meta.id === delId) setLightboxPhoto(null);
    setPendingDelete(null);
    setNotice('已从相册与离线存储中永久删除该照片。');
  };

  const handleExportBundle = async (scope: 'currentSubject' | 'allSubjects') => {
    const targetList = albums.filter((a) => {
      if (a.owner !== 'mine') return false;
      if (scope === 'currentSubject') return a.subject === subject;
      return true;
    });
    if (targetList.length === 0) {
      setNotice('「我的相册」当前范围内暂无照片可打包，请先上传照片。');
      return;
    }
    const imgDict = await getManyImagesFromDb(targetList.map((t) => t.id));
    const bundle: AlbumShareBundle = {
      kind: 'shumai-album-bundle',
      version: '2.1.0',
      exportedAt: new Date().toISOString(),
      senderNickname: nickname,
      scope: scope === 'currentSubject' ? subject : 'all',
      photos: targetList
        .filter((t) => !!imgDict[t.id])
        .map((t) => ({ ...t, dataUrl: imgDict[t.id] })),
    };

    const label =
      scope === 'currentSubject' ? SUBJECT_META[subject].name : '全五科';
    const res = await shareOrDownloadJson(
      `shumai-album-${label}-${Date.now()}.json`,
      bundle,
      `${nickname} 的${label}高中学习相册包`,
    );
    setNotice(
      res === 'shared'
        ? `已唤起分享面板发送「${label}相册包」（共 ${bundle.photos.length} 张）！对方导入后会自动归入「搭子的相册」。`
        : `已导出「${label}相册包」（共 ${bundle.photos.length} 张 JPEG），发给搭子导入即可！`,
    );
  };

  const handleImportPartnerBundle = async (fileList: File[]) => {
    const f = fileList[0];
    if (!f) return;
    try {
      const text = await f.text();
      const parsed = JSON.parse(text) as AlbumShareBundle;
      const { nextAlbums, toSaveImages, added } = importAlbumBundleAsPartner(albums, parsed);
      const loadedMap: Record<string, string> = {};
      for (const item of toSaveImages) {
        await saveImageToDb(item.id, item.dataUrl);
        loadedMap[item.id] = item.dataUrl;
      }
      setImageMap((prev) => ({ ...prev, ...loadedMap }));
      onChangeAlbums(nextAlbums);
      setOwner('partner');
      setNotice(
        `导入成功！共收到搭子 ${added} 张照片，已严格归入「搭子（他）的相册」，绝不与你的照片混放！`,
      );
    } catch (err) {
      setNotice(err instanceof Error ? err.message : '导入相册包失败，请检查文件是否为数脉相册 JSON。');
    }
  };

  return (
    <section className="page-section">
      <header className="page-header">
        <div>
          <h1 className="page-title">双人独立分科学习相册（高一 / 高二 / 高三）</h1>
          <p className="page-desc">
            「我的相册」与「搭子（他）的相册」彻底隔离分开放；五科各自独立建册，每科内置高一/高二/高三三大区块，支持单科或全五科打包互传！
          </p>
        </div>
      </header>

      {notice && <div className="toast-inline">{notice}</div>}

      {/* TOP-LEVEL OWNER ISOLATION TABS */}
      <div className="owner-switch-row">
        <button
          type="button"
          className={`owner-card ${owner === 'mine' ? 'active' : ''}`}
          onClick={() => setOwner('mine')}
        >
          <User size={18} />
          <div>
            <strong>我的相册（独立空间）</strong>
            <div className="muted-xs">共 {ownerCounts.mine} 张 · 仅存我上传的笔记/板书/错题图</div>
          </div>
        </button>

        <button
          type="button"
          className={`owner-card partner-tint ${owner === 'partner' ? 'active' : ''}`}
          onClick={() => setOwner('partner')}
        >
          <Users size={18} />
          <div>
            <strong>搭子（他）的相册（独立空间）</strong>
            <div className="muted-xs">共 {ownerCounts.partner} 张 · 导入的搭子相册自动落入此处不混放</div>
          </div>
        </button>
      </div>

      {/* 5 SUBJECT ALBUMS */}
      <div className="pill-row">
        {SUBJECT_LIST.map((sid) => {
          const s = SUBJECT_META[sid];
          const cnt = albums.filter((a) => a.owner === owner && a.subject === sid).length;
          return (
            <button
              key={sid}
              type="button"
              className={`pill-tab ${subject === sid ? 'active' : ''}`}
              onClick={() => setSubject(sid)}
            >
              <FolderOpen size={14} />
              <span>{s.name}相册 ({cnt})</span>
            </button>
          );
        })}
      </div>

      {/* 3 GRADE SECTIONS INSIDE CURRENT SUBJECT */}
      <div className="grade-tabs-grid">
        {GRADES.map((g) => {
          const cnt = albums.filter(
            (a) => a.owner === owner && a.subject === subject && a.grade === g,
          ).length;
          return (
            <button
              key={g}
              type="button"
              className={`grade-tab-card ${grade === g ? 'active' : ''}`}
              onClick={() => setGrade(g)}
            >
              <div className="grade-tab-top">
                <strong>{GRADE_META[g].label}</strong>
                <span className="book-badge">{cnt} 张</span>
              </div>
              <div className="muted-xs">{GRADE_META[g].desc}</div>
            </button>
          );
        })}
      </div>

      {/* UPLOAD & CROSS-TABLET BUNDLE TRANSFER TOOLBAR */}
      <div className="card-surface album-toolbar-card">
        <div className="album-upload-row">
          <input
            type="text"
            className="text-input"
            placeholder={`照片备注（如：${SUBJECT_META[subject].name}${GRADE_META[grade].label}期中压轴板书）`}
            value={noteInput}
            onChange={(e) => setNoteInput(e.target.value)}
          />
          <label className="btn-primary file-label-btn">
            <Camera size={15} />
            <span>{uploading ? '处理中…' : '直接拍照'}</span>
            <input
              type="file"
              accept="image/*"
              capture="environment"
              hidden
              onChange={(e) => {
                const picked = Array.from(e.target.files || []);
                e.target.value = '';
                void handleUploadPhotos(picked);
              }}
            />
          </label>
          <label className="btn-outline file-label-btn">
            <ImageIcon size={15} />
            <span>相册多图上传</span>
            <input
              type="file"
              accept="image/*"
              multiple
              hidden
              onChange={(e) => {
                const picked = Array.from(e.target.files || []);
                e.target.value = '';
                void handleUploadPhotos(picked);
              }}
            />
          </label>
        </div>

        <div className="album-share-row">
          <button
            type="button"
            className="btn-outline compact-btn"
            onClick={() => handleExportBundle('currentSubject')}
          >
            <Share2 size={14} /> 打包分享我的「{SUBJECT_META[subject].name}」单科相册
          </button>
          <button
            type="button"
            className="btn-outline compact-btn"
            onClick={() => handleExportBundle('allSubjects')}
          >
            <Download size={14} /> 打包分享我的「全五科」相册 JSON
          </button>
          <label className="btn-outline compact-btn file-label-btn">
            <FileUp size={14} />
            <span>导入搭子的相册包（自动进搭子相册）</span>
            <input
              type="file"
              accept="*/*,.json,application/json,text/plain"
              hidden
              onChange={(e) => {
                const picked = Array.from(e.target.files || []);
                e.target.value = '';
                void handleImportPartnerBundle(picked);
              }}
            />
          </label>
        </div>
      </div>

      {/* PHOTO GALLERY GRID */}
      {visiblePhotos.length > 0 ? (
        <div className="album-photo-grid">
          {visiblePhotos.map((photo) => {
            const src = imageMap[photo.id];
            return (
              <figure key={photo.id} className="card-surface album-photo-card">
                <div
                  className="album-thumb-box"
                  onClick={() => src && setLightboxPhoto({ meta: photo, src })}
                >
                  {src ? (
                    <img src={src} alt={photo.note} />
                  ) : (
                    <div className="photo-loading">读取离线原图中…</div>
                  )}
                </div>
                <figcaption className="album-photo-cap">
                  <div>
                    <div className="album-photo-note">{photo.note}</div>
                    <div className="muted-xs">{photo.createdAt.slice(0, 10)}</div>
                  </div>
                  <button
                    type="button"
                    className="icon-btn"
                    title="删除照片（需二次确认）"
                    onClick={() => setPendingDelete(photo)}
                  >
                    <Trash2 size={15} />
                  </button>
                </figcaption>
              </figure>
            );
          })}
        </div>
      ) : (
        <div className="card-surface empty-state">
          「{owner === 'mine' ? '我的相册' : '搭子（他）的相册'} · {SUBJECT_META[subject].name} · {GRADE_META[grade].label}」还没有照片。点击上方「直接拍照」或「相册多图上传」即可开始归档！
        </div>
      )}

      {/* DOUBLE-CONFIRM DELETE MODAL */}
      {pendingDelete && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="card-surface confirm-modal">
            <h3>确认永久删除这张照片？</h3>
            <p className="muted-xs">
              照片「{pendingDelete.note}」（{SUBJECT_META[pendingDelete.subject].name} ·{' '}
              {GRADE_META[pendingDelete.grade].label}）删除后无法撤销。
            </p>
            <div className="form-footer">
              <button
                type="button"
                className="btn-ghost"
                onClick={() => setPendingDelete(null)}
              >
                保留照片
              </button>
              <button
                type="button"
                className="btn-danger"
                onClick={confirmDeletePhoto}
              >
                二次确认：永久删除
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FULLSCREEN LIGHTBOX */}
      {lightboxPhoto && (
        <div className="lightbox-overlay" onClick={() => setLightboxPhoto(null)}>
          <div className="lightbox-inner" onClick={(e) => e.stopPropagation()}>
            <img src={lightboxPhoto.src} alt={lightboxPhoto.meta.note} className="lightbox-img" />
            <div className="lightbox-caption">
              {lightboxPhoto.meta.note} · {SUBJECT_META[lightboxPhoto.meta.subject].name}{' '}
              {GRADE_META[lightboxPhoto.meta.grade].label}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
