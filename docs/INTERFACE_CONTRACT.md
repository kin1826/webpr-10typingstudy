# Hợp đồng v1 đã duyệt

Chữ ký dùng chung nằm trong [src/contracts/index.ts](../src/contracts/index.ts). UI nhận một TypePX qua app provider. Mock và adapter thật cùng implement interface này. Leader quản lý phiên bản. Mọi đề nghị đổi ghi lý do, ví dụ input/output, ảnh hưởng cả hai nhánh và migration trước khi sửa.

## Một phiên gõ

1. Test gọi createSession({mode:'test', language:'vi'}) và nạp thêm từ khi gõ trong 60 giây. Target là chuỗi NFC gồm các cụm cách nhau một Space. Mỗi snapshot giữ nguyên tham chiếu đến lần thay đổi tiếp theo. subscribe trả hàm hủy đăng ký.
2. Input DOM có vùng nhập thật, kể cả khi ẩn phần hiển thị. Adapter của Codex nhận input/beforeinput và composition từ element do Gemini cung cấp. Một lần composition có thể phát nhiều event. Preview chứa toàn bộ giá trị DOM tạm thời, commit chứa toàn bộ văn bản cuối (kể cả sau xóa), cùng giá trị gửi lại phải là no-op. Xử lý cả bộ gõ viết lại đuôi từ qua input thường. Không suy ra text từ keydown. Phím vật lý chỉ để highlight.
3. Ví dụ target “á ba”. Preview “a” rồi “á” giữ nguyên bộ đếm. Nhập “á” chuyển sang running, committed “á”, caret 1 và correct 0. Sau Space, correct tăng lên 2. NFC của “a” + dấu sắc cho cùng kết quả. Adapter cần thử trace thật với bộ gõ thay hậu tố ngoài composition trước khi khóa quy tắc ghi lỗi.
4. Core so theo grapheme, caret là chỉ số trong luồng hiển thị. marks song song với grapheme đã ghép của target và phần nhập thừa. Space chốt cụm đã có ký tự. Space đầu hoặc kép được bỏ qua. Ký tự thừa gắn cuối cụm. Sau mỗi Space được chấp nhận, toàn bộ tiền tố đến hết Space được khóa, kể cả ký tự sai/thừa. Backspace và thay thế IME chỉ được sửa từ đang nhập. Reset xóa khóa. Adapter phải đồng bộ lại giá trị DOM khi core loại bỏ input. Bật showInput dùng chung buffer. Chặn paste/drop ở DOM trước commit.
5. Với Test 60 giây, lần nhập hợp lệ đầu tiên đặt deadline monotonic. Khi blur, đồng hồ vẫn chạy. Mọi commit, tick và lần lấy lại focus kiểm tra deadline trước khi nhận input. Hết giờ chốt result đúng một lần với elapsedMs=60000 và chỉ tính các cụm đã chốt. reset thay session ID và nội dung, hủy timer cũ. dispose giải phóng listener/timer. Study có 100 cụm và remainingMs=null. Mỗi cụm đã chốt tăng 1% tiến độ và Space cuối kết thúc bài. Kết quả ghi thời gian thực từ lúc bắt đầu gõ. Ký tự bỏ sót khi chốt được đánh dấu skipped.
6. App lưu kết quả Test qua saveResult, Study qua saveProgress, idempotent theo result.id. Lịch sử đọc các lượt Test 100 cụm đã lưu trước đây. UI nhận snapshot mới qua subscribe, không tự tính nghiệp vụ. Study tìm stage bằng các ranh giới văn bản trong stages (nối bằng một Space). Lesson không tồn tại báo lỗi khi createSession, route trả về danh mục.

## Quy tắc chấm điểm đã duyệt

Test và Study chỉ chấm tại lúc Space chốt cụm. T là số phút thực chạy. correct, incorrect và extra là số vị trí đúng, sai hoặc thừa trong các cụm đã chốt. entered đếm grapheme đã chốt, gồm Space. skipped đếm grapheme mục tiêu còn thiếu. E gồm grapheme sai hoặc thừa đã chốt. Sửa trong cụm đang gõ không làm tăng lỗi. Trường correctedErrors được giữ để đọc kết quả cũ.

| Chỉ số | Công thức |
|---|---|
| WPM | correct / (5 × T) |
| Raw WPM | entered / (5 × T) |
| CPM | correct / T |
| Accuracy | 100 × (entered − E) / (entered + skipped) |
| Consistency | max(0, 100 × (1 − độ lệch chuẩn tổng thể / trung bình tốc độ thô các cửa sổ 1 giây)) |

Mẫu số 0 trả 0. Samples ghi tốc độ từng cửa sổ, gồm cửa sổ im lặng và số lỗi trong cửa sổ. Tổng hợp theo timestamp để tab nền không mất khoảng lặng. Kết quả giữ độ chính xác nội bộ, UI làm tròn khi render. Ví dụ Test 60 giây có 250 grapheme đã chốt đều đúng thì WPM và Raw WPM đều là 50, CPM là 250 và Accuracy là 100%. PB chỉ lấy Test cùng ngôn ngữ, WPM cao nhất, hòa lấy accuracy rồi kết quả sớm nhất. excludeId dùng để so với lần tốt nhất trước đó.

## Dữ liệu mẫu và validation

- Settings ban đầu đề xuất {language:'vi', theme:'light', sound:false, soundProfile:'blue', fontSize:3, lines:3, showInput:false}. language chọn bộ từ Test và locale UI, bài Study có language riêng. soundProfile nhận blue hoặc red và mặc định blue khi đọc cài đặt cũ. Chỉ nhận enum và giới hạn đã khai báo.
- WordBank ví dụ {language:'vi',entries:['bầu trời','trường học','máy tính']}. Validate NFC, khoảng trắng, từ trùng; đảo túi theo lượt, tránh lặp gần nếu kho còn lựa chọn, bổ sung trước cuối buffer.
- Lesson ví dụ {id:'home-fj',chapterId:'home',language:'en',title:'Hai phím F và J',instruction:'Đặt hai ngón trỏ lên gờ F và J.',keys:['KeyF','KeyJ'],stages:['ff jj','fj jf']}. ID ổn định, duy nhất, tham chiếu chương/phím phải hợp lệ. Ghi đang học khi mở bài, lưu số lần hoàn tất và accuracy tốt nhất khi kết thúc, đạt 95% chuyển completed. Học lại giữ thành tích tốt nhất.
- Storage tách namespace settings/history/progress với envelope Stored<T>. Validate khi đọc, migrate phiên bản đã biết. Giữ dữ liệu phiên bản mới hơn, dùng bộ nhớ tạm và báo issue. Lỗi quota/quyền đọc ghi cho phép tiếp tục phiên trong RAM. clearHistory chỉ tác động ngôn ngữ được chọn và PB tương ứng.
