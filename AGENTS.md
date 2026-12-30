# Quy tắc làm việc với dự án Wedding

Áp dụng cho toàn bộ kho mã.

## Commit đúng nhánh

- Xác định nhánh làm việc theo yêu cầu của người dùng hoặc nhiệm vụ được giao.
- Ngay trước mỗi commit, chạy `git branch --show-current` và `git status -sb`. Kiểm tra các thay đổi sẽ commit bằng `git diff --cached`.
- Chỉ commit khi nhánh hiện tại khớp với nhánh làm việc và các thay đổi thuộc phạm vi nhiệm vụ. Không mặc định chọn `main`.
- Nếu chưa xác định được nhánh, đang ở trạng thái detached HEAD hoặc đang đứng sai nhánh, giữ nguyên các thay đổi và làm rõ nhánh cần dùng trước khi commit.

## Giới hạn độ dài hàm

- Mỗi hàm tối đa **60 dòng**, áp dụng cả cho phương thức, hàm mũi tên và callback.
- Đếm từ dòng khai báo đến dòng kết thúc hàm, tính cả hai đầu, dòng trống và chú thích bên trong.
- Nếu vượt giới hạn, tách các phần có nhiệm vụ riêng thành hàm nhỏ có tên rõ nghĩa. Không gộp nhiều câu lệnh vào một dòng để giảm số dòng.

## Cập nhật nhật ký

- Khi thay đổi dự án, ghi tóm tắt nội dung đã thực hiện vào `CHANGELOG.md` trong cùng đợt thay đổi.
- Dùng tiêu đề `## YYYY-MM-DD` theo ngày thực hiện, xếp ngày mới nhất ở trên. Nếu đã có mục cùng ngày, thêm thay đổi mới vào đầu mục đó.
- Phân biệt thay đổi tài liệu với tính năng đã triển khai.

## Duyệt cảnh trước khi dựng 3D

- Hoàn thiện và trình duyệt trọn bộ mockup trước mọi bước triển khai tiếp theo. Khi còn mục chờ duyệt trong [bảng tổng hợp](art/references/README.md), chỉ chỉnh thiết kế 2D và tài liệu. Duyệt riêng một cảnh chưa mở bước dựng 3D.

- Lưu mockup 2D theo phiên bản trong `art/references/`. Khi có bản đầu tiên, tạo `art/references/README.md` để ghi trạng thái duyệt của từng cảnh.
- Trước khi dựng cảnh hoặc mô hình 3D, kiểm tra phiên bản người dùng đã xác nhận. Khi chưa chốt, giới hạn phần tạo hình ở ảnh tham khảo, sơ đồ đường ray và mockup 2D.

- Với model chính, ghi phiên bản, góc nhìn, kích thước chuẩn, vật liệu, bộ phận chuyển động và tiêu chí kiểm tra theo [mẫu đầu tàu V3](art/references/engine-v03/README.md). Tách duyệt thiết kế khỏi duyệt GLB trong Three.js.

## Quy trình nhánh theo phase

- Theo dõi công việc trong [kế hoạch](implementation-plan.md). Chỉ đánh dấu hoàn tất sau khi kiểm chứng và ghi kết quả theo mã việc.
- Khi đã có nhánh gốc `main` và nhiệm vụ cho phép thao tác Git từ xa, tạo và đẩy nhánh `phase/<số>` từ `main` đã đồng bộ. Khi đạt tiêu chí của phase, cập nhật kế hoạch và nhật ký, commit và đẩy nhánh phase.
- Khi được phép hợp nhất, merge vào `main`, đẩy và xác minh remote trước khi bắt đầu nhánh phase tiếp theo.

## Kiểm tra trải nghiệm thiệp cưới

- Khi thay đổi hành trình, kiểm tra cả chiều đi, chiều quay lại và thao tác “Đến ngay lễ đường” trên màn hình dọc.
- Giữ thông tin lễ cưới đọc được khi WebGL không khả dụng. Dùng dữ liệu mẫu cho kiểm thử và ảnh chụp màn hình.
