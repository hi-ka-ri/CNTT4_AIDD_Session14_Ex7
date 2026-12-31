const test = require('node:test');
const assert = require('node:assert/strict');
const { calculateFee } = require('../src/fee');

test('Xe máy đúng 4 giờ chỉ trả phí cơ bản', () => {
  assert.equal(calculateFee('motorbike', '07:30', '11:30'), 3000);
});

test('Xe máy thêm 40 phút tính tròn một giờ', () => {
  assert.equal(calculateFee('motorbike', '07:30', '12:10'), 4000);
});

test('Xe máy lấy đúng 22:00 chịu phụ phí đêm', () => {
  assert.equal(calculateFee('motorbike', '18:00', '22:00'), 8000);
});

test('Xe máy gửi 17 giờ có phụ phí nhưng không vượt trần', () => {
  assert.equal(calculateFee('motorbike', '06:00', '23:00'), 15000);
});

test('Xe đạp gửi 6 giờ cộng hai giờ ngoài mức cơ bản', () => {
  assert.equal(calculateFee('bicycle', '07:00', '13:00'), 3000);
});

test('Xe đạp lấy lúc 23:30 chịu phụ phí đêm dù gửi dưới 4 giờ', () => {
  assert.equal(calculateFee('bicycle', '21:00', '23:30'), 5000);
});

test('Xe máy qua đêm có chỗ lạ — mã cũ chỉ tính phí cơ bản', () => {
  // Vé V005: ghi nhận hành vi cũ. Bảng giá cho 11 giờ qua đêm là 15.000 đ.
  assert.equal(calculateFee('motorbike', '20:00', '07:00'), 3000);
});
