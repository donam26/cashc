# Thiết Kế UI/UX: Hệ Thống Tin Nhắn

**Version:** 1.0
**Ngày:** 17/10/2025

## 1. Tổng Quan

Tài liệu này mô tả thiết kế giao diện và trải nghiệm người dùng cho hệ thống tin nhắn của Healthy, dựa trên tài liệu phân tích business logic.

## 2. Bố Cục Tổng Thể (Layout)

Giao diện tin nhắn sẽ được chia thành hai phần chính:

1.  **Danh sách cuộc trò chuyện (Conversation List):** Một thanh bên (sidebar) ở bên trái.
2.  **Cửa sổ chat (Chat Window):** Khu vực nội dung chính ở bên phải, hiển thị nội dung của cuộc trò chuyện được chọn.

Trên thiết bị di động, danh sách cuộc trò chuyện sẽ là màn hình mặc định. Khi chọn một cuộc trò chuyện, người dùng sẽ được điều hướng đến màn hình cửa sổ chat.

## 3. Các Thành Phần Giao Diện (UI Components)

### 3.1. Danh Sách Cuộc Trò Chuyện (Conversation List)

- **Thanh tìm kiếm:** Cho phép người dùng tìm kiếm cuộc trò chuyện theo tên người dùng.
- **Mục cuộc trò chuyện (Conversation Item):**
  - **Avatar:** Ảnh đại diện của người dùng hoặc nhóm.
  - **Tên:** Tên người dùng.
  - **Tin nhắn cuối cùng:** Một đoạn trích ngắn của tin nhắn gần nhất.
  - **Thời gian:** Thời gian của tin nhắn cuối cùng (ví dụ: "5 phút trước", "10:30 SA").
  - **Chỉ báo chưa đọc (Unread Indicator):** Một chấm tròn hoặc số lượng tin nhắn chưa đọc để thu hút sự chú ý.

*Thiết kế sẽ ưu tiên sự gọn gàng, dễ nhìn, với các mục được sắp xếp theo thời gian của tin nhắn gần nhất.* 

### 3.2. Cửa Sổ Chat (Chat Window)

- **Thanh Header:**
  - **Avatar và Tên:** Của người dùng đang trò chuyện.
  - **Trạng thái Online/Offline:** Một chỉ báo nhỏ bên cạnh tên.
  - **Nút tùy chọn (More Options):** Chứa các hành động như xem hồ sơ, chặn người dùng, xóa lịch sử chat.
- **Khu vực hiển thị tin nhắn (Message Pane):**
  - **Bong bóng chat (Chat Bubbles):** Tin nhắn của người gửi (bạn) sẽ ở bên phải, tin nhắn của người nhận sẽ ở bên trái. Màu sắc khác nhau để dễ phân biệt.
  - **Nội dung tin nhắn:** Hiển thị văn bản, hình ảnh (thumbnail), hoặc biểu tượng file với tên tệp.
  - **Dấu thời gian (Timestamp):** Hiển thị bên dưới mỗi bong bóng chat hoặc khi di chuột vào.
  - **Trạng thái tin nhắn (Message Status):** Biểu tượng tick (✓) cho đã gửi, tick đôi (✓✓) cho đã nhận, và tick đôi màu xanh (✓✓) cho đã xem.
- **Khung nhập liệu (Input Composer):**
  - **Text Input:** Vùng nhập văn bản, tự động mở rộng khi có nhiều dòng.
  - **Nút đính kèm (+):** Mở ra các tùy chọn để gửi ảnh, video, tệp.
  - **Nút gửi (Send):** Biểu tượng máy bay giấy. Nút này sẽ bị vô hiệu hóa khi không có nội dung.

## 4. Sơ Đồ Luồng Màn Hình (Screen Flow)

```mermaid
flowchart TD
    A[Màn hình Danh sách Chat] -- Chọn 1 cuộc trò chuyện --> B[Màn hình Cửa sổ Chat];
    B -- Nhấn nút Back --> A;
    A -- Nhấn vào thanh tìm kiếm --> C[Lọc danh sách theo từ khóa];
    B -- Nhấn nút đính kèm --> D[Mở menu chọn file/ảnh];
    D -- Chọn ảnh --> E[Hiển thị ảnh preview trong khung nhập liệu];
    E -- Nhấn Gửi --> F[Gửi tin nhắn ảnh & cập nhật cửa sổ chat];
```

## 5. Tương Tác và Trải Nghiệm (Interaction & UX)

- **Real-time Feedback:**
  - Khi người dùng khác đang gõ, một chỉ báo "... đang nhập" sẽ xuất hiện ở header.
  - Tin nhắn mới sẽ xuất hiện mượt mà với hiệu ứng trượt nhẹ từ dưới lên.
- **Lazy Loading:** Lịch sử tin nhắn cũ hơn sẽ được tải khi người dùng cuộn lên đầu cuộc trò chuyện để tối ưu hiệu suất.
- **Empty State:** Khi không có cuộc trò chuyện nào, màn hình sẽ hiển thị một thông báo thân thiện, hướng dẫn người dùng cách bắt đầu.
- **Accessibility:** Sử dụng đủ độ tương phản màu sắc, văn bản thay thế cho hình ảnh, và hỗ trợ điều hướng bằng bàn phím.

Thiết kế này sẽ tạo ra một trải nghiệm nhắn tin trực quan, hiện đại và hiệu quả cho người dùng.
