# Đầu tàu Wedding Express V3 — Đã duyệt mockup 2D

![Mặt bên, trước, sau và góc ba phần tư](views.png)

[Vé desktop đã duyệt](../ticket-v03-desktop.png) là mẫu màu và ánh sáng trong cảnh. Bảng trên dùng để duyệt hình dáng. Đây là ảnh ý tưởng, các góc có sai khác nhỏ. Khi dựng, ưu tiên bảng số đo dưới đây cho hình học, mặt bên cho đường bao, mặt trước và sau cho chi tiết. Góc ba phần tư dùng để kiểm tra cảm giác chiều sâu.

## Tỷ lệ đề xuất cho Blender

Lấy D bằng đường kính ngoài bánh chủ động. Gốc tại mặt ray dưới mép sau mái, trục X hướng về đèn, Z hướng lên, Y ngang tàu. Ghi hệ số đổi D sang đơn vị cảnh khi ghép với ray. Không kéo giãn riêng từng trục.

| Mốc | Theo D |
| --- | --- |
| Dài đến mũi chắn, cao tới miệng ống khói, rộng mái | 7,40 × 2,78 × 2,05 |
| Mái cabin | X từ 0 đến 2,50, đỉnh Z 2,56 |
| Lò hơi | Đường kính 1,08, tâm Z 1,59 |
| Ba trục chủ động | X 1,55 / 2,61 / 3,67, Z 0,50 |
| Hai trục dẫn hướng | X 5,00 / 6,12, Z 0,25, đường kính 0,50 |
| Đèn chính | Tâm Z 1,59, đường kính kính 0,55 |
| Ống khói | Tâm X 5,90, miệng rộng 0,68 |

Đối chiếu ảnh chiếu song song từ bên hông. Dung sai đề xuất ±3% cho kích thước tổng thể. Hai bánh cùng trục phải đồng tâm và tiếp xúc đúng mặt ray.

## Chi tiết cần giữ ở cự ly gần

- Cabin có mái cong viền mảnh, hai cửa sổ bên và hai cửa sau, ánh sáng hổ phách, biểu tượng nhẫn lồng trên ô sơn chìm.
- Lò có ba đai đồng, tay vịn hai bên, hai vòm và cụm van sát cabin. Hộp khói tối, đinh tán đều quanh cửa tròn. Giữ chi tiết viền đèn khi bật phát sáng.
- Mỗi bên có ba bánh lớn, hai bánh nhỏ, xi lanh, thanh nối và cần piston. Tấm chắn trước có nan nghiêng, khe hở thật. Kiểm tra khoảng sáng với ray ở góc thấp.

## Vật liệu khởi điểm

| Bề mặt | Màu sRGB | Metallic | Roughness |
| --- | --- | ---: | ---: |
| Sơn đỏ rượu vang | #661328 | 0,10 | 0,27 |
| Đồng đánh bóng | #E5AB50 | 0,95 | 0,24 |
| Hộp khói | #282329 | 0,65 | 0,42 |
| Thép thanh truyền | #A69D91 | 0,90 | 0,30 |

Dùng lớp bóng phủ cho sơn. Tách vật liệu phát sáng của cửa sổ và đèn khỏi viền đồng. Chỉnh dưới ánh sáng trung tính trước khi thử nắng sớm. Các giá trị trên là đề xuất, chưa đo từ bản dựng.

## Chuyển động và bàn giao

1. Đặt pivot tại tâm từng bánh. Tách nhóm thân, bánh, thanh nối, cần piston và con trượt. Đặt điểm phát khói tại miệng ống.
2. Chốt thanh nối lệch tâm 0,18 D, cùng pha trên ba bánh một bên. Hai bên lệch nhau 90°. Ưu tiên quy tắc này thay cho vị trí chốt gần tâm trong hình. Con trượt đi dọc trục xi lanh, hành trình 0,36 D. Dùng chiều dài cần cố định để tính vị trí con trượt.
3. Quãng đường πD tương ứng một vòng bánh lớn và hai vòng bánh nhỏ. Kiểm tra tiến và lùi ở 0°, 90°, 180°, 270° và khi chạy liên tục. Không trượt bánh, xuyên thanh hoặc hở chốt.
4. Xuất GLB riêng cho V3, giữ V2 để đối chiếu. Chụp bốn góc từ Three.js và một ảnh cùng hướng, kích thước hiển thị và ánh sáng với vé. Báo dung lượng, tam giác, lệnh vẽ và FPS, tách số đo GPU thật khỏi SwiftShader.

## Phiếu duyệt đề xuất

Chấm từng mục từ 0 đến 2. Mức 0 là thiếu hoặc sai, 1 là nhận ra nhưng còn khác rõ, 2 là sát mẫu khi xem trên web.

| Mục | Bằng chứng cần xem |
| --- | --- |
| Tỷ lệ | Đường bao mặt bên, cabin, lò và bánh |
| Chi tiết | Góc trước, sau và cận cảnh bộ truyền |
| Vật liệu | Phân biệt sơn, đồng, thép và kính khi xoay |
| Ánh sáng | Bóng tiếp xúc, cửa sổ ấm, đèn còn thấy viền |
| Chuyển động | Một vòng bánh tiến và lùi, kiểm tra các chốt |

Mục tiêu ban đầu là 8/10. Sau khi duyệt thiết kế, người dùng đã duyệt riêng [mô hình V3 trong Three.js](../../engine/v3/README.md) ngày 2026-12-31 ở bản nâng tấm chắn `79f4336`. Không có điểm số riêng.
