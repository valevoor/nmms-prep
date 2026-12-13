import { useEffect, useRef, useState } from 'react'
import { useT } from '../lib/i18n'
import type { VideoShape } from '../types'

type Video = { youtube: string; title: string; tall?: boolean; shape?: VideoShape; challenge?: boolean }

/** A small drawing of the shape a video counts, split by a line or two, so the card says what it is about. */
function Thumb({ shape }: { shape?: VideoShape }) {
  const line = { fill: 'none', stroke: 'var(--shape-blue-line)', strokeWidth: 2.5, strokeLinejoin: 'round' as const }
  const thin = { ...line, strokeWidth: 1.5 }
  const body =
    shape === 'triangle' ? (
      <>
        <path d="M80 12 L124 78 L36 78 Z" {...line} />
        <path d="M80 12 L80 78 M80 12 L58 78 M80 12 L102 78" {...thin} />
      </>
    ) : shape === 'square' ? (
      <>
        <rect x="47" y="12" width="66" height="66" {...line} />
        <path d="M80 12 V78 M47 45 H113" {...thin} />
      </>
    ) : shape === 'rectangle' ? (
      <>
        <rect x="28" y="20" width="104" height="52" {...line} />
        <path d="M63 20 V72 M97 20 V72" {...thin} />
      </>
    ) : shape === 'parallelogram' ? (
      <>
        <path d="M50 20 H134 L110 72 H26 Z" {...line} />
        <path d="M92 20 L68 72" {...thin} />
      </>
    ) : shape === 'quadrilateral' ? (
      <>
        <path d="M44 16 L128 26 L114 76 L30 66 Z" {...line} />
        <path d="M44 16 L114 76" {...thin} />
      </>
    ) : null
  return (
    <svg className="video-thumb" viewBox="0 0 160 90" aria-hidden="true">
      {body}
    </svg>
  )
}

/**
 * The Learn page's videos as numbered cards in a row that scrolls sideways: a drawing, a ▶, the title, and whether it is a Short.
 * A card opens the video in a large dialog. The player is only added while the dialog is open, so nothing is loaded from the
 * network until a card is tapped, and closing it stops the video. "Next video" moves on without going back to the list.
 * Offline, the cards say they need the internet, and the dialog says so instead of showing a broken frame.
 */
export function VideoList({ videos }: { videos: Video[] }) {
  const t = useT()
  const dialog = useRef<HTMLDialogElement>(null)
  const [current, setCurrent] = useState<number | null>(null)
  const [online, setOnline] = useState(() => navigator.onLine)

  useEffect(() => {
    const update = () => setOnline(navigator.onLine)
    window.addEventListener('online', update)
    window.addEventListener('offline', update)
    return () => {
      window.removeEventListener('online', update)
      window.removeEventListener('offline', update)
    }
  }, [])

  const show = (i: number) => {
    setOnline(navigator.onLine)
    setCurrent(i)
    if (!dialog.current?.open) dialog.current?.showModal()
  }

  const hide = () => {
    setCurrent(null)
    dialog.current?.close()
  }

  const v = current === null ? null : videos[current]
  const hasNext = current !== null && current < videos.length - 1

  return (
    <>
      <p className="video-lead">{t.learn.videosLead}</p>
      <ol className={`video-row${online ? '' : ' offline'}`}>
        {videos.map((video, i) => (
          <li key={video.youtube}>
            <button className="video-card" onClick={() => show(i)}>
              <span className="video-cover">
                <Thumb shape={video.shape} />
                <span className="video-play" aria-hidden="true">
                  ▶
                </span>
                <span className="video-num">{video.challenge ? '★' : i + 1}</span>
              </span>
              <span className="video-name">{video.title}</span>
              <span className="video-meta">
                {!online
                  ? `📶 ${t.learn.videoNeedsNet}`
                  : video.challenge
                    ? t.learn.videoChallenge
                    : video.tall
                      ? t.learn.videoShort
                      : t.learn.videoLong}
              </span>
            </button>
          </li>
        ))}
      </ol>
      <dialog
        ref={dialog}
        className={`video-dialog${v?.tall ? ' tall' : ''}`}
        aria-label={v?.title}
        onClose={() => setCurrent(null)}
        onClick={(e) => e.target === dialog.current && hide()}
      >
        <div className="video-head">
          <span className="video-title">{v?.title}</span>
          <button className="btn" onClick={hide} autoFocus>
            {t.learn.closeVideo}
          </button>
        </div>
        <div className="video-frame">
          {v &&
            (online ? (
              <iframe
                key={v.youtube}
                src={`https://www.youtube-nocookie.com/embed/${v.youtube}?rel=0&autoplay=1`}
                title={v.title}
                allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
              />
            ) : (
              <p className="video-offline">{t.learn.videoOffline}</p>
            ))}
        </div>
        {hasNext && (
          <div className="video-foot">
            <button className="btn btn-primary" onClick={() => show(current + 1)}>
              {t.learn.nextVideo}
            </button>
          </div>
        )}
      </dialog>
    </>
  )
}
