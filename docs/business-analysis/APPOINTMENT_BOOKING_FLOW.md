# Phân Tích Business Logic: Luồng Đặt Lịch Học Viên - PT

**Version:** 1.0
**Ngày:** 17/10/2025

## 1. Tổng Quan

Tài liệu này phân tích chi tiết quy trình nghiệp vụ (business logic) cho luồng đặt lịch hẹn giữa Học viên (Member) và Huấn luyện viên cá nhân (PT/Consultant) trên nền tảng Healthy.

## 2. Các Bên Liên Quan (Actors)

- **Học viên (Member):** Người dùng có nhu cầu đặt lịch hẹn với PT.
- **Huấn luyện viên (PT/Consultant):** Người cung cấp dịch vụ và quản lý lịch làm việc.
- **Hệ thống (System):** Nền tảng Healthy, chịu trách nhiệm xử lý logic, dữ liệu và thông báo.
- **Quản trị viên (Admin):** Quản lý và giám sát toàn bộ quá trình.

## 3. Quy Trình Nghiệp Vụ (Business Workflow)

Luồng đặt lịch được chia thành các giai đoạn chính sau:

### Giai đoạn 1: Tìm Kiếm và Lựa Chọn PT

1.  **Học viên truy cập trang "Đặt lịch" hoặc "Danh sách PT".**
2.  **Hệ thống hiển thị danh sách các PT** có sẵn trên nền tảng.
3.  **Học viên có thể:**
    *   **Tìm kiếm:** Theo tên PT.
    *   **Lọc:** Theo chuyên môn (Yoga, Gym, Dinh dưỡng), giới tính, địa điểm, đánh giá (rating), mức giá.
    *   **Sắp xếp:** Theo mức độ phổ biến, đánh giá cao nhất, giá tăng/giảm dần.
4.  **Học viên xem trang chi tiết của PT:**
    *   Thông tin cá nhân (ảnh, giới thiệu, kinh nghiệm).
    *   Chứng chỉ, chuyên môn.
    *   Đánh giá và bình luận từ các học viên khác.
    *   Lịch làm việc tổng quan (ví dụ: T2-T6, 8am-5pm).
    *   Các gói dịch vụ và bảng giá.

### Giai đoạn 2: Xem Lịch Trống và Chọn Khung Giờ

1.  **PT phải thiết lập lịch trống (availability) của mình trong hệ thống.**
    *   PT có thể cài đặt lịch làm việc định kỳ (ví dụ: 9am-5pm hàng ngày) và chặn các ngày nghỉ.
    *   PT có thể mở các khung giờ (slot) cụ thể cho việc đặt lịch.
2.  **Học viên chọn nút "Đặt lịch" trên trang chi tiết của PT.**
3.  **Hệ thống hiển thị giao diện lịch (calendar view):**
    *   Hiển thị các ngày và giờ mà PT có sẵn.
    *   Các khung giờ đã được đặt sẽ bị vô hiệu hóa (disabled).
    *   Hệ thống phải xử lý múi giờ (timezone) của cả học viên và PT.
4.  **Học viên chọn một khung giờ trống phù hợp.**

### Giai đoạn 3: Điền Thông Tin và Xác Nhận Đặt Lịch

1.  **Sau khi chọn khung giờ, hệ thống hiển thị form đặt lịch:**
    *   **Loại buổi hẹn:** Tư vấn, Buổi tập thử, Buổi tập cá nhân.
    *   **Ghi chú cho PT:** Mục tiêu, vấn đề sức khỏe cần lưu ý, v.v.
    *   **Xác nhận thông tin liên hệ:** Số điện thoại, email.
2.  **Hệ thống hiển thị tóm tắt đơn đặt lịch:**
    *   Tên PT, ngày giờ, loại buổi hẹn.
    *   Chi phí chi tiết (giá buổi tập, thuế, phí nền tảng).
    *   Tổng chi phí.
3.  **Hệ thống tạm giữ (hold) khung giờ đã chọn trong một khoảng thời gian ngắn (ví dụ: 10 phút)** để học viên hoàn tất thanh toán, tránh bị người khác đặt trùng.

### Giai đoạn 4: Thanh Toán

1.  **Học viên được chuyển đến trang thanh toán.**
2.  **Học viên có thể chọn các phương thức thanh toán:**
    *   Thẻ tín dụng/ghi nợ đã lưu.
    *   Thêm thẻ mới.
    *   Ví điện tử (nếu có).
3.  **Học viên áp dụng mã giảm giá (promo code) nếu có.**
4.  **Hệ thống xử lý thanh toán qua cổng thanh toán (payment gateway).**
    *   **Thành công:** Chuyển sang Giai đoạn 5.
    *   **Thất bại:** Thông báo lỗi, cho phép thử lại hoặc đổi phương thức thanh toán. Khung giờ bị giữ sẽ được giải phóng nếu quá thời gian.

### Giai đoạn 5: Hoàn Tất và Thông Báo

1.  **Sau khi thanh toán thành công, hệ thống xác nhận đơn đặt lịch.**
2.  **Trạng thái cuộc hẹn được chuyển thành "Đã xác nhận" (Confirmed).**
3.  **Hệ thống gửi thông báo (real-time notification và email) cho cả Học viên và PT:**
    *   **Học viên:** Xác nhận đặt lịch thành công, chi tiết cuộc hẹn.
    *   **PT:** Thông báo có lịch hẹn mới, thông tin học viên và ghi chú.
4.  **Cuộc hẹn được tự động thêm vào lịch cá nhân của cả hai bên trên nền tảng.**
5.  **Hệ thống gửi thông báo nhắc nhở** trước buổi hẹn (ví dụ: trước 24 giờ và trước 1 giờ).

## 4. Các Quy Tắc Nghiệp Vụ (Business Rules)

- **Quy tắc đặt lịch:**
    *   Học viên phải đặt lịch trước ít nhất **2 giờ** so với thời gian bắt đầu.
    *   Không thể đặt lịch vào các khung giờ đã qua.
- **Quy tắc hủy lịch:**
    *   **Học viên:**
        *   Hủy trước **24 giờ:** Hoàn tiền 100%.
        *   Hủy trong vòng **24 giờ:** Không hoàn tiền (hoặc theo chính sách của PT).
    *   **PT:**
        *   PT có thể hủy lịch hẹn (vì lý do bất khả kháng). Hệ thống phải thông báo ngay cho học viên và xử lý hoàn tiền.
- **Quy tắc thanh toán:**
    *   Tất cả các buổi hẹn đều yêu cầu thanh toán trước để xác nhận.
- **Quy tắc về lịch trống:**
    *   Hệ thống phải ngăn chặn việc đặt trùng lịch (double booking) cho cùng một PT.
    *   Lịch trống của PT phải được cập nhật real-time.

## 5. Các Trạng Thái của Cuộc Hẹn (Appointment Status)

- **Pending (Chờ xử lý):** Học viên đang trong quá trình đặt lịch, thanh toán chưa hoàn tất.
- **Confirmed (Đã xác nhận):** Thanh toán thành công, lịch hẹn đã được xác nhận.
- **Cancelled (Đã hủy):** Cuộc hẹn bị hủy bởi học viên hoặc PT.
- **Completed (Đã hoàn thành):** Buổi hẹn đã kết thúc.
- **No-show (Vắng mặt):** Học viên không tham gia buổi hẹn.

## 6. Sơ Đồ Luồng Dữ Liệu (Mermaid Diagram)

```mermaid
sequenceDiagram
    participant Member as Học viên
    participant System as Hệ thống
    participant PT as Huấn luyện viên

    Member->>System: Tìm kiếm & chọn PT
    System-->>Member: Hiển thị danh sách PT
    Member->>System: Chọn xem lịch của một PT
    System->>PT: Lấy lịch trống (Availability)
    PT-->>System: Cung cấp lịch trống
    System-->>Member: Hiển thị lịch trống
    Member->>System: Chọn khung giờ & điền thông tin
    System-->>Member: Yêu cầu thanh toán (tạm giữ slot)
    Member->>System: Thực hiện thanh toán
    System->>System: Xử lý thanh toán
    alt Thanh toán thành công
        System->>Member: Xác nhận đặt lịch thành công
        System->>PT: Thông báo có lịch hẹn mới
        System->>Member: Gửi thông báo nhắc nhở
        System->>PT: Gửi thông báo nhắc nhở
    else Thanh toán thất bại
        System-->>Member: Thông báo lỗi thanh toán
        System->>System: Giải phóng slot bị giữ
    end
```
