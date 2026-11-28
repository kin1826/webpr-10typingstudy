# TypePX C01 · Trace nhập tiếng Việt

Chạy `npm run dev -- --host 127.0.0.1` rồi mở trang
`http://127.0.0.1:5173/tests/core/ime-probe.html`. Chọn bộ gõ của hệ điều
hành, bấm **Làm lại**, rồi gõ vào textarea. Mỗi dòng ghi event và giá trị DOM
tại thời điểm handler nhận event. Dòng trạng thái ghi snapshot của TypePX sau
khi adapter xử lý. Fixture lần lượt chờ `á ba trường Nguyễn đường phố`.

## Telex thật trên macOS 26.3.1, Chrome 158.0.8127.37

Nguồn nhập Apple Vietnamese Telex. Bằng gõ trực tiếp vào probe. Với chuỗi
phím `a s Space`, Chrome gửi các event sau (cột DOM là giá trị trước khi
adapter xử lý).

| Event | data / key | DOM |
|---|---|---|
| keydown, compositionstart | a, rỗng | rỗng |
| compositionupdate, beforeinput | a | rỗng |
| input, insertCompositionText, isComposing=true | a | a |
| keydown | s | a |
| compositionupdate, beforeinput | á | a |
| input, insertCompositionText, isComposing=true | á | á |
| keydown | Space | á |
| compositionupdate, beforeinput | á + Space | á |
| input, insertCompositionText, isComposing=true | á + Space | á + Space |
| compositionend | á + Space | á + Space |

Sau Space, cả `á` và Space hợp lệ được chốt trong một commit. Bộ đếm giờ
bắt đầu ở commit này. Trong cùng phiên, các preview `truo` → `trươ` →
`trườn` → `trường` cho thấy IME viết lại cả phần đang ghép. Khi thử Backspace
ở `Truo`, lần nhấn đầu kết thúc composition với `Truo`. Các lần nhấn sau
phát `deleteContentBackward` và đưa DOM về `á ba ` trước khi gõ lại.

Sau khi gõ đủ mẫu, snapshot có
`committed="á ba trường Nguyễn đường phố "`, caret 29, entered 33, incorrect 0
và correctedErrors 3. Ba lỗi đã sửa là `T`, `u`, `o` trong lần chốt `Truo`.
Phiên kết thúc với remainingMs 0. Lúc đối chiếu thêm, một phím `b` do công cụ
điều khiển trình duyệt gửi đã đi qua regular input và được chấm riêng. Bản đồ
lỗi cuối phiên có `T`, `u`, `o`, `b` và không có `s`.

VNI thật, Safari, Windows, hết giờ khi Telex đang ghép và bộ gõ thật dùng
input thường để thay dấu chưa có trace. Ca hết giờ giữa composition và thay
hậu tố qua input thường có kiểm thử tự động bên dưới.

## Chromium headless, composition qua CDP

Playwright Chromium HEADLESS, macOS 26.3.1. Dùng CDP
`Input.imeSetComposition` với `a`, rồi `á`, sau đó
`Input.insertText({ text: 'á' })`. Đây là đường composition của trình duyệt
được điều khiển bằng CDP, bộ gõ hệ điều hành không tham gia.

| Event | type / data | Giá trị DOM | Snapshot sau adapter |
|---|---|---|---|
| compositionstart | rỗng | rỗng | ready |
| compositionupdate | a | rỗng | ready |
| beforeinput | insertCompositionText / a | rỗng | ready |
| input | insertCompositionText / a | a | preview=a, entered=0 |
| compositionupdate | á | a | preview=a |
| beforeinput | insertCompositionText / á | a | preview=a |
| input | insertCompositionText / á | á | preview=á, entered=0 |
| compositionupdate, beforeinput, input | á | á | preview=á, entered=0 |
| compositionend | á | á | running, committed=á, caret=1, entered=1, incorrect=0, correctedErrors=0 |

## Hồi quy tự động

`npm run test -- tests/core` kiểm tra NFC/NFD, VNI mô phỏng, đổi dấu, Backspace,
hủy composition, commit lặp, hết giờ giữa composition và reset với event đến
muộn. Ca gõ dấu sắc phát thêm `keydown` cho `s` và chỉ chấm một grapheme `á`.
Ca thiếu composition thay thẳng giá trị DOM `á ba truong` → `á ba trường`
và chỉ ghi lại hai grapheme đã đổi, giữ các grapheme hai bên.

Với IME chỉ phát input thường, adapter xử lý giá trị DOM đầy đủ và Core phát
hiện đoạn grapheme bị thay. Nếu một IME phát từng bước trung gian dưới dạng
`insertText` thường, cần ghi trace trước khi chọn quy tắc trì hoãn chấm. Một
event như vậy có thể là ký tự thật hoặc preview ẩn. Có thể đánh giá phương án
gom chuỗi xóa/chèn của cùng một thao tác khi trace chứng minh nhận diện được
chuỗi đó.

## ViKey 1.0.34 trên macOS và Chrome

Khi gõ `quyeern`, ViKey chèn U+202F sau `quye`, gửi hai Backspace rồi
chèn `ê`. Khi thêm dấu hỏi, nó lại chèn U+202F, gửi ba Backspace rồi chèn
`yể`. Trước bản sửa, adapter xóa U+202F ngay khi Core bỏ qua ký tự này,
khiến mỗi lượt Backspace xóa dư một chữ và kết quả thành `yển`.

Adapter giữ nguyên giá trị ô nhập trong chuỗi thay thế, rồi gửi văn bản
cuối cho Core. E2E phát lại chuỗi này để kiểm tra `quyển` và thử thêm U+200C
với `sách`. Hai ký tự tạm đều có trong
[mã nguồn ViKey](https://github.com/tonyminibot/Vikey/blob/main/App/Core/VikeyCore.mm).
