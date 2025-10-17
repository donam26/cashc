# Phân Tích Business Logic: Hệ Thống Tin Nhắn

**Version:** 1.0
**Ngày:** 17/10/2025

## 1. Tổng Quan

Tài liệu này mô tả chi tiết các yêu cầu và quy trình nghiệp vụ cho hệ thống tin nhắn (Messaging) của nền tảng Healthy, cho phép giao tiếp 1-1 giữa Members và PTs/Consultants.

## 2. Các Bên Liên Quan (Actors)

- **Member (Học viên):** Gửi và nhận tin nhắn, bắt đầu cuộc trò chuyện với PT sau khi đã kết nối.
- **PT/Consultant:** Gửi và nhận tin nhắn, tư vấn và hỗ trợ học viên.
- **System:** Xử lý việc gửi, nhận, lưu trữ tin nhắn, thông báo real-time, và quản lý trạng thái.

## 3. Các Tính Năng Cốt Lõi

### 3.1 Chat 1-1
- **Initiation:**
  - Member có thể bắt đầu chat với PT mà họ đang theo dõi hoặc đã đăng ký gói tập.
  - PT có thể chủ động nhắn tin cho học viên của mình.
- **Conversation List:** Hiển thị danh sách tất cả các cuộc trò chuyện, sắp xếp theo tin nhắn gần nhất.
- **Chat Window:** Giao diện chat cho một cuộc trò chuyện cụ thể.

### 3.2 Các Loại Tin Nhắn
- **Text:** Tin nhắn văn bản thuần, hỗ trợ emoji.
- **Image/Video:** Gửi file ảnh/video từ thiết bị.
- **File:** Gửi các loại tệp khác (PDF, DOCX) cho kế hoạch tập luyện, dinh dưỡng.
- **System Messages:** Tin nhắn tự động từ hệ thống (ví dụ: "PT đã gửi một kế hoạch tập luyện mới").

### 3.3 Trạng Thái & Thông Báo
- **Online/Offline Status:** Hiển thị trạng thái hoạt động của người dùng.
- **Typing Indicator:** Hiển thị khi người dùng khác đang gõ tin nhắn.
- **Read Receipts (Đã xem):** Hiển thị dấu tick khi tin nhắn đã được nhận và đọc.
- **Push Notifications:** Gửi thông báo đẩy khi có tin nhắn mới và người dùng không ở trong ứng dụng.

## 4. Luồng Người Dùng (User Flow)

```mermaid
graph TD
    A[User A mở giao diện Tin nhắn] --> B{Hiển thị danh sách cuộc trò chuyện};
    B --> C[User A chọn một cuộc trò chuyện];
    C --> D[Hiển thị cửa sổ chat với User B];
    D --> E[User A nhập và gửi tin nhắn];
    E --> F[Hệ thống lưu tin nhắn];
    F --> G[Hệ thống gửi tin nhắn real-time đến User B];
    G --> H{User B nhận được tin nhắn & thông báo};
    H --> I[Cập nhật giao diện của User B];
    I --> J[User B đọc tin nhắn];
    J --> K[Hệ thống gửi trạng thái 'Đã xem' cho User A];
```

## 5. Quy Tắc Nghiệp Vụ (Business Rules)

- **Giới hạn File:**
  - Ảnh: Tối đa 5MB/ảnh.
  - Video: Tối đa 25MB/video.
  - File khác: Tối đa 10MB/file.
- **Lưu trữ:** Lịch sử tin nhắn được lưu trữ vĩnh viễn (hoặc theo chính sách của nền tảng).
- **Bảo mật:** Tin nhắn cần được mã hóa (end-to-end encryption là mục tiêu dài hạn).
- **Chặn/Báo cáo:** Người dùng có thể chặn hoặc báo cáo người dùng khác nếu có hành vi không phù hợp.

## 6. Yêu Cầu Kỹ Thuật

- **Real-time:** Sử dụng WebSocket (Laravel Reverb, Pusher) cho việc gửi/nhận tin nhắn, trạng thái online, và typing indicator.
- **API:** Xây dựng các RESTful API endpoints cho việc lấy lịch sử chat, gửi tin nhắn, upload file.
- **Database:** Thiết kế schema cho `conversations`, `messages`, `participants`.
- **Storage:** Sử dụng cloud storage (như S3) để lưu trữ các file media.

## 7. Kế Hoạch Phát Triển (Phases)

- **Phase 1 (MVP):**
  - Chat 1-1 giữa Member và PT.
  - Gửi/nhận tin nhắn văn bản và ảnh.
  - Danh sách cuộc trò chuyện.
  - Trạng thái đã xem (cơ bản).
  - Thông báo real-time trong app.
- **Phase 2:**
  - Gửi video và file.
  - Trạng thái online/offline và typing indicator.
  - Tìm kiếm tin nhắn.
  - Push notifications.
- **Phase 3 (Future):**
  - Chat nhóm (cho các lớp học, challenge group).
  - Trả lời/thu hồi tin nhắn.
  - Gửi tin nhắn thoại (voice messages).

Phân tích này sẽ là cơ sở để tiến hành thiết kế UI/UX và xây dựng các component trong các bước tiếp theo.
