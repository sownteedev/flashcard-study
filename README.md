# 🎴 SmartCards - Flashcard Learning System

Hệ thống học flashcard với **Spaced Repetition Algorithm** giúp ghi nhớ hiệu quả.

## 🎯 Tính Năng

### 📝 Quản Lý Flashcards
- ✅ Tạo/Sửa/Xóa flashcards
- ✅ Tổ chức thành Decks (bộ thẻ)
- ✅ Tags & Categories
- ✅ Rich text support (text, images)

### 📚 Chế Độ Học
1. **Study Mode** - Lật thẻ học truyền thống
2. **Quiz Mode** - Tự kiểm tra (multiple choice, typing)
3. **Spaced Repetition** - Ôn tập thông minh dựa trên độ khó

### 📊 Thống Kê & Tiến Độ
- Progress tracking (% cards mastered)
- Learning streak
- Study time statistics
- Performance charts
- Review history

### 🌐 Cộng Đồng
- Chia sẻ decks công khai
- Browse & import decks từ người khác
- Rating & reviews

### 🔧 Tiện Ích
- Import/Export CSV
- Dark mode
- Mobile responsive

---

## 🧠 Spaced Repetition Algorithm

Sử dụng **SM-2 Algorithm** (SuperMemo 2):
- Cards được review dựa trên độ khó
- Interval tăng dần: 1 day → 3 days → 1 week → 2 weeks → 1 month
- Tự động schedule cards cần ôn lại

---

## 🛠️ Tech Stack

**Frontend:**
- React 18 + TypeScript
- Tailwind CSS
- Chart.js (charts)
- React Router
- Axios

**Backend:**
- Node.js + Express.js
- MySQL
- JWT Authentication
- Multer (image upload)

**Database:**
- MySQL 8.0

---

## 📋 Yêu Cầu Hệ Thống

- Node.js >= 18.0
- MySQL >= 8.0
- npm hoặc yarn

---

## 🚀 Cài Đặt

### 1. Clone Repository
```bash
git clone <repository-url>
cd smartcards
```

### 2. Setup Backend
```bash
cd backend
npm install

# Tạo file .env
cp .env.example .env
# Chỉnh sửa .env với thông tin MySQL của bạn
```

### 3. Setup Database
```bash
mysql -u root -p < database/create_database.sql
mysql -u root -p smartcards < database/migrations/create_tables.sql
```

### 4. Setup Frontend
```bash
cd frontend
npm install

# Tạo file .env
cp .env.example .env
```

### 5. Chạy Ứng Dụng

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
# Server: http://localhost:5000
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
# App: http://localhost:3000
```

---

## 📖 Hướng Dẫn Sử Dụng

### Tạo Deck Mới
1. Đăng nhập
2. Click "New Deck"
3. Nhập tên deck và mô tả
4. Thêm cards

### Học với Spaced Repetition
1. Chọn deck
2. Click "Study"
3. Chọn mode "Spaced Repetition"
4. Sau mỗi card, đánh giá độ khó:
   - Easy (dễ)
   - Good (tốt)
   - Hard (khó)
   - Again (học lại)

### Xem Thống Kê
1. Dashboard → Statistics
2. Xem charts và progress

---

## 🔬 Nghiên Cứu Khoa Học

### Research Questions
1. Spaced Repetition vs Random Review: Phương pháp nào hiệu quả hơn?
2. Yếu tố nào ảnh hưởng đến retention rate?
3. Gamification có tăng motivation học tập không?

### Experiments
- **A/B Testing:** 2 nhóm người dùng
  - Group A: Spaced Repetition
  - Group B: Random Review
- **Metrics:** 
  - Retention rate (1 tuần, 1 tháng)
  - Study time
  - Completion rate
  - User satisfaction
- **Sample Size:** 30-50 participants
- **Duration:** 4-8 weeks

### Data Collection
- Learning logs
- Quiz results
- Time spent
- User surveys

---

## 📊 Database Schema

### users
- id, username, email, password_hash
- created_at, updated_at

### decks
- id, user_id, name, description
- is_public, category

### cards
- id, deck_id, front, back
- difficulty, image_url

### reviews
- id, user_id, card_id
- quality (1-5), interval, next_review
- reviewed_at

### stats
- id, user_id, cards_studied
- time_spent, streak_days

---

## 🎓 Spaced Repetition Explained

**Lý thuyết:**
- Con người quên theo **Forgetting Curve** (Ebbinghaus)
- Review đúng thời điểm giúp ghi nhớ lâu hơn
- Mỗi lần review thành công → interval tăng gấp đôi

**SM-2 Algorithm:**
```
EF = Easiness Factor (độ dễ của card)
Interval = khoảng thời gian đến lần review tiếp

If quality >= 3:
  interval = interval * EF
Else:
  interval = 1 (học lại từ đầu)
```

---

## 🤝 Contributing

Contributions are welcome! Please read CONTRIBUTING.md first.

---

## 📄 License

MIT License

---

## 👨‍💻 Author

Nghiên Cứu Khoa Học Project

---

## 🙏 Acknowledgments

- Spaced Repetition: Based on SuperMemo SM-2
- Inspired by Anki, Quizlet, Memrise

---

**Happy Learning! 📚✨**

