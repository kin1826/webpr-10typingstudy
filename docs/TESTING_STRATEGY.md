# Kiểm thử và CI

Leader dựng workflow GitHub Actions trên PR đến integration/v1 hoặc main và push vào các nhánh tích hợp. Dùng Node đã pin, npm ci, npm run lint, npm run typecheck, npm run test (một lượt), npm run build, cài browser Playwright và npm run test:e2e. Lưu trace khi E2E lỗi. Chạy lại trên code đã merge. Workflow nằm trong .github/workflows/ci.yml. Smoke test B00 mở trang gốc rồi truy cập trực tiếp /study trên production preview. Các ca nghiệp vụ dưới đây được bổ sung ở milestone tương ứng.

| Tầng | Ca cần chứng minh |
|---|---|
| Core / Vitest | Fake clock tại 0, 59.999s, 60s, tab nền, reset khi đang chạy; ký tự đúng/sai/thừa, Space, Backspace, empty, NFC/NFD, commit lặp, phát sinh và sửa lỗi, sampling và số liệu theo ví dụ contract |
| Dữ liệu | Random seed tái hiện được, nối buffer, dữ liệu VI/EN sạch; ID bài/phím hợp lệ; mở bài bất kỳ, học lại; migration, JSON hỏng, quota, version mới, PB theo ngôn ngữ, lưu lặp |
| UI / RTL | Navigation, theme, toàn bộ Settings, cùng buffer khi bật/tắt vùng nhập, focus/Tab, caret, thông báo, chart, phím và ngón tay; mock có cùng kiểu với service thật |
| Integration / Playwright | Vào thẳng Test, gõ → blur → timeout → lưu đúng một lần → reload → PB → làm lại. Hoàn tất Study → reload → chọn bài khác. Chặn paste/drop, kiểm tra mobile, keyboard-only và reduced motion |

## Checklist IME thực tế

Ghi OS, trình duyệt, phiên bản và bộ gõ vào handoff. Mục tiêu thử macOS Safari/Chromium và Windows Chromium với Telex, VNI khi có môi trường; ghi rõ tổ hợp còn thiếu. Gõ “á”, “trường”, “Nguyễn”, “đường phố”; thay dấu, Backspace khi đang ghép, Space chốt từ, hủy composition, blur giữa từ và hết giờ giữa composition. So text cuối, caret, timeline, số lỗi và thời điểm bắt đầu với trace input/composition của chuỗi mẫu. Đối chiếu cả đường thay thế hậu tố không phát composition. Preview không tăng lỗi; hết giờ chỉ lấy text đã commit. Event tổng hợp chỉ đủ làm regression sau khi có trace thật.

PO xem ảnh desktop/mobile hai theme và thử bằng Tab. Leader kiểm tra tương phản chữ, lỗi có dấu phụ ngoài màu, layout ổn định với 1–5 dòng và dấu tiếng Việt không bị cắt.
