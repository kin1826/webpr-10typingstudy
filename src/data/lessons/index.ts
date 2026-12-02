import type { LessonChapter } from '../../contracts'
import { curriculum } from './curriculum'

const lessonTemplates: readonly LessonChapter[] = [
  {
    id: 'home',
    title: 'Làm quen với bàn phím',
    lessons: [
      {
        id: 'home-fj',
        chapterId: 'home',
        language: 'en',
        title: 'Tìm gờ F và J',
        instruction:
          'Ngồi thẳng, thả lỏng vai và đặt hai bàn chân vững. Dùng ngón trỏ trái tìm gờ F, ngón trỏ phải tìm gờ J. Gõ chậm và nhấn Space một lần giữa các nhóm.',
        keys: ['KeyF', 'KeyJ'],
        stages: ['ffff', 'jjjj', 'ffjj ffjj'],
      },
      {
        id: 'home-alternate',
        chapterId: 'home',
        language: 'en',
        title: 'Luân phiên hai ngón trỏ',
        instruction:
          'Gõ F bằng ngón trỏ trái rồi J bằng ngón trỏ phải. Đổi ngón theo từng ký tự và giữ tay ở vị trí ban đầu. Dùng Space để sang nhóm kế tiếp.',
        keys: ['KeyF', 'KeyJ'],
        stages: ['fjfj jfjf', 'fj jfjf jf', 'fjfj jfjf'],
      },
      {
        id: 'home-space',
        chapterId: 'home',
        language: 'en',
        title: 'Phối hợp với Space',
        instruction:
          'Giữ hai ngón trỏ ở F và J. Dùng một ngón cái nhấn Space một lần giữa các nhóm, rồi gõ tiếp mà không nhấc hai bàn tay.',
        keys: ['KeyF', 'KeyJ', 'Space'],
        stages: ['f j f j', 'ff jj fj jf', 'fjj jff fjf jfj'],
      },
    ],
  },
  ...curriculum,
]

const turnsPerLesson = 100

export const chapters: readonly LessonChapter[] = lessonTemplates.map(
  (chapter) => ({
    ...chapter,
    lessons: chapter.lessons.map((lesson) => {
      const groups = lesson.stages.join(' ').split(' ')
      const remaining = turnsPerLesson - groups.length
      if (remaining <= 0) return lesson

      const repetitions = Array.from(
        { length: Math.floor(remaining / groups.length) },
        () => groups,
      )
      const tailLength = remaining % groups.length
      // End on the original last group so prose lessons retain their final punctuation.
      const tail = tailLength ? groups.slice(-tailLength) : []
      return {
        ...lesson,
        stages: [...lesson.stages, [...repetitions.flat(), ...tail].join(' ')],
      }
    }),
  }),
)
