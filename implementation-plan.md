# Kế hoạch triển khai Wedding — The Journey to Us

**Phase 4 · Đã cập nhật cảnh mưa trên cầu đá, chờ duyệt hình ảnh 3D** — Đã duyệt [bộ mockup V04](art/references/story-v04/review.pdf) và [Ga Bình Minh V06](art/references/README.md) cho đoạn vào ga. Đã kiểm chứng dữ liệu thiệp và tiến trình tám chương.

**Trạng thái** — Đã chọn ý tưởng chuyến tàu với hôn nhân là đích đến. Đã dựng [tám chương trong Three.js](art/phase4/README.md) với đầu máy V3 đã duyệt. Phase 0 còn thiếu vé HTML và luồng mở thiệp.

**Mục tiêu bản đầu** — Khách mở vé mời trên điện thoại, theo chân hai người từ hai tuyến tàu riêng đến một lễ đường chung. Khách cần xem nhanh giờ, địa điểm hoặc chỉ đường có thể chọn “Đến ngay lễ đường” từ màn hình đầu tiên.

Đánh dấu từng việc sau khi kiểm tra. Ghi kết quả hoặc đường dẫn ảnh đối chiếu cạnh mã việc, cập nhật [nhật ký](CHANGELOG.md) và tuân theo [quy tắc dự án](AGENTS.md).

## Phase 0 — Khởi tạo ứng dụng

- [x] 0.1 Thiết lập Vite, TypeScript strict, Three.js, npm và tệp khóa phiên bản. Ghi phiên bản Node tương thích trong README.
- [ ] 0.2 Thêm Vitest và Playwright cho phát triển. Tạo trang vé mẫu bằng HTML với nút xem thông tin lễ cưới.
- [ ] 0.3 Kiểm tra từ bản cài sạch bằng `npm ci`, `npm test`, `npm run build` và mở trang qua `npm run dev`.

**Đạt khi** — Trình duyệt hiển thị vé và chuyển được đến thiệp mẫu. Có kiểm thử chạy thật và bản build thành công.

**Kiểm chứng 0.1** — Cài sạch, kiểm tra kiểu và build đạt. Xem [bản thử Hybrid 3D](art/poc/README.md). Trước khi hoàn thiện mô hình, đo lại trên điện thoại thật và đối chiếu vật liệu, ánh sáng với vé v03.

## Phase 1 — Chốt hành trình và mockup 2D

Vé khởi hành v03 đã duyệt trên cả hai thiết bị. Cảnh “Hai người xa lạ” v01 đã được duyệt trên [điện thoại](art/references/strangers-v01-mobile.png) và [desktop](art/references/strangers-v01-desktop.png).

- [x] 1.1 Vẽ sơ đồ hai đường ray song song cùng kết thúc tại một ga. V06 đặt tên ga này là Ga Bình Minh.
- [x] 1.2 Vẽ các khung hình chính theo bảng dưới trên màn hình dọc. Thử phong cách mô hình đường sắt thu nhỏ, tàu hơi nước đỏ rượu vang viền đồng.
- [x] 1.3 Ghi phiên bản và trạng thái duyệt của từng cảnh trong `art/references/README.md`.

| Chặng | Khung hình và hành động | Ý nghĩa |
| --- | --- | --- |
| Vé mời | Khách bấm lỗ hình tim trên vé để khởi hành | Khách cùng tham gia câu chuyện |
| Hai người xa lạ | Hai tàu qua cầu, dừng hai bên sân ga đảo tại Ga Bình Minh. Máy quay tiến về vùng sáng cuối sảnh | Mỗi người có một hành trình |
| Gặp gỡ | Chuyển sang ngôi nhà ở cảnh 03, tách biệt với Ga Bình Minh. Từ đây không còn thấy tàu | Lần đầu gặp mặt |
| Những ngày yêu nhau | Khách chạm máy ảnh trong buổi dã ngoại bên hồ để mở ảnh kỷ niệm | Cùng lưu giữ những ngày bình dị |
| Thử thách | Hai người nắm tay đi qua cầu dưới một chiếc ô | Cùng vượt qua khó khăn |
| Cầu hôn | Hồi ức dưới trời sao, hộp nhẫn đã mở | Lời hẹn gắn bó |
| Ga lễ cưới | Đôi uyên ương trở lại dưới tháp đồng hồ trong lễ phục | Hôn nhân là đích đến |
| Đoạn kết | Camera tiến gần hai người và đôi nhẫn | Cuộc sống chung bắt đầu |

**Đạt khi** — Người dùng duyệt trọn bộ cảnh, giao diện, sơ đồ và bảng thiết kế tàu. Sơ đồ cho thấy rõ hướng đi của cả hai tàu và điểm dừng cuối.

## Phase 2 — Dữ liệu thiệp và tiến trình

- [x] 2.1 Tách tên hai người, lời mời chung “Trân trọng kính mời Quý khách”, ngày giờ kèm múi giờ, địa chỉ, liên kết bản đồ, ảnh và lời dẫn khỏi mã dựng cảnh. Chuẩn bị dữ liệu minh họa.
  - Kiểm chứng 2.1 — 4/4 kiểm thử đạt với TZ=America/New_York, build thành công. Chromium 375 × 812 tắt WebGL hiển thị đủ lời mời, lịch theo giờ Việt Nam và liên kết đúng địa chỉ mẫu.
- [x] 2.2 Ánh xạ tiến trình từ 0 đến 1 sang chương, vị trí tàu và camera. Quy định trạng thái trước và sau khi vào cua, đến ga và xem lại.
  - Kiểm chứng 2.2 — 6/6 kiểm thử đạt, build thành công. Chromium 390 × 844 chạy qua tám chương, cuộn ngược, đến ngay lễ đường và xem lại. Các cảnh sau ga đang dùng lời dẫn tạm.
- [x] 2.3 Viết kiểm thử cho các ranh giới chương, cuộn ngược, bỏ qua, xem lại, mở cùng liên kết trên nhiều thiết bị và thiếu ảnh.

**Kiểm chứng 2.3 ngày 2026-12-31** — 15/15 kiểm thử đạt, gồm bảy ranh giới và 1.001 vị trí theo hai chiều. Build và `npm run test:journey` đạt trên Chromium với hai phiên độc lập 390 × 844 và 1440 × 900. Đã thử bỏ qua, xem lại và lỗi ảnh HTTP 404. Số nhân vật được kiểm tra trong dữ liệu tiến trình, hình ảnh nhân vật sẽ được kiểm tra khi dựng cảnh.

**Đạt khi** — Cùng một vị trí trên hành trình cho cùng số tàu và nhân vật dù đi từ hướng nào. Thiệp vẫn đọc được khi thiếu dữ liệu tùy chọn.

## Phase 3 — Chạy thử toàn tuyến bằng khối đơn giản

- [x] 3.1 Dựng đường cong theo sơ đồ đã duyệt. Đặt từng toa theo khoảng cách dọc đường ray và hướng tiếp tuyến để toa sau bám cua.
- [x] 3.2 Đồng bộ cuộn, vuốt và bàn phím với camera. Tạm dừng điều khiển tàu khi khách đang xem ảnh hoặc đọc thiệp.
- [x] 3.3 Thử hai tàu chạy song song cùng chiều, dừng ở lễ đường, bỏ qua từ giữa đường và xem lại từ đầu.

**Kiểm chứng ngày 2026-12-31** — 16/16 kiểm thử và build đạt.

- 3.1 — Đo vị trí ba phần của từng đoàn tàu tại 361 mốc, kiểm tra khoảng cách giữa hai ray và sai số ngang ở trục bánh xe dưới 0,04 đơn vị.
- 3.2 — Chromium 390 × 844 đã thử vuốt, cuộn ngược, phím điều hướng và khóa tiến trình khi mở ảnh hoặc thiệp.
- 3.3 — Kiểm tra hai tàu cùng dừng, bỏ qua giữa đường và xem lại. Từ cảnh gặp gỡ, bản thử hiển thị hai nhân vật và không còn tàu. Chạy lại bằng `npm run build && npm run test:journey`.

**Đạt khi** — Tàu không trượt khỏi ray ở khúc cua, camera không nhảy khi đổi chiều và không xuất hiện nhân vật trùng ở cảnh gặp gỡ.

## Phase 4 — Mô hình và chuyển cảnh

[Đoàn tàu đỏ V02](art/references/train-v02/README.md) đã được duyệt. Đã kiểm tra hai khớp nối và hai bản sao của cùng một toa khách trên mỗi đoàn.

Mốc chất lượng đặt ra là 8/10 so với vé v03. Người dùng đã duyệt [thiết kế V3](art/references/engine-v03/README.md) và sau đó duyệt [mô hình GLB trong Three.js](art/engine/v3/README.md) ngày 2026-12-31, không chấm điểm riêng.

- [x] 4.1 Dựng tàu, nhân vật, nhà ga và đạo cụ theo mockup đã duyệt. Kiểm tra tỉ lệ, điểm xoay bánh xe, và cửa toa khi xuất GLB.
  - 2026-12-31 — Đã xuất đầu tàu V3 riêng và kiểm chứng kích thước, tâm bánh, cần piston, hành trình con trượt từ GLB. Đã ghi [ảnh đối chiếu và chuyển động](art/engine/v3/README.md). Đã ghép [hai đoàn tàu](art/train/README.md) vào tuyến, kiểm tra 721 mốc tiến và lùi, kích thước GLB, cửa và giá chuyển. Đã dựng nhà ga, hai nhân vật, tư thế và đạo cụ theo từng chặng.
- [x] 4.2 Tích hợp các mùa, mưa thu, đom đóm và cổng hoa. Tải trước cảnh kế tiếp, tái sử dụng cây và thanh tà vẹt.
  - 2026-12-31 — Đã kiểm tra cảnh mùa hè, cầu mưa, đom đóm và cổng hoa trong Chromium. Chuẩn bị sẵn cảnh kế tiếp, vẽ cây và tà vẹt theo nhóm, giảm số khung hình khi dừng cuộn.
- [x] 4.3 Đối chiếu ảnh từng chặng với mockup ở khung dọc và ngang. Kiểm tra cận cảnh đôi nhẫn.
  - 2026-12-31 — Chromium kiểm tra 390 × 844 → 844 × 390 → 390 × 844 ở cả sáu chương sau khi xuống ga. Giữ đúng chương, hai nhân vật và không có tàu, kể cả khi đang mở ảnh hoặc đọc thiệp. Đã [đối chiếu 18 ảnh](art/phase4/README.md) ở 1280 × 720 và 390 × 844, gồm cận cảnh hai nhẫn. Người dùng đánh giá phong cảnh ở bản đầu chưa đạt. Đã cập nhật [phong cảnh V02](art/phase4/README.md) và kiểm tra thêm 10 mốc từ vé tới ga ở 390 × 844. Bản chỉnh đang chờ đánh giá mỹ thuật.

- [x] 4.4 Dựng Ga Bình Minh theo V06 đã duyệt ngày 2026-12-31. Giữ đoạn qua cầu và đầu máy V3. Kiểm tra hai tàu dừng dưới mái vòm kính và chuyển sang cảnh 03 khi cuộn xuôi, ngược ở cả [khung dọc](art/references/story-v06/02-mobile.png) và [khung ngang](art/references/story-v06/02-desktop.png).
  - 2026-12-31 — Đã kiểm tra [12 ảnh từ cầu tới cảnh 03](art/phase4/README.md) trên Chromium ở 1280 × 720 và 390 × 844. Ảnh hai tàu dừng ở mốc 32% trùng khớp khi cuộn ngược. Đã đo khoảng hở hai đường ray, kiểm tra góc máy ở năm tỷ lệ, thao tác bỏ qua, xoay màn hình và thiệp dự phòng. Cả 30 kiểm thử và bản build đều đạt. Chưa đo hiệu năng trên thiết bị thật.

- [x] 4.5 Xử lý nền trắng trên cây và chỉnh tạo hình hai nhân vật trong sáu cảnh sau ga theo V04.
  - 2026-12-31 — Đã [đối chiếu 18 ảnh](art/phase4/README.md) ở 1280 × 720 và 390 × 844. Kiểm tra thêm bản HTML ở 1594 × 753 khi ngắt mạng. Cảnh gặp gỡ không còn mảng nền trắng giữa các cây bách ở những góc đã kiểm tra. Hai người giữ đúng đạo cụ và tư thế của từng chặng. Build và 30 kiểm thử đạt. Chromium đã kiểm tra cuộn hai chiều, bỏ qua đến lễ đường, xoay màn hình, ảnh lỗi và thiệp dự phòng khi thiếu mô hình hoặc WebGL. Người dùng đề nghị tăng mức chi tiết của hai nhân vật.

- [x] 4.6 Tăng chi tiết hai nhân vật trong cả sáu cảnh sau ga theo V04 và đặt nhẫn lên ngón tay ở cảnh 08.
  - 2026-12-31 — Đã kiểm tra [các góc nhìn của V03](art/phase4/README.md) trên Chromium ở 1280 × 720 và 390 × 844. Bản HTML ngoại tuyến đi qua sáu cảnh theo chiều xuôi và ngược. Ở mỗi mốc đều có hai nhân vật và không có tàu. Build và 30 kiểm thử đạt. Chromium đã thử cuộn hai chiều, xoay màn hình, đến ngay lễ đường, xem lại và đọc thiệp dự phòng khi thiếu WebGL hoặc mô hình. Người dùng đề nghị đối chiếu kỹ hơn với mockup 05.

- [x] 4.7 Dựng lại cảnh mưa theo [tranh 05](art/references/story-v04/05.png). Kiểm tra tư thế nắm tay, ô, hoa, bước chân và bố cục trên cầu đá.
  - 2026-12-31 — [Tám ảnh kiểm tra](art/phase4/README.md) ở bốn kích thước. Mở thẳng cảnh mưa tại mốc 64% và quay về từ cảnh cầu hôn ở 390 × 844 cho ảnh giống nhau khi giảm chuyển động. Build và 30 kiểm thử đạt. Chromium đã kiểm tra cuộn xuôi và ngược, xoay màn hình, đến ngay lễ đường và đọc thiệp dự phòng. Chờ người dùng duyệt hình ảnh cảnh 05.

- [x] 4.8 Chỉnh góc mặt và trang phục trong cảnh 05. Giữ chân trụ đứng yên trên mặt cầu, cho ô nhún theo vai và thêm giọt nước rơi từ mép ô.
  - 2027-01-01 — Build và 33 kiểm thử đạt, gồm kiểm tra chân trụ tại 1.001 mốc cho mỗi nhân vật. [Tám ảnh kiểm tra](art/phase4/README.md) ở bốn kích thước. Khi giảm chuyển động, ảnh dọc ở mốc 64% trùng khớp sau khi quay lại từ cảnh cầu hôn. Bản HTML ngoại tuyến cho ảnh trùng với bản web ở 1280 × 720 và 390 × 844. Chromium đã kiểm tra cuộn hai chiều, mở và đóng ảnh, xoay màn hình, đến ngay lễ đường, xem lại và thiệp dự phòng khi thiếu WebGL hoặc mô hình. Chờ duyệt hình ảnh cảnh 05.

- [x] 4.9 Nâng cấp nhân vật V04 ở cảnh 03–08 theo mockup. Tách dáng mặt, chỉnh lọn tóc, ngón tay, nơ áo và vai váy. Chỉnh tư thế cận cảnh để thấy cả hai nhẫn.
  - 2027-01-01 — Build và 38 kiểm thử đạt. [12 ảnh kiểm tra](art/phase4/README.md) ở 1280 × 720 và 390 × 844 đều có hai nhân vật, không có tàu. Ở chế độ giảm chuyển động, sáu ảnh dọc của bản HTML ngoại tuyến khi đi ngược từ cảnh kết trùng với bản web. Chromium đã kiểm tra cuộn hai chiều, xoay màn hình, đến ngay lễ đường, xem lại và thiệp dự phòng khi thiếu mô hình hoặc WebGL. Chờ người dùng duyệt nhân vật V04.

- [x] 4.10 Làm mềm chuyển động của nhân vật V05 ở cảnh 03–08. Tách tư thế thân, đầu và tay. Điều khiển cử chỉ theo chiều cuộn, giữ điểm nắm tay và cho hai người phản ứng lệch nhịp.
  - 2027-01-01 — Build và 45 kiểm thử đạt. [12 ảnh kiểm tra](art/phase4/README.md) ở 1280 × 720 và 390 × 844 đều có hai nhân vật, không có tàu. Khi giảm chuyển động, sáu ảnh dọc của bản HTML ngoại tuyến theo chiều ngược trùng với ảnh bản web. Đã kiểm tra [video 93 khung hình](art/phase4/couple-v05/motion.mp4). Chromium đã thử cuộn hai chiều, xoay màn hình, mở và đóng ảnh, đọc thiệp, đến ngay lễ đường, xem lại và đọc thiệp dự phòng khi thiếu WebGL hoặc mô hình. Chờ duyệt mỹ thuật và chuyển động V05.

- [x] 4.11 Chỉnh khuôn mặt và trang phục V06 ở cảnh 03–08. Giữ tròng mắt ổn định khi chớp và làm mềm đường gập ở tay áo, ống quần.
  - 2027-01-01 — Build và 49 kiểm thử đạt. [Năm cặp ảnh cận cảnh](art/phase4/README.md) đối chiếu V05 và V06 khi mở mắt, chớp mắt, nhìn về trước, cầu hôn và tựa trán. Đã kiểm tra 12 ảnh ở 390 × 844 và 1280 × 720. Chromium đã thử cuộn hai chiều, xoay màn hình, bỏ qua, xem lại, mở ảnh, đọc thiệp và hiển thị thiệp dự phòng khi thiếu WebGL hoặc mô hình. Chờ duyệt hình ảnh V06.

**Kiểm chứng 4.1–4.3** — 23/23 kiểm thử đạt và build thành công. Chromium đã thử cuộn xuôi, ngược, bỏ qua, xem lại và xoay màn hình. Khi tắt WebGL hoặc trả về HTTP 404 cho toa khách, thiệp HTML vẫn hiển thị lịch và liên kết bản đồ.

**Đạt khi** — Tàu chỉ xuất hiện ở vé và cảnh đến ga. Từ khi hai người bước xuống, tất cả góc máy và giao diện phụ đều không còn tàu, kể cả khi thay đổi tỷ lệ màn hình.

## Phase 5 — Hoàn thiện trải nghiệm khách mời

- [ ] 5.1 Liên kết bảng giờ tàu với lịch cưới, bản đồ ga với chỉ đường và máy ảnh với album. Cung cấp các nút HTML tương ứng.
- [ ] 5.2 Thêm tự chạy, tạm dừng, xem lại và giảm chuyển động. Cho phép mở thiệp HTML ngay cả khi tải mô hình lỗi hoặc thiếu WebGL.
- [ ] 5.3 Kiểm tra tên dài, ảnh lỗi, điều hướng bằng bàn phím và việc quay lại từ bản đồ.

**Đạt khi** — Khách đi hết hành trình và khách bỏ qua đều xem được cùng thông tin cưới. Có thể đến cảnh kết mà không cần gửi dữ liệu cá nhân.

## Phase 6 — Kiểm thử và phát hành

- [ ] 6.1 Chạy kiểm thử logic, build và Playwright cho luồng mở vé, đi hết tuyến, đi ngược, bỏ qua, xem lại và chế độ thiếu WebGL.
- [ ] 6.2 Đo thời gian hiện thiệp, tốc độ khung hình và bộ nhớ sau nhiều lượt xem lại. Ghi thiết bị, trình duyệt và kết quả trên điện thoại thật.
- [ ] 6.3 Xác nhận nội dung, quyền sử dụng ảnh, ngày giờ và tọa độ với chủ thiệp. Ghi cách triển khai, kiểm tra đường dẫn chia sẻ và khôi phục phiên bản trước.

**Đạt khi** — Các luồng chính vượt qua kiểm thử, thông tin thật được xác nhận và liên kết bản phát hành mở đúng trên điện thoại.

## Phạm vi cần quyết định riêng

RSVP tại quầy vé, hòm thư lời chúc và vali mừng cưới là các đề xuất mở rộng. Trước khi triển khai, thống nhất dữ liệu cần thu, nơi lưu, ai được xem và cách xử lý khi gửi thất bại.
