# Kiến trúc đề xuất

Khảo sát ngày 28/11/2026 trên macOS arm64. Thư mục ban đầu rỗng, nằm ngoài Git repo. Có Git 2.50.1, Node 26.4.0 và npm 11.17.0. Đã đọc BWD Leader và frontend-design trên máy này. PATH của phiên khảo sát chưa có gemini CLI. Việc mở phiên Antigravity thực hiện qua prompt bàn giao.

Chọn SPA tĩnh với React, TypeScript strict, Vite, React Router, Tailwind + CSS variables, Lucide và Recharts cho trang kết quả. Chọn npm và một package-lock. Baseline dùng Vitest, React Testing Library, Playwright, ESLint, Prettier và GitHub Actions. Khi scaffold, Leader đối chiếu engines/peerDependencies thực tế, chọn một phiên bản Node tương thích, ghim cùng phiên bản cho local/CI và chạy clean install/build trước khi tách nhánh. Hosting cần fallback về index.html cho deep link.

Luồng Test đi từ textarea → browser input adapter → session thuần TypeScript → snapshot → UI. Đồng hồ nhận clock qua dependency để test deadline chính xác. Khi finished, application adapter lưu result và cung cấp PB theo ngôn ngữ. Study dùng chung nhập liệu và metrics, lấy target từ bài học. Bàn phím ảo đọc mapping theo KeyboardEvent.code, gợi ý ngón tách biệt với ký tự được commit.

Dữ liệu tĩnh gồm word bank, chapter, lesson và keyboard mapping. Dữ liệu người dùng gồm settings, result, samples và progress. Dùng localStorage qua service có validation/version, ghi lúc đổi thiết lập hoặc kết thúc bài, tránh ghi theo mỗi phím. Khi có nhiều tab, đọc lại trước khi cập nhật và kiểm thử nguy cơ ghi đè; nếu cần bảo đảm cập nhật giao dịch giữa nhiều tab, chuyển riêng history/progress sang IndexedDB tại mốc History. Chọn chính sách lưu mẫu dựa trên dung lượng đo được.

Cây thư mục chính thức và ranh giới import theo [ownership](FILE_OWNERSHIP.md). Core không import React, DOM hay storage. Service lắp ráp Core với dữ liệu và storage. App inject service vào routes. Mock nằm ở tests hoặc entry phát triển riêng. V1 tự hoạt động trên trình duyệt. Tài khoản, lớp học, đồng bộ, xếp hạng trực tuyến và multiplayer thuộc giai đoạn sau.

## Baseline B00

Node 26.4.0 (.nvmrc), npm 11.17.0, phiên bản thư viện cụ thể trong package-lock.json. Trong worktree dùng npm ci rồi npm run dev. Lệnh kiểm tra gồm npm run lint, npm run typecheck, npm test, npm run build và npm run test:e2e (cài Chromium trước bằng npx playwright install chromium --only-shell). Vite phục vụ các route /test, /study, /games với / chuyển sang /test. src/app/services.tsx cung cấp ServicesProvider và useServices để inject adapter TypePX khi nối UI.
