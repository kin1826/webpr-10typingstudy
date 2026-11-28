# Làm việc trên TypePX

Bằng là Product Owner (PO). Leader chịu trách nhiệm contract và tích hợp. Hai worker đã chọn là Codex (Sol) và Gemini (Antigravity). Mỗi worker làm trong một worktree, một task được giao tại một thời điểm.

1. Kiểm tra pwd, branch, git status và dependency trong [bảng việc](docs/TASK_BOARD.md).
2. Đọc [đặc tả](docs/PRODUCT_SPEC.md), [contract](docs/INTERFACE_CONTRACT.md) và [quyền sửa file](docs/FILE_OWNERSHIP.md). Gemini dùng skill frontend-design và đọc [design system](docs/DESIGN_SYSTEM.md).
3. Đổi contract hoặc cần dependency mới thì gửi đề nghị cho Leader. Leader đánh giá tác động và cập nhật baseline cho cả hai nhánh.
4. Bàn giao bằng diff, lệnh kiểm thử, kết quả và giới hạn theo [mẫu](docs/HANDOFF_LOG.md). Chờ quyền commit theo từng đợt. Leader tích hợp vào integration/v1. PO quyết định push, merge main và deploy.
5. Khi tiếp tục phiên, đọc checkpoint trong HANDOFF_LOG, đối chiếu task, branch và file thực tế.
