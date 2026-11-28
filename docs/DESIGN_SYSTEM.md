# 6. UI/UX Design System

## 6.1. Phong cách tổng thể

Minimal, Clean, Modern.

Quy định bắt buộc:

- Không sử dụng Pixel Art cho giao diện hệ thống.
- Không sử dụng pixel font.
- Không sử dụng giao diện retro.
- Không sử dụng gradient.
- Không sử dụng glassmorphism.
- Không lạm dụng shadow.
- Không lạm dụng màu sắc.
- Không sử dụng các card bo góc quá lớn.
- Không tạo quá nhiều container lồng nhau.
- Không thêm các element trang trí không có chức năng.
- Ưu tiên khoảng trắng, typography và visual hierarchy.

Giao diện cần tạo cảm giác chuyên nghiệp nhưng đủ thân thiện với học sinh.

## 6.2. Light Mode

Màu chủ đạo là trắng, đen và xám trung tính.

Màu nhấn là xanh dương.

Design Tokens:

| Token | Giá trị |
|---|---|
| Background | #FFFFFF |
| Surface | #F5F6F8 |
| Border | #E2E5E9 |
| Text Primary | #18181B |
| Text Secondary | #71717A |
| Text Muted | #A1A1AA |
| Accent | #2563EB |
| Success | #16A34A |
| Error | #DC2626 |

## 6.3. Dark Mode

Màu nền xám đen, không sử dụng đen tuyệt đối làm nền chính.

Màu nhấn xanh lá non.

Design Tokens:

| Token | Giá trị |
|---|---|
| Background | #141618 |
| Surface | #1E2124 |
| Border | #303438 |
| Text Primary | #F1F3F5 |
| Text Secondary | #9CA3AF |
| Text Muted | #777E87 |
| Accent | #A3E635 |
| Success | #4ADE80 |
| Error | #F87171 |

Gemini phải kiểm tra độ tương phản thực tế của các token khi áp dụng.

Các token có độ tương phản chưa đủ chỉ được dùng cho thành phần phụ hoặc cần điều chỉnh để đảm bảo khả năng đọc.

Khi sử dụng nền Accent xanh lá non trong Dark Mode, ưu tiên chữ tối để đảm bảo tương phản.

## 6.4. Sử dụng màu sắc

Màu nhấn chỉ xuất hiện tại các vị trí quan trọng:

- Navigation đang được chọn.
- Đồng hồ.
- Caret.
- Primary Action.
- Thanh tiến độ.
- Focus state.
- Các chỉ số nổi bật.

Không biến toàn bộ giao diện thành màu xanh dương hoặc xanh lá.

Màu lỗi phải dễ nhận biết.

Không chỉ dựa vào màu sắc để truyền tải trạng thái đúng/sai.

## 6.5. Border Radius

| Component | Radius |
|---|---|
| Tooltip | 4px |
| Button | 6px |
| Input | 6px |
| Card | 8px |
| Modal | 10px |

Chỉ bo góc nhẹ.

Không sử dụng button dạng pill cho mọi hành động.

## 6.6. Typography

Font giao diện đề xuất:

- Be Vietnam Pro.

Font luyện gõ đề xuất:

- IBM Plex Mono.

Font đồng hồ và thống kê:

- Monospace hoặc tabular numbers.

Cần kiểm tra:

- Hỗ trợ đầy đủ tiếng Việt.
- Khả năng hiển thị dấu.
- Độ rõ ràng của ký tự.
- Sự khác biệt giữa I, l, 1 và O, 0.
- Hiệu năng tải font.
- Font fallback.

Không sử dụng font trang trí cho vùng luyện gõ.

## 6.7. Icon và Animation

Sử dụng Lucide Icons.

Animation ưu tiên:

- Thời lượng 150–200ms cho tương tác UI thông thường.
- Chuyển đổi theme nhẹ nhàng.
- Caret mượt.
- Hover và focus rõ ràng.
- Transition không gây giật bố cục.

Hỗ trợ prefers-reduced-motion.

Không dùng animation trang trí trong lúc người dùng đang tập trung gõ.

Animation trong Games có thể linh hoạt hơn.

## 6.8. Responsive Design

Desktop-first vì sản phẩm chủ yếu phục vụ luyện gõ bàn phím.

Phải hỗ trợ:

- Laptop.
- Desktop.
- Tablet.
- Mobile.

Không làm giao diện mobile bằng cách thu nhỏ toàn bộ desktop layout một cách máy móc.

Nếu thiết bị không có bàn phím vật lý, thông báo phù hợp đối với các bài học yêu cầu luyện gõ 10 ngón.

Vẫn cho phép truy cập và sử dụng các chức năng phù hợp trên mobile.

## 6.9. Định hướng theo từng Mode

Test:

- Tối giản nhất.
- Đồng hồ lớn ở giữa.
- Tập trung vào nội dung luyện gõ.

Study:

- Có cấu trúc bài học rõ ràng.
- Trực quan.
- Bàn phím và bàn tay có màu sắc phân biệt.

Games:

- Sinh động hơn.
- Có thể sử dụng minh họa và đồ họa game phù hợp.
- Giữ chung navigation và Design System với website.

## Hướng giao Gemini

Đề xuất chọn vùng gõ làm điểm nhận diện. Người học vào trang là thấy dòng chữ để gõ, với caret ở ký tự đầu. Canh trái cùng một trục cho văn bản và hướng dẫn. Giữ đồng hồ ở giữa với chữ số có chiều rộng cố định. Khi chuyển sang Study, giữ trục đọc và đặt bàn phím, hai tay ngay dưới bài tập để mắt di chuyển theo chiều dọc.

```text
Desktop Test                        Mobile Test
TypePX   Test Study Games   VI ☼ ⚙   TypePX      VI ☼ ⚙
                                     Test  Study  Games
              60                             60
   ▏bầu trời    trường học           ▏bầu trời
    máy tính    ánh sáng              trường học
          Làm lại                         Làm lại
```

Gemini dùng skill frontend-design trong Antigravity. Trước khi code UI, trình hai cách bố trí vùng gõ, token theo hai theme ở trên, cỡ chữ/line-height với mẫu “trường Nguyễn”, cùng một lý do chọn phương án. Tự đối chiếu với brief và ghi lại chi tiết đã sửa. Sau khi PO duyệt hướng nhìn, kiểm tra screenshot desktop/mobile, light/dark, focus, reduced motion và lỗi có gạch chân. Giữ nút Settings và nội dung có thể truy cập khi dùng bàn phím ảo trên điện thoại.
