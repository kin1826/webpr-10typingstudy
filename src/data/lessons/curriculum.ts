import type { Lesson, LessonChapter } from '../../contracts'

function chapter(
  id: string,
  title: string,
  lessons: Omit<Lesson, 'chapterId'>[],
): LessonChapter {
  return {
    id,
    title,
    lessons: lessons.map((lesson) => ({ ...lesson, chapterId: id })),
  }
}

function letterKeys(letters: string): string[] {
  return Array.from(letters, (letter) => 'Key' + letter.toUpperCase())
}

// keys are the physical keys emphasized by the lesson. Vietnamese text is
// matched after IME commit, with no mapping from an accented letter to a key.
// A final punctuation key leaves time for the IME to finish the preceding word.
export const curriculum: readonly LessonChapter[] = [
  chapter('home-row', 'Hàng phím cơ sở', [
    {
      id: 'home-row-left',
      language: 'en',
      title: 'A, S, D, F',
      instruction:
        'Đặt tay trái lên A, S, D, F. Gõ lần lượt bằng ngón út, áp út, giữa và trỏ. Sau mỗi nhóm, tìm lại gờ F.',
      keys: letterKeys('asdf'),
      stages: ['aa ss dd ff', 'as df fa sd', 'asdf fdsa asdf fdsa'],
    },
    {
      id: 'home-row-right',
      language: 'en',
      title: 'J, K, L và dấu chấm phẩy',
      instruction:
        'Đặt tay phải lên J, K, L và dấu chấm phẩy. Dùng ngón út phải gõ dấu chấm phẩy rồi trở về vị trí đặt tay.',
      keys: [...letterKeys('jkl'), 'Semicolon'],
      stages: ['jj kk ll ;;', 'jk l; ;l kj', 'jkl; ;lkj jkl; ;lkj'],
    },
    {
      id: 'home-row-center',
      language: 'en',
      title: 'Hai phím G và H',
      instruction:
        'Vươn ngón trỏ trái từ F sang G, ngón trỏ phải từ J sang H. Đưa ngón về gờ sau mỗi lần vươn.',
      keys: letterKeys('fghj'),
      stages: ['fg jh', 'fgf jhj gfg hjh', 'ffgg jjhh fghj jhgf'],
    },
    {
      id: 'home-row-combine',
      language: 'en',
      title: 'Phối hợp cả hàng cơ sở',
      instruction:
        'Bắt đầu ở F và J. Chuyển tay theo ký tự kế tiếp và dùng ngón cái gõ một Space giữa các nhóm.',
      keys: [...letterKeys('asdfghjkl'), 'Semicolon'],
      stages: ['asdf jkl;', 'fg hj ask fall', 'salad flask glass add;'],
    },
  ]),
  chapter('top-row', 'Hàng phím trên', [
    {
      id: 'top-row-left',
      language: 'en',
      title: 'Q, W, E, R, T',
      instruction:
        'Vươn từng ngón tay trái từ hàng cơ sở lên Q, W, E, R. Dùng cùng ngón trỏ trái cho R và T.',
      keys: letterKeys('qwert'),
      stages: ['qq ww ee rr tt', 'qw er tr we eq', 'qwert trewq qwert trewq'],
    },
    {
      id: 'top-row-right',
      language: 'en',
      title: 'Y, U, I, O, P',
      instruction:
        'Dùng ngón trỏ phải cho Y và U, ngón giữa cho I, ngón áp út cho O và ngón út cho P.',
      keys: letterKeys('yuiop'),
      stages: ['yy uu ii oo pp', 'yu io op uy pi', 'yuiop poiuy yuiop poiuy'],
    },
    {
      id: 'top-row-combine',
      language: 'en',
      title: 'Phối hợp cả hàng trên',
      instruction:
        'Đổi tay khi chuyển từ T sang Y. Gõ theo cụm ngắn và nhìn ký tự kế tiếp trên màn hình.',
      keys: letterKeys('qwertyuiop'),
      stages: ['ty ru ei wo qp', 'type write quiet', 'we write poetry too'],
    },
  ]),
  chapter('home-top', 'Kết hợp hàng cơ sở và hàng trên', [
    {
      id: 'home-top-reach',
      language: 'en',
      title: 'Vươn lên và trở về',
      instruction:
        'Sau mỗi phím ở hàng trên, đưa đúng ngón về hàng cơ sở. Luyện chậm các cặp A–Q, S–W, D–E, F–R và J–U.',
      keys: letterKeys('aqswdefrju'),
      stages: ['aq sw de fr ju', 'qa ws ed rf uj', 'aqa sws ded frf juj'],
    },
    {
      id: 'home-top-words',
      language: 'en',
      title: 'Từ ngắn qua hai hàng',
      instruction:
        'Tìm gờ F và J sau mỗi nhóm. Khi gõ từ dài hơn, giữ nguyên nhịp chuyển giữa hai hàng.',
      keys: letterKeys('frtgjuy'),
      stages: ['red jug', 'read your first word', 'type the last word here'],
    },
  ]),
  chapter('bottom-row', 'Hàng phím dưới', [
    {
      id: 'bottom-row-left',
      language: 'en',
      title: 'Z, X, C, V, B',
      instruction:
        'Đưa từng ngón tay trái xuống hàng dưới. Dùng ngón trỏ trái cho cả V và B, rồi đưa ngón về F.',
      keys: letterKeys('zxcvb'),
      stages: ['zz xx cc vv bb', 'zx cv vb vc xz', 'zxcvb bvcxz zxcvb bvcxz'],
    },
    {
      id: 'bottom-row-right',
      language: 'en',
      title: 'N, M và dấu câu',
      instruction:
        'Dùng ngón trỏ phải cho N và M, ngón giữa cho dấu phẩy, áp út cho dấu chấm và ngón út cho dấu gạch chéo.',
      keys: [...letterKeys('nm'), 'Comma', 'Period', 'Slash'],
      stages: ['nn mm ,, .. //', 'nm mn ,m .n /m', 'nm, mn. /nm/ /mn/'],
    },
  ]),
  chapter('home-bottom', 'Kết hợp hàng cơ sở và hàng dưới', [
    {
      id: 'home-bottom-reach',
      language: 'en',
      title: 'Chạm hàng dưới rồi về gờ',
      instruction:
        'Đổi giữa một phím cơ sở và một phím dưới. Với A–Z, S–X và D–C, chỉ di chuyển ngón phụ trách.',
      keys: letterKeys('azsxdcfvjn'),
      stages: ['az sx dc fv jn', 'za xs cd vf nj', 'aza sxs dcd fvf jnj'],
    },
    {
      id: 'home-bottom-words',
      language: 'en',
      title: 'Từ ngắn ở hai hàng dưới',
      instruction:
        'Luyện từ ngắn trước, rồi nhấn Space đúng chỗ khi gõ cả cụm. Dùng ngón giữa phải cho dấu phẩy.',
      keys: [...letterKeys('asfcvbnm'), 'Comma'],
      stages: ['can van jam', 'fan flash, scan', 'scan a blank flask'],
    },
  ]),
  chapter('top-bottom', 'Kết hợp hàng trên và hàng dưới', [
    {
      id: 'top-bottom-reach',
      language: 'en',
      title: 'Đổi giữa hai hàng ngoài',
      instruction:
        'Di chuyển nhẹ từng ngón giữa hai hàng ngoài. Dừng một nhịp ở vị trí cơ sở nếu chưa tìm được phím.',
      keys: letterKeys('qzwxectbun'),
      stages: ['qz wx ec tb un', 'zq xw ce bt nu', 'qzq wxw ece tbt unu'],
    },
    {
      id: 'top-bottom-words',
      language: 'en',
      title: 'Từ qua hai hàng ngoài',
      instruction:
        'Giữ tay thả lỏng khi chuyển từ C sang U hoặc từ N sang O. Gõ hết từ trước khi nhấn Space.',
      keys: letterKeys('ceumnop'),
      stages: ['cup pen', 'come into town', 'one more cup or two'],
    },
  ]),
  chapter('three-rows', 'Kết hợp cả ba hàng phím', [
    {
      id: 'three-rows-fingers',
      language: 'en',
      title: 'Ba hàng, cùng một ngón',
      instruction:
        'Luyện các cột Q–A–Z, W–S–X và E–D–C. Sau đó đổi sang các cột tương ứng của tay phải.',
      keys: [...letterKeys('qazwsxedcikol'), 'Comma', 'Period'],
      stages: [
        'qaz wsx edc',
        'qaz wsx edc ik, ol.',
        'qaz zaq wsx xsw edc cde ik, ,ki ol. .lo',
      ],
    },
    {
      id: 'three-rows-words',
      language: 'en',
      title: 'Từ và cụm qua ba hàng',
      instruction:
        'Giữ nhịp đều khi một từ cần cả ba hàng. Sau mỗi cụm, tìm lại vị trí F và J bằng đầu ngón tay.',
      keys: letterKeys('qazplm'),
      stages: [
        'quick jump',
        'six boxes, seven maps',
        'pack my box with five dozen notebooks',
      ],
    },
  ]),
  chapter('number-row', 'Hàng phím số', [
    {
      id: 'number-row-left',
      language: 'en',
      title: 'Các số từ 1 đến 5',
      instruction:
        'Gõ 1 bằng ngón út trái, 2 bằng ngón áp út, 3 bằng ngón giữa; dùng ngón trỏ trái cho 4 và 5.',
      keys: ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5'],
      stages: ['11 22 33 44 55', '123 345 543 321', '12345 54321 13524 52431'],
    },
    {
      id: 'number-row-right',
      language: 'en',
      title: 'Các số từ 6 đến 0',
      instruction:
        'Dùng ngón trỏ phải cho 6 và 7, ngón giữa cho 8, áp út cho 9 và út cho 0.',
      keys: ['Digit6', 'Digit7', 'Digit8', 'Digit9', 'Digit0'],
      stages: ['66 77 88 99 00', '678 890 098 876', '67890 09876 76980 90768'],
    },
    {
      id: 'number-row-combine',
      language: 'en',
      title: 'Số đếm, ngày và giờ',
      instruction:
        'Sau một cụm số, đưa tay về hàng cơ sở trước khi gõ dấu phân cách. Dùng Shift để gõ dấu hai chấm giữa giờ và phút.',
      keys: ['Digit1', 'Digit6', 'Digit0', 'Slash', 'Semicolon', 'ShiftLeft'],
      stages: [
        '42 105 2048',
        '7:30 16:45 08:00',
        '12/05/2026 07:30 21/11/2026 16:45',
      ],
    },
  ]),
  chapter('shift-symbols', 'Shift, chữ hoa và ký tự đặc biệt', [
    {
      id: 'shift-capitals',
      language: 'en',
      title: 'Viết hoa bằng Shift',
      instruction:
        'Giữ Shift bằng ngón út của tay đối diện với phím chữ. Thả Shift ngay sau khi gõ chữ hoa.',
      keys: ['ShiftLeft', 'ShiftRight', ...letterKeys('afjp')],
      stages: ['Aa Ff Jj Pp', 'An Jo Pat Finn', 'An and Jo visit Paris.'],
    },
    {
      id: 'shift-symbols-punctuation',
      language: 'en',
      title: 'Dấu câu và ký hiệu với Shift',
      instruction:
        'Đối chiếu phím thường và ký hiệu trên cùng phím, như 1 và !. Dùng ngón út tay đối diện để giữ Shift.',
      keys: [
        'ShiftLeft',
        'ShiftRight',
        'Digit1',
        'Digit2',
        'Digit5',
        'Digit9',
        'Digit0',
        'Slash',
        'Semicolon',
      ],
      stages: [
        '1! 2@ 5% 9( 0) /? ;:',
        '(1) 25% Ready? Try (2).',
        'Score: 25% (5/20). Try again!',
      ],
    },
  ]),
  chapter('english-words', 'Luyện gõ từ tiếng Anh', [
    {
      id: 'english-words-school',
      language: 'en',
      title: 'Từ quen thuộc ở trường',
      instruction:
        'Đọc trọn từ trước khi gõ. Chú ý hai chữ cái giống nhau đứng liền, như oo trong book.',
      keys: [...letterKeys('bkop'), 'Space'],
      stages: [
        'pen bag book',
        'pencil ruler paper',
        'notebook classroom backpack library',
      ],
    },
    {
      id: 'english-words-patterns',
      language: 'en',
      title: 'Từ dài và đuôi từ',
      instruction:
        'Tách từ dài thành phần đầu và đuôi trong đầu. Gõ liền các đuôi ing, er và ful với phần trước.',
      keys: [...letterKeys('inger'), 'Space'],
      stages: [
        'play read help',
        'playing reading helpful',
        'reader gardener wonderful teamwork',
      ],
    },
  ]),
  chapter('vietnamese-accents', 'Luyện gõ tiếng Việt có dấu', [
    {
      id: 'vietnamese-vowels',
      language: 'vi',
      title: 'Chữ ă, â, ê, ô, ơ, ư và đ',
      instruction:
        'Bật bộ gõ tiếng Việt. Luyện ă, â, ê, ô, ơ, ư và đ trong từ quen thuộc. Phím thêm dấu tùy Telex hoặc VNI; hãy nhìn chữ hiện ra rồi mới nhấn Space.',
      keys: [...letterKeys('aeoud'), 'Space', 'Period'],
      stages: [
        'ba ăn ô tô.',
        'cây lê, bờ đê, thư.',
        'Bạn mở cửa và đưa thư cho cô.',
      ],
    },
    {
      id: 'vietnamese-tones',
      language: 'vi',
      title: 'Sáu thanh tiếng Việt',
      instruction:
        'Đọc các tiếng ma, má, mà, mả, mã, mạ. Dùng bộ gõ đang bật để đặt dấu đúng thanh và kiểm tra chữ trước khi sang tiếng tiếp theo.',
      keys: [...letterKeys('ma'), 'Space', 'Period'],
      stages: [
        'ma má mà mả mã mạ.',
        'ca cá cà cả cã cạ, la lá là lả lã lạ.',
        'Bà đặt bát đĩa lên bàn để cả nhà ăn tối.',
      ],
    },
    {
      id: 'vietnamese-combined',
      language: 'vi',
      title: 'Dấu chữ đi cùng dấu thanh',
      instruction:
        'Luyện các từ như quyển, trường và Nguyễn. Bộ gõ có thể đổi dấu ở phần đầu từ khi em gõ tiếp. Kiểm tra từ đã có đủ dấu trước khi nhấn Space.',
      keys: [...letterKeys('quyeng'), 'Space', 'Period'],
      stages: [
        'quyển sách.',
        'trường học, đường phố, Nguyễn.',
        'Nguyễn để quyển sách lên bàn rồi bước ra cửa.',
      ],
    },
  ]),
  chapter('sentences', 'Luyện gõ câu và đoạn văn', [
    {
      id: 'sentences-english',
      language: 'en',
      title: 'Câu và đoạn ngắn tiếng Anh',
      instruction:
        'Viết hoa đầu câu. Gõ dấu câu sát chữ trước nó và dùng một Space giữa hai câu.',
      keys: ['ShiftLeft', 'ShiftRight', 'Comma', 'Period', 'Space'],
      stages: [
        'I read a book.',
        'At school, I share my books with friends.',
        'We read a story together. Then we draw a picture and tell the class what happened.',
      ],
    },
    {
      id: 'sentences-vietnamese',
      language: 'vi',
      title: 'Câu và đoạn ngắn tiếng Việt',
      instruction:
        'Bật bộ gõ tiếng Việt, kiểm tra dấu của từng từ và viết hoa đầu câu. Dừng ở dấu chấm để đọc trước câu kế tiếp.',
      keys: ['ShiftLeft', 'ShiftRight', 'Comma', 'Period', 'Space'],
      stages: [
        'Em đọc sách ở lớp.',
        'Trong giờ ra chơi, các bạn cùng trồng cây.',
        'Sáng thứ bảy, lớp em ra vườn. Mỗi nhóm tưới một luống rau rồi ghi lại điều mình quan sát được.',
      ],
    },
  ]),
  chapter('review', 'Bài kiểm tra tổng hợp', [
    {
      id: 'review-english',
      language: 'en',
      title: 'Tổng hợp tiếng Anh',
      instruction:
        'Dùng cả ba hàng chữ, hàng số và Shift. Ưu tiên gõ đúng chữ hoa, số và dấu câu trong mỗi dòng.',
      keys: [
        'ShiftLeft',
        'ShiftRight',
        'Digit2',
        'Digit4',
        'Comma',
        'Period',
        'Slash',
        'Space',
      ],
      stages: [
        'Room 24 opens at 8:00.',
        'On 12/05, Maya packs 4 notebooks, 2 pens and a ruler.',
        'The class reads a short story, writes 3 questions and shares answers. Did everyone finish?',
      ],
    },
    {
      id: 'review-vietnamese',
      language: 'vi',
      title: 'Tổng hợp tiếng Việt',
      instruction:
        'Bật bộ gõ tiếng Việt. Luyện đọc trước từng cụm để giữ nhịp khi gặp dấu thanh, chữ hoa, số và dấu câu.',
      keys: [
        'ShiftLeft',
        'ShiftRight',
        'Digit1',
        'Digit2',
        'Comma',
        'Period',
        'Space',
      ],
      stages: [
        'Lớp 5A đọc 2 quyển sách.',
        'Lúc 8:15, nhóm của Nguyễn ghi 12 kết quả vào sổ.',
        'Sau giờ học, cả lớp cùng kiểm tra số liệu. Bạn nào tìm được lỗi sẽ giải thích để mọi người sửa.',
      ],
    },
  ]),
]
