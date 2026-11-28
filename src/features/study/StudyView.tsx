import { useCallback, useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router'
import { useServices } from '../../app/services'
import type { Lesson } from '../../contracts'
import { bindTypingInput } from '../../services/input'
import { getUIStrings, useAppSettings } from '../settings'
import { StudyCatalogView } from './StudyCatalogView'
import { StudyPracticeView } from './StudyPracticeView'

interface LessonLookup {
  lesson: Lesson
  chapterTitle: string
  previousLesson: Lesson | null
  nextLesson: Lesson | null
}

export function StudyView() {
  const services = useServices()
  const { settings } = useAppSettings()
  const strings = getUIStrings(settings.language)
  const { lessonId } = useParams<{ lessonId?: string }>()
  const navigate = useNavigate()
  const location = useLocation()

  const chapters = useMemo(() => services.getLessons(), [services])
  const keyboard = useMemo(() => services.getKeyboard(), [services])
  const [progress, setProgress] = useState(() => services.getProgress())

  const refreshProgress = useCallback(() => {
    setProgress(services.getProgress())
  }, [services])

  const stateNotice =
    typeof (location.state as { notice?: unknown } | null)?.notice === 'string'
      ? (location.state as { notice: string }).notice
      : null
  const [dismissedNotice, setDismissedNotice] = useState(false)

  useEffect(() => {
    setDismissedNotice(false)
  }, [lessonId, stateNotice])

  const lookup = useMemo<LessonLookup | null>(() => {
    if (!lessonId) return null
    const flat: Array<{ lesson: Lesson; chapterTitle: string }> = []
    for (const chapter of chapters) {
      for (const lesson of chapter.lessons) {
        flat.push({ lesson, chapterTitle: chapter.title })
      }
    }
    const index = flat.findIndex((item) => item.lesson.id === lessonId)
    if (index === -1) return null
    return {
      lesson: flat[index].lesson,
      chapterTitle: flat[index].chapterTitle,
      previousLesson: index > 0 ? flat[index - 1].lesson : null,
      nextLesson: index < flat.length - 1 ? flat[index + 1].lesson : null,
    }
  }, [chapters, lessonId])

  const redirectToCatalogInvalid = useCallback(() => {
    void navigate('/study', {
      replace: true,
      state: { notice: strings.studyInvalidLessonNotice },
    })
  }, [navigate, strings.studyInvalidLessonNotice])

  useEffect(() => {
    if (lessonId && !lookup) {
      redirectToCatalogInvalid()
    }
  }, [lessonId, lookup, redirectToCatalogInvalid])

  const handleSelectLesson = useCallback(
    (nextLessonId: string) => {
      void navigate(`/study/${encodeURIComponent(nextLessonId)}`)
    },
    [navigate],
  )

  const handleBackToCatalog = useCallback(() => {
    refreshProgress()
    void navigate('/study')
  }, [navigate, refreshProgress])

  if (lessonId && lookup) {
    const lessonProgress = progress.find(
      (item) => item.lessonId === lookup.lesson.id,
    )
    return (
      <StudyPracticeView
        lesson={lookup.lesson}
        chapterTitle={lookup.chapterTitle}
        previousLesson={lookup.previousLesson}
        nextLesson={lookup.nextLesson}
        keyboard={keyboard}
        progress={lessonProgress}
        bindTypingInput={bindTypingInput}
        onNavigateLesson={handleSelectLesson}
        onBackToCatalog={handleBackToCatalog}
        onProgressUpdated={refreshProgress}
        onInvalidLesson={redirectToCatalogInvalid}
      />
    )
  }

  return (
    <StudyCatalogView
      chapters={chapters}
      progress={progress}
      keyboard={keyboard}
      language={settings.language}
      notice={!dismissedNotice ? stateNotice : null}
      onDismissNotice={() => setDismissedNotice(true)}
      onSelectLesson={handleSelectLesson}
    />
  )
}

