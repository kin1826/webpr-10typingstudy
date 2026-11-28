# Bảng việc Phase 00–06

Mỗi dòng là một task. Cột “Từ” ghi dependency và đầu vào, hai cột cuối mô tả đầu ra và cách nghiệm thu. Quyền file theo hàng tương ứng của [ownership](FILE_OWNERSHIP.md), thu hẹp theo module ghi ở task. Mọi task dùng [contract v1](INTERFACE_CONTRACT.md). DoD chung gồm bàn giao diff và kết quả kiểm tra, Leader review, tích hợp và xác minh lại. Với tài liệu, PO hoặc Leader review nội dung theo quyền quyết định. Ưu tiên P0 chặn tích hợp, P1 hoàn thiện phạm vi V1.

| ID | Mốc | Owner | Ưu tiên | Trạng thái | Từ | Mục tiêu và đầu ra | Nghiệm thu / test |
|---|---|---|---|---|---|---|---|
| P00 | 00 | Leader | P0 | DONE | Brief PO | Hồ sơ product, plan, prompts, types | Đủ 15 tài liệu và contract, PO review |
| B00 | 00 | Leader | P0 | IN_PROGRESS | P00 được duyệt | Scaffold, cấu hình, CI, provider và worktree | Cùng HEAD, npm ci, quality gates pass |
| C01 | 01 | Codex | P0 | BACKLOG | B00, types | Core session, timer, word bank, input adapter và trace IME | Fake clock, reset, NFC, preview/commit; báo trace thật và giới hạn |
| U01 | 01 | Gemini | P0 | BACKLOG | B00, design brief | Wireframe để PO duyệt, tokens, shell, theme, Test tĩnh với mock | Hai theme, responsive, Tab tới vùng nhập, mock typecheck |
| C02 | 02 | Codex | P0 | BACKLOG | C01 | Hoàn thiện Test engine, metrics, samples, services settings/history | Số liệu khớp fixture, lưu lặp an toàn, tab nền hết giờ |
| U02 | 02 | Gemini | P0 | BACKLOG | U01 | Test tương tác, Settings, kết quả, chart | RTL cho caret, focus, nhập thừa, Settings, làm lại |
| I02 | 02 | Leader | P0 | BACKLOG | C02 + U02 | App nối service thật và routes | E2E Test cả VI/EN, xác minh IME và lưu sau reload |
| C03 | 03 | Codex | P0 | BACKLOG | I02 | Schema và dữ liệu một chương, mapping, progress | Chọn bài, học lại, đạt 95%, load lại |
| U03 | 03 | Gemini | P0 | BACKLOG | I02 | Danh mục, vùng học, QWERTY, hai tay SVG | Phím và ngón khớp mapping, focus và mobile dùng được |
| I03 | 03 | Leader | P0 | BACKLOG | C03 + U03 | Nối Study, bàn giao pilot | Hoàn tất một chương với adapter thật, PO xem trong ngữ cảnh lớp |
| C04 | 03 | Codex | P1 | BACKLOG | I03 | Mở rộng bài học đủ 14 nhóm | Validate toàn bộ ID, mapping, stage và PO duyệt nội dung |
| U04 | 04 | Gemini | P1 | BACKLOG | I03 + C02 | History, PB, thống kê lỗi và polish | Lọc VI/EN, xóa, empty state, phân biệt ký tự và phím |
| I04 | 04 | Leader | P0 | BACKLOG | C04 + U04 | Nghiệm thu Test/Study/History | Chạy full gates, kiểm tra lưu trữ và a11y |
| G05 | 05 | Leader điều phối hai worker | P1 | BACKLOG | I04 + PO mở mốc | Letter Rain rồi Typing Race, dùng nguồn nội dung Study | Review riêng phạm vi và task game trước triển khai |
| R06 | 06 | Leader | P0 | BACKLOG | G05 | Build phát hành và hồ sơ bàn giao | CI, manual matrix, kiểm tra deep link, PO duyệt |

Luồng trạng thái: BACKLOG → READY → IN_PROGRESS → REVIEW → APPROVED → MERGED → DONE. Khi bị BLOCKED, ghi nguyên nhân và trạng thái cần quay về. C01/U01, C02/U02, C03/U03 và C04/U04 là các cặp có thể chạy song song khi đủ đầu vào.
