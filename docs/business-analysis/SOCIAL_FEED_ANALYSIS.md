# Phân Tích Business Logic: Hệ Thống Bản Tin Social

**Version:** 1.0
**Ngày:** 17/10/2025

## 1. Tổng Quan

Tài liệu này phân tích chi tiết quy trình nghiệp vụ cho hệ thống bản tin xã hội (Social Feed) trên nền tảng Healthy, nơi cả Members và PTs có thể đăng bài, tương tác và xây dựng cộng đồng fitness.

## 2. Các Bên Liên Quan (Actors)

- **Member (Học viên):** Người dùng có thể đăng bài, tương tác, theo dõi PTs
- **PT/Consultant:** Chuyên gia có thể chia sẻ kiến thức, tips, progress của học viên
- **Admin:** Quản trị viên kiểm duyệt nội dung và quản lý cộng đồng
- **Hệ thống:** Xử lý thuật toán feed, notifications, content moderation

## 3. Các Loại Bài Đăng (Post Types)

### 3.1 Bài Đăng Của Members
- **Progress Posts:** Chia sẻ tiến độ tập luyện, before/after photos
- **Workout Logs:** Ghi lại buổi tập, exercises, achievements
- **Questions:** Hỏi đáp về tập luyện, dinh dưỡng
- **Motivation:** Chia sẻ cảm hứng, quotes, success stories
- **Check-ins:** Checkin tại gym, locations
- **Challenges:** Tham gia hoặc tạo challenges

### 3.2 Bài Đăng Của PTs
- **Educational Content:** Tips, tutorials, form corrections
- **Client Success Stories:** Showcase thành công của học viên (với permission)
- **Workout Plans:** Chia sẻ bài tập mẫu
- **Nutrition Tips:** Tư vấn dinh dưỡng
- **Live Sessions:** Thông báo live workouts
- **Professional Updates:** Certifications, achievements

## 4. Tính Năng Tương Tác (Engagement Features)

### 4.1 Reactions & Likes
- **Like:** Thích bài đăng
- **Love:** Yêu thích (cho progress posts)
- **Strong:** Cảm thấy mạnh mẽ (cho workout posts)
- **Inspire:** Cảm thấy được truyền cảm hứng
- **Support:** Ủng hộ, động viên

### 4.2 Comments System
- **Threaded Comments:** Trả lời comments
- **Mentions:** Tag users (@username)
- **Emoji Reactions:** React với emoji
- **Expert Badges:** Highlight comments từ PTs

### 4.3 Sharing & Saving
- **Share:** Chia sẻ bài đăng
- **Save:** Lưu bài đăng để xem sau
- **Repost:** Đăng lại với comment

## 5. Privacy & Visibility Settings

### 5.1 Post Visibility
- **Public:** Mọi người có thể xem
- **Followers Only:** Chỉ followers
- **Friends Only:** Chỉ bạn bè
- **Private:** Chỉ mình tôi

### 5.2 Content Filters
- **Age Restrictions:** Nội dung phù hợp độ tuổi
- **Content Warnings:** Cảnh báo nội dung nhạy cảm
- **Professional Mode:** PTs có thể toggle professional content

## 6. Feed Algorithm & Personalization

### 6.1 Feed Ranking Factors
- **Engagement Rate:** Likes, comments, shares
- **Recency:** Bài đăng mới
- **Relationship:** Following, interactions history
- **Content Type:** Preference cho video/image/text
- **Relevance:** Matching interests, goals

### 6.2 Content Categories
- **Following Feed:** Bài đăng từ people you follow
- **Discover Feed:** Recommended content
- **Local Feed:** Content từ cùng khu vực
- **Trending:** Hot topics, viral posts

## 7. Content Moderation & Safety

### 7.1 Automated Moderation
- **Spam Detection:** AI detect spam posts
- **Inappropriate Content:** Nudity, violence filters
- **Misinformation:** Health misinformation detection
- **Harassment:** Bullying, hate speech detection

### 7.2 Community Guidelines
- **Respectful Communication:** No harassment, bullying
- **Accurate Information:** No false health claims
- **Privacy Respect:** No sharing others' personal info
- **Copyright Compliance:** No unauthorized content

## 8. Notification System

### 8.1 Real-time Notifications
- **Likes & Reactions:** Someone liked your post
- **Comments:** New comments on your posts
- **Mentions:** Someone mentioned you
- **Follows:** New followers
- **Shares:** Someone shared your content

### 8.2 Digest Notifications
- **Weekly Summary:** Top posts from your network
- **Trending Topics:** What's popular in fitness
- **Milestone Celebrations:** Achievements, anniversaries

## 9. Analytics & Insights

### 9.1 For Regular Users
- **Post Performance:** Views, likes, comments
- **Follower Growth:** Tracking followers
- **Engagement Insights:** Best posting times

### 9.2 For PTs (Professional Analytics)
- **Reach & Impressions:** Content visibility
- **Audience Demographics:** Follower insights
- **Engagement Metrics:** Detailed interaction data
- **Lead Generation:** Inquiries from posts

## 10. Business Rules & Constraints

### 10.1 Posting Limits
- **Members:** 10 posts per day
- **PTs:** 20 posts per day (professional account)
- **Media Limits:** Max 10 photos/videos per post
- **Character Limits:** 2000 characters for text posts

### 10.2 Interaction Limits
- **Likes:** Unlimited
- **Comments:** 100 per day per user
- **Follows:** 50 new follows per day
- **Reports:** 10 reports per day

### 10.3 Content Restrictions
- **No Medical Advice:** PTs can share tips but not medical diagnosis
- **No Spam:** No repetitive promotional content
- **Age Appropriate:** All content must be suitable for 13+
- **Copyright Respect:** Only original or licensed content

## 11. Technical Requirements

### 11.1 Performance
- **Feed Load Time:** < 2 seconds
- **Image Upload:** Support up to 10MB
- **Video Upload:** Support up to 100MB
- **Real-time Updates:** WebSocket for live interactions

### 11.2 Storage & CDN
- **Media Storage:** Cloud storage with CDN
- **Content Caching:** Redis for feed caching
- **Search Indexing:** Elasticsearch for content search

## 12. Monetization Features (Future)

### 12.1 For PTs
- **Promoted Posts:** Boost post visibility
- **Sponsored Content:** Partner with brands
- **Course Promotion:** Promote online courses
- **Consultation Booking:** Direct booking from posts

### 12.2 Platform Revenue
- **Premium Features:** Advanced analytics, scheduling
- **Advertising:** Sponsored posts in feed
- **Commission:** From bookings generated via posts

## 13. User Journey Flow

```mermaid
sequenceDiagram
    participant User as Member/PT
    participant Feed as Social Feed
    participant System as Backend System
    participant Others as Other Users

    User->>Feed: Open Social Feed
    Feed->>System: Request personalized feed
    System-->>Feed: Return ranked posts
    Feed-->>User: Display feed with posts

    User->>Feed: Create new post
    Feed->>System: Upload media & content
    System->>System: Process & moderate content
    System-->>Feed: Confirm post created
    Feed-->>User: Show success message

    System->>Others: Send notifications to followers
    Others->>Feed: View new post
    Others->>System: Like/Comment/Share
    System->>User: Send engagement notifications
```

## 14. Success Metrics

### 14.1 Engagement Metrics
- **Daily Active Users:** Users opening social feed daily
- **Post Engagement Rate:** Likes, comments, shares per post
- **Time Spent:** Average time in social feed
- **Content Creation:** Posts created per user per week

### 14.2 Community Health
- **Positive Interactions:** Supportive comments ratio
- **Content Quality:** Low report/takedown rate
- **User Retention:** Users returning to social features
- **Cross-Role Interaction:** Member-PT engagement rate

Hệ thống bản tin này sẽ tạo ra một cộng đồng fitness tích cực, nơi members được động viên và PTs có thể chia sẻ chuyên môn một cách hiệu quả.
