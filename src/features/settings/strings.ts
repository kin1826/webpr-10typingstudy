import type { Language } from '../../contracts'

export interface UIStrings {
  navLabel: string
  navTest: string
  navStudy: string
  navGames: string
  langGroupLabel: string
  themeToDark: string
  themeToLight: string
  settingsOpen: string
  settingsClose: string
  settingsTitle: string
  settingSound: string
  settingFontSize: string
  settingLines: string
  settingShowInput: string
  on: string
  off: string
  fontSizeNames: readonly [string, string, string, string, string]
  typingAreaLabel: string
  typingInputPlaceholder: string
  blurHint: string
  restart: string
  tabHint: string
  footer: string
  studyHeading: string
  studyPlaceholder: string
  gamesHeading: string
  gamesPlaceholder: string
  backToTest: string
  notFound: string
  resultSummary: string
}

const VI_STRINGS: UIStrings = {
  navLabel: 'Điều hướng chế độ',
  navTest: 'Test',
  navStudy: 'Study',
  navGames: 'Games',
  langGroupLabel: 'Ngôn ngữ luyện gõ và giao diện',
  themeToDark: 'Chuyển sang giao diện tối',
  themeToLight: 'Chuyển sang giao diện sáng',
  settingsOpen: 'Mở cài đặt bài kiểm tra',
  settingsClose: 'Đóng cài đặt',
  settingsTitle: 'Cài đặt Test',
  settingSound: 'Âm thanh gõ phím',
  settingFontSize: 'Cỡ chữ',
  settingLines: 'Số dòng hiển thị',
  settingShowInput: 'Hiển thị vùng nhập',
  on: 'Bật',
  off: 'Tắt',
  fontSizeNames: ['Rất nhỏ', 'Nhỏ', 'Vừa', 'Lớn', 'Rất lớn'],
  typingAreaLabel: 'Vùng nhập văn bản kiểm tra tốc độ gõ',
  typingInputPlaceholder: 'Gõ trực tiếp từ đang hiện ở trên...',
  blurHint: 'Bấm vào đây hoặc nhấn Tab để tiếp tục.',
  restart: 'Làm lại',
  tabHint: 'Nhấn Tab để quay lại vùng gõ',
  footer: 'TypePX — Kiểm tra tốc độ gõ 60 giây',
  studyHeading: 'Study',
  studyPlaceholder:
    'Lộ trình học gõ 10 ngón với bàn phím ảo và minh họa hai tay sẽ được mở ở bước tiếp theo.',
  gamesHeading: 'Games',
  gamesPlaceholder:
    'Chế độ trò chơi luyện gõ (Letter Rain, Typing Race) sẽ được mở sau khi hoàn tất Test và Study.',
  backToTest: 'Quay lại Test',
  notFound: 'Không tìm thấy trang.',
  resultSummary: 'Kết quả lượt gõ',
}

const EN_STRINGS: UIStrings = {
  navLabel: 'Mode navigation',
  navTest: 'Test',
  navStudy: 'Study',
  navGames: 'Games',
  langGroupLabel: 'Typing and interface language',
  themeToDark: 'Switch to dark theme',
  themeToLight: 'Switch to light theme',
  settingsOpen: 'Open test settings',
  settingsClose: 'Close settings',
  settingsTitle: 'Test settings',
  settingSound: 'Key sound',
  settingFontSize: 'Font size',
  settingLines: 'Visible lines',
  settingShowInput: 'Show input box',
  on: 'On',
  off: 'Off',
  fontSizeNames: ['Extra small', 'Small', 'Medium', 'Large', 'Extra large'],
  typingAreaLabel: 'Typing speed test input area',
  typingInputPlaceholder: 'Type the words shown above...',
  blurHint: 'Click here or press Tab to continue.',
  restart: 'Restart',
  tabHint: 'Press Tab to return to the typing area',
  footer: 'TypePX — 60-second typing speed test',
  studyHeading: 'Study',
  studyPlaceholder:
    'Ten-finger typing lessons with an interactive keyboard and hand guide will be added in the Study milestone.',
  gamesHeading: 'Games',
  gamesPlaceholder:
    'Typing games (Letter Rain and Typing Race) will open after Test and Study are complete.',
  backToTest: 'Back to Test',
  notFound: 'Page not found.',
  resultSummary: 'Session summary',
}

export function getUIStrings(language: Language): UIStrings {
  return language === 'en' ? EN_STRINGS : VI_STRINGS
}

