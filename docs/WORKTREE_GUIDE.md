# Khởi tạo sau khi duyệt

Repo khảo sát chưa có .git. Các lệnh dưới đây là kế hoạch cho Leader. Từ thư mục webpr-10typingstudy, kiểm tra lại vị trí, file chưa quản lý và thư mục anh em trước khi tạo. Nếu repo đã xuất hiện, kiểm tra git status, git branch và git worktree list rồi tái dùng phần phù hợp.

```sh
pwd
ls -la
ls -ld ../TypePX-codex ../TypePX-gemini
git init -b main
```

Hai đường dẫn anh em cần còn trống để tạo mới. Leader thêm scaffold trong thư mục đang chứa docs, cấu hình .gitignore trước khi cài dependencies, kiểm tra package/engines, tạo lockfile và chạy các gate trong TESTING_STRATEGY. Sau khi được phép commit baseline, kiểm tra danh sách file stage rồi mới commit.

```sh
git status --short
git add --interactive
git diff --cached --stat
git commit -m "chore: establish TypePX baseline"
git switch -c integration/v1
git worktree add -b agent/codex-core ../TypePX-codex integration/v1
git worktree add -b agent/gemini-ui ../TypePX-gemini integration/v1
git worktree list
git rev-parse HEAD
git -C ../TypePX-codex rev-parse HEAD
git -C ../TypePX-gemini rev-parse HEAD
```

Các file mới chưa được track có thể stage bằng mục “add untracked” trong git add --interactive. Hai worker chạy npm ci ở worktree tương ứng. So HEAD cả ba trước khi giao. Branch hoặc path đã dùng cần kiểm tra chủ sở hữu; tránh force, reset hoặc xóa.

Khi từng milestone được review, Leader kiểm tra cây sạch và merge Core trước UI trên integration/v1 bằng git merge --no-ff tên-branch. Giải quyết conflict theo contract, chạy CI và smoke test trên adapter thật. Sau khi đạt, mỗi worker chạy git merge --ff-only integration/v1 từ branch của mình trước khi bắt đầu task mới, nếu nhánh đã phân kỳ chuyển Leader xem diff. PO duyệt trước khi push, merge main hoặc deploy.
