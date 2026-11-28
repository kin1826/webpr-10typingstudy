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
  settingSoundHint: string
  settingFontSize: string
  settingLines: string
  settingShowInput: string
  settingShowInputHint: string
  on: string
  off: string
  fontSizeNames: readonly [string, string, string, string, string]
  lineUnit: string
  typingAreaLabel: string
  typingInputPlaceholder: string
  blurHint: string
  restart: string
  practiceAgain: string
  tabHint: string
  footer: string
  studyHeading: string
  studyPlaceholder: string
  gamesHeading: string
  gamesPlaceholder: string
  backToTest: string
  notFound: string
  resultSummary: string
  resultWpmLabel: string
  resultAccuracyLabel: string
  resultRawWpmLabel: string
  resultCpmLabel: string
  resultConsistencyLabel: string
  resultEnteredLabel: string
  resultCorrectLabel: string
  resultIncorrectLabel: string
  resultExtraLabel: string
  resultSkippedLabel: string
  resultCorrectedLabel: string
  resultDurationLabel: string
  resultLanguageVi: string
  resultLanguageEn: string
  pbFirstTitle: string
  pbNewTitle: string
  pbCompareTitle: string
  pbPreviousLabel: string
  pbNoPrevious: string
  pbDeltaHigher: string
  pbDeltaLower: string
  pbDeltaEqual: string
  chartTitle: string
  chartLegendWpm: string
  chartLegendRaw: string
  chartLegendErrors: string
  chartSecondPrefix: string
  chartErrorsTooltip: string
  chartEmpty: string
  stabilityHeading: string
  stabilityHigh: string
  stabilityModerate: string
  stabilityLow: string
  charErrorsHeading: string
  charErrorsHint: string
  charErrorsEmpty: string
  charSpaceLabel: string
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
  settingSoundHint: 'Phát tiếng nhẹ khi nhập hợp lệ',
  settingFontSize: 'Cỡ chữ',
  settingLines: 'Số dòng hiển thị',
  settingShowInput: 'Hiển thị vùng nhập',
  settingShowInputHint: 'Hiện ô văn bản đã nhập ngay dưới đề bài',
  on: 'Bật',
  off: 'Tắt',
  fontSizeNames: ['Rất nhỏ', 'Nhỏ', 'Vừa', 'Lớn', 'Rất lớn'],
  lineUnit: 'dòng',
  typingAreaLabel: 'Vùng nhập văn bản kiểm tra tốc độ gõ',
  typingInputPlaceholder: 'Gõ trực tiếp từ đang hiện ở trên...',
  blurHint: 'Bấm vào đây hoặc nhấn Tab để tiếp tục.',
  restart: 'Làm lại',
  practiceAgain: 'Luyện tập lại',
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
  resultSummary: 'Kết quả bài kiểm tra',
  resultWpmLabel: 'Tốc độ (WPM)',
  resultAccuracyLabel: 'Độ chính xác',
  resultRawWpmLabel: 'Raw WPM',
  resultCpmLabel: 'CPM',
  resultConsistencyLabel: 'Độ ổn định',
  resultEnteredLabel: 'Tổng ký tự đã nhập',
  resultCorrectLabel: 'Ký tự đúng',
  resultIncorrectLabel: 'Ký tự sai',
  resultExtraLabel: 'Ký tự nhập thừa',
  resultSkippedLabel: 'Ký tự bỏ qua',
  resultCorrectedLabel: 'Lỗi đã sửa',
  resultDurationLabel: 'Thời gian',
  resultLanguageVi: 'Tiếng Việt',
  resultLanguageEn: 'Tiếng Anh',
  pbFirstTitle: 'Kỷ lục cá nhân đầu tiên',
  pbNewTitle: 'Kỷ lục cá nhân mới',
  pbCompareTitle: 'So với kỷ lục cá nhân',
  pbPreviousLabel: 'Tốt nhất trước đó',
  pbNoPrevious: 'Chưa có lượt hoàn thành trước đó ở ngôn ngữ này',
  pbDeltaHigher: 'cao hơn kỷ lục trước',
  pbDeltaLower: 'thấp hơn kỷ lục trước',
  pbDeltaEqual: 'bằng kỷ lục trước',
  chartTitle: 'Tốc độ và lỗi theo từng giây',
  chartLegendWpm: 'WPM',
  chartLegendRaw: 'Raw WPM',
  chartLegendErrors: 'Thời điểm phát sinh lỗi',
  chartSecondPrefix: 'Giây',
  chartErrorsTooltip: 'Số lỗi',
  chartEmpty: 'Chưa có mẫu tốc độ theo từng giây cho lượt gõ này.',
  stabilityHeading: 'Mức độ ổn định tốc độ',
  stabilityHigh: 'Nhịp gõ đều, ít dao động giữa các giây.',
  stabilityModerate: 'Nhịp gõ tương đối ổn định, có vài đoạn chậm lại.',
  stabilityLow: 'Tốc độ dao động mạnh giữa các khoảng thời gian.',
  charErrorsHeading: 'Ký tự thường gõ sai',
  charErrorsHint:
    'Tính theo ký tự văn bản sau khi ghép dấu, không suy diễn phím vật lý.',
  charErrorsEmpty: 'Không ghi nhận ký tự sai trong lượt kiểm tra này.',
  charSpaceLabel: 'Space',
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
  settingSoundHint: 'Play a soft click on valid key input',
  settingFontSize: 'Font size',
  settingLines: 'Visible lines',
  settingShowInput: 'Show input box',
  settingShowInputHint: 'Show the typed text box directly below the prompt',
  on: 'On',
  off: 'Off',
  fontSizeNames: ['Extra small', 'Small', 'Medium', 'Large', 'Extra large'],
  lineUnit: 'lines',
  typingAreaLabel: 'Typing speed test input area',
  typingInputPlaceholder: 'Type the words shown above...',
  blurHint: 'Click here or press Tab to continue.',
  restart: 'Restart',
  practiceAgain: 'Practice again',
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
  resultSummary: 'Test result',
  resultWpmLabel: 'Speed (WPM)',
  resultAccuracyLabel: 'Accuracy',
  resultRawWpmLabel: 'Raw WPM',
  resultCpmLabel: 'CPM',
  resultConsistencyLabel: 'Consistency',
  resultEnteredLabel: 'Total entered',
  resultCorrectLabel: 'Correct',
  resultIncorrectLabel: 'Incorrect',
  resultExtraLabel: 'Extra',
  resultSkippedLabel: 'Skipped',
  resultCorrectedLabel: 'Corrected errors',
  resultDurationLabel: 'Duration',
  resultLanguageVi: 'Vietnamese',
  resultLanguageEn: 'English',
  pbFirstTitle: 'First personal best',
  pbNewTitle: 'New personal best',
  pbCompareTitle: 'Personal best comparison',
  pbPreviousLabel: 'Previous best',
  pbNoPrevious: 'No earlier completed test in this language',
  pbDeltaHigher: 'above previous best',
  pbDeltaLower: 'below previous best',
  pbDeltaEqual: 'matches previous best',
  chartTitle: 'Speed and errors over time',
  chartLegendWpm: 'WPM',
  chartLegendRaw: 'Raw WPM',
  chartLegendErrors: 'Error events',
  chartSecondPrefix: 'Second',
  chartErrorsTooltip: 'Errors',
  chartEmpty: 'No per-second speed samples were recorded for this session.',
  stabilityHeading: 'Pacing stability',
  stabilityHigh: 'Steady typing rhythm with minimal second-to-second variance.',
  stabilityModerate: 'Moderately steady pace with a few slower intervals.',
  stabilityLow: 'High speed variation across time windows.',
  charErrorsHeading: 'Frequently missed characters',
  charErrorsHint:
    'Counted by committed text character, without guessing physical keystrokes.',
  charErrorsEmpty: 'No missed characters recorded during this test.',
  charSpaceLabel: 'Space',
}

export function getUIStrings(language: Language): UIStrings {
  return language === 'en' ? EN_STRINGS : VI_STRINGS
}
