# Hợp đồng v1 đã duyệt

Chữ ký dùng chung nằm trong [src/contracts/index.ts](../src/contracts/index.ts). UI nhận một TypePX qua app provider. Mock và adapter thật cùng implement interface này. Leader quản lý phiên bản. Mọi đề nghị đổi ghi lý do, ví dụ input/output, ảnh hưởng cả hai nhánh và migration trước khi sửa.

## Một phiên gõ

1. createSession({mode:'test', language:'vi'}) tạo ready, remainingMs=60000. Target là chuỗi NFC gồm các từ cách nhau một Space. Mỗi snapshot giữ nguyên tham chiếu đến lần thay đổi tiếp theo. subscribe trả hàm hủy đăng ký.
2. Input DOM có vùng nhập thật, kể cả khi ẩn phần hiển thị. Adapter của Codex nhận input/beforeinput và composition từ element do Gemini cung cấp. Một lần composition có thể phát nhiều event. Preview chứa toàn bộ giá trị DOM tạm thời, commit chứa toàn bộ văn bản cuối (kể cả sau xóa), cùng giá trị gửi lại phải là no-op. Xử lý cả bộ gõ viết lại đuôi từ qua input thường. Không suy ra text từ keydown. Phím vật lý chỉ để highlight.
3. Ví dụ target “á ba”. Preview “a” rồi “á” giữ nguyên bộ đếm. Commit “á” xuất ra running, committed “á”, caret 1, correct 1. NFC của “a” + dấu sắc cho cùng kết quả. Adapter cần thử trace thật với bộ gõ thay hậu tố ngoài composition trước khi khóa quy tắc ghi lỗi.
4. Core so theo grapheme, caret là chỉ số trong luồng hiển thị. marks song song với grapheme đã ghép của target và phần nhập thừa. Đề xuất cho phép sửa ở cuối chuỗi, Space chỉ kết thúc từ khi đủ độ dài, bỏ qua Space đầu/kép, ký tự thừa gắn cuối từ. Sau mỗi Space được chấp nhận, toàn bộ tiền tố đến hết Space được khóa, kể cả ký tự sai/thừa. Backspace và thay thế IME chỉ được sửa từ đang nhập. Reset xóa khóa. Adapter phải đồng bộ lại giá trị DOM khi core loại bỏ input. Bật showInput dùng chung buffer. Chặn paste/drop ở DOM trước commit.
5. Commit hợp lệ đầu tiên đặt deadline monotonic. Khi blur, đồng hồ vẫn chạy. Mọi commit, tick và lần lấy lại focus kiểm tra deadline trước khi nhận input. Hết giờ chốt result đúng một lần, elapsedMs=60000. reset thay session ID và nội dung, hủy timer cũ. dispose giải phóng listener/timer. Study kết thúc khi hoàn thành stages, remainingMs=null.
6. App lưu kết quả Test qua saveResult, Study qua saveProgress, idempotent theo result.id. UI nhận snapshot mới qua subscribe, không tự tính nghiệp vụ. Study tìm stage bằng các ranh giới văn bản trong stages (nối bằng một Space). Lesson không tồn tại báo lỗi khi createSession, route trả về danh mục.

## Quy tắc chấm điểm đã duyệt

Dùng grapheme đã xác nhận, bao gồm Space được chấp nhận. T là số phút thực chạy. correct, incorrect và extra là số vị trí cuối cùng tương ứng. skipped=0 theo quy tắc Space ở trên. entered đếm các lần thêm hoặc thay grapheme đã commit, gồm cả lần sửa, loại thao tác xóa, preview, commit trùng và bước nội bộ IME. correctedErrors đếm vị trí lỗi được sửa hoặc xóa, mỗi lần phát sinh chỉ giải quyết một lần. E là tổng lỗi tại lúc nhập, kể cả phần thừa. Không cộng mỗi snapshot như một lần nhập toàn chuỗi.

| Chỉ số | Công thức |
|---|---|
| WPM | correct / (5 × T) |
| Raw WPM | entered / (5 × T) |
| CPM | correct / T |
| Accuracy | 100 × (entered − E) / entered |
| Consistency | max(0, 100 × (1 − độ lệch chuẩn tổng thể / trung bình tốc độ thô các cửa sổ 1 giây)) |

Mẫu số 0 trả 0. Samples ghi tốc độ từng cửa sổ, gồm cửa sổ im lặng và số lỗi trong cửa sổ. Tổng hợp theo timestamp để tab nền không mất khoảng lặng. Kết quả giữ độ chính xác nội bộ, UI làm tròn khi render. Ví dụ trong 60s, nhập 255 lượt, sai 5 rồi sửa hết, cuối phiên còn 250 đúng thì WPM 50, Raw 51, CPM 250, Accuracy 98,04%. PB chỉ lấy Test cùng ngôn ngữ, WPM cao nhất, hòa lấy accuracy rồi kết quả sớm nhất. excludeId dùng để so với lần tốt nhất trước đó.

## Dữ liệu mẫu và validation

- Settings ban đầu đề xuất {language:'vi', theme:'light', sound:false, fontSize:3, lines:3, showInput:false}. language chọn bộ từ Test và locale UI, bài Study có language riêng. Chỉ nhận enum và giới hạn đã khai báo.
- WordBank ví dụ {language:'vi',entries:['bầu trời','trường học','máy tính']}. Validate NFC, khoảng trắng, từ trùng; đảo túi theo lượt, tránh lặp gần nếu kho còn lựa chọn, bổ sung trước cuối buffer.
- Lesson ví dụ {id:'home-fj',chapterId:'home',language:'en',title:'Hai phím F và J',instruction:'Đặt hai ngón trỏ lên gờ F và J.',keys:['KeyF','KeyJ'],stages:['ff jj','fj jf']}. ID ổn định, duy nhất, tham chiếu chương/phím phải hợp lệ. Ghi đang học khi mở bài, lưu số lần hoàn tất và accuracy tốt nhất khi kết thúc, đạt 95% chuyển completed. Học lại giữ thành tích tốt nhất.
- Storage tách namespace settings/history/progress với envelope Stored<T>. Validate khi đọc, migrate phiên bản đã biết. Giữ dữ liệu phiên bản mới hơn, dùng bộ nhớ tạm và báo issue. Lỗi quota/quyền đọc ghi cho phép tiếp tục phiên trong RAM. clearHistory chỉ tác động ngôn ngữ được chọn và PB tương ứng.
