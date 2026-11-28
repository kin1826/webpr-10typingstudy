# C02 CORE

Bạn là Codex trong TypePX-codex, nhánh agent/codex-core. Bắt đầu C02 từ baseline Phase 01 đã duyệt. Đọc AGENTS.md, docs/INTERFACE_CONTRACT.md, docs/FILE_OWNERSHIP.md, docs/TESTING_STRATEGY.md và các type trong src/contracts.

Hoàn thiện metrics của phiên Test 60 giây, gồm WPM, Raw WPM, CPM, accuracy, consistency, các loại lỗi và samples từng giây. Kiểm tra tab nền, giây im lặng, commit trùng, dấu tiếng Việt và từ sai đã khóa sau Space. Cung cấp factory src/services/createTypePX.ts để Leader inject vào UI tại I02. Triển khai settings/history/PB qua localStorage versioned; validate khi đọc, chịu được quota hoặc dữ liệu hỏng, lưu result idempotent và lọc PB theo VI/EN. Study dành cho C03.

Sửa các module Core/data/services và tests/core theo ownership. Dùng fake clock để kiểm tra ví dụ 255 lượt nhập trong contract và chốt result đúng một lần. Test reload settings/history, lưu lặp và lỗi storage. Chạy lint, typecheck, test và build. Bàn giao chữ ký factory, diff, test, giới hạn và cách nối adapter theo docs/HANDOFF_LOG.md.
