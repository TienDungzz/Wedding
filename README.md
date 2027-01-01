# Wedding — The Journey to Us

Wedding là dự án thiệp cưới 3D tương tác dành cho điện thoại. Tàu đỏ và tàu trắng ngà chạy song song và cùng dừng tại Ga Bình Minh, trước khi hai nhân vật gặp nhau.

**Trạng thái hiện tại** — Đã duyệt [17 trang mockup V04](art/references/story-v04/review.pdf) ngày 2026-12-30. Ngày 2026-12-31, người dùng duyệt [đầu máy V3](art/engine/v3/README.md) và [Ga Bình Minh V06](art/references/README.md) cho đoạn vào ga ở cảnh 02. [Bản thử Three.js](art/phase4/README.md) đã có nhà ga V06. Từ màn hình đầu, nhấn phím ↓ hai lần để xem hai tàu dừng tại ga.

## Dữ liệu thiệp mẫu

Chỉnh [src/invitation.ts](src/invitation.ts) để thay tên, lời mời chung, lịch, địa điểm, ảnh và lời dẫn. Mỗi mốc giờ dùng ISO 8601 có độ lệch UTC. Thiệp hiển thị theo `timeZone` của nơi tổ chức. Khi không có `mapUrl`, thiệp tạo liên kết Google Maps từ địa chỉ.

Minh và An, lịch lễ và địa chỉ chỉ là ví dụ. Hai ảnh minh họa lấy từ mockup V04. Thay dữ liệu, kiểm tra vị trí bản đồ rồi bỏ cờ `sample` trước khi gửi khách.

## Trải nghiệm dự kiến

- **Khởi hành.** Khách chạm vào tấm vé mời để bấm một lỗ hình trái tim và bắt đầu hành trình.
- **Đi qua những kỷ niệm.** Sau khi hai người xuống tàu, khách vuốt qua buổi dã ngoại, cây cầu dưới mưa và lời cầu hôn bên hồ.
- **Đến ga lễ cưới.** Bảng giờ tàu hiển thị lịch cưới. Bản đồ nhà ga mở chỉ đường đến địa điểm tổ chức.
- **Bên nhau.** Cảnh cuối khép lại ở đôi uyên ương nắm tay dưới cổng hoa.

Khách cần xem nhanh giờ và địa điểm có thể chọn **Đến ngay lễ đường** từ màn hình đầu. Thiệp HTML sẽ giữ thông tin này dễ truy cập ngay cả khi thiết bị không hỗ trợ WebGL.

## Bắt đầu phát triển

Phase 4 dùng đầu máy V3 và một GLB toa khách dùng chung trên hai tuyến song song. Sau ga, mỗi chương có cảnh Three.js riêng. Máy chủ phát triển có [trang xem đoàn tàu](art/train/README.md) ở `/art/train/`.

Xem [đầu tàu V3 và bảng đối chiếu](art/engine/v3/README.md). Mở `/?engine=v3` sau khi chạy máy chủ để xem mô hình Three.js, thử bộ truyền và so sánh các góc máy. [Bản thử 02](art/engine/README.md) vẫn ở `/?engine`.

Bản thử dùng Node.js 24.22.3, npm 11, TypeScript, Vite và Three.js. Chạy từ thư mục Wedding.

```sh
npm ci
npm run dev
```

Cuộn hoặc vuốt để di chuyển tàu. Dùng “Chạy thử” để tự chạy. Tại `/?poc`, dùng “Hai đoàn tàu” để đổi camera và “Xoay góc nhìn” để kiểm tra mô hình. Mở `/?poc&qa=1` để xem số lệnh vẽ và tam giác.

```sh
npm test
npm run build
npm run test:journey
node tests/scenes.mjs
```

Playwright dùng Chromium tại `/usr/bin/chromium` hoặc đường dẫn trong biến `CHROME`. Lệnh profile chạy bản build và ghi lại ảnh trong `art/poc/`. Trên máy thử không có GPU, dùng `SOFTWARE=1 npm run profile` cho mã cục bộ tin cậy.

## Tài liệu dự án

- [Kế hoạch triển khai](implementation-plan.md) — Các chặng của câu chuyện, công việc và tiêu chí hoàn thành từng giai đoạn.
- [Quy tắc làm việc](AGENTS.md) — Quản lý nhánh, duyệt hình ảnh tham khảo và kiểm tra trải nghiệm.
- [Nhật ký thay đổi](CHANGELOG.md) — Những thay đổi đã thực hiện theo ngày.

## Chạy thử tiến trình

Chạy `npm run dev` và mở trang chính để thử tám chương. Mở `/?poc` để dùng các nút kiểm tra riêng của bản thử đường sắt. Sau `npm run build`, chạy `npm run test:journey` để kiểm tra luồng trên Chromium. Đặt biến môi trường `CHROME` nếu trình duyệt nằm ngoài `/usr/bin/chromium`.

Các mốc tạm trong [src/journey.ts](src/journey.ts) tính theo tỷ lệ cuộn. Tàu chạy từ 8%, vào cua ở 14%, ra khỏi cua ở 24%, dừng ở 32% và rời khung hình ở 36%. Nút đến lễ đường chuyển đến 80%. Xem lại đưa khách về đầu vé.

Từ cảnh gặp gỡ, [hai nhân vật V06](art/phase4/README.md) chuyển động theo vị trí cuộn. Mở `/?scene=rain` để bắt đầu trên cầu ở mốc 64%. Cuộn chậm đến cảnh cầu hôn để xem chú rể nâng hộp nhẫn và cô dâu đáp lại. Khi bật chế độ giảm chuyển động của thiết bị, mỗi cảnh giữ một tư thế cố định.

Cuộn, vuốt dọc hoặc dùng phím mũi tên và Page Up / Page Down để chuyển chương. Home về đầu, End đến đoạn kết. “Xem ảnh” và “Đọc thiệp” mở hộp thoại, dừng chạy tự động và khóa cuộn hành trình. Đóng bằng nút Đóng hoặc Escape rồi cuộn tiếp. Khi đến lịch cưới, chế độ chạy tự động dừng để khách đọc.
