import type { LessonChapter } from '../../contracts'
import { curriculum } from './curriculum'

export const chapters: readonly LessonChapter[] = [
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
