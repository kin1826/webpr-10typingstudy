import type { Language, WordBank } from '../../contracts'

export const wordBanks: Readonly<Record<Language, WordBank>> = {
  vi: {
    language: 'vi',
    entries: [
      'bầu trời',
      'trường học',
      'máy tính',
      'quảng nam',
      'quyển sách',
      'đường phố',
      'dòng sông',
      'thành phố',
      'ánh sáng',
      'mùa thu',
      'công nghệ',
      'bàn phím',
      'màn hình',
      'thư viện',
      'bạn bè',
      'gia đình',
      'khu vườn',
      'hoa sen',
      'con mèo',
      'biển xanh',
      'đà nẵng',
      'hà nội',
      'cần thơ',
      'bến tre',
      'cánh đồng',
      'giờ ra chơi',
      'bài tập',
      'khoa học',
      'tiếng việt',
      'tấm bản đồ',
      'xe đạp',
      'cầu vồng',
      'buổi sáng',
      'mùa hè',
      'hạt giống',
      'ngọn núi',
      'đám mây',
      'sân bóng',
      'hộp bút',
      'trò chơi',
    ],
  },
  en: {
    language: 'en',
    entries: [
      'sky',
      'school',
      'computer',
      'picture book',
      'street',
      'river',
      'city',
      'sunlight',
      'autumn',
      'keyboard',
      'screen',
      'library',
      'friends',
      'family',
      'garden',
      'flower',
      'cat',
      'ocean',
      'bridge',
      'village',
      'green field',
      'school break',
      'homework',
      'science',
      'map',
      'bicycle',
      'rainbow',
      'morning',
      'summer',
      'seed',
      'mountain',
      'cloud',
      'playground',
      'pencil case',
      'game',
      'notebook',
      'window',
      'orange',
      'water',
      'music',
    ],
  },
}

export function createWordStream(
  bank: WordBank,
  random: () => number,
): () => string {
  if (
    bank.entries.length < 2 ||
    new Set(bank.entries).size !== bank.entries.length ||
    bank.entries.some(
      (entry) =>
        entry !== entry.normalize('NFC') ||
        !/^[\p{L}]+(?: [\p{L}]+)*$/u.test(entry),
    )
  ) {
    throw new Error(`Invalid word bank: ${bank.language}`)
  }

  let bag: string[] = []
  let previous: string | undefined

  return () => {
    if (bag.length === 0) {
      bag = [...bank.entries]
      for (let index = bag.length - 1; index > 0; index -= 1) {
        const other = Math.floor(random() * (index + 1))
        ;[bag[index], bag[other]] = [bag[other], bag[index]]
      }
      const last = bag.length - 1
      if (bag[last] === previous) {
        ;[bag[last], bag[0]] = [bag[0], bag[last]]
      }
    }
    previous = bag.pop()!
    return previous
  }
}
