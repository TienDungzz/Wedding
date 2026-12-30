# Wedding Express · Đoàn tàu đỏ V01 — Chờ duyệt

![Toàn đoàn đi về bên phải trên cầu đá](train.png)

Thứ tự từ đầu đến cuối là [đầu tàu V3](../engine-v03/README.md), toa than, hai toa khách giống nhau. Dùng ảnh toàn đoàn để xét bố cục và màu sắc. Khi các góc vẽ khác nhau, ưu tiên bảng số đo và mặt bên của từng toa. Hai toa trong toàn cảnh có số cửa sổ khác nhau, đề xuất thống nhất sáu ô lớn mỗi bên.

## Kích thước lắp ráp đề xuất

D là đường kính bánh chủ động lớn của đầu tàu. Dùng cùng hệ trục Blender và bảng vật liệu của V3. Với từng toa rời, gốc nằm trên mặt ray dưới tâm thân toa, X hướng về đầu tàu. Kích thước bao gồm mái và bậc, chưa tính móc. Cao tính từ mặt ray.

| Cụm | Dài × rộng × cao theo D | Vị trí trục hoặc tâm giá chuyển theo X | Đường kính bánh |
| --- | --- | --- | --- |
| Toa than | 3,40 × 1,75 × 1,90 | Hai trục tại ±0,82 D | 0,72 D |
| Toa khách | 7,80 × 2,05 × 2,60 | Hai giá tại ±1,95 D, mỗi giá hai trục cách nhau 0,90 D | 0,62 D |

Ba khoảng hở thân toa trên ray thẳng, mỗi khoảng 0,40 D. Tổng chiều dài từ mũi chắn đến đuôi toa cuối là 7,40 + 3,40 + 2 × 7,80 + 3 × 0,40 = 27,60 D. Dùng số này khi bố trí cầu và khung hình toàn đoàn.

## Toa than

![Mặt bên, trên, hai đầu và góc ba phần tư](tender.png)

Thùng mở, gờ bo tròn, than đen nhám, khung nhíp, hai tay vịn và nhẫn lồng trên hai mặt dài. Giữ móc ở cả hai đầu theo góc nhìn từ trên. Dựng đống than thành một khối có bề mặt gồ ghề, thêm vài viên riêng trên đường viền khi nhìn gần.

## Toa khách

![Mặt bên, mặt đầu và góc ba phần tư](coach.png)

Sáu cửa sổ lớn nằm giữa hai cửa lên xuống mỗi bên, rèm kem và đèn hổ phách. Mái cong viền đồng, nhẫn lồng giữa thân, bậc ở hai đầu. Dùng chung một GLB cho hai toa. Tách đèn khỏi khung cửa để điều chỉnh độ sáng mà vẫn thấy rèm.

## Khớp nối và kiểm tra khi dựng

- Đặt hai điểm neo mỗi toa tại X bằng ± nửa chiều dài thân, Y bằng 0, Z bằng 0,65 D. Điểm neo sau đầu tàu dùng cùng cao độ. Mỗi nửa móc vươn 0,20 D tới tâm khớp trên đường thẳng.
- Tách thân, giá chuyển, trục bánh và móc. Cho giá chuyển xoay theo ray, hai nửa móc hướng về khớp chung. Quay bánh theo quãng đường riêng chia bán kính. Xích phụ không được chạm ray.
- Kiểm tra khi đứng yên, chạy tiến, lùi và qua cua chữ S nhỏ nhất của tuyến. Chụp từ trên để thấy khe hở, kiểm tra mặt bên để thấy bánh tiếp xúc ray. Điều chỉnh khoảng hở nếu góc thân hoặc bậc va nhau.
- So sánh ảnh Three.js với từng mặt bên và toàn cảnh. Ghi số tam giác, lệnh vẽ, dung lượng và FPS trên thiết bị thử. Các số đo ở đây chưa được kiểm chứng bằng mô hình 3D.
