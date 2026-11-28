import type { KeyboardMapping, Lesson, LessonChapter } from '../../contracts'

const stableId = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

export function indexLessons(
  chapters: readonly LessonChapter[],
  keyboard: readonly KeyboardMapping[],
): ReadonlyMap<string, Lesson> {
  const codes = new Set(keyboard.map(({ code }) => code))
  if (codes.size !== keyboard.length) throw new Error('Duplicate keyboard code')

  const chapterIds = new Set<string>()
  const lessons = new Map<string, Lesson>()
  for (const chapter of chapters) {
    if (!stableId.test(chapter.id) || chapterIds.has(chapter.id)) {
      throw new Error(`Invalid chapter ID: ${chapter.id}`)
    }
    chapterIds.add(chapter.id)
    for (const lesson of chapter.lessons) {
      if (
        !stableId.test(lesson.id) ||
        lessons.has(lesson.id) ||
        lesson.chapterId !== chapter.id
      ) {
        throw new Error(`Invalid lesson ID or chapter: ${lesson.id}`)
      }
      if (
        lesson.keys.length === 0 ||
        new Set(lesson.keys).size !== lesson.keys.length ||
        lesson.keys.some((code) => !codes.has(code))
      ) {
        throw new Error(`Invalid lesson keys: ${lesson.id}`)
      }
      if (
        lesson.stages.length === 0 ||
        lesson.stages.some(
          (stage) =>
            stage !== stage.normalize('NFC') ||
            !/^[^\s]+(?: [^\s]+)*$/u.test(stage),
        )
      ) {
        throw new Error(`Invalid lesson stages: ${lesson.id}`)
      }
      lessons.set(lesson.id, lesson)
    }
  }
  return lessons
}
