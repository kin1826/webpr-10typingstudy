# Quyền sửa file

| Chủ sở hữu | Đường dẫn độc quyền | Trách nhiệm |
|---|---|---|
| Codex | src/core/{typing,metrics,lessons}/, src/data/{wordbanks,lessons,keyboard}/, src/services/{input,storage,settings,history,progress}/, src/services/createTypePX.ts, tests/core/ | Domain thuần, adapter input DOM, factory dịch vụ thật, fixtures và test logic |
| Gemini | src/routes/, src/features/{test,study,settings,history,games}/, src/components/, src/styles/, src/assets/, tests/ui/, tests/mocks/ | Page, presentation, trạng thái trực quan, mock typed, component tests. Shell điều hướng xuất từ src/components/layout/ |
| Leader | src/contracts/, src/app/, src/main.tsx, tests/e2e/, docs/, AGENTS.md, index.html, package.json, lockfile, .github/, cấu hình gốc | Entry, router/provider, inject mock hoặc service, tích hợp, CI và duyệt tài liệu |

Gemini bàn giao đề xuất token, wireframe và ảnh qua handoff. Leader cập nhật tài liệu dùng chung. Nếu cần thư mục mới ngoài bảng, báo đường dẫn cụ thể để Leader phân quyền trước khi viết.
