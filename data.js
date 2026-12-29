// =============================================================================
// NGÂN HÀNG BÀI HỌC SGK THỐNG NHẤT 2026 (LỚP 1 & LỚP 3 — HK1 & HK2)
// Nguồn tham khảo khung chương trình: https://taphuan.nxbgd.vn/
// (Gồm toàn bộ câu hỏi gốc từ dau-truong-hoc-tap + mở rộng đầy đủ HK2 & gợi ý)
// =============================================================================

window.SGK_LIBRARY = {
  g1: [
    { subject: "Tiếng Việt 1 (Tập 1 & 2)", url: "https://taphuan.nxbgd.vn/tap-huan?grade=1", note: "SGK, SGV, Tập viết, VBT mẫu" },
    { subject: "Toán 1 (Tập 1 & 2)", url: "https://taphuan.nxbgd.vn/tap-huan?grade=1", note: "Số học, hình khối, đo lường, giải toán" },
    { subject: "Tiếng Anh 1 — Global Success", url: "https://taphuan.nxbgd.vn/tap-huan?grade=1", note: "Chào hỏi, số đếm, màu sắc, đồ dùng, gia đình" }
  ],
  g3: [
    { subject: "Tiếng Việt 3 (Tập 1 & 2)", url: "https://taphuan.nxbgd.vn/tap-huan?grade=3", note: "Đọc hiểu, chính tả, từ loại, so sánh, viết đoạn" },
    { subject: "Toán 3 (Tập 1 & 2)", url: "https://taphuan.nxbgd.vn/tap-huan?grade=3", note: "Nhân chia, biểu thức, chu vi/diện tích, số đến 100.000" },
    { subject: "Tiếng Anh 3 — Global Success", url: "https://taphuan.nxbgd.vn/tap-huan?grade=3", note: "Hội thoại, sở thích, trường học, gia đình, hoạt động" }
  ]
};

window.QUICK_REMINDERS = [
  "Hết giờ xem rồi! Hai anh em đi dọn nhà và xếp đồ chơi gọn gàng nhé!",
  "Đến giờ học bài rồi con ơi! Mở sách vở và hoàn thành báo bài hôm nay nào!",
  "Nghỉ mắt 10 phút nhé! Uống nước và nhìn ra xa bảo vệ mắt nào!",
  "Sắp đến giờ ăn cơm rồi! Tắt TV ra phụ bố mẹ dọn bàn nhé!",
  "Đến giờ đi tắm và đánh răng rồi! Xong xuôi chuẩn bị đi ngủ nào!",
  "Làm xong 1 chặng bài tập Toán sẽ được mở thêm 15 phút xem TV nha!"
];

window.MISSIONS = {
  g1: {
    hk1: {
      toan: {
        title: "Toán 1 • HK1: Giải Cứu Rồng Nhí",
        week: "Tuần 1–18",
        buddy: "🐲",
        storyReward: "Rồng Nhí đã vượt qua chặng HK1 và tặng con Ngọc Lửa! Mẹo thi: Khi điền dấu < > =, hãy tính kết quả 2 bên trước rồi mới so sánh nhé!",
        questions: [
          { q: "Số nào lớn nhất trong các số sau: 4, 9, 2, 7?", speak: "Số nào lớn nhất trong các số: 4, 9, 2, 7?", visual: "4  •  9  •  2  •  7", opts: ["4", "9", "7", "2"], ans: 1, hint: "Đếm từ 1 đến 10: số 9 đứng sau cùng nên 9 lớn nhất!" },
          { q: "Tính nhẩm: 6 + 4 = ?", speak: "6 cộng 4 bằng mấy?", visual: "🍎×6  +  🍏×4", opts: ["8", "9", "10", "7"], ans: 2, hint: "6 cộng 4 bằng 10." },
          { q: "Tính nhẩm: 9 - 5 = ?", speak: "9 trừ 5 bằng mấy?", visual: "🎈×9  →  nổ 5", opts: ["3", "4", "5", "6"], ans: 1, hint: "9 trừ 5 bằng 4." },
          { q: "Điền số thích hợp vào chỗ trống:  3 + ... = 8", speak: "3 cộng mấy bằng 8?", visual: "3  +  [ ? ]  =  8", opts: ["4", "5", "6", "3"], ans: 1, hint: "Đếm thêm từ 3 đến 8: 4, 5, 6, 7, 8 → là số 5!" },
          { q: "Điền dấu thích hợp:  4 + 5  ...  10 - 2", speak: "So sánh 4 cộng 5 với 10 trừ 2.", visual: "(4 + 5)   [ ? ]   (10 - 2)", opts: ["> (Lớn hơn)", "< (Bé hơn)", "= (Bằng)"], ans: 0, hint: "4 + 5 = 9, còn 10 - 2 = 8. Vì 9 > 8 nên điền dấu >." },
          { q: "Viên xúc xắc và khối rubik có dạng hình gì?", speak: "Viên xúc xắc và khối rubik có dạng khối gì?", visual: "🎲", opts: ["Khối lập phương", "Khối hộp chữ nhật", "Hình tròn"], ans: 0, hint: "Xúc xắc có 6 mặt đều là hình vuông → Khối lập phương." },
          { q: "Hộp sữa tươi và quyển sách có dạng khối gì?", speak: "Hộp sữa tươi có dạng khối gì?", visual: "🧃", opts: ["Khối lập phương", "Khối hộp chữ nhật", "Hình tam giác"], ans: 1, hint: "Hộp sữa có các mặt hình chữ nhật → Khối hộp chữ nhật." },
          { q: "Có 5 bạn đang chơi, thêm 3 bạn chạy tới. Hỏi có tất cả mấy bạn?", speak: "Có 5 bạn đang chơi, thêm 3 bạn chạy tới. Hỏi có tất cả mấy bạn?", visual: "🧒×5  +  🧒×3", opts: ["7 bạn", "8 bạn", "9 bạn", "2 bạn"], ans: 1, hint: "Thêm vào thì làm phép cộng: 5 + 3 = 8 bạn." }
        ]
      },
      tiengviet: {
        title: "Tiếng Việt 1 • HK1: Rừng Âm Vần",
        week: "Tuần 1–18",
        buddy: "🦊",
        storyReward: "Cáo Thông Minh chúc mừng con thuộc làu quy tắc HK1! Nhớ bí kíp: 'k, gh, ngh' chỉ đi với e, ê, i thôi nha!",
        questions: [
          { q: "Chọn chữ đúng: ...on ...á", speak: "Chọn chữ đúng cho từ con cá.", visual: "🐟  ...on  ...á", opts: ["c (con cá)", "k (kon ká)"], ans: 0, hint: "Trước o, a ta dùng chữ c: con cá." },
          { q: "Từ nào viết ĐÚNG chính tả?", speak: "Từ nào viết đúng chính tả: ghế gỗ hay gế gỗ?", visual: "🪑", opts: ["gế gỗ", "ghế gỗ", "ghế gổ"], ans: 1, hint: "Trước ê dùng gh: ghế gỗ." },
          { q: "Điền âm đầu đúng: ...ô giáo", speak: "Điền chữ c hay k vào từ cô giáo?", visual: "👩‍🏫  ...ô giáo", opts: ["c (cô giáo)", "k (kô giáo)"], ans: 0, hint: "Trước ô dùng c: cô giáo." },
          { q: "Điền âm đầu đúng: con ...é", speak: "Điền ng hay ngh vào từ con nghé?", visual: "🐃  con ...é", opts: ["ng (ngé)", "ngh (nghé)"], ans: 1, hint: "Trước e dùng ngh: con nghé." },
          { q: "Chọn từ viết ĐÚNG cho hình cây tre:", speak: "Chọn từ viết đúng cho hình cây tre.", visual: "🎋", opts: ["cây che", "cây tre"], ans: 1, hint: "Cây tre viết bằng âm tr." },
          { q: "Từ nào có tiếng chứa vần 'iêu'?", speak: "Từ nào có tiếng chứa vần iêu?", visual: "🌇", opts: ["cái kẹo", "buổi chiều", "cái bàn"], ans: 1, hint: "Tiếng 'chiều' có vần iêu (ch-iêu-chiêu-huyền-chiều)." },
          { q: "Chọn từ viết đúng chính tả:", speak: "Chọn từ viết đúng: ngôi sao hay ngôi xao?", visual: "⭐", opts: ["ngôi sao", "ngôi xao"], ans: 0, hint: "'Ngôi sao' viết bằng âm s." },
          { q: "Đọc câu: 'Bé Hà rất chăm chỉ, bé tự xếp sách vở.' — Bé Hà làm gì?", speak: "Bé Hà rất chăm chỉ, bé tự xếp sách vở. Hỏi bé Hà tự làm gì?", visual: "📚", opts: ["Bé tự xếp sách vở", "Bé đi đá bóng", "Bé đi ngủ"], ans: 0, hint: "Câu văn nói: 'bé tự xếp sách vở'." }
        ]
      },
      tienganh: {
        title: "Tiếng Anh 1 • HK1: Chuyến Tàu Từ Vựng",
        week: "Unit 1–8",
        buddy: "🐼",
        storyReward: "Gấu Trúc trao Huy chương Tiếng Anh HK1! Bấm nghe mỗi ngày 5 phút sẽ phát âm cực chuẩn!",
        questions: [
          { q: "Nghe và chọn: 'Hello! I am Nam.' nghĩa là gì?", speak: "Hello! I am Nam.", speakLang: "en-US", visual: "👋", opts: ["Tạm biệt Nam.", "Xin chào! Mình là Nam.", "Cảm ơn Nam."], ans: 1, hint: "'Hello' là Xin chào, 'I am Nam' là Mình là Nam." },
          { q: "Nghe và chọn con vật: 'Cat'", speak: "Cat", speakLang: "en-US", visual: "🔊", opts: ["🐱 Con mèo", "🐶 Con chó", "🐦 Con chim"], ans: 0, hint: "'Cat' là con mèo." },
          { q: "Nghe và chọn màu sắc: 'Red'", speak: "Red", speakLang: "en-US", visual: "🎨", opts: ["🔵 Xanh dương", "🔴 Màu đỏ", "🟡 Màu vàng"], ans: 1, hint: "'Red' là màu đỏ." },
          { q: "Số 'Seven' là số mấy?", speak: "Seven", speakLang: "en-US", visual: "🔢", opts: ["5", "6", "7", "8"], ans: 2, hint: "Five (5), Six (6), Seven (7)." },
          { q: "Nghe và chọn đồ dùng: 'Book'", speak: "Book", speakLang: "en-US", visual: "🎒", opts: ["✏️ Bút chì", "📖 Quyển sách", "📏 Thước kẻ"], ans: 1, hint: "'Book' là quyển sách." },
          { q: "Nghe và chọn: 'Goodbye!' dùng khi nào?", speak: "Goodbye!", speakLang: "en-US", visual: "👋", opts: ["Khi chào tạm biệt", "Khi xin lỗi", "Khi cảm ơn"], ans: 0, hint: "'Goodbye' dùng để chào tạm biệt." }
        ]
      }
    },
    hk2: {
      toan: {
        title: "Toán 1 • HK2: Vương Quốc Số 100",
        week: "Tuần 19–35",
        buddy: "🦄",
        storyReward: "Kỳ Lân khen con làm chủ các số đến 100! Nhớ quy tắc đặt tính: thẳng hàng đơn vị với đơn vị, chục với chục nhé!",
        questions: [
          { q: "Số 'bốn mươi lăm' viết là:", speak: "Số bốn mươi lăm viết như thế nào?", visual: "4 chục • 5 đơn vị", opts: ["54", "45", "405", "14"], ans: 1, hint: "4 chục và 5 đơn vị ghép thành số 45." },
          { q: "Số 67 gồm mấy chục và mấy đơn vị?", speak: "Số 67 gồm mấy chục và mấy đơn vị?", visual: "67 = ? chục + ? đơn vị", opts: ["7 chục, 6 đơn vị", "6 chục, 7 đơn vị", "60 chục, 7 đơn vị"], ans: 1, hint: "Chữ số đứng trước là hàng chục (6), đứng sau là đơn vị (7)." },
          { q: "Tính nhẩm: 30 + 50 = ?", speak: "30 cộng 50 bằng mấy?", visual: "3 chục + 5 chục", opts: ["70", "80", "90", "60"], ans: 1, hint: "3 chục + 5 chục = 8 chục = 80." },
          { q: "Đặt tính rồi tính: 42 + 25 = ?", speak: "42 cộng 25 bằng bao nhiêu?", visual: "42 + 25 = ?", opts: ["66", "67", "77", "57"], ans: 1, hint: "2+5=7; 4+2=6 → kết quả là 67." },
          { q: "Đặt tính rồi tính: 78 - 34 = ?", speak: "78 trừ 34 bằng bao nhiêu?", visual: "78 - 34 = ?", opts: ["44", "43", "34", "54"], ans: 0, hint: "8-4=4; 7-3=4 → kết quả là 44." },
          { q: "Kim ngắn chỉ số 8, kim dài chỉ số 12. Đồng hồ chỉ mấy giờ?", speak: "Kim ngắn chỉ số 8, kim dài chỉ số 12 là mấy giờ?", visual: "🕗", opts: ["12 giờ", "8 giờ đúng", "8 giờ rưỡi", "6 giờ"], ans: 1, hint: "Khi kim dài chỉ số 12, đọc giờ đúng theo kim ngắn: 8 giờ." },
          { q: "Thứ liền sau thứ Tư là thứ mấy?", speak: "Ngày liền sau thứ Tư là thứ mấy?", visual: "Thứ Tư → [ ? ]", opts: ["Thứ Ba", "Thứ Năm", "Thứ Sáu", "Chủ nhật"], ans: 1, hint: "Thứ Hai, Ba, Tư, Năm, Sáu, Bảy, Chủ nhật." },
          { q: "Mẹ mua 16 quả cam, biếu bà 6 quả. Mẹ còn lại mấy quả cam?", speak: "Mẹ mua 16 quả cam, biếu bà 6 quả. Hỏi mẹ còn lại mấy quả?", visual: "🍊 16 - 6 = ?", opts: ["22 quả", "10 quả", "11 quả", "9 quả"], ans: 1, hint: "Biếu đi thì làm phép trừ: 16 - 6 = 10 quả." }
        ]
      },
      tiengviet: {
        title: "Tiếng Việt 1 • HK2: Khu Vườn Đọc Hiểu",
        week: "Tuần 19–35",
        buddy: "🦋",
        storyReward: "Bướm Xinh chúc mừng con đọc hiểu siêu nhanh! Khi viết câu, nhớ viết hoa chữ cái đầu và đặt dấu chấm cuối câu nha!",
        questions: [
          { q: "Câu nào viết ĐÚNG quy tắc chính tả?", speak: "Chọn câu viết đúng quy tắc chính tả.", visual: "✍️", opts: ["bạn lan rất ngoan", "Bạn Lan rất ngoan.", "bạn Lan rất ngoan?"], ans: 1, hint: "Đầu câu viết hoa, tên riêng (Lan) viết hoa, cuối câu kể có dấu chấm." },
          { q: "Điền 'c' hay 'k': '...iến càng'", speak: "Điền âm c hay k vào từ kiến càng?", visual: "🐜  ...iến càng", opts: ["k (kiến càng)", "c (ciến càng)"], ans: 0, hint: "Trước i, e, ê dùng chữ k: kiến càng." },
          { q: "Điền 'g' hay 'gh': 'con ...à mái'", speak: "Điền g hay gh vào từ con gà mái?", visual: "🐔  con ...à mái", opts: ["g (gà mái)", "gh (ghà mái)"], ans: 0, hint: "Trước a dùng chữ g đơn: gà mái." },
          { q: "Đọc đoạn: 'Sáng sớm, chim sâu hót líu lo trên cành bưởi.' — Ai hót líu lo?", speak: "Sáng sớm, chim sâu hót líu lo trên cành bưởi. Hỏi ai hót líu lo?", visual: "🐦", opts: ["Con mèo", "Chim sâu", "Cây bưởi"], ans: 1, hint: "Chủ thể hành động là 'chim sâu'." },
          { q: "Từ nào trái nghĩa với 'chăm chỉ'?", speak: "Từ nào trái nghĩa với chăm chỉ?", visual: "↔️", opts: ["lười biếng", "ngoan ngoãn", "sạch sẽ"], ans: 0, hint: "Trái nghĩa với chăm chỉ là lười biếng." },
          { q: "Chọn từ viết đúng cho đồ dùng học tập:", speak: "Chọn từ viết đúng: quyển vở hay quyển vỡ?", visual: "📓", opts: ["quyển vỡ", "quyển vở"], ans: 1, hint: "Quyển vở viết dấu hỏi." },
          { q: "Tiếng 'bướm' có thanh gì?", speak: "Tiếng bướm có dấu thanh gì?", visual: "🦋 bướm", opts: ["Thanh huyền", "Thanh sắc", "Thanh ngã"], ans: 1, hint: "Tiếng 'bướm' có dấu sắc (´)." }
        ]
      },
      tienganh: {
        title: "Tiếng Anh 1 • HK2: Picnic Cùng Bạn",
        week: "Unit 9–16",
        buddy: "🐸",
        storyReward: "Ếch Xanh tặng con huy hiệu Explorer! Đọc to mỗi câu 2 lần để nhớ lâu nhé!",
        questions: [
          { q: "Từ 'Apple' có nghĩa là gì?", speak: "Apple", speakLang: "en-US", visual: "🍎", opts: ["Quả chuối", "Quả táo", "Quả cam"], ans: 1, hint: "'Apple' là quả táo." },
          { q: "Nghe và chọn bộ phận cơ thể: 'Eyes'", speak: "Eyes", speakLang: "en-US", visual: "👀", opts: ["Đôi mắt", "Cái mũi", "Đôi tai"], ans: 0, hint: "'Eyes' là đôi mắt." },
          { q: "Mẫu câu 'I like milk.' nghĩa là gì?", speak: "I like milk.", speakLang: "en-US", visual: "🥛", opts: ["Mình thích bánh.", "Mình thích sữa.", "Mình uống nước."], ans: 1, hint: "'like' là thích, 'milk' là sữa." },
          { q: "Từ 'Mother' nghĩa là ai trong gia đình?", speak: "Mother", speakLang: "en-US", visual: "👩", opts: ["Bố", "Mẹ", "Bà"], ans: 1, hint: "'Mother' là Mẹ." },
          { q: "Chọn từ đúng cho con vịt:", speak: "Duck", speakLang: "en-US", visual: "🦆", opts: ["Dog", "Duck", "Fish"], ans: 1, hint: "'Duck' là con vịt." },
          { q: "Câu 'Let's run!' nghĩa là gì?", speak: "Let's run!", speakLang: "en-US", visual: "🏃", opts: ["Hãy chạy nào!", "Hãy ngủ nào!", "Hãy ngồi xuống!"], ans: 0, hint: "'run' là chạy." }
        ]
      }
    }
  },
  g3: {
    hk1: {
      toan: {
        title: "Toán 3 • HK1: Đấu Trường Nhân Chia",
        week: "Tuần 1–18",
        buddy: "🤖",
        storyReward: "Robot Siêu Trí Tuệ đã mở khóa Huy chương Vàng Toán HK1! Nhớ kiểm tra kỹ đơn vị đo (cm, m, kg, g) khi làm bài thi nhé!",
        questions: [
          { q: "Phản xạ nhanh: 7 × 8 = ?", speak: "7 nhân 8 bằng bao nhiêu?", visual: "⚡ 7 × 8", opts: ["54", "56", "58", "63"], ans: 1, hint: "7 × 8 = 56." },
          { q: "Phép chia có dư: 45 : 7 được thương và số dư là:", speak: "45 chia 7 bằng mấy dư mấy?", visual: "45 ÷ 7 = ?", opts: ["Thương 6, dư 3", "Thương 6, dư 2", "Thương 5, dư 10"], ans: 0, hint: "7 × 6 = 42, 45 - 42 = 3. Vậy thương 6, dư 3." },
          { q: "Tìm thành phần chưa biết: ? : 6 = 14", speak: "Tìm số bị chia biết số đó chia 6 bằng 14.", visual: "[ ? ] ÷ 6 = 14", opts: ["20", "74", "84", "94"], ans: 2, hint: "Số bị chia = Thương × Số chia = 14 × 6 = 84." },
          { q: "Tính giá trị biểu thức: 24 + 16 × 3", speak: "Tính giá trị biểu thức 24 cộng 16 nhân 3.", visual: "24 + 16 × 3 = ?", opts: ["120", "72", "62", "82"], ans: 1, hint: "Nhân chia trước: 16 × 3 = 48, rồi 24 + 48 = 72." },
          { q: "Tính giá trị biểu thức có ngoặc: (35 + 15) : 5", speak: "Tính 35 cộng 15 trong ngoặc rồi chia 5.", visual: "(35 + 15) ÷ 5 = ?", opts: ["38", "10", "5", "15"], ans: 1, hint: "Trong ngoặc trước: 35 + 15 = 50, rồi 50 : 5 = 10." },
          { q: "Đổi đơn vị: 1 kg 250 g = ... g", speak: "1 ki-lô-gam 250 gam bằng bao nhiêu gam?", visual: "⚖️ 1 kg 250 g = ? g", opts: ["125 g", "1025 g", "1250 g", "12500 g"], ans: 2, hint: "1 kg = 1000 g. Vậy 1000 + 250 = 1250 g." },
          { q: "Hình chữ nhật dài 12 cm, rộng 8 cm. Chu vi là:", speak: "Tính chu vi hình chữ nhật dài 12 cm, rộng 8 cm.", visual: "▭  12 cm × 8 cm", opts: ["20 cm", "40 cm", "96 cm", "32 cm"], ans: 1, hint: "Chu vi = (Dài + Rộng) × 2 = (12 + 8) × 2 = 40 cm." },
          { q: "Một hình vuông có cạnh 9 cm. Chu vi hình vuông đó là:", speak: "Tính chu vi hình vuông có cạnh 9 cm.", visual: "⬜ Cạnh 9 cm", opts: ["18 cm", "36 cm", "81 cm", "27 cm"], ans: 1, hint: "Chu vi hình vuông = Cạnh × 4 = 9 × 4 = 36 cm." },
          { q: "Lan có 25 quyển vở, Minh có số vở gấp 3 lần Lan. Cả hai bạn có tất cả:", speak: "Lan có 25 quyển vở, Minh gấp 3 lần Lan. Hỏi cả hai có bao nhiêu quyển vở?", visual: "📚 Giải toán 2 bước", opts: ["75 quyển", "100 quyển", "50 quyển"], ans: 1, hint: "Bước 1: Minh có 25×3=75. Bước 2: Cả hai có 25+75=100 quyển." }
        ]
      },
      tiengviet: {
        title: "Tiếng Việt 3 • HK1: Thợ Săn Chính Tả",
        week: "Tuần 1–18",
        buddy: "🦉",
        storyReward: "Cú Mèo Tinh Mắt trao Huy chương Tiếng Việt HK1! Khi viết đoạn văn, nhớ lùi đầu dòng và viết đủ Mở - Thân - Kết nhé!",
        questions: [
          { q: "Câu nào viết ĐÚNG chính tả hoàn toàn?", speak: "Chọn câu viết đúng chính tả hoàn toàn.", visual: "🐛 Bắt sâu chính tả", opts: ["Sương sớm long lanh trên lá.", "Xương sớm long lanh trên lá.", "Sương sớm nong nanh trên lá."], ans: 0, hint: "'Sương sớm' viết âm s và 'long lanh' viết âm l." },
          { q: "Chọn từ viết đúng để điền: 'Trời mưa ...'", speak: "Chọn từ viết đúng: rả rích hay dả dích?", visual: "🌧️", opts: ["rả rích", "dả dích", "giả gích"], ans: 0, hint: "Tiếng mưa rơi đều là 'rả rích'." },
          { q: "Trong câu 'Chú mèo mướp đang nằm sưởi nắng', từ chỉ HOẠT ĐỘNG là:", speak: "Tìm từ chỉ hoạt động trong câu Chú mèo mướp đang nằm sưởi nắng.", visual: "🐱☀️", opts: ["mèo mướp", "nằm sưởi nắng", "chú mèo"], ans: 1, hint: "'nằm sưởi nắng' là từ chỉ hoạt động." },
          { q: "Nhóm từ nào toàn là TỪ CHỈ ĐẶC ĐIỂM?", speak: "Nhóm từ nào toàn là từ chỉ đặc điểm?", visual: "✨", opts: ["chạy, nhảy, hát", "xanh biếc, tròn xoe, chăm chỉ", "bàn ghế, thước kẻ, bút"], ans: 1, hint: "Xanh biếc, tròn xoe, chăm chỉ đều là từ chỉ đặc điểm." },
          { q: "Câu nào có biện pháp SO SÁNH?", speak: "Câu nào có biện pháp so sánh?", visual: "🌕", opts: ["Mặt trăng tròn như chiếc đĩa bạc.", "Đêm nay trăng rất sáng.", "Trăng tỏa ánh sáng xuống sân."], ans: 0, hint: "Có từ so sánh 'như' nối 'mặt trăng' với 'chiếc đĩa bạc'." },
          { q: "Trong câu so sánh 'Tiếng suối trong như tiếng hát xa', hai sự vật được so sánh là:", speak: "Trong câu Tiếng suối trong như tiếng hát xa, những gì được so sánh với nhau?", visual: "🏞️", opts: ["Tiếng suối và tiếng hát xa", "Suối và xa", "Trong và hát"], ans: 0, hint: "Tiếng suối được ví von với tiếng hát xa qua từ 'như'." },
          { q: "Cuối câu cảm: 'Ôi, bông hoa hồng đẹp quá!' dùng dấu gì?", speak: "Cuối câu Ôi bông hoa hồng đẹp quá dùng dấu câu gì?", visual: "🌹", opts: ["Dấu chấm (.)", "Dấu chấm hỏi (?)", "Dấu chấm than (!)"], ans: 2, hint: "Câu bộc lộ cảm xúc dùng dấu chấm than (!)." },
          { q: "Câu 'Bạn có thích đọc truyện tranh không?' thuộc kiểu câu nào?", speak: "Câu Bạn có thích đọc truyện tranh không thuộc kiểu câu nào?", visual: "❓", opts: ["Câu kể", "Câu hỏi", "Câu cảm"], ans: 1, hint: "Có từ nghi vấn 'có... không' và dấu '?' → Câu hỏi." }
        ]
      },
      tienganh: {
        title: "Tiếng Anh 3 • HK1: Phi Hành Gia",
        week: "Unit 1–10",
        buddy: "🚀",
        storyReward: "Tàu vũ trụ đã vượt qua HK1 Tiếng Anh Lớp 3! Ôn kỹ mẫu câu 'What is your...?' và 'Is this your...?' nhé!",
        questions: [
          { q: "Khi bạn hỏi: 'How are you?' — Em trả lời thế nào?", speak: "How are you?", speakLang: "en-US", visual: "👋", opts: ["I'm nine.", "Fine, thank you.", "My name is Linh."], ans: 1, hint: "'How are you?' → 'Fine, thank you.'" },
          { q: "Bạn hỏi: 'What is your hobby?' — Em đáp:", speak: "What is your hobby?", speakLang: "en-US", visual: "💬", opts: ["I'm nine years old.", "I like swimming.", "Nice to meet you."], ans: 1, hint: "'Hobby' là sở thích → I like swimming." },
          { q: "Điền từ đúng: 'Is this your ...?' (cái thước kẻ)", speak: "Is this your ruler?", speakLang: "en-US", visual: "📏", opts: ["pencil", "rubber", "ruler", "notebook"], ans: 2, hint: "Thước kẻ là 'ruler'." },
          { q: "Khi cô giáo nói 'Open your book, please!', em làm gì?", speak: "Open your book, please!", speakLang: "en-US", visual: "📖", opts: ["Đóng sách lại", "Mở sách ra", "Đứng lên"], ans: 1, hint: "'Open your book' là Mở sách ra." },
          { q: "Bạn hỏi: 'Who's that?' — Em chỉ vào anh trai mình:", speak: "Who's that?", speakLang: "en-US", visual: "👦", opts: ["It's my brother.", "It's a ruler.", "I'm fine."], ans: 0, hint: "Anh/em trai là 'brother'." },
          { q: "Nghĩa của 'Living room' là gì?", speak: "Living room", speakLang: "en-US", visual: "🛋️", opts: ["Phòng ngủ", "Phòng khách", "Nhà bếp"], ans: 1, hint: "'Living room' là phòng khách." },
          { q: "Sắp xếp thành câu đúng: 'from / am / I / Vietnam'", speak: "I am from Vietnam", speakLang: "en-US", visual: "🇻🇳", opts: ["I am from Vietnam.", "From Vietnam I am.", "Vietnam am I from."], ans: 0, hint: "I am from Vietnam." }
        ]
      }
    },
    hk2: {
      toan: {
        title: "Toán 3 • HK2: Chinh Phục 100.000",
        week: "Tuần 19–35",
        buddy: "🧠",
        storyReward: "Xuất sắc! Con đã nắm chắc diện tích, chữ số La Mã và số đến 100.000 của HK2!",
        questions: [
          { q: "Chữ số La Mã 'IX' biểu thị số mấy?", speak: "Chữ số La Mã I X là số mấy?", visual: "IX = ?", opts: ["11", "9", "4", "6"], ans: 1, hint: "I đứng trước X nghĩa là 10 - 1 = 9." },
          { q: "Diện tích hình chữ nhật dài 9 cm, rộng 6 cm là:", speak: "Tính diện tích hình chữ nhật dài 9 cm, rộng 6 cm.", visual: "▭ 9 cm × 6 cm", opts: ["30 cm²", "54 cm²", "15 cm²", "45 cm²"], ans: 1, hint: "Diện tích = Dài × Rộng = 9 × 6 = 54 cm²." },
          { q: "Diện tích hình vuông có cạnh 7 cm là:", speak: "Tính diện tích hình vuông cạnh 7 cm.", visual: "⬜ cạnh 7 cm", opts: ["28 cm²", "49 cm²", "14 cm²", "42 cm²"], ans: 1, hint: "Diện tích hình vuông = Cạnh × Cạnh = 7 × 7 = 49 cm²." },
          { q: "Làm tròn số 4.760 đến hàng nghìn:", speak: "Làm tròn số 4760 đến hàng nghìn.", visual: "4.760 → ?", opts: ["4.000", "4.800", "5.000", "4.700"], ans: 2, hint: "Chữ số hàng trăm là 7 (≥5) nên làm tròn lên thành 5.000." },
          { q: "Tính: 12.000 + 3.500 = ?", speak: "12000 cộng 3500 bằng bao nhiêu?", visual: "12.000 + 3.500", opts: ["15.500", "16.500", "14.500", "15.000"], ans: 0, hint: "12 nghìn + 3 nghìn 500 = 15.500." },
          { q: "1 giờ 20 phút bằng bao nhiêu phút?", speak: "1 giờ 20 phút bằng bao nhiêu phút?", visual: "⏱️ 1h 20p = ? p", opts: ["70 phút", "80 phút", "120 phút", "90 phút"], ans: 1, hint: "1 giờ = 60 phút. 60 + 20 = 80 phút." },
          { q: "Một cửa hàng có 2.400 quyển vở, đã bán 1/3 số vở. Đã bán bao nhiêu quyển?", speak: "2400 quyển vở, đã bán một phần ba. Hỏi đã bán bao nhiêu?", visual: "2.400 : 3 = ?", opts: ["600 quyển", "800 quyển", "1.200 quyển", "900 quyển"], ans: 1, hint: "2.400 : 3 = 800 quyển." }
        ]
      },
      tiengviet: {
        title: "Tiếng Việt 3 • HK2: Bậc Thầy Ngôn Ngữ",
        week: "Tuần 19–35",
        buddy: "🦅",
        storyReward: "Đại Bàng gửi Huy hiệu Văn Học HK2! Nhớ phân biệt câu hỏi, câu kể, câu khiến và câu cảm nha!",
        questions: [
          { q: "Câu 'Em hãy giữ gìn vệ sinh lớp học thật sạch nhé!' thuộc kiểu câu nào?", speak: "Câu Em hãy giữ gìn vệ sinh lớp học thật sạch nhé thuộc kiểu câu nào?", visual: "🧹", opts: ["Câu hỏi", "Câu khiến", "Câu cảm"], ans: 1, hint: "Có từ 'hãy', 'nhé' dùng để khuyên bảo, yêu cầu → Câu khiến." },
          { q: "Câu 'Bầu trời xanh cao vời vợi, mấy đám mây trắng đang trôi' có mấy từ chỉ đặc điểm?", speak: "Tìm từ chỉ đặc điểm trong câu Bầu trời xanh cao vời vợi, mấy đám mây trắng đang trôi.", visual: "☁️", opts: ["'xanh, cao vời vợi, trắng'", "'trôi, mây, trời'", "'bầu trời, đang'"], ans: 0, hint: "Từ chỉ đặc điểm miêu tả màu sắc, hình dáng: xanh, cao vời vợi, trắng." },
          { q: "Chọn từ có nghĩa giống với 'dũng cảm':", speak: "Từ nào đồng nghĩa với dũng cảm?", visual: "🛡️", opts: ["nhút nhát", "gan dạ", "chậm chạp"], ans: 1, hint: "Dũng cảm = gan dạ, can đảm." },
          { q: "Dấu hai chấm (:) trong câu 'Lan nói: \"Mình thích đọc sách.\"' dùng để:", speak: "Dấu hai chấm trước lời nhân vật dùng để làm gì?", visual: ": \"...\"", opts: ["Báo hiệu lời nói của nhân vật", "Kết thúc câu", "Hỏi ý kiến"], ans: 0, hint: "Dấu hai chấm báo hiệu bộ phận đứng sau là lời nói trực tiếp." },
          { q: "Câu nào sử dụng biện pháp NHÂN HÓA?", speak: "Chọn câu sử dụng biện pháp nhân hóa.", visual: "🌻", opts: ["Chị gió thì thầm cùng hàng cây.", "Cơn gió thổi rất mạnh.", "Hàng cây có nhiều lá xanh."], ans: 0, hint: "Gọi gió là 'chị' và tả hành động 'thì thầm' như con người → nhân hóa." },
          { q: "Từ nào viết ĐÚNG chính tả?", speak: "Chọn từ đúng chính tả: chao đổi hay trao đổi?", visual: "🔄", opts: ["chao đổi", "trao đổi"], ans: 1, hint: "'Trao đổi' viết âm tr." }
        ]
      },
      tienganh: {
        title: "Tiếng Anh 3 • HK2: Thế Giới Quanh Em",
        week: "Unit 11–20",
        buddy: "🐬",
        storyReward: "Cá Heo trao cúp Tiếng Anh HK2! Mỗi tối đọc lại 5 từ vựng là lên lớp 4 cực nhẹ nhàng!",
        questions: [
          { q: "Câu 'How many dogs do you have?' hỏi về điều gì?", speak: "How many dogs do you have?", speakLang: "en-US", visual: "🐶", opts: ["Bạn thích chó không?", "Bạn có mấy con chó?", "Con chó ở đâu?"], ans: 1, hint: "'How many' dùng để hỏi số lượng." },
          { q: "Bạn hỏi: 'What are you doing?' — Em đang đọc sách:", speak: "What are you doing?", speakLang: "en-US", visual: "📖", opts: ["I'm reading a book.", "I read every day.", "It's a book."], ans: 0, hint: "Diễn tả hành động đang xảy ra dùng 'I'm + V-ing'." },
          { q: "Nghĩa của từ 'Weather' là:", speak: "Weather", speakLang: "en-US", visual: "🌤️", opts: ["Mùa", "Thời tiết", "Bữa ăn"], ans: 1, hint: "'Weather' là thời tiết." },
          { q: "Bạn hỏi: 'Where's the zoo?' — Nó ở kia:", speak: "Where's the zoo?", speakLang: "en-US", visual: "🦁", opts: ["It's sunny.", "It's over there.", "I'm eight."], ans: 1, hint: "'Where' hỏi địa điểm → 'It's over there.'" },
          { q: "Từ 'Parrot' là con vật nào?", speak: "Parrot", speakLang: "en-US", visual: "🦜", opts: ["Con vẹt", "Con thỏ", "Con cá vàng"], ans: 0, hint: "'Parrot' là con vẹt." },
          { q: "Câu 'Would you like some juice?' nghĩa là:", speak: "Would you like some juice?", speakLang: "en-US", visual: "🧃", opts: ["Bạn có muốn uống chút nước ép không?", "Bạn mua nước ép ở đâu?", "Đây là nước lọc."], ans: 0, hint: "'Would you like...?' là câu mời lịch sự." }
        ]
      }
    }
  }
};

window.PAPER_TASKS = {
  g1: {
    hk1: [
      "Toán HK1: Viết phép tính và kết quả ra vở: 4 + 6; 10 - 3; 5 + 4; 9 - 2.",
      "Tiếng Việt HK1: Bố/mẹ đọc, con nghe-viết 5 từ: ghế gỗ, con nghé, ngôi sao, cây tre, buổi chiều.",
      "Tiếng Anh HK1: Đọc to 5 từ vựng màu sắc & đồ dùng học tập."
    ],
    hk2: [
      "Toán HK2: Đặt tính thẳng cột rồi tính: 42 + 25; 63 + 14; 78 - 34; 95 - 50.",
      "Tiếng Việt HK2: Viết 2 câu kể về việc em tự làm ở nhà (nhớ viết hoa đầu câu, dấu chấm cuối câu).",
      "Tiếng Anh HK2: Nói 3 câu 'I like ...' với món ăn/trái cây em thích."
    ]
  },
  g3: {
    hk1: [
      "Toán HK1: Đặt tính rồi tính: 124 × 3; 205 × 4; 84 : 4; 67 : 5. Giải 1 bài toán 2 bước (đủ Tóm tắt, Bài giải, Đáp số).",
      "Tiếng Việt HK1: Viết đoạn văn 5–7 câu kể về một người bạn (có ít nhất 1 câu so sánh).",
      "Tiếng Anh HK1: Viết 4 câu giới thiệu bản thân và sở thích."
    ],
    hk2: [
      "Toán HK2: Tính chu vi & diện tích hình chữ nhật dài 14 cm, rộng 6 cm. Đổi 3 giờ 15 phút = ... phút.",
      "Tiếng Việt HK2: Viết 1 đoạn văn 6–8 câu tả cảnh buổi sáng (có 1 câu nhân hóa và 1 câu cảm).",
      "Tiếng Anh HK2: Viết 3 câu tả thời tiết hôm nay và việc em đang làm."
    ]
  }
};

// Mẫu Bánh/Sơ đồ tư duy có sẵn để bé & bố mẹ xem ngay (kể cả khi chưa gắn API Gemini)
window.SAMPLE_MINDMAPS = [
  {
    id: "mm-g1-toan-hk1",
    grade: "g1",
    subject: "toan",
    title: "Bánh Tư Duy: Quy Tắc Toán 1 HK1",
    center: "Toán Lớp 1\nHK1",
    branches: [
      { label: "So sánh < > =", color: "#0D7A67", summary: "Tính phép tính trước rồi mới điền dấu.", example: "4+5=9 > 10-2=8" },
      { label: "Phép cộng", color: "#D9820B", summary: "Thêm vào, tất cả → dùng dấu cộng (+).", example: "6 + 4 = 10" },
      { label: "Phép trừ", color: "#C92A2A", summary: "Bớt đi, còn lại, cho đi → dùng dấu trừ (-).", example: "9 - 5 = 4" },
      { label: "Hình khối", color: "#1D6FA5", summary: "6 mặt vuông = Lập phương; mặt chữ nhật = Hộp chữ nhật.", example: "Xúc xắc / Hộp sữa" }
    ],
    questions: [
      { q: "Khi gặp bài '4 + 5 ... 10 - 2', con cần làm bước nào trước?", opts: ["Điền bừa dấu =", "Tính kết quả 2 bên trước", "Cộng cả 4 số lại"], ans: 1, hint: "Tính 4+5=9 và 10-2=8 rồi mới so sánh 9 > 8." },
      { q: "Từ khóa 'còn lại' thường gợi ý phép tính gì?", opts: ["Phép cộng (+)", "Phép trừ (-)", "Không làm phép tính"], ans: 1, hint: "Bớt đi / còn lại → làm phép trừ." }
    ]
  },
  {
    id: "mm-g3-tv-hk1",
    grade: "g3",
    subject: "tiengviet",
    title: "Bánh Tư Duy: Từ Loại & Câu So Sánh",
    center: "Tiếng Việt 3\nTrọng tâm",
    branches: [
      { label: "Từ chỉ sự vật", color: "#0D7A67", summary: "Tên người, con vật, cây cối, đồ vật.", example: "mèo mướp, thước kẻ" },
      { label: "Từ chỉ hoạt động", color: "#1D6FA5", summary: "Việc làm, chuyển động của người/vật.", example: "chạy, đọc sách, sưởi nắng" },
      { label: "Từ chỉ đặc điểm", color: "#D9820B", summary: "Màu sắc, hình dáng, tính nết.", example: "xanh biếc, chăm chỉ" },
      { label: "Câu so sánh", color: "#9C36B5", summary: "Nối 2 sự vật giống nhau bằng từ 'như', 'là'.", example: "Trăng tròn như đĩa bạc." }
    ],
    questions: [
      { q: "Trong nhóm sau, nhóm nào là TỪ CHỈ HOẠT ĐỘNG?", opts: ["xanh biếc, tròn xoe", "chạy, nhảy, đọc sách", "bàn ghế, bút chì"], ans: 1, hint: "Chạy, nhảy, đọc sách là hành động." },
      { q: "Dấu hiệu dễ nhận biết câu SO SÁNH nhất là:", opts: ["Có dấu chấm hỏi (?)", "Có từ 'như' hoặc 'là' nối 2 sự vật", "Có từ 'hãy'"], ans: 1, hint: "Ví dụ: Mặt trăng tròn như chiếc đĩa bạc." }
    ]
  }
];

window.DEFAULT_SCHEDULES = {
  g1: [
    { id: "s1", time: "18:30", title: "Ăn cơm & phụ bố mẹ dọn bàn", days: [1,2,3,4,5,6,7], autoLock: false },
    { id: "s2", time: "19:30", title: "Học bài Tiếng Việt & Toán 1", days: [1,2,3,4,5], autoLock: true },
    { id: "s3", time: "20:30", title: "Đổi Xu xem TV/iPad (tối đa 30p)", days: [1,2,3,4,5], autoLock: false },
    { id: "s4", time: "21:15", title: "Đánh răng, dọn đồ chơi & đi ngủ", days: [1,2,3,4,5,6,7], autoLock: true }
  ],
  g3: [
    { id: "s5", time: "19:00", title: "Làm báo bài cô dặn & Toán 3", days: [1,2,3,4,5], autoLock: true },
    { id: "s6", time: "20:00", title: "Luyện nghe/nói Tiếng Anh 3", days: [2,4,6], autoLock: true },
    { id: "s7", time: "20:30", title: "Đổi Xu xem TV/iPad (nếu xong bài)", days: [1,2,3,4,5], autoLock: false },
    { id: "s8", time: "21:30", title: "Tắt TV & chuẩn bị sách vở mai đi học", days: [1,2,3,4,5,6,7], autoLock: true }
  ]
};
