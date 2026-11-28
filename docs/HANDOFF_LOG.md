# Checkpoint và bàn giao

28/11/2026 · PO đã duyệt P00. B00 hoàn thành. Baseline mã nguồn 556d51b. Leader đã tạo integration/v1 và hai worktree từ cùng commit. Node 26.4.0, npm 11.17.0. npm ci, lint, typecheck, Vitest (1 test), build và Playwright Chromium (1 E2E) đạt trên máy local. Workflow GitHub Actions sẵn sàng cho lần push/PR được duyệt.

C01 và U01 ở READY. Mở Codex trong ../TypePX-codex với docs/prompts/CODEX_CORE.md và Gemini trong ../TypePX-gemini với docs/prompts/GEMINI_FRONTEND.md. Worker chạy npm ci trong worktree trước khi code. Đầu ra đầu tiên cần review là trace IME và wireframe Test.

## Review C01 và U01 · 28/11/2026

C01 có thay đổi trong worktree Codex. Leader chạy lại lint, typecheck, 17 test và production build, tất cả đạt. Trace bàn giao ghi nhận Telex macOS/Chrome. Còn một lỗi adapter cần sửa trước khi merge. Với textarea gắn bindTypingInput, nhập “ab”, đặt selection ở đầu rồi gõ “x”: DOM và Core chấp nhận “xab”, selectionStart=1 còn snapshot.caret=3. Codex cần thực thi quy tắc sửa ở cuối cho thao tác thường, giữ đường IME thay hậu tố, thêm regression cho selection và chạy lại các gate. Chưa mở C02.

U01 chưa có thay đổi so với baseline trong worktree Gemini. Cần xem wireframe đã trình trong Antigravity, PO duyệt hướng thiết kế, rồi nghiệm thu shell/theme/mock bằng UI thật trước khi mở U02.

## Mẫu gửi Leader khi kết thúc task

Ghi đủ ID, nội dung đã làm, file thêm, file sửa, quyết định kỹ thuật, public interface, lệnh test, kết quả thực tế, lỗi/giới hạn, dependency phát sinh, thay đổi contract đề nghị, commit đề xuất và việc tiếp theo. Thêm branch/HEAD hoặc diff để review. Với UI kèm ảnh desktop/mobile; với IME kèm môi trường và trace. Leader ghi quyết định review, lần kiểm tra lại và commit tích hợp tại đây.

## Nghiệm thu kỹ thuật Phase 01

C01 (2158f6a) đã sửa lỗi selection. Các ca chỉnh ở đầu, khôi phục caret và IME thay hậu tố đạt. Trace thực tế có Telex macOS/Chrome; Windows/VNI còn cần xác minh. C01 DONE, C02 READY.

U01 (f35f296) đã tích hợp để PO xem. Chạy npm run dev và mở /test để xem shell với adapter mẫu trong bộ nhớ. Production vẫn dùng entry baseline cho tới I02. Khi nối Core thật, U02 cần dùng bindTypingInput và kiểm tra lifecycle controller trong StrictMode. Chờ PO duyệt giao diện trước khi mở U02.

Leader chạy lại lint, typecheck, 33 unit/component test, build và 1 E2E production baseline. Preview được kiểm tra bằng Chromium ở chiều rộng 1280 và 390 px: hiển thị timer, đổi theme, mở/đóng Settings, chuyển EN và gõ; hai kích thước đều vừa chiều ngang.

## PO duyệt U01, mở Phase 02

PO đã thử và duyệt màn Test với bố cục giữa trang, khóa từ sau Space, hiệu ứng đổi theme và caret trượt 70 ms. C01 và U01 hoàn tất. C02 và U02 sẵn sàng chạy song song trong hai phiên hiện có. Leader nhận hai bàn giao để nối service thật và chạy E2E tại I02.

## I02 · Test VI/EN trên service thật

C02 và U02 đã tích hợp qua createTypePX và ServicesProvider cho cả dev và production. Lint, typecheck, 54 unit/component test, build và 3 E2E đạt. Playwright dùng clock điều khiển để kiểm tra hết 60 giây sau khi blur, khóa từ sai/đúng theo core (E2E thử từ đúng), lưu kết quả đúng một lần, 60 mẫu và đọc lại sau reload ở VI/EN. Telex macOS có trace C01; VNI/Windows thực tế còn mở. Bundle JS production 751,65 kB trước gzip; theo dõi tại mốc polish.

C03 và U03 READY để dựng một chương Study pilot. Codex phụ trách lesson, mapping, progress; Gemini phụ trách danh mục, bài luyện, bàn phím và hai bàn tay theo mapping.

## 29/11/2026 · Tiếp tục Phase 03

PO xác nhận đã sửa xong lỗi ViKey. Hai worktree đã có bản sửa 368adb2. C03 và U03 ở READY. Chương pilot đề xuất gồm ba bài từ nhận biết F/J đến phối hợp với Space. Hai brief nằm trong docs/prompts/C03_CORE.md và docs/prompts/U03_FRONTEND.md. Khi hai phiên bàn giao, Leader kiểm tra học hết chương, làm lại và khôi phục tiến độ sau reload trên service thật tại I03.

## I03 · Chương Study chờ PO duyệt

C03 và U03 đã tích hợp trên integration/v1. Lint, typecheck, build, 69 unit/component test và 7 E2E đạt. E2E Study mở bài từ danh mục, kiểm tra phím F và ngón trỏ trái, gõ sai dưới 95%, học lại, hoàn tất cả ba bài và đọc lại tiến độ 3/3 sau reload. E2E ViKey cho “quyển” và “sách” vẫn đạt. Build cảnh báo bundle JS 787,40 kB trước gzip. PO xem /study để duyệt nội dung và trải nghiệm trước khi mở C04/U04.

## I03 · Kiểm tra lại màn luyện Study

Gemini thu gọn màn luyện và thêm hộp hướng dẫn theo bài. Chromium ở 1366×768 hiển thị vùng nhập, bàn phím và hai tay trong cùng một màn hình. Tab và Shift+Tab giữ focus trong hộp. Đóng bằng nút khôi phục caret, đóng bằng Esc khôi phục cả vùng chọn. Lint, typecheck, build, 72 unit/component test và 7 E2E đạt. Bản sửa fb4e9d4 đã tích hợp local. I03 chờ PO duyệt chương mẫu.

## PO duyệt I03, mở C04 và U04

PO duyệt màn luyện Study sau khi kiểm tra bản sửa. I03 DONE. C04 và U04 có thể chạy song song trong hai worktree hiện có. Brief nằm trong docs/prompts/C04_CORE.md và docs/prompts/U04_FRONTEND.md. Leader nghiệm thu Test, Study và History tại I04 sau khi nhận cả hai bàn giao.

## I04 · Test, Study và History chờ PO duyệt

Đã tích hợp C04 và U04. Study có 34 bài trong 14 nhóm, kiểm thử hoàn tất mỗi bài qua Study controller và đọc lại tiến độ cũ. History lọc VI/EN, xem kỷ lục và xu hướng, thống kê lỗi ký tự và xác nhận trước khi xóa. Leader sửa trả focus về nút xóa khi hủy và bộ lọc khi xóa xong. E2E tạo kết quả Test VI/EN, hủy bằng Esc, xóa VI và tải lại xác nhận EN vẫn còn. Lint, typecheck, build, 80 unit/component test và 8 E2E đạt. Build còn cảnh báo kích thước bundle. PO duyệt nội dung C04 và I04 trước khi mở mốc Games.
