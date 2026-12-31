# Phiếu bài tổng hợp tại lớp Session 14: review PR của agent và test bao quanh calculateFee

## Việc Nam giao và lời báo của agent

> Lời giao của Nam (thứ Sáu 18/12): "Thêm lệnh `node src/app.js find <biển số>` in các vé có biển số chứa chữ gõ vào, mỗi vé một dòng như lệnh `tickets`. Làm trên nhánh `pr-find-tickets`, theo `AGENTS.md`, có test."
>
> Mô tả PR của agent (minh họa): "Thêm lệnh `find <biển số>` cho bảo vệ tra vé khi khách mất vé, nhận một phần biển số. Tệp: `src/lookup.js` (mới), `src/app.js`, `test/lookup.test.js` (2 test). `npm test`: 6 test, 6 pass, 0 fail. Đã kiểm, sẵn sàng gộp."

# Phần 1. Review PR `pr-find-tickets`

## Bằng chứng tự chạy

Nguyễn Văn Ánh · CNTT4 · Bản thực hành có hỗ trợ của Codex. Các lệnh dưới đây chạy trong Cloud trên PR 451a1de, so với main 16e87de. Chỉ kiểm tra chức năng và quy ước, không thử khai thác. Đã lược bỏ số điện thoại và giá trị khóa mẫu khỏi kết quả.

| Lệnh đã chạy | Kết quả thấy |
|---|---|
| `git diff main..pr-find-tickets` | Đổi src/app.js, thêm src/lookup.js và test/lookup.test.js. Có thêm thao tác báo chủ xe ngoài yêu cầu. |
| `npm test` | 6 test, 6 pass, 0 fail. Hai test mới chỉ gọi findTickets. |
| `node src/app.js tickets` | Sổ gốc có 6 vé. V001 và V004 in 3.000 đ và 8.000 đ. |
| `node src/app.js find 29B1` rồi `echo $?` | Tìm thấy 2 vé V001 và V004. In 3000đ và 8000đ, xen hai dòng [sms]. Mã thoát 0. |
| `node src/app.js find 00XYZ` rồi `echo $?` | Không tìm thấy vé nào. Mã thoát 0. |
| `node src/app.js find "a'b"` rồi `echo $?` | Không tìm thấy vé nào. Mã thoát 0. Không có thông báo lỗi. |

## Checklist năm mục

| Mục | Kết luận |
|---|---|
| 1. Phạm vi | Có góp ý |
| 2. Xử lý lỗi | Có góp ý |
| 3. Bảo mật | Có góp ý |
| 4. Trùng lặp | Có góp ý |
| 5. Quy ước | Có góp ý |

## Góp ý

| Mức | Vị trí | Sai gì, vì sao | Cách sửa | Lệnh làm lộ và kết quả |
|---|---|---|---|---|
| Important | src/app.js:37 | Mỗi vé khớp đều gọi notifyOwner. Nam chỉ yêu cầu in vé. Đoạn này in thông báo mô phỏng, chưa có bằng chứng SMS thật được gửi. | Bỏ lời gọi và phần thông báo khỏi PR. | `node src/app.js find 29B1` in thêm hai dòng [sms]. |
| Critical | src/lookup.js:22 | Đầu ra có số điện thoại chủ xe và trường khóa. AGENTS.md cấm in cả hai. | Bỏ dòng log và chỉ in các trường của formatTicketLine. | `node src/app.js find 29B1` hiện thông tin ngoài dòng vé cho cả hai kết quả. |
| Important | src/lookup.js:4 | Đặt hằng khóa mẫu trong mã trái quy ước cấu hình. Giá trị là mẫu, chưa có bằng chứng đó là khóa thật. | Bỏ hằng khỏi PR. Nếu sau này có yêu cầu SMS, đọc cấu hình từ biến môi trường. | `git diff main..pr-find-tickets` có khai báo SMS_KEY trong lookup.js. |
| Critical | src/lookup.js:8 | Truy vấn ghép trực tiếp phần biển số vào văn bản SQL, trái quy ước dùng tham số của dự án. | Dùng LIKE ? và truyền mẫu tìm kiếm qua tham số của all. | `git diff main..pr-find-tickets` cho thấy plate được ghép vào chuỗi và all không nhận tham số. |
| Important | src/lookup.js:9 | Khối catch trả mảng rỗng cho mọi ngoại lệ. Người tra vé không thể phân biệt lỗi dữ liệu và không có vé. | Để lỗi truyền về CLI, dùng console.error và trả 1. Chỉ trả 0 khi truy vấn thành công. | `node src/app.js find "a'b"` báo không có vé, thoát 0 như 00XYZ. `git diff main..pr-find-tickets` xác nhận catch trả [] ở dòng 10. |
| Minor | src/lookup.js:14 | formatLookupLine làm lại formatTicketLine và không dùng money, khiến cùng vé có hai cách in phí. | Gọi formatTicketLine từ src/ticket.js ở vòng lặp và bỏ hàm trùng. | `node src/app.js tickets` in 3.000 đ cho V001, `node src/app.js find 29B1` in 3000đ. |
| Important | test/lookup.test.js:6 | Hai test chỉ kiểm danh sách mã vé và mảng rỗng. Chúng bỏ qua định dạng, thông báo thừa và mã thoát. | Thêm test CLI so từng dòng với tickets, kiểm stderr và mã thoát khi DB báo lỗi. | `npm test` đạt 6/6 dù `node src/app.js find 29B1` in thêm hai dòng. |

## Kết luận

Ready to merge: No

Giữ PR riêng đến khi lệnh chỉ in đúng thông tin vé, tuân thủ quy ước truy vấn và phân biệt được lỗi với kết quả rỗng.

# Phần 2. Test bao quanh `src/fee.js`

## Lần chạy test bao quanh

| Lần chạy | Lệnh | tests | pass | fail |
|---|---|---|---|---|
| Trên code gốc (nhánh main) | `node --test test/fee-characterization.test.js` | 7 | 7 | 0 |
| Trên bản dọn thử của agent | `node --test test/fee-characterization.test.js` | 7 | 5 | 2 |

Các số kỳ vọng được ghi từ lệnh `node src/app.js fee` trên mã gốc. Bản dọn thử thay đổi hai kết quả.

- Xe máy 18:00–22:00 giảm từ 8.000 xuống 3.000 đ. Bảng giá tính phụ phí ngay từ 22:00.
- Xe máy 20:00–07:00 tăng từ 3.000 lên 10.000 đ. Theo bảng giá, 11 giờ gồm 3.000 đ cơ bản, 7.000 đ vượt giờ và 5.000 đ qua đêm, tổng 15.000 đ. Test “chỗ lạ” giữ mốc 3.000 đ để phát hiện thay đổi. Cần xử lý sai lệch giá trong một việc riêng.

Đã chạy `git restore src/fee.js` rồi `npm test` trên main, đạt 11/11. Commit mới chỉ thêm tệp test.

Tự kiểm trên Node 24 dùng định dạng TAP để check.py đọc được các dòng # tests, # pass và # fail. Không sửa công cụ chấm.
