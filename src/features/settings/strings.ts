import type { Finger, Language } from '../../contracts'

export interface UIStrings {
  navLabel: string
  navTest: string
  navStudy: string
  navGames: string
  navHistory: string
  langGroupLabel: string
  themeToDark: string
  themeToLight: string
  settingsOpen: string
  settingsClose: string
  settingsTitle: string
  settingSound: string
  settingSoundProfile: string
  soundProfileNames: readonly [string, string]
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
  studyCatalogSubtitle: string
  studyEmptyCatalog: string
  studyInvalidLessonNotice: string
  studyChapterProgress: string
  studyTargetAccuracyNote: string
  studyKeysLabel: string
  studyAttemptsLabel: string
  studyBestAccuracyLabel: string
  studyNoScoreYet: string
  studyStatusNotStarted: string
  studyStatusInProgress: string
  studyStatusCompleted: string
  studyStartLesson: string
  studyContinueLesson: string
  studyRetryLesson: string
  studyBackToCatalog: string
  studyPrevLesson: string
  studyNextLesson: string
  studyProgressLabel: string
  studyErrorsLabel: string
  studyPassTitle: string
  studyPassSubtitle: string
  studyRetryTitle: string
  studyRetrySubtitle: string
  studyMobileNotice: string
  studyGuideButton: string
  studyGuideTitlePrefix: string
  studyGuideClose: string
  studyGuideStart: string
  studyGuideStep1Title: string
  studyGuideStep1BodyFj: string
  studyGuideStep1BodyGeneral: string
  studyGuideStep2Title: string
  studyGuideStep3Title: string
  studyGuideStep3Prefix: string
  studyGuideConfirmGroups: string
  studyGuideEscHint: string
  studyInputAreaLabel: string
  studyKeyboardLabel: string
  studyHandsLabel: string
  studyTargetKeyPrefix: string
  studyShiftHint: string
  studyTactileBumpHint: string
  studyLegendNext: string
  studyLegendLesson: string
  studyLegendPressed: string
  studyLegendWrong: string
  studyHandLeft: string
  studyHandRight: string
  studyHandEither: string
  studyFingers: Record<Finger, string>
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
  historyHeading: string
  historySubtitle: string
  historyFilterLabel: string
  historyClearBtn: string
  historyClearTitle: string
  historyClearConfirmBodyVi: string
  historyClearConfirmBodyEn: string
  historyClearCancel: string
  historyClearClose: string
  historyClearConfirm: string
  historyEmptyTitle: string
  historyEmptySubtitle: string
  historyGoTest: string
  historyPbLabel: string
  historyTotalRunsLabel: string
  historyAvgWpmLabel: string
  historyAvgAccLabel: string
  historyTrendTitle: string
  historyTrendNeedMore: string
  historyRunLabel: string
  historyErrorsSummaryTitle: string
  historyErrorsSummaryHint: string
  historyListTitle: string
  historyPbTag: string
  historyViewDetails: string
  historyHideDetails: string
  historyStorageWarning: string
}

const VI_STRINGS: UIStrings = {
  navLabel: 'Điều hướng chế độ',
  navTest: 'Test',
  navStudy: 'Study',
  navGames: 'Games',
  navHistory: 'Lịch sử',
  langGroupLabel: 'Ngôn ngữ luyện gõ và giao diện',
  themeToDark: 'Chuyển sang giao diện tối',
  themeToLight: 'Chuyển sang giao diện sáng',
  settingsOpen: 'Mở cài đặt bài kiểm tra',
  settingsClose: 'Đóng cài đặt',
  settingsTitle: 'Cài đặt Test',
  settingSound: 'Âm thanh gõ phím',
  settingSoundProfile: 'Kiểu âm thanh',
  soundProfileNames: ['Âm thanh 1', 'Âm thanh 2'],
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
  studyCatalogSubtitle:
    'Chọn bất kỳ bài học nào để luyện gõ 10 ngón. Đạt từ 95% độ chính xác để hoàn thành bài.',
  studyEmptyCatalog: 'Chưa có bài học nào trong chương trình.',
  studyInvalidLessonNotice:
    'Không tìm thấy bài học được yêu cầu, đã quay về danh mục.',
  studyChapterProgress: 'bài hoàn thành',
  studyTargetAccuracyNote: 'Mục tiêu đạt: 95%',
  studyKeysLabel: 'Phím trọng tâm',
  studyAttemptsLabel: 'Số lần học',
  studyBestAccuracyLabel: 'Tốt nhất',
  studyNoScoreYet: 'Chưa có',
  studyStatusNotStarted: 'Chưa học',
  studyStatusInProgress: 'Đang học',
  studyStatusCompleted: 'Hoàn thành',
  studyStartLesson: 'Bắt đầu học',
  studyContinueLesson: 'Học tiếp',
  studyRetryLesson: 'Học lại',
  studyBackToCatalog: 'Danh mục',
  studyPrevLesson: 'Bài trước',
  studyNextLesson: 'Bài tiếp theo',
  studyProgressLabel: 'Tiến độ',
  studyErrorsLabel: 'Số lỗi',
  studyPassTitle: 'Hoàn thành bài học',
  studyPassSubtitle: 'Bạn đã đạt ngưỡng 95% độ chính xác.',
  studyRetryTitle: 'Chưa đạt 95% độ chính xác',
  studyRetrySubtitle:
    'Hãy ưu tiên gõ chậm, đúng ngón tay ở các phím có gờ và thử lại.',
  studyMobileNotice:
    'Chế độ Study thiết kế cho bàn phím vật lý để luyện đủ 10 ngón. Trên điện thoại hoặc màn cảm ứng, bạn vẫn có thể xem hướng dẫn phím, ngón tay và thử bài học.',
  studyGuideButton: 'Hướng dẫn',
  studyGuideTitlePrefix: 'Hướng dẫn bài học',
  studyGuideClose: 'Đóng hướng dẫn',
  studyGuideStart: 'Bắt đầu gõ',
  studyGuideStep1Title: 'Đặt tay đúng vị trí',
  studyGuideStep1BodyFj:
    'Đặt hai ngón trỏ lên gờ nổi phím F và J, các ngón còn lại thả lỏng trên A S D và K L ;, hai ngón cái chạm nhẹ phím Space.',
  studyGuideStep1BodyGeneral:
    'Đặt hai bàn tay lên hàng cơ sở (A S D F và J K L ;), cảm nhận gờ nổi ở F và J trước khi gõ.',
  studyGuideStep2Title: 'Ngón dùng cho từng phím',
  studyGuideStep3Title: 'Ví dụ trong bài',
  studyGuideConfirmGroups: 'Nhấn Space sau mỗi cụm, kể cả cụm cuối.',
  studyGuideStep3Prefix: 'Gõ thử chuỗi mở đầu của bài:',
  studyGuideEscHint: 'Nhấn Esc để đóng và gõ tiếp',
  studyInputAreaLabel: 'Vùng nhập bài luyện gõ 10 ngón',
  studyKeyboardLabel: 'Bàn phím ảo QWERTY và hướng dẫn vị trí phím',
  studyHandsLabel: 'Minh họa hai bàn tay và ngón gõ khuyến nghị',
  studyTargetKeyPrefix: 'Phím tiếp theo',
  studyShiftHint: 'Giữ thêm phím Shift đối diện',
  studyTactileBumpHint: 'gờ định vị',
  studyLegendNext: 'Cần gõ',
  studyLegendLesson: 'Trong bài',
  studyLegendPressed: 'Đang nhấn',
  studyLegendWrong: 'Nhấn nhầm',
  studyHandLeft: 'Tay trái',
  studyHandRight: 'Tay phải',
  studyHandEither: 'Hai ngón cái',
  studyFingers: {
    pinky: 'Ngón út',
    ring: 'Ngón áp út',
    middle: 'Ngón giữa',
    index: 'Ngón trỏ',
    thumb: 'Ngón cái',
  },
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
  historyHeading: 'Lịch sử',
  historySubtitle:
    'Xem lại các bài Test đã hoàn thành, kỷ lục cá nhân và lỗi ký tự theo từng ngôn ngữ.',
  historyFilterLabel: 'Lọc lịch sử theo ngôn ngữ',
  historyClearBtn: 'Xóa lịch sử',
  historyClearTitle: 'Xác nhận xóa lịch sử',
  historyClearConfirmBodyVi:
    'Thao tác này chỉ xóa toàn bộ kết quả Test và kỷ lục cá nhân của Tiếng Việt. Dữ liệu Tiếng Anh và tiến độ Study vẫn được giữ nguyên.',
  historyClearConfirmBodyEn:
    'Thao tác này chỉ xóa toàn bộ kết quả Test và kỷ lục cá nhân của Tiếng Anh. Dữ liệu Tiếng Việt và tiến độ Study vẫn được giữ nguyên.',
  historyClearCancel: 'Hủy',
  historyClearClose: 'Đóng hộp xác nhận',
  historyClearConfirm: 'Xác nhận xóa',
  historyEmptyTitle: 'Chưa có lượt Test nào được lưu',
  historyEmptySubtitle:
    'Hoàn thành một bài kiểm tra 60 giây ở ngôn ngữ này để lưu kết quả và theo dõi tiến bộ.',
  historyGoTest: 'Làm bài Test ngay',
  historyPbLabel: 'Kỷ lục cá nhân',
  historyTotalRunsLabel: 'Số lượt đã lưu',
  historyAvgWpmLabel: 'WPM trung bình',
  historyAvgAccLabel: 'Chính xác trung bình',
  historyTrendTitle: 'Xu hướng tiến bộ theo thời gian',
  historyTrendNeedMore:
    'Cần ít nhất 2 lượt Test hoàn thành ở ngôn ngữ này để vẽ biểu đồ xu hướng.',
  historyRunLabel: 'Lượt',
  historyErrorsSummaryTitle: 'Thống kê lỗi theo ký tự',
  historyErrorsSummaryHint:
    'Tổng hợp theo ký tự văn bản đã nhập, không suy diễn phím vật lý khi không có dữ liệu phím cứng.',
  historyListTitle: 'Các lượt Test đã hoàn thành',
  historyPbTag: 'Kỷ lục',
  historyViewDetails: 'Xem chi tiết',
  historyHideDetails: 'Thu gọn',
  historyStorageWarning:
    'Bộ nhớ trình duyệt đang bị giới hạn hoặc gặp lỗi đọc ghi; dữ liệu hiện chỉ giữ tạm trong phiên.',
}

const EN_STRINGS: UIStrings = {
  navLabel: 'Mode navigation',
  navTest: 'Test',
  navStudy: 'Study',
  navGames: 'Games',
  navHistory: 'History',
  langGroupLabel: 'Typing and interface language',
  themeToDark: 'Switch to dark theme',
  themeToLight: 'Switch to light theme',
  settingsOpen: 'Open test settings',
  settingsClose: 'Close settings',
  settingsTitle: 'Test settings',
  settingSound: 'Key sound',
  settingSoundProfile: 'Sound profile',
  soundProfileNames: ['Sound 1', 'Sound 2'],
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
  studyCatalogSubtitle:
    'Pick any lesson to practice ten-finger typing. Reach at least 95% accuracy to complete it.',
  studyEmptyCatalog: 'No lessons are available yet.',
  studyInvalidLessonNotice:
    'The requested lesson was not found. Returned to the catalog.',
  studyChapterProgress: 'lessons completed',
  studyTargetAccuracyNote: 'Pass target: 95%',
  studyKeysLabel: 'Focus keys',
  studyAttemptsLabel: 'Attempts',
  studyBestAccuracyLabel: 'Best',
  studyNoScoreYet: 'None yet',
  studyStatusNotStarted: 'Not started',
  studyStatusInProgress: 'In progress',
  studyStatusCompleted: 'Completed',
  studyStartLesson: 'Start lesson',
  studyContinueLesson: 'Continue',
  studyRetryLesson: 'Practice again',
  studyBackToCatalog: 'Catalog',
  studyPrevLesson: 'Previous lesson',
  studyNextLesson: 'Next lesson',
  studyProgressLabel: 'Progress',
  studyErrorsLabel: 'Errors',
  studyPassTitle: 'Lesson completed',
  studyPassSubtitle: 'You reached the 95% accuracy target.',
  studyRetryTitle: 'Below 95% accuracy',
  studyRetrySubtitle:
    'Focus on steady accuracy and recommended finger placement, then try again.',
  studyMobileNotice:
    'Study lessons are built for a physical keyboard and ten-finger placement. On touch devices you can still preview finger guides and practice.',
  studyGuideButton: 'Guide',
  studyGuideTitlePrefix: 'Lesson guide',
  studyGuideClose: 'Close guide',
  studyGuideStart: 'Start typing',
  studyGuideStep1Title: 'Place your hands',
  studyGuideStep1BodyFj:
    'Rest both index fingers on the tactile bumps on F and J, relax the other fingers on A S D and K L ;, and keep your thumbs over Space.',
  studyGuideStep1BodyGeneral:
    'Rest both hands on the home row (A S D F and J K L ;) and locate the tactile bumps on F and J before typing.',
  studyGuideStep2Title: 'Finger for each key',
  studyGuideStep3Title: 'Lesson example',
  studyGuideConfirmGroups:
    'Press Space after each group, including the last one.',
  studyGuideStep3Prefix: 'Sample sequence from this lesson:',
  studyGuideEscHint: 'Press Esc to close and resume typing',
  studyInputAreaLabel: 'Ten-finger typing lesson input area',
  studyKeyboardLabel: 'Virtual QWERTY keyboard and finger guide',
  studyHandsLabel: 'Two-hand SVG diagram showing recommended finger',
  studyTargetKeyPrefix: 'Next key',
  studyShiftHint: 'Hold the opposite Shift key',
  studyTactileBumpHint: 'tactile bump',
  studyLegendNext: 'Next key',
  studyLegendLesson: 'In lesson',
  studyLegendPressed: 'Pressed',
  studyLegendWrong: 'Wrong key',
  studyHandLeft: 'Left hand',
  studyHandRight: 'Right hand',
  studyHandEither: 'Either thumb',
  studyFingers: {
    pinky: 'Pinky',
    ring: 'Ring',
    middle: 'Middle',
    index: 'Index',
    thumb: 'Thumb',
  },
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
  historyHeading: 'History',
  historySubtitle:
    'Review completed 60-second tests, personal bests, and character mistakes per language.',
  historyFilterLabel: 'Filter history by language',
  historyClearBtn: 'Clear history',
  historyClearTitle: 'Confirm clear history',
  historyClearConfirmBodyVi:
    'This only removes saved Test results and personal best for Vietnamese. English history and Study progress are not affected.',
  historyClearConfirmBodyEn:
    'This only removes saved Test results and personal best for English. Vietnamese history and Study progress are not affected.',
  historyClearCancel: 'Cancel',
  historyClearClose: 'Close dialog',
  historyClearConfirm: 'Clear history',
  historyEmptyTitle: 'No saved tests yet',
  historyEmptySubtitle:
    'Complete a 60-second test in this language to save your result and track progress.',
  historyGoTest: 'Start a Test',
  historyPbLabel: 'Personal best',
  historyTotalRunsLabel: 'Saved tests',
  historyAvgWpmLabel: 'Average WPM',
  historyAvgAccLabel: 'Average accuracy',
  historyTrendTitle: 'Progress over time',
  historyTrendNeedMore:
    'Complete at least 2 tests in this language to view the progress trend chart.',
  historyRunLabel: 'Run',
  historyErrorsSummaryTitle: 'Mistakes by character',
  historyErrorsSummaryHint:
    'Aggregated by committed text character; physical keys are not inferred without hardware key data.',
  historyListTitle: 'Completed test runs',
  historyPbTag: 'PB',
  historyViewDetails: 'Details',
  historyHideDetails: 'Hide',
  historyStorageWarning:
    'Browser storage is restricted or unavailable; results are temporarily held in memory only.',
}

export function getUIStrings(language: Language): UIStrings {
  return language === 'en' ? EN_STRINGS : VI_STRINGS
}
