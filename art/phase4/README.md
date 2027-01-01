# Đối chiếu Phase 4 · 2027-01-01

## 4.11 · Khuôn mặt và trang phục V06

[Mockup V04](../references/story-v04/review.pdf) đã duyệt. Hai nhân vật V06 dựng trực tiếp trong Three.js, đang chờ duyệt mỹ thuật. Mở `/?scene=rain` để kiểm tra cảnh 05 ở mốc 64%.

| Cận cảnh 900 × 700 | V05 | V06 | Điểm đối chiếu |
| --- | --- | --- | --- |
| Chung ô | [Trước](couple-v06/rain-v05.jpg) | [Sau](couple-v06/rain-v06.jpg) | Cán ô cách mặt chú rể, tóc cô dâu nằm sau tay áo. |
| Chớp mắt | [Trước](couple-v06/blink-v05.jpg) | [Sau](couple-v06/blink-v06.jpg) | Mí trên che tròng mắt, không để vệt sáng trên má. |
| Đầu cảnh mưa | [Trước](couple-v06/front-v05.jpg) | [Sau](couple-v06/front-v06.jpg) | Má và cằm tròn liền khi hai người nhìn về trước. |
| Cầu hôn | [Trước](couple-v06/proposal-v05.jpg) | [Sau](couple-v06/proposal-v06.jpg) | Ánh sáng liên tục quanh khuỷu tay áo, viền tay áo váy và đầu gối. |
| Tựa trán | [Trước](couple-v06/ending-v05.jpg) | [Sau](couple-v06/ending-v06.jpg) | Mí mắt khép, nét môi và đường viền cằm khi nghiêng đầu. |

![Hai nhân vật dưới ô ở bản V06](couple-v06/rain-v06.jpg)

- **Góc nhìn và kích thước** — Hai phiên bản dùng cùng khung máy và mốc cuộn. Ảnh chớp mắt ở giây 1,169 của đồng hồ chuyển động, tại mốc 64%. Góc nhìn dọc trên cầu là 23°, các cảnh còn lại là 38°. Trước khi áp dụng tỷ lệ đầu, chiều cao lưới mặt chú rể là 0,633 đơn vị và cô dâu là 0,623 đơn vị.
- **Khuôn mặt** — [Lưới mặt](../../src/faceShape.ts) chia đều theo góc dọc từ trán đến cằm. [Mi mắt](../../src/portrait.ts) có 12 mức khép và nội suy giữa hai mức liền kề. Vị trí và kích thước tròng mắt giữ nguyên trong mỗi lần chớp. Nhịp thở, bước đi và phản ứng theo chiều cuộn giữ như bản V05.
- **Trang phục** — [Áo vest](../../src/jacket.ts), ve, túi và cổ áo có cùng đường cong thân. [Ống tay và ống quần](../../src/tailoring.ts) có 32 đoạn quanh mỗi vòng, 52 đoạn dọc và ánh sáng liền mạch qua đường nối. Giữ chất liệu len, lụa thêu và voan. [Tay áo váy](../../src/embroidery.ts) có nếp nhún và viền cong. Lọn tóc dài lùi khỏi vai khi cô dâu ngước lên trên cầu.
- **Chi phí dựng hình** — Tại 390 × 844 trên Chromium với SwiftShader, cảnh 05 tăng từ 92 lên 94 lệnh vẽ, từ 316.663 lên 383.378 tam giác. Cảnh 08 tăng từ 88 lên 90 lệnh vẽ, từ 331.368 lên 395.502 tam giác. Chưa đo tốc độ trên điện thoại thật.

Ảnh toàn cảnh dùng dữ liệu mẫu và chế độ giảm chuyển động.

| Cảnh | 390 × 844 | 1280 × 720 |
| --- | --- | --- |
| [03 · Gặp gỡ](../references/story-v04/03.png) | [Dọc](couple-v06/390-3.jpg) | [Ngang](couple-v06/1280-3.jpg) |
| [04 · Dã ngoại](../references/story-v04/04.png) | [Dọc](couple-v06/390-4.jpg) | [Ngang](couple-v06/1280-4.jpg) |
| [05 · Chung ô](../references/story-v04/05.png) | [Dọc](couple-v06/390-5.jpg) | [Ngang](couple-v06/1280-5.jpg) |
| [06 · Cầu hôn](../references/story-v04/06.png) | [Dọc](couple-v06/390-6.jpg) | [Ngang](couple-v06/1280-6.jpg) |
| [07 · Lễ cưới](../references/story-v04/07.png) | [Dọc](couple-v06/390-7.jpg) | [Ngang](couple-v06/1280-7.jpg) |
| [08 · Bên nhau](../references/story-v04/08.png) | [Dọc](couple-v06/390-8.jpg) | [Ngang](couple-v06/1280-8.jpg) |

## 4.10 · Chuyển động nhân vật V05

[Xem chuyển động ở cảnh 05, 06 và 08](couple-v05/motion.mp4) · 6,2 giây · 420 × 560. Video ghép từ 93 khung hình Three.js theo các mốc cuộn đặt trước. Tốc độ phát 15 khung hình/giây chỉ áp dụng cho video.

[Mockup V04](../references/story-v04/review.pdf) đã duyệt. Bản V05 dựng trực tiếp bằng Three.js đang chờ duyệt chuyển động và tạo hình. Ảnh bên dưới chụp với chế độ giảm chuyển động để so cùng tư thế khi cuộn xuôi và ngược. Để kiểm tra cử chỉ, tắt chế độ này và cuộn chậm qua từng khoảng.

| Cảnh | Tiến trình | 1280 × 720 | 390 × 844 | Điểm cần xem khi cuộn |
| --- | --- | --- | --- | --- |
| [03 · Gặp gỡ](../references/story-v04/03.png) | 36–47% | [Ngang](couple-v05/1280-3.jpg) | [Dọc](couple-v05/390-3.jpg) | Chú rể quay đầu trước, cô dâu ngước lên sau. Hai người đứng yên trên sân ga. |
| [04 · Dã ngoại](../references/story-v04/04.png) | 47–58% | [Ngang](couple-v05/1280-4.jpg) | [Dọc](couple-v05/390-4.jpg) | Hai tay nâng máy ảnh đến tầm mắt, cô dâu nghiêng đầu. |
| [05 · Chung ô](../references/story-v04/05.png) | 58–69% | [Ngang](couple-v05/1280-5.jpg) | [Dọc](couple-v05/390-5.jpg) | Vai chuyển theo bước, gấu váy và tóc đung đưa. Bàn tay giữ cán ô, hai tay còn lại nắm nhau. |
| [06 · Cầu hôn](../references/story-v04/06.png) | 69–80% | [Ngang](couple-v05/1280-6.jpg) | [Dọc](couple-v05/390-6.jpg) | Chú rể nâng hộp nhẫn khi quỳ. Cô dâu đưa hai tay lên gần miệng rồi ngẩng mặt. |
| [07 · Lễ cưới](../references/story-v04/07.png) | 80–93% | [Ngang](couple-v05/1280-7.jpg) | [Dọc](couple-v05/390-7.jpg) | Hai người nhìn nhau rồi lần lượt quay về phía khách. |
| [08 · Bên nhau](../references/story-v04/08.png) | 93–100% | [Ngang](couple-v05/1280-8.jpg) | [Dọc](couple-v05/390-8.jpg) | Hai người cúi sát, khép mắt lệch nhịp và nâng đôi tay cùng lúc. Cả hai nhẫn đều hướng về máy quay. |

![Hai người chung ô trên cầu](couple-v05/1280-5.jpg)

- **Kích thước và góc nhìn** — Giữ lưới mặt và tỷ lệ đầu V04. Điểm xoay thân khi đứng, ngồi và quỳ cao lần lượt 0,804, 0,191 và 0,531 đơn vị trước khi áp dụng tỷ lệ người. Trên cầu, hai trục thân cách nhau 0,658 đơn vị và góc nhìn dọc là 23°. Cảnh kết dùng khoảng cách 0,61 đơn vị và góc nhìn 38°.
- **Khớp và vật liệu** — [Khớp thân, đầu và tay](../../src/rig.ts) điều khiển riêng từng phần. Lưới tay áo nối vai với cổ tay, váy lụa thêu xoay quanh đai eo. Đuôi tóc chuyển động trên GPU. [Mí mắt](../../src/portrait.ts) đổi hình và màu theo độ khép. Ngón tay giữ tư thế theo từng đạo cụ.
- **Nhịp chuyển động** — [Các cử chỉ](../../src/acting.ts) phụ thuộc vị trí cuộn. Nhịp thở và chớp mắt theo thời gian riêng của từng người. Khi bật giảm chuyển động, mỗi cảnh dùng một tư thế cố định. Nếu khung hình mất hơn 250 ms, thiệp dừng vẽ lúc đứng yên cho đến lần tương tác tiếp theo.
- **Kiểm tra** — Chạy `npm test`, `npm run build` và `npm run test:journey`. Dùng `FRAMES=/tmp/wedding-scenes node tests/scenes.mjs` để chụp lại các mốc. Chromium với SwiftShader ở 390 × 844 ghi nhận 92 lệnh vẽ và 316.663 tam giác tại 64%, 88 lệnh vẽ và 331.368 tam giác ở đoạn kết. Chưa đo trên điện thoại thật.

## 4.9 · Hai nhân vật V04

[Thiết kế V04](../references/story-v04/review.pdf) đã duyệt. Mô hình nhân vật V04 dựng trực tiếp trong Three.js đang chờ duyệt mỹ thuật. Cảnh 05 so với bản 4.8 trên cầu đá. Các cảnh còn lại so với nhân vật V03.

| Cảnh | Trước | V04 · 1280 × 720 | V04 · 390 × 844 | Chi tiết đối chiếu |
| --- | --- | --- | --- | --- |
| [03 · Gặp gỡ](../references/story-v04/03.png) | [V03](couple-v03/1280-3.jpg) | [Ngang](couple-v04/1280-3.jpg) | [Dọc](couple-v04/390-3.jpg) | Ánh mắt, tóc mai, đường cằm và tay cầm vali |
| [04 · Dã ngoại](../references/story-v04/04.png) | [V03](couple-v03/1280-4.jpg) | [Ngang](couple-v04/1280-4.jpg) | [Dọc](couple-v04/390-4.jpg) | Tay nâng máy ảnh, nơ và tóc sau vai |
| [05 · Chung ô](../references/story-v04/05.png) | [4.8](rain/rain-1280-0.64.jpg) | [Ngang](couple-v04/1280-5.jpg) | [Dọc](couple-v04/390-5.jpg) | Các ngón tay quanh cán ô, cành hoa và bàn tay nắm nhau |
| [06 · Cầu hôn](../references/story-v04/06.png) | [V03](couple-v03/1280-6.jpg) | [Ngang](couple-v04/1280-6.jpg) | [Dọc](couple-v04/390-6.jpg) | Hướng nhìn khi quỳ, hộp nhẫn và tay cô dâu |
| [07 · Lễ cưới](../references/story-v04/07.png) | [V03](couple-v03/1280-7.jpg) | [Ngang](couple-v04/1280-7.jpg) | [Dọc](couple-v04/390-7.jpg) | Đường vai, viền hoa, nơ áo và cổ sơ mi |
| [08 · Bên nhau](../references/story-v04/08.png) | [V03](couple-v03/1280-8.jpg) | [Ngang](couple-v04/1280-8.jpg) | [Dọc](couple-v04/390-8.jpg) | Mắt nhắm, góc nghiêng, hoa tai và hai nhẫn |

![Cảnh kết của bản V04](couple-v04/1280-8.jpg)

- **Tỷ lệ và góc nhìn**. Trước khi áp dụng tỷ lệ đầu, khuôn mặt chú rể cao 0,664 đơn vị và cô dâu cao 0,654 đơn vị. Ở cảnh kết, hai trục thân cách nhau 0,61 đơn vị, mỗi người xoay khoảng 46° về phía nhau. Máy quay có góc nhìn dọc 38°. Hai bàn tay đeo nhẫn nằm về phía máy quay, cách nhau 0,164 đơn vị theo chiều ngang.
- **Hình học và vật liệu**. [Lưới khuôn mặt](../../src/faceShape.ts) có mật độ đỉnh cao hơn quanh mắt và miệng. [Lớp màu](../../src/portrait.ts) thể hiện tròng mắt, mi, môi và má. [Tóc](../../src/hair.ts) có lọn uốn, vân sợi và nơ gấp nếp. Váy dùng [hoa thêu và voan](../../src/embroidery.ts), nhẫn dùng vật liệu vàng và hoa tai có hạt ngọc hình giọt nước.
- **Tư thế**. Các [ngón tay](../../src/hands.ts) uốn theo đường cong qua khớp. Tay cầm ô dùng chung góc nghiêng với cán ô. [Tư thế cảnh kết](../../src/pose.ts) giữ hai mặt nhẫn hướng về máy quay khi đổi góc thân. Cảnh 05 giữ bốn bước chân theo chiều cuộn. Mí mắt, tóc và bàn tay có tư thế cố định trong từng cảnh.
- **Kiểm tra**. Chạy `npm test` để kiểm tra đối xứng, đường nối lưới, mí mắt và hướng bàn tay. Sau `npm run build`, dùng `FRAMES=/tmp/wedding-scenes node tests/scenes.mjs` để kiểm tra các mốc 3–8. Ảnh trên dùng dữ liệu mẫu và chế độ giảm chuyển động. Chromium với SwiftShader ở 390 × 844 ghi nhận 82 lệnh vẽ và 316.663 tam giác tại mốc 64%, 77 lệnh vẽ và 331.368 tam giác tại mốc cuối. Chưa đo trên điện thoại thật.

## 4.7–4.8 · Cảnh 05 dưới mưa

[Mockup V04 đã duyệt](../references/story-v04/05.png) · [Bản trước](couple-v03/1280-5.jpg) · [Bản dựng đang chờ duyệt](rain/rain-1280-0.64.jpg)

![Hai người nắm tay trên cầu đá](rain/rain-1280-0.64.jpg)

Thêm `?scene=rain` vào địa chỉ thiệp để mở ở mốc 64%. Địa chỉ gốc vẫn bắt đầu bằng vé.

| Chế độ | Ảnh kiểm tra |
| --- | --- |
| Giảm chuyển động | [1280 × 720](rain/rain-1280-0.64.jpg) · [1594 × 753](rain/rain-1594-0.64.jpg) · [390 × 844](rain/rain-390-0.64.jpg) · [844 × 390](rain/rain-844-0.64.jpg) |
| Cuộn trên điện thoại | [58,6%](rain/rain-390-0.586.jpg) · [61,5%](rain/rain-390-0.615.jpg) · [68,5%](rain/rain-390-0.685.jpg) |
| Cuộn trên máy tính | [63,5%](rain/rain-1280-0.635.jpg) |

- **Bố cục**. [Nền WebP](../../src/bridge.webp) được tạo bằng ImageGen từ tranh 05 sau khi bỏ hai nhân vật, ô và bóng của họ. Cầu, nắng và thung lũng là một lớp ảnh cố định. Khung dọc lấy phần giữa ảnh. Góc nhìn dọc 23° chỉ áp dụng cho cảnh này.
- **Nhân vật**. [Tư thế đi trên cầu](../../src/rainWalk.ts) dùng hai nhân vật V03 với tâm cách nhau 0,658 đơn vị. Chú rể cầm ô và nắm tay cô dâu. Cô dâu cầm hoa ở tay còn lại. Kiểm tra đường cán ô qua khoảng trống giữa hai khuôn mặt, bàn tay nắm nhau và giày tiếp xúc với cầu.
- **Ô và mưa**. [Mô hình ô Three.js](../../src/umbrella.ts) có bán kính 0,799 đơn vị, 10 nan, vải đỏ sẫm, cán gỗ, đầu bịt kim loại và hạt nước. [Cảnh cầu](../../src/rainBridge.ts) dùng hình học chân và giày để tạo phản chiếu. Khi cuộn, đôi chân bước theo tiến độ, hai người và ô cùng dịch chuyển. Mưa và lá phong chuyển động theo thời gian. Chế độ giảm chuyển động giữ nguyên một tư thế.
- **Tạo hình 4.8**. Xoay nhẹ hai khuôn mặt về phía máy quay để thấy ánh mắt. Áo sơ mi mở cổ, có nẹp, khuy và thắt lưng. Vân vải của thân áo khoác, tay áo và quần có tỷ lệ riêng khi nhìn gần.
- **Chuyển động 4.8**. [Bốn bước trên cầu](../../src/gait.ts) dùng cùng nhịp cho cả hai nhân vật. Chân trụ đứng yên trên mặt đá trong 57% chu kỳ của từng chân. Vai, tay và ô nhún cùng nhau. Khi giọt nước rời nan ô, điểm rơi giữ nguyên dù người dùng thay đổi hướng cuộn. Gợn nước lan từ điểm chạm rồi mờ dần.
- **Giới hạn**. Các ngón tay ở tư thế cố định. Phản chiếu chỉ dựng phần chân và giày. Cảnh dùng 76 lệnh vẽ và 294.567 tam giác trên Chromium với SwiftShader ở mốc 64%. Chưa đo hiệu năng trên điện thoại thật.

Chạy `npm test` để [kiểm tra chân trụ](../../tests/gait.test.ts) ở 1.001 mốc cho từng nhân vật. Sau khi build, chạy `node tests/rain.mjs` để chụp lại. Bài kiểm tra mở thẳng cảnh mưa, kiểm tra hai người và không có tàu, đổi kích thước rồi so khớp từng byte của hai ảnh dọc trước và sau khi quay lại từ cảnh cầu hôn ở chế độ giảm chuyển động.

## 4.6 · Hai nhân vật V03

Người dùng muốn tăng chi tiết cho hai nhân vật V02. V03 giữ phong cách và trang phục của [mockup V04](../references/story-v04/review.pdf). Bản dựng Three.js đang chờ duyệt.

| Cảnh | Bản V02 | V03 · 1280 × 720 | V03 · 390 × 844 | Chi tiết đối chiếu |
| --- | --- | --- | --- | --- |
| 03 · Gặp gỡ | [Trước](couple/1280-3.jpg) | [Ngang](couple-v03/1280-3.jpg) | [Dọc](couple-v03/390-3.jpg) | Ngôi tóc, đường cằm, cổ áo và gấu váy |
| 04 · Dã ngoại | [Trước](couple/1280-4.jpg) | [Ngang](couple-v03/1280-4.jpg) | [Dọc](couple-v03/390-4.jpg) | Tay áo khi nâng máy ảnh và nếp quần lúc ngồi |
| 05 · Mưa thu | [Trước](couple/1280-5.jpg) | [Ngang](couple-v03/1280-5.jpg) | [Dọc](couple-v03/390-5.jpg) | Mặt nhìn thẳng, cổ tay và cán ô |
| 06 · Cầu hôn | [Trước](couple/1280-6.jpg) | [Ngang](couple-v03/1280-6.jpg) | [Dọc](couple-v03/390-6.jpg) | Tư thế quỳ, cánh tay nâng hộp và tóc nhìn nghiêng |
| 07 · Lễ cưới | [Trước](couple/1280-7.jpg) | [Ngang](couple-v03/1280-7.jpg) | [Dọc](couple-v03/390-7.jpg) | Lễ phục đen, váy thêu và khăn voan |
| 08 · Đôi nhẫn | [Trước](couple/1280-8.jpg) | [Ngang](couple-v03/1280-8.jpg) | [Dọc](couple-v03/390-8.jpg) | Khoảng cách hai gương mặt, ngón tay và hai nhẫn |

![Cảnh cuối của bản V03](couple-v03/1280-8.jpg)

- **Tỷ lệ và góc máy**. Ở tư thế đứng chuẩn, tâm đầu cao 1,682 đơn vị trước khi áp dụng tỷ lệ nhân vật. Hệ số đầu của chú rể là 0,79 và của cô dâu là 0,817. Góc quay thân khi gặp gỡ khoảng 54° mỗi bên. Trong cảnh kết, khoảng cách giữa hai trục thân là 0,61 đơn vị, góc nhìn dọc 38°.
- **Chất liệu**. [Tóc](../../src/hair.ts) dùng lọn uốn có vân sợi, [vest và quần](../../src/tailoring.ts) dùng lưới uốn theo khớp và vân dệt. [Hoa văn](../../src/embroidery.ts) dùng chung trên váy, tay áo và voan trong. Vạt voan dài được dựng bằng một lưới riêng. Ánh sáng viền ấm xuất hiện ở hai cảnh lễ cưới.
- **Chuyển động**. Cặp đôi tiến lại gần theo cuộn ở cảnh 03. Máy quay tiến gần ở cảnh 08, [nhẫn gắn với các ngón tay](../../src/details.ts) và không còn xoay độc lập. Tư thế khớp, nếp tóc và voan vẫn cố định trong từng cảnh. Nhân vật được dựng trực tiếp trong Three.js.
- **Kiểm tra**. Ở mốc 42% trên khung dọc, bản V03 cần 60 lệnh vẽ và 289.240 tam giác, so với 50 lệnh và 247.334 tam giác của V02. Mốc cuối dùng 69 lệnh vẽ và 317.062 tam giác. Đây là thống kê kết xuất từ Chromium với SwiftShader. Chưa đo tốc độ trên điện thoại thật.

Để chụp lại, chạy `npm run build` rồi `FRAMES=art/phase4/couple-v03 node tests/scenes.mjs`. Các ảnh dùng dữ liệu mẫu và chế độ giảm chuyển động.

## 4.5 · Hai nhân vật V02 và khu vườn

[Mockup V04](../references/story-v04/review.pdf) đã được duyệt. Giữ ảnh V02 để đối chiếu với V03. Ảnh dưới đây dùng dữ liệu mẫu, Chromium với SwiftShader và chế độ giảm chuyển động.

| Mốc | 1280 × 720 | 390 × 844 | Chi tiết cần xem |
| --- | --- | --- | --- |
| 42% · Gặp gỡ | [Ngang](couple/1280-3.jpg) | [Dọc](couple/390-3.jpg) | Tán cây hai bên cửa, mắt nhìn nhau, vali và bó hoa |
| 53% · Dã ngoại | [Ngang](couple/1280-4.jpg) | [Dọc](couple/390-4.jpg) | Tư thế ngồi và tay nâng máy ảnh |
| 64% · Mưa thu | [Ngang](couple/1280-5.jpg) | [Dọc](couple/390-5.jpg) | Hai tay giữ cùng cán ô |
| 74% · Cầu hôn | [Ngang](couple/1280-6.jpg) | [Dọc](couple/390-6.jpg) | Một gối chạm đất, hộp nhẫn mở, hai người nhìn nhau |
| 86% · Lễ cưới | [Ngang](couple/1280-7.jpg) | [Dọc](couple/390-7.jpg) | Vest đen, váy ren, lịch cưới và cổng hoa |
| 100% · Đôi nhẫn | [Ngang](couple/1280-8.jpg) | [Dọc](couple/390-8.jpg) | Góc nghiêng, mắt khép và hai vòng nhẫn |

![Cảnh gặp gỡ trong bản dựng V02](couple/1280-3.jpg)

- **Kích thước và góc nhìn**. Ở tư thế đứng chuẩn, tâm đầu cách mặt đất 1,727 đơn vị. Cảnh gặp gỡ dùng hệ số 1,055 cho chú rể và 0,939 cho cô dâu. Máy quay phối cảnh có góc nhìn dọc 38°. Hai người quay về phía nhau khoảng 46° khi gặp mặt và 76° khi cầu hôn.
- **Mô hình và vật liệu**. [Khuôn mặt](../../src/portrait.ts) có lưới tạo khối mũi, má, cằm và hốc mắt. Canvas vẽ các nét mặt. [Tóc](../../src/hair.ts) gồm các lọn thuôn theo đường cong, tô màu tại đỉnh. [Trang phục](../../src/clothing.ts) có ve áo, hoa cài, vải xếp ly và họa tiết ren. [Phụ kiện](../../src/details.ts) dùng vật liệu da, vải và kim loại mô phỏng trong Three.js. Nhân vật được dựng bằng mã, không có GLB riêng.
- **Chuyển động**. Hai người tiến gần theo tiến trình cuộn ở cảnh 03. Tư thế đầu, tay và chân được đặt riêng cho mỗi cảnh rồi ghép nhóm. Ở cảnh cuối máy quay tiến gần và đôi nhẫn xoay. Các khớp chưa chuyển động liên tục giữa hai tư thế.
- **Cây và ánh sáng**. [Vật liệu lá](../../src/garden.ts) loại nền trắng theo độ trong suốt và sắc độ trước khi nhuộm màu. Cây vẫn dùng ảnh phẳng xoay theo máy quay, có bóng dưới bụi hoa. Các cụm lá còn lặp lại khi nhìn gần.

Sau khi build, chạy `FRAMES=art/phase4/couple node tests/scenes.mjs` để chụp 18 ảnh, gồm cả vé, cầu và ga. Ở mốc 42% trên khung dọc, Chromium ghi nhận 50 lệnh vẽ và 247.334 tam giác. Chưa đo trên thiết bị thật.

## 4.4 · Ga Bình Minh

[Mockup ngang](../references/story-v06/02-desktop.png) và [mockup dọc](../references/story-v06/02-mobile.png) đã được duyệt. Bảng dưới là ảnh kết xuất từ Three.js bằng Chromium với SwiftShader, bật chuyển động. Nhấn phím mũi tên xuống hai lần từ đầu hành trình để xem đúng lúc hai đoàn tàu dừng.

| Mốc | 1280 × 720 | 390 × 844 |
| --- | --- | --- |
| 18% · Qua cầu | [Ngang](hall/1280-0.jpg) | [Dọc](hall/390-0.jpg) |
| 24% · Vào sảnh | [Ngang](hall/1280-1.jpg) | [Dọc](hall/390-1.jpg) |
| 32% · Hai tàu dừng | ![Ga Bình Minh ngang](hall/1280-2.jpg) | ![Ga Bình Minh dọc](hall/390-2.jpg) |
| 34,5% · Dưới đồng hồ | [Ngang](hall/1280-3.jpg) | [Dọc](hall/390-3.jpg) |
| 35,4% · Cửa kính cuối sảnh | [Ngang](hall/1280-4.jpg) | [Dọc](hall/390-4.jpg) |
| 39% · Địa điểm gặp gỡ | [Ngang](hall/1280-5.jpg) | [Dọc](hall/390-5.jpg) |

Sảnh V06 rộng 12,6, dài 33 và cao 10,2 đơn vị trong cảnh tàu. Sân ga đảo rộng 4,92, dài 18,25 và cao 0,54. Tâm hai ray cách nhau 6,6. Khúc cua kết thúc trước sân ga. Khi dừng, đầu tàu cách phần sân chắn ngang khoảng 0,38 và đuôi toa cuối cách đầu sân khoảng 0,39 đơn vị. Kiểm thử lấy 401 mẫu tiến và lùi trên mỗi đường, khoảng hở ngang nhỏ nhất đo được là 0,0556 đơn vị kể cả gờ mép sân.

Khung thép, mái cong, đồng hồ, biển ga, ghế, đèn và chậu hoa dùng hình học Three.js. [Cửa cuối sảnh](../../public/station/concourse.webp) và [cửa sổ hai bên](../../public/station/windows.webp) dùng hai ảnh vật liệu tạo riêng bằng ImageGen, tổng cộng 923.032 byte WebP. Các ô kính trên mái, vệt nắng trên sàn, mặt đồng hồ và chữ trên biển được vẽ bằng Canvas. Ánh sáng trên sàn và hình phản chiếu là cố định. Cửa sổ lặp theo nhịp cột. Các nút điều khiển của bản thử vẫn hiện dưới lời hướng dẫn.

Hai đoàn tàu giữ nguyên GLB. Sau khi tàu dừng, máy quay tiến theo trục sân ga về cửa kính. Chế độ giảm chuyển động bỏ đoạn tiến máy này. Từ cảnh 03, giữ riêng ngôi nhà V04 và không còn tàu. Khi máy quay đã vào sảnh, bỏ qua phần thung lũng khuất tầm nhìn. Khung dọc tại 32% dùng 399 lệnh vẽ và 433.407 tam giác. Chưa đo trên điện thoại thật.

Sau khi build, chạy `HALL=1 node tests/scenes.mjs` để chụp lại và so ảnh lúc dừng với ảnh khi cuộn ngược từ cảnh gặp gỡ. Kiểm thử yêu cầu hai ảnh trùng khớp ở từng kích thước.

## Bản đối chiếu 4.1–4.3 trước khi thay ga

Ảnh chụp từ bản build bằng Chromium 156 trên Linux, SwiftShader, dữ liệu mẫu, chế độ giảm chuyển động. Chọn từng ảnh để xem kích thước gốc. Các mẫu trong cột đầu là thiết kế đã duyệt. Ảnh Three.js trong hai cột kế tiếp chưa được người dùng đánh giá.

| Mẫu | 1280 × 720 | 390 × 844 | Nhận xét |
| --- | --- | --- | --- |
| [01 · Vé](../references/ticket-v03-desktop.png) | ![Vé ngang](1280-0.jpg) | ![Vé dọc](390-0.jpg) | Góc ba phần tư, tàu đỏ đi về bên phải. Phần giấy vé và thao tác bấm lỗ còn thuộc Phase 0. |
| [02 · Song song](../references/strangers-v01-mobile.png) | ![Hai tàu ngang](1280-1.jpg) | ![Hai tàu dọc](390-1.jpg) | Đỏ bên trái, ngà bên phải. Mỗi đoàn có hai toa khách. |
| [02 · Dừng ở ga](../references/strangers-v01-desktop.png) | ![Ga ngang](1280-2.jpg) | ![Ga dọc](390-2.jpg) | Hai đầu máy dừng trước sân ga, chưa có người. |
| [03 · Gặp gỡ](../references/story-v04/03.png) | ![Gặp ngang](1280-3.jpg) | ![Gặp dọc](390-3.jpg) | Áo xanh, vali, váy ngà và hoa trắng. Cận cảnh ngang chỉ lấy một phần đồng hồ. |
| [04 · Mùa hè](../references/story-v04/04.png) | ![Hè ngang](1280-4.jpg) | ![Hè dọc](390-4.jpg) | Ngồi trên khăn kẻ cạnh hồ. Máy ảnh hướng về cô gái. Cối xay ở ngoài khung dọc. |
| [05 · Mưa thu](../references/story-v04/05.png) | ![Mưa ngang](1280-5.jpg) | ![Mưa dọc](390-5.jpg) | Hai người chung ô trên cầu, có mưa và tán lá cam. Hiện dùng tư thế đứng. |
| [06 · Cầu hôn](../references/story-v04/06.png) | ![Cầu hôn ngang](1280-6.jpg) | ![Cầu hôn dọc](390-6.jpg) | Quỳ một gối, hộp nhẫn mở, hai người nhìn nhau dưới trăng. |
| [07 · Lễ cưới](../references/story-v04/07.png) | ![Cổng hoa ngang](1280-7.jpg) | ![Cổng hoa dọc](390-7.jpg) | Lễ phục, mái xanh và cổng hoa. Thông tin mẫu bên phải trên desktop, bên dưới trên điện thoại. Chưa dựng khách ở hai hàng ghế. |
| [08 · Bên nhau](../references/story-v04/08.png) | ![Đôi nhẫn ngang](1280-8.jpg) | ![Đôi nhẫn dọc](390-8.jpg) | Hai vòng vàng lồng nhau ở vị trí hai bàn tay. Khung dọc lấy gần hơn để thấy cả hai vòng. |

## Phong cảnh V02

[So với ảnh trước khi chỉnh](https://github.com/TienDungzz/Wedding/tree/6fe5104e74e9bea9d8cbefe21a4a503e6b30f09f/art/phase4), cầu có vòm cong chạy theo ray, suối uốn khúc giữa hai bờ và mỗi mùa có ánh sáng riêng. Cây, hoa và núi trời là phần đồ họa 2D của cảnh Hybrid 3D. Đầu tàu, toa khách và nhân vật giữ nguyên.

| Trên cầu | Nâng máy | Nhìn sang ray bên cạnh | Theo sau hai tàu | Dừng tại ga |
| --- | --- | --- | --- | --- |
| ![Mở đầu](transitions/390-0.jpg) | ![Nâng máy](transitions/390-2.jpg) | ![Hai đoàn](transitions/390-5.jpg) | ![Tiến về ga](transitions/390-7.jpg) | ![Dừng lại](transitions/390-9.jpg) |

- [Bầu trời](../../public/valley/horizon.webp) có ba dải cảnh riêng cho bình minh, mưa thu và đêm sao. [Cây và hoa](../../public/valley/garden.webp) gồm sáu cụm trên nền trong suốt. Cả hai ảnh được tạo riêng cho dự án bằng ImageGen và chuyển sang WebP, tổng cộng 1.191.274 byte. Giữ cố định gốc cây trên địa hình và xoay mặt phẳng chứa tán quanh trục đứng theo hướng camera. Ở góc nhìn cao vẫn có thể nhận ra một số cụm hoa lặp lại.
- Vòm đá có nhịp 5 đơn vị, bán kính trong 1,91. Hai mặt bên và mặt dưới lấy mẫu cùng đường cong với đoàn tàu. Màu nước, ánh phản chiếu và gợn sóng do shader tính, không mô phỏng dòng chảy. Kiểm tra mặt bên, góc cao và cả [10 mốc chuyển camera](transitions/).
- Từ cảnh gặp gỡ, mái ga, vườn hoa, mặt hồ, cầu mưa và lễ đường ở các cảnh riêng. Dùng các ảnh chụp trên để kiểm tra tầm nhìn của hai người, nền phía sau lời dẫn và khoảng trống trên lối đi.

## Quy chuẩn mô hình 4.1

- [Tàu V02](../train/README.md) và [đầu máy V3](../engine/v3/README.md) dùng GLB. Những cảnh tiếp theo dùng hình học Three.js, có tỷ lệ riêng cho cảnh cận. Không đưa ảnh mockup vào nền cảnh. Hai ảnh mẫu của album chỉ xuất hiện trong giao diện.
- Nhân vật V04 cao khoảng 2,15 đơn vị khi đứng. Góc chính diện cho cầu mưa và lễ cưới, góc nghiêng khi cầu hôn. Tóc nâu, áo xanh sage, váy ngà và nơ. Đổi sang áo đen, hoa cài tóc và váy trắng ở lễ cưới. Dùng vật liệu nhám cho vải, kim loại cho khuy và nhẫn. Kiểm tra tư thế tay, chân và hướng nhìn. Các tư thế được dựng riêng. Khoảng cách thay đổi theo tiến trình lúc gặp gỡ.
- Nhà ga V04 rộng 12 đơn vị, tâm đồng hồ cao 3,72. Thu về 78% ở cảnh nhân vật. Giữ mái xanh, khung cửa vòm và viền đồng khi nhìn từ sau tàu và chính diện. Cổng hoa có bán kính 1,59. Kiểm tra trục cổng trùng với đồng hồ và khoảng trống giữa hai người.
- Đôi nhẫn bán kính 0,083 đơn vị, vật liệu kim loại phản chiếu môi trường, nghiêng khác chiều. Camera tiến gần theo thao tác cuộn. Kiểm tra hai vành và viên đá khi đi hết hành trình rồi quay lại.

## Cách kiểm tra 4.2 và 4.3

Mỗi chương sau ga có cảnh riêng, dựng sẵn chương kế tiếp và dùng lại khi quay ngược. Gộp các bộ phận tĩnh cùng hình học bằng InstancedMesh, gồm tà vẹt, cây, hoa và các phần của nhân vật. Mưa và đom đóm chuyển động theo thời gian. Chế độ giảm chuyển động giữ chúng đứng yên khi chụp.

```sh
npm test
npm run build
npm run test:journey
MEASURE=1 node tests/scenes.mjs
TRANSITIONS=1 node tests/scenes.mjs
```

Tại 18% tiến trình trên khung dọc, cảnh hai tàu dùng 442 lệnh vẽ và 453.792 tam giác. Trên Chromium với SwiftShader, phép đo 10 khung liên tiếp có đọc điểm ảnh để đợi kết xuất hoàn tất đạt khoảng 0,66 FPS.

Kết quả đo bằng trình kết xuất phần mềm không đại diện cho điện thoại thật. Cần đo lại trên thiết bị thật ở Phase 6. Cây, khuôn mặt và chất liệu vải vẫn cách điệu hơn mẫu.
