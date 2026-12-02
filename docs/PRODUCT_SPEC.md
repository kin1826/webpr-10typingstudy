# TypePX · Đặc tả sản phẩm

MVP để thử trong lớp gồm Test, kết quả, lịch sử và Study với một chương mẫu hoàn chỉnh. V1 mở rộng đủ 14 nhóm kiến thức và thêm Games sau mốc nghiệm thu Test và Study. Các yêu cầu sản phẩm do Product Owner cung cấp được lưu bên dưới.

# 1. Tổng quan sản phẩm

## 1.1. Tên dự án

Tên hiện tại: **TypePX**

Đây là một website hỗ trợ luyện gõ bàn phím, kiểm tra tốc độ đánh máy, học gõ 10 ngón và luyện tập thông qua các trò chơi.

Tên TypePX thuộc định hướng xây dựng hệ sinh thái sản phẩm cá nhân có hậu tố PX, tương tự RandomPX.

Tuy nhiên, TypePX không sử dụng phong cách Pixel Art cho giao diện hệ thống.

## 1.2. Mục tiêu

Xây dựng một nền tảng:

- Dễ sử dụng ngay khi truy cập.
- Không yêu cầu tài khoản trong phiên bản đầu tiên.
- Hỗ trợ tiếng Việt và tiếng Anh.
- Phù hợp với học sinh tiểu học, THCS và người dùng phổ thông.
- Có thể sử dụng trong quá trình giảng dạy Tin học.
- Giúp học sinh hình thành kỹ năng gõ bàn phím bằng 10 ngón.
- Đánh giá được tốc độ, độ chính xác và sự tiến bộ.
- Kết hợp học tập với giải trí.
- Có khả năng mở rộng thành nền tảng tổ chức lớp học và thi đấu gõ phím.

## 1.3. Sản phẩm tham khảo

Tham khảo về mặt chức năng và trải nghiệm:

- 10FastFingers: Kiểm tra tốc độ gõ.
- Monkeytype: Trải nghiệm gõ trực tiếp và phân tích kết quả.
- TypingClub: Hệ thống bài học gõ 10 ngón.
- Typing.com: Học tập kết hợp trò chơi.

Không sao chép nguyên bản giao diện, mã nguồn, nội dung bài học hoặc nhận diện thương hiệu của các sản phẩm trên.

TypePX cần có thiết kế và trải nghiệm riêng.

---

# 2. Phạm vi sản phẩm V1

Website có ba chế độ chính:

- Test.
- Study.
- Games.

Trang mặc định khi truy cập website là Test.

Không xây dựng landing page giới thiệu sản phẩm trước khi người dùng có thể sử dụng chức năng luyện gõ.

V1 ưu tiên frontend độc lập, không cần đăng nhập, database online hoặc backend server.

Dữ liệu cá nhân và tiến trình học tập được lưu cục bộ trên trình duyệt.

Các tính năng mở rộng phải được tính đến trong kiến trúc nhưng không triển khai sớm gây overengineering.

---

# 3. Mode Test — Kiểm tra tốc độ gõ phím

## 3.1. Bố cục

Trang Test là giao diện mặc định của website.

Bao gồm:

- Header và navigation.
- Logo TypePX.
- Navigation Test, Study, Games.
- Bộ chọn ngôn ngữ.
- Nút chuyển Light/Dark Mode.
- Nút Settings.
- Đồng hồ đếm ngược lớn, đặt ở chính giữa.
- Vùng văn bản luyện gõ.
- Vùng nhập văn bản tùy chọn.
- Nút bắt đầu lại.
- Hướng dẫn phím tắt ngắn gọn.
- Footer tối giản.

Không đặt quá nhiều card, nút bấm hoặc thông tin thống kê xung quanh vùng gõ.

Không đặt các tùy chọn ít sử dụng trực tiếp trên giao diện chính.

## 3.2. Quy tắc kiểm tra

- Test kéo dài 60 giây và tự nạp thêm nội dung khi gõ.
- Đồng hồ bắt đầu chạy khi người dùng thực hiện lần nhập hợp lệ đầu tiên.
- Không tính thời gian khi người dùng chưa bắt đầu gõ.
- Test 60 giây tự kết thúc khi hết giờ. Cụm đang nhập chỉ tính điểm nếu đã chốt trước khi hết giờ.
- Không cho phép tiếp tục thay đổi kết quả sau khi bài kiểm tra kết thúc.
- Có thể làm lại bài kiểm tra bất kỳ lúc nào.
- Mỗi lần làm lại tạo một chuỗi nội dung mới.
- Làm lại phải reset toàn bộ session, bộ đếm, trạng thái lỗi và dữ liệu thống kê.
- Cần có quy tắc rõ ràng đối với việc mất focus, chuyển tab hoặc thu nhỏ trình duyệt.
- Không cho phép lợi dụng việc mất focus để kéo dài thời gian kiểm tra.
- Chặn việc paste nội dung nhằm gian lận trong bài test.

## 3.3. Nội dung luyện gõ

Chuẩn bị sẵn các bộ dữ liệu từ vựng.

Không sử dụng AI API để sinh nội dung mỗi lần kiểm tra.

Nội dung bao gồm:

- Từ đơn.
- Cụm từ thông dụng.
- Các cặp từ.
- Tên địa danh phổ biến.
- Từ vựng phù hợp với học sinh.
- Từ vựng thuộc các chủ đề đời sống, học tập, công nghệ.

Các từ và cụm từ được ghép ngẫu nhiên thành một chuỗi dài, không cần tạo thành câu có nghĩa hoàn chỉnh.

Ví dụ:

quảng nam chơi trò chơi huy hoàng máy tính bầu trời trường học phát triển dòng sông thành phố quyển sách ánh sáng mùa thu công nghệ

Cần chuẩn bị ít nhất hai bộ dữ liệu:

- Vietnamese.
- English.

Yêu cầu dữ liệu:

- Kiểm tra chính tả.
- Không chứa nội dung phản cảm.
- Không chứa ký tự lỗi hoặc định dạng không mong muốn.
- Không lặp từ quá thường xuyên trong cùng một vùng hiển thị.
- Hỗ trợ bổ sung từ vựng dễ dàng trong tương lai.
- Tạo đủ nội dung liên tục để người dùng không thể gõ hết trước khi đồng hồ kết thúc.

Leader cần quy định cấu trúc word bank và phương pháp random phù hợp.

## 3.4. Trải nghiệm gõ

Người dùng có thể gõ trực tiếp vào vùng văn bản mà không cần một textbox lớn hiển thị mặc định.

Các trạng thái ký tự phải phân biệt rõ:

- Chưa gõ.
- Đã gõ đúng.
- Đã gõ sai.
- Ký tự đang cần gõ.
- Ký tự nhập thừa.
- Từ đã hoàn thành.
- Từ đang được nhập.

Có caret thể hiện vị trí gõ hiện tại.

Caret di chuyển mượt, không gây mất tập trung.

Có thể sửa lỗi bằng Backspace trước khi nhấn Space. Điểm chỉ xét nội dung khi chốt cụm.

Cần xử lý chính xác Space, Backspace, Shift và các phím chức năng liên quan.

Không để bố cục nhảy bất thường trong quá trình gõ.

Khi hoàn thành một dòng, tự động cuộn hoặc dịch chuyển nội dung phù hợp, duy trì số dòng hiển thị theo cài đặt.

Khi vùng gõ mất focus, hiển thị thông báo nhẹ:

“Bấm vào đây hoặc nhấn Tab để tiếp tục.”

Không gây mất nội dung hoặc reset bài kiểm tra ngoài ý muốn.

## 3.5. Hỗ trợ tiếng Việt

Đây là yêu cầu kỹ thuật ưu tiên cao.

Phải hỗ trợ việc nhập tiếng Việt bằng bộ gõ của hệ điều hành, bao gồm Telex và VNI.

Không xây dựng Typing Engine chỉ dựa trên sự kiện keydown.

Cần nghiên cứu và xử lý đúng:

- Input events.
- Beforeinput events khi phù hợp.
- Compositionstart.
- Compositionupdate.
- Compositionend.
- IME.
- Unicode normalization, ưu tiên NFC.
- Các thay đổi ký tự trong quá trình thêm dấu tiếng Việt.
- Backspace trong quá trình composition.
- Phân biệt phím vật lý và ký tự văn bản đã nhập.
- Grapheme hoặc Unicode character segmentation phù hợp.

Ví dụ:

Khi người dùng nhập “as” để tạo thành “á”, hệ thống không được mặc định ghi nhận ký tự “s” là một lỗi gõ.

Không tính lỗi trên các trạng thái văn bản trung gian chưa được xác nhận của IME.

Không tự triển khai bộ gõ Telex/VNI thay thế bộ gõ hệ điều hành trong V1.

Phải có test case dành riêng cho tiếng Việt.

Cần kiểm thử thực tế trên macOS và Windows khi có điều kiện.

## 3.6. Settings của Test

Toàn bộ các tùy chọn phụ được đặt trong Settings Popover hoặc Settings Panel.

Bao gồm:

### Âm thanh gõ phím

- Bật.
- Tắt.

Âm lượng và hiệu ứng không được gây khó chịu.

Chỉ phát âm thanh khi có tương tác bàn phím hợp lệ.

### Cỡ chữ

- Rất nhỏ.
- Nhỏ.
- Vừa.
- Lớn.
- Rất lớn.

Mặc định là Vừa.

Phải đảm bảo hiển thị rõ dấu tiếng Việt.

### Số dòng hiển thị

Cho phép lựa chọn số dòng phù hợp, tối thiểu từ 1 đến 5 dòng.

Mặc định là 3 dòng.

Leader có thể đề xuất bổ sung các lựa chọn cao hơn nếu không ảnh hưởng đến trải nghiệm.

### Hiển thị vùng nhập

- Bật: Hiển thị vùng văn bản người dùng đã nhập.
- Tắt: Chỉ hiển thị vùng văn bản luyện gõ trực tiếp.

Mặc định là Tắt.

Việc bật hoặc tắt vùng nhập không được làm thay đổi thuật toán tính điểm.

### Lưu cài đặt

Lưu cài đặt trên trình duyệt.

Khi người dùng tải lại website, khôi phục thiết lập gần nhất.

Không bổ sung chức năng thay đổi thời gian kiểm tra trong Settings V1.

## 3.7. Phân tích kết quả

Sau khi kết thúc bài test, chuyển sang giao diện kết quả.

Các chỉ số cần có:

- WPM.
- Raw WPM.
- CPM.
- Accuracy.
- Consistency.
- Tổng ký tự đã nhập.
- Tổng ký tự đúng.
- Tổng ký tự sai.
- Ký tự nhập thừa.
- Ký tự hoặc từ bị bỏ qua, nếu cơ chế gõ cho phép.
- Số lỗi đã sửa.
- Thời gian thực hiện.
- Kỷ lục cá nhân.

Định nghĩa WPM theo quy ước 5 ký tự chuẩn tương đương một từ.

Leader và Codex phải tài liệu hóa công thức tính từng chỉ số.

Không được tự ý sử dụng các công thức khác nhau giữa Core Logic, UI và lịch sử kết quả.

Đặc biệt cần phân biệt:

- Lỗi xảy ra trong quá trình gõ.
- Lỗi còn tồn tại khi kết thúc.
- Lỗi đã được sửa.
- Ký tự trung gian do bộ gõ tiếng Việt tạo ra.

## 3.8. Biểu đồ và thống kê

Giao diện kết quả cần có:

- Biểu đồ WPM theo thời gian.
- Biểu đồ Raw WPM theo thời gian nếu phù hợp.
- Các thời điểm phát sinh lỗi.
- Phân tích mức độ ổn định của tốc độ gõ.
- Các ký tự hoặc phím thường xuyên gõ sai.
- So sánh với kết quả tốt nhất trước đó.
- Nút luyện tập lại.

Có thể sử dụng Keyboard Heatmap để hiển thị lỗi.

Phải phân biệt lỗi ký tự văn bản và lỗi phím vật lý, đặc biệt với tiếng Việt.

Không hiển thị dữ liệu phím vật lý dưới dạng kết luận chắc chắn nếu không có đủ dữ liệu để xác định.

Biểu đồ cần đơn giản, dễ hiểu, không có hiệu ứng trang trí quá mức.

## 3.9. Lịch sử

Lưu lịch sử các bài test đã hoàn thành trên trình duyệt.

Có khả năng:

- Xem lại các kết quả.
- Xem kỷ lục cá nhân.
- Theo dõi tiến bộ.
- Xóa lịch sử.
- Phân biệt kết quả theo ngôn ngữ.

Dữ liệu cần có schema version để hỗ trợ migration sau này.

---

# 4. Mode Study — Học gõ bàn phím 10 ngón

## 4.1. Mục tiêu

Xây dựng hệ thống bài học có trình tự rõ ràng, giúp người mới hình thành kỹ năng gõ bàn phím.

Không chỉ cung cấp một danh sách văn bản ngẫu nhiên.

Phải có hệ thống chương, bài học, nội dung hướng dẫn, bài luyện tập, tiến độ và kết quả.

## 4.2. Cấu trúc chương học

Chương 01: Làm quen với bàn phím.

- Tư thế ngồi.
- Vị trí đặt tay.
- Phím F và J.
- Vị trí các ngón tay.
- Phím Space.

Chương 02: Hàng phím cơ sở.

- A S D F.
- J K L ;.
- G H.
- Kết hợp các phím thuộc hàng cơ sở.

Chương 03: Hàng phím trên.

- Q W E R T.
- Y U I O P.
- Luyện tập theo từng nhóm phím.

Chương 04: Kết hợp hàng cơ sở và hàng trên.

Chương 05: Hàng phím dưới.

- Z X C V B.
- N M và các ký tự dấu câu phù hợp.

Chương 06: Kết hợp hàng cơ sở và hàng dưới.

Chương 07: Kết hợp hàng trên và hàng dưới.

Chương 08: Kết hợp cả ba hàng phím.

Chương 09: Hàng phím số.

Chương 10: Shift, chữ hoa và ký tự đặc biệt.

Chương 11: Luyện gõ từ tiếng Anh.

Chương 12: Luyện gõ tiếng Việt có dấu.

Chương 13: Luyện gõ câu và đoạn văn.

Chương 14: Bài kiểm tra tổng hợp.

Leader có thể điều chỉnh số lượng chương hoặc chia nhỏ bài học để phù hợp với tiến trình sư phạm, nhưng không được bỏ các nhóm kiến thức chính.

## 4.3. Cấu trúc bài học

Mỗi chương gồm nhiều bài học nhỏ.

Một bài học có thể có các giai đoạn:

1. Giới thiệu phím mới.
2. Luyện từng phím.
3. Luyện lặp lại các phím.
4. Kết hợp với các phím đã học.
5. Luyện gõ từ phù hợp.
6. Kiểm tra cuối bài.

Ví dụ:

ff jj ff jj

aa ss dd ff jj kk ll ;;

asdf jkl;

Mỗi bài học cần có dữ liệu cấu hình riêng.

Không hardcode toàn bộ nội dung vào component giao diện.

Hệ thống bài học phải hỗ trợ mở rộng bằng dữ liệu mà không phải sửa Typing Engine.

## 4.4. Giao diện Study

Có hai khu vực chính:

### Khu vực danh sách bài học

- Danh sách chương.
- Danh sách bài học.
- Trạng thái chưa học, đang học, hoàn thành.
- Tiến độ từng chương.
- Điều hướng giữa các bài.

### Khu vực luyện tập

- Tên bài học.
- Hướng dẫn ngắn.
- Phím mới cần học.
- Thanh tiến độ.
- Tốc độ hiện tại.
- Độ chính xác.
- Số lỗi.
- Vùng văn bản luyện tập.
- Bàn phím ảo.
- Hình minh họa hai bàn tay.
- Nút bắt đầu lại.
- Nút bài trước và bài tiếp theo.

Không làm giao diện quá phức tạp hoặc gây khó khăn cho học sinh nhỏ tuổi.

## 4.5. Bàn phím ảo

Sử dụng layout QWERTY.

Các nhóm phím được phân biệt bằng màu sắc theo ngón tay phụ trách.

Quy tắc:

- Ngón út trái: Q, A, Z và các phím ngoài bên trái.
- Ngón áp út trái: W, S, X.
- Ngón giữa trái: E, D, C.
- Ngón trỏ trái: R, T, F, G, V, B.
- Ngón trỏ phải: Y, U, H, J, N, M.
- Ngón giữa phải: I, K, dấu phẩy.
- Ngón áp út phải: O, L, dấu chấm.
- Ngón út phải: P và các phím dấu câu bên phải.
- Ngón cái: Space.

Cần xây dựng Keyboard Mapping đầy đủ cho cả phím số, Shift và ký tự đặc biệt.

Sử dụng cấu trúc dữ liệu mapping riêng, không rải rác quy tắc trong các component.

Các trạng thái bàn phím:

- Phím thông thường.
- Phím thuộc bài học hiện tại.
- Phím cần gõ tiếp theo.
- Phím vật lý đang được nhấn.
- Phím gõ sai.

Có dấu nhận diện vị trí F và J.

## 4.6. Hướng dẫn ngón tay

Hiển thị hình minh họa hai bàn tay.

Khi yêu cầu gõ một phím:

- Highlight phím tương ứng trên bàn phím ảo.
- Highlight ngón tay được khuyến nghị.
- Hiển thị hướng dẫn ngắn nếu cần.

Màu ngón tay phải đồng nhất với màu nhóm phím.

Ưu tiên sử dụng SVG hoặc vector để đảm bảo chất lượng hiển thị và dễ điều khiển trạng thái.

Không sử dụng emoji bàn tay làm hình minh họa chính.

Không sử dụng webcam để nhận diện ngón tay trong V1.

Không tuyên bố xác định được người dùng thực sự gõ bằng ngón nào chỉ dựa trên keyboard events.

Đối với bài học tiếng Việt, cần xác định phương án hướng dẫn chuỗi phím Telex/VNI riêng nếu triển khai, vì ký tự hiển thị và phím vật lý không có quan hệ một-một.

## 4.7. Đánh giá bài học

Ưu tiên độ chính xác hơn tốc độ, đặc biệt trong các bài đầu tiên.

Mức độ chính xác đề xuất để đạt yêu cầu là 95%.

Không đặt yêu cầu WPM quá cao cho học sinh mới bắt đầu.

Cho phép:

- Học lại bài.
- Chuyển bài.
- Xem kết quả.
- Lưu tiến độ.
- Xem số lần luyện tập.
- Xem kết quả tốt nhất.

Không bắt buộc người dùng hoàn thành toàn bộ bài trước mới được tiếp cận bài sau trong V1.

Giáo viên có thể chủ động chọn bài phù hợp cho học sinh.

---

# 5. Mode Games — Trò chơi luyện gõ

## 5.1. Mục tiêu

Giúp học sinh giảm nhàm chán khi luyện gõ.

Trò chơi phải có giá trị luyện tập thực tế, không chỉ sử dụng thao tác bàn phím một cách ngẫu nhiên.

## 5.2. Danh sách trò chơi định hướng

### Game 01 – Letter Rain

Các chữ cái hoặc từ rơi từ phía trên màn hình.

Người chơi gõ đúng trước khi chúng chạm đáy.

Có điểm số, mạng, cấp độ khó và màn hình kết quả.

### Game 02 – Typing Race

Người chơi điều khiển phương tiện đua bằng cách gõ chính xác các ký tự hoặc từ.

Tốc độ tiến về đích phụ thuộc vào kết quả gõ.

Có thể thi đấu với bot trong V1.

### Game 03 – Space Typing

Các mục tiêu xuất hiện trên màn hình.

Người chơi gõ đúng chữ hoặc từ để tiêu diệt mục tiêu.

### Game 04 – Typing Adventure

Nhân vật vượt chướng ngại vật hoặc thực hiện nhiệm vụ bằng cách gõ đúng.

Game 03 và Game 04 là định hướng mở rộng, không phải phạm vi bắt buộc của MVP.

## 5.3. Tích hợp với Study

Các trò chơi cần hỗ trợ lựa chọn nguồn nội dung:

- Chữ cái ngẫu nhiên.
- Hàng phím cơ sở.
- Hàng phím trên.
- Hàng phím dưới.
- Kết hợp nhiều hàng.
- Từ tiếng Việt.
- Từ tiếng Anh.
- Nội dung của một bài học cụ thể.

Ví dụ:

Học sinh vừa học A, S, D, F, J, K, L thì có thể chơi Letter Rain chỉ với các phím đó.

## 5.4. Phạm vi V1

Ưu tiên hoàn thành Test và Study trước.

Sau khi hai chế độ ổn định, triển khai:

1. Letter Rain.
2. Typing Race.

Không triển khai multiplayer trong V1.

Các trò chơi cần có Game Engine hoặc Game State phù hợp, tái sử dụng các module xử lý nhập liệu khi có thể.

Không ép tất cả game phải sử dụng nguyên vẹn cùng một session model nếu cơ chế gameplay khác nhau.

# 14. Định hướng mở rộng tương lai

Chưa triển khai trong V1, nhưng cần cân nhắc khi thiết kế kiến trúc.

## User System

- Đăng ký tài khoản.
- Đăng nhập.
- Hồ sơ cá nhân.
- Đồng bộ dữ liệu nhiều thiết bị.
- Lưu thành tích online.

## Learning System

- Tạo khóa học.
- Tạo chương học.
- Tạo bài học tùy chỉnh.
- Quản lý nội dung khóa học.
- Giao bài tập.

## Classroom System

- Tài khoản giáo viên.
- Tài khoản học sinh.
- Tạo lớp học.
- Mã tham gia lớp.
- Theo dõi tiến độ.
- Xem kết quả từng học sinh.
- Tạo bài kiểm tra tùy chỉnh.
- Thống kê theo lớp.

## Ranking System

- Bảng xếp hạng cá nhân.
- Bảng xếp hạng lớp.
- Bảng xếp hạng theo ngôn ngữ.
- Bảng xếp hạng theo thời gian.
- Thành tích và huy hiệu.

## Multiplayer System

- Tạo phòng thi đấu.
- Tham gia bằng mã phòng hoặc QR.
- Đồng bộ thời điểm bắt đầu.
- Thi đấu tốc độ thời gian thực.
- Hiển thị tiến độ của người chơi khác.
- Bảng xếp hạng trực tiếp.
- Thi đấu trong lớp học.

Khi triển khai multiplayer, kết quả cần được xác thực phía server và có cơ chế hạn chế gian lận phù hợp.

Không coi kết quả LocalStorage của V1 là dữ liệu đáng tin cậy cho bảng xếp hạng online.

## Backend định hướng

Có thể cân nhắc Supabase hoặc backend riêng trong tương lai.

Không triển khai trước khi có nhu cầu thực tế.
