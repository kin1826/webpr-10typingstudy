import { useMemo } from 'react'
import { CheckCircle2, Circle, Play, X } from 'lucide-react'
import type {
  KeyboardMapping,
  Language,
  LessonChapter,
  LessonProgress,
} from '../../contracts'
import { getUIStrings } from '../settings'

export function StudyCatalogView({
  chapters,
  progress,
  keyboard,
  language,
  notice,
  onDismissNotice,
  onSelectLesson,
}: {
  chapters: readonly LessonChapter[]
  progress: readonly LessonProgress[]
  keyboard: readonly KeyboardMapping[]
  language: Language
  notice?: string | null
  onDismissNotice?: () => void
  onSelectLesson: (lessonId: string) => void
}) {
  const strings = getUIStrings(language)

  const progressByLesson = useMemo(() => {
    const map = new Map<string, LessonProgress>()
    for (const item of progress) {
      map.set(item.lessonId, item)
    }
    return map
  }, [progress])

  const keyLabelByCode = useMemo(() => {
    const map = new Map<string, string>()
    for (const item of keyboard) {
      map.set(
        item.code,
        item.code === 'Space' ? strings.charSpaceLabel : item.label,
      )
    }
    return map
  }, [keyboard, strings.charSpaceLabel])

  return (
    <section
      className="tp-study-catalog"
      aria-labelledby="tp-study-heading"
      data-testid="study-catalog"
    >
      <header className="tp-study-catalog-header">
        <div>
          <h1 id="tp-study-heading" className="tp-study-title">
            {strings.studyHeading}
          </h1>
          <p className="tp-study-subtitle">{strings.studyCatalogSubtitle}</p>
        </div>
        <span className="tp-study-target-pill">
          {strings.studyTargetAccuracyNote}
        </span>
      </header>

      {notice ? (
        <div
          role="status"
          className="tp-study-notice"
          data-testid="study-notice"
        >
          <span>{notice}</span>
          {onDismissNotice ? (
            <button
              type="button"
              onClick={onDismissNotice}
              aria-label={strings.settingsClose}
              className="tp-icon-btn"
              style={{ width: '28px', height: '28px' }}
            >
              <X size={14} aria-hidden="true" />
            </button>
          ) : null}
        </div>
      ) : null}

      {chapters.length === 0 ? (
        <div className="tp-result-card" data-testid="study-empty-catalog">
          <p className="m-0 text-sm" style={{ color: 'var(--text-secondary)' }}>
            {strings.studyEmptyCatalog}
          </p>
        </div>
      ) : (
        <div className="tp-study-chapters">
          {chapters.map((chapter) => {
            const total = chapter.lessons.length
            const completed = chapter.lessons.filter(
              (lesson) =>
                progressByLesson.get(lesson.id)?.status === 'completed',
            ).length
            const ratio = total > 0 ? Math.round((completed / total) * 100) : 0

            return (
              <section
                key={chapter.id}
                className="tp-study-chapter"
                aria-labelledby={`chapter-${chapter.id}`}
              >
                <div className="tp-study-chapter-head">
                  <h2
                    id={`chapter-${chapter.id}`}
                    className="tp-section-heading"
                  >
                    {chapter.title}
                  </h2>
                  <span className="tp-study-chapter-count">
                    {completed}/{total} {strings.studyChapterProgress}
                  </span>
                </div>

                <div
                  className="tp-progress-track"
                  role="progressbar"
                  aria-valuenow={ratio}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={chapter.title}
                >
                  <div
                    className="tp-progress-fill"
                    style={{ width: `${ratio}%` }}
                  />
                </div>

                <ol className="tp-study-lesson-list">
                  {chapter.lessons.map((lesson, idx) => {
                    const entry = progressByLesson.get(lesson.id)
                    const status = entry?.status ?? 'not-started'
                    const attempts = entry?.attempts ?? 0
                    const bestAccuracy = entry?.bestAccuracy

                    const statusLabel =
                      status === 'completed'
                        ? strings.studyStatusCompleted
                        : status === 'in-progress'
                          ? strings.studyStatusInProgress
                          : strings.studyStatusNotStarted

                    const actionLabel =
                      status === 'completed'
                        ? strings.studyRetryLesson
                        : status === 'in-progress'
                          ? strings.studyContinueLesson
                          : strings.studyStartLesson

                    return (
                      <li
                        key={lesson.id}
                        className="tp-study-lesson-card"
                        data-lesson-id={lesson.id}
                        data-status={status}
                      >
                        <div className="tp-study-lesson-main">
                          <div className="tp-study-lesson-top">
                            <span className="tp-study-lesson-index">
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                            <h3 className="tp-study-lesson-title">
                              {lesson.title}
                            </h3>
                            <span
                              className="tp-study-status-badge"
                              data-status={status}
                            >
                              {status === 'completed' ? (
                                <CheckCircle2 size={14} aria-hidden="true" />
                              ) : status === 'in-progress' ? (
                                <Play size={14} aria-hidden="true" />
                              ) : (
                                <Circle size={14} aria-hidden="true" />
                              )}
                              <span>{statusLabel}</span>
                            </span>
                          </div>

                          <p className="tp-study-lesson-desc">
                            {lesson.instruction}
                          </p>

                          <div className="tp-study-lesson-meta">
                            <div
                              className="tp-study-key-chips"
                              aria-label={strings.studyKeysLabel}
                            >
                              {lesson.keys.map((code) => (
                                <span
                                  key={code}
                                  className="tp-study-key-chip"
                                  data-bump={
                                    code === 'KeyF' || code === 'KeyJ'
                                      ? 'true'
                                      : 'false'
                                  }
                                >
                                  {keyLabelByCode.get(code) ?? code}
                                </span>
                              ))}
                            </div>

                            <div className="tp-study-stats-inline">
                              <span>
                                {strings.studyAttemptsLabel}:{' '}
                                <strong className="tp-mono-num">
                                  {attempts}
                                </strong>
                              </span>
                              <span>
                                {strings.studyBestAccuracyLabel}:{' '}
                                <strong className="tp-mono-num">
                                  {bestAccuracy !== undefined
                                    ? `${bestAccuracy.toFixed(1)}%`
                                    : strings.studyNoScoreYet}
                                </strong>
                              </span>
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          className={
                            status === 'completed'
                              ? 'tp-restart-btn tp-study-open-btn'
                              : 'tp-restart-btn tp-restart-btn-primary tp-study-open-btn'
                          }
                          onClick={() => onSelectLesson(lesson.id)}
                        >
                          {actionLabel}
                        </button>
                      </li>
                    )
                  })}
                </ol>
              </section>
            )
          })}
        </div>
      )}
    </section>
  )
}

