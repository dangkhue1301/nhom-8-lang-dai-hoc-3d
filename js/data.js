export const STAGES = {
  1: {
    id: 1,
    key: 'bao-cap',
    badge: 'CHẶNG 1 / 3 · KẾ HOẠCH HÓA TẬP TRUNG',
    title: 'Bao cấp & Tem phiếu Làng Đại Học',
    subtitle:
      'Chỉ **KTX cũ & Căng tin Quốc doanh** mở theo chỉ tiêu Nhà nước ấn định; 4 khu đất còn lại **cấm tư nhân kinh doanh**.',
    objective:
      'Bấm **[🎟️ Phát phiếu cơm]** phục vụ dòng SV xếp hàng — trải nghiệm vì sao cơ chế **kế hoạch hóa tập trung** bị **tắc nghẽn**!',
    takeawayBadge: '5.1.2 · Tính tất yếu (Ý 1: Quy luật khách quan)',
    takeawayTitle: 'Cơ chế kế hoạch hóa tập trung không theo kịp nhu cầu trao đổi!',
    takeawayBody:
      'Phân công lao động & nhiều chủ thể độc lập tạo nhu cầu trao đổi; **xin – cho, giao chỉ tiêu** gây tắc nghẽn → **tất yếu Đổi mới 1986 (Đại hội VI)** chuyển sang **cơ chế thị trường**.',
    nextButton: 'Đổi mới · Sang Chặng 2 →'
  },
  2: {
    id: 2,
    key: 'tha-noi',
    badge: 'CHẶNG 2 / 3 · THỊ TRƯỜNG THẢ NỔI',
    title: 'Cạnh tranh tự do (Nhà nước đứng ngoài)',
    subtitle:
      '**Mở cửa thị trường!** Giá cả, cung cầu và cạnh tranh thúc đẩy nhà trọ, quán ăn, việc làm bứt tốc cực nhanh.',
    objective:
      'Quan sát **3 diễn biến tự phát** (11s/nhịp hoặc bấm **⏸ Tạm dừng / ⏭ Tiếp**) và chạm thử 1 khu nhà xem có điều tiết được khuyết tật thị trường không!',
    takeawayBadge: '5.1.2 · Tính tất yếu (Ý 2: Ưu thế & Khuyết tật KTTT)',
    takeawayTitle: 'Phát huy ưu thế tăng trưởng — nhưng bộc lộ khuyết tật & giới hạn!',
    takeawayBody:
      '**Giá cả – cạnh tranh** giúp sản xuất năng động (**ưu thế KTTT**), nhưng thiếu **Nhà nước quản lý** sẽ sinh **độc quyền, ô nhiễm, mâu thuẫn lợi ích & phân hóa giàu nghèo**.',
    nextButton: 'Bắt đầu Chặng 3 · Quy hoạch XHCN →'
  },
  3: {
    id: 3,
    key: 'xhcn',
    badge: 'CHẶNG 3 / 3 · KTTT ĐỊNH HƯỚNG XHCN',
    title: 'Quy hoạch Làng ĐH Thủ Đức 3D',
    subtitle:
      'Vận hành đồng bộ **quy luật thị trường**, kết hợp **Nhà nước pháp quyền XHCN quản lý** trên **6 khu đất** gắn **việc làm, giáo dục, y tế & công bằng xã hội**.',
    objective:
      'Chọn chính sách cho từng khu trong phạm vi ngân sách. Hãy dự đoán tác động, xác nhận rồi đối chiếu kết quả với lập luận của bạn.',
    takeawayBadge: '5.1.2 (Ý 3) & 5.1.3 · Năm đặc trưng KTTT ĐH XHCN',
    takeawayTitle: 'Tổng kết Làng Đại Học 3D',
    takeawayBody:
      'Đối chiếu biểu đồ **3 thời kỳ** và bấm vào **5 đặc trưng (5.1.3)** để camera bay tới công trình tương ứng.',
    nextButton: 'Xem Tổng kết Chương 5 →'
  }
};

export const STAGE2_WAVES = [
  {
    step: 1,
    title: 'Diễn biến 1/3 · Cò trọ thổi giá phòng gấp 3 lần!',
    detail: 'Không có KTX công giữ giá trần — cò trọ thổi phòng 1,5tr lên gấp 3, tập đoàn lớn độc quyền việc làm.'
  },
  {
    step: 2,
    title: 'Diễn biến 2/3 · Kẹt xe giờ cao điểm & Quán xá mất vệ sinh!',
    detail: 'Bãi xe tự phát hét giá 5k → 50k/lượt, quán cơm vỉa hè bỏ chuẩn ATTP, khói bụi và ùn tắc khắp Đại Lộ Sinh Viên.'
  },
  {
    step: 3,
    title: 'Diễn biến 3/3 · Chỉ phục vụ VIP, bỏ rơi sinh viên khó khăn!',
    detail: 'Quán cafe học bài tăng 25k → 90k/ly, phòng khám đội viện phí, học bổng bị cắt — khoảng cách giàu nghèo nới rộng!'
  }
];

export const STAGE2_LOT_PROGRESSION = {
  housing: {
    wave: 1,
    earlyPin: 'Trọ SV 1,5tr',
    latePin: 'Trọ Giá x3',
    earlySign: { text: 'PHÒNG TRỌ SV · 1,5TR/TH', bg: '#1e3a5f', fg: '#f8fafc', border: '#f59e0b' },
    lateSign: { text: 'TRỌ VIP · GIÁ x3', bg: '#9f1239', fg: '#ffffff', border: '#fb7185' }
  },
  jobs: {
    wave: 1,
    earlyPin: 'Việc Làm Tư',
    latePin: 'Tập Đoàn Độc Quyền',
    earlySign: { text: 'VIỆC LÀM SINH VIÊN', bg: '#1e3a5f', fg: '#f8fafc', border: '#f59e0b' },
    lateSign: { text: 'TẬP ĐOÀN ĐỘC QUYỀN', bg: '#0f172a', fg: '#fda4af', border: '#f43f5e' }
  },
  transit: {
    wave: 2,
    earlyPin: 'Bãi Xe 5k',
    latePin: 'Bãi Xe 50k',
    earlySign: { text: 'GIỮ XE SV · 5K/LƯỢT', bg: '#1e3a5f', fg: '#fef08a', border: '#f59e0b' },
    lateSign: { text: 'GIỮ XE TƯ · 50K/LƯỢT', bg: '#881337', fg: '#fef08a', border: '#fb7185' }
  },
  food: {
    wave: 2,
    earlyPin: 'Quán Cơm 25k',
    latePin: 'Quán Mất ATTP',
    earlySign: { text: 'CƠM BÌNH DÂN · 25K', bg: '#78350f', fg: '#fef3c7', border: '#f59e0b' },
    lateSign: { text: 'QUÁN TỰ PHÁT · MẤT ATTP', bg: '#9f1239', fg: '#fecdd3', border: '#f43f5e' }
  },
  study: {
    wave: 3,
    earlyPin: 'Cafe Học 25k',
    latePin: 'Cafe VIP 90k',
    earlySign: { text: 'CAFE SINH VIÊN · 25K/LY', bg: '#78350f', fg: '#fef3c7', border: '#f59e0b' },
    lateSign: { text: 'CAFE VIP · 90K/LY', bg: '#451a03', fg: '#fde047', border: '#f59e0b' }
  },
  welfare: {
    wave: 3,
    earlyPin: 'Phòng Khám Tư',
    latePin: 'Viện Phí Cao',
    earlySign: { text: 'PHÒNG KHÁM TƯ NHÂN', bg: '#1e3a5f', fg: '#f8fafc', border: '#f59e0b' },
    lateSign: { text: 'VIỆN PHÍ TƯ · CẮT HỌC BỔNG', bg: '#9f1239', fg: '#ffffff', border: '#fb7185' }
  }
};

export const LOTS = [
  {
    id: 'housing',
    name: 'KTX Khu A & Phố Trọ Tạ Quang Bửu',
    shortName: 'KTX & Trọ',
    icon: '🏠',
    pos: { x: -13.0, z: -8.0 },
    characteristicId: 'so-huu',
    baocapState: 'baocap',
    marketState: 'private',
    choices: {
      private: {
        id: 'private',
        badge: 'Tư nhân thả nổi',
        label: 'Phát triển nhà trọ tư nhân',
        policy: 'Để khu vực tư nhân quyết định việc đầu tư, loại phòng và giá thuê.',
        explanation: 'Việc giao đất tạo khoản thu cho quỹ và huy động vốn xây nhà trọ. Khi nguồn cung ít hoặc tập trung vào vài chủ trọ, quyền tự định giá khiến sinh viên khó tìm chỗ ở vừa túi tiền. Đây là sự đánh đổi giữa động lực thị trường và tiếp cận nhà ở trong mục 5.1.2.',
        cost: -15,
        economy: 10,
        studentLife: -12,
        desc: 'Thu ngay +15tr, Kinh tế +10, nhưng cò trọ thổi giá x3 làm sinh viên chật vật (-12 Đời sống).'
      },
      state: {
        id: 'state',
        badge: 'Bao cấp toàn phần',
        label: 'KTX miễn phí toàn phần',
        policy: 'Dùng ngân sách để cung cấp chỗ ở miễn phí cho sinh viên.',
        explanation: 'Bỏ tiền thuê giúp sinh viên giảm chi phí, song quỹ phải trả cả xây dựng lẫn vận hành. Khi số chỗ được phân theo chỉ tiêu, nhu cầu tăng có thể tạo hàng chờ và thiếu nguồn bảo trì. Mục 5.1.2 giải thích giới hạn của cơ chế phân bổ tập trung.',
        cost: 42,
        economy: -4,
        studentLife: 10,
        desc: 'Tốn 42tr ngân sách, Đời sống +10 nhưng dễ thiếu vốn bảo trì và cứng nhắc (-4 Kinh tế).'
      },
      xhcn: {
        id: 'xhcn',
        badge: 'Định hướng XHCN',
        label: 'KTX công kết hợp nhà trọ tư nhân',
        policy: 'Đầu tư KTX công, duy trì hoạt động kinh doanh nhà trọ tư nhân và công khai thông tin thị trường.',
        explanation: 'KTX công tạo thêm lựa chọn và một mức giá tham chiếu, còn nhà trọ tư nhân bổ sung nguồn cung. Quỹ phải chi trước và cần cập nhật thông tin giá, số phòng để người thuê so sánh được. Đây là ví dụ về nhiều hình thức sở hữu cùng tham gia trong mục 5.1.3.',
        cost: 18,
        economy: 8,
        studentLife: 15,
        unlocks: ['so-huu'],
        desc: 'KTX công giữ giá trần hợp lý, trọ tư nhân cạnh tranh sòng phẳng (+8 Kinh tế, +15 Đời sống).',
        insight:
          'Đặc trưng 2 (Sở hữu): Kinh tế nhà nước (KTX công) giữ vai trò chủ đạo cùng kinh tế tư nhân hợp tác – cạnh tranh!',
        limitTag: '⚖️ Hóa giải giới hạn CNTB: Độc chiếm TLSX'
      }
    }
  },
  {
    id: 'food',
    name: 'Chợ Đêm & Phố Ẩm Thực Làng ĐH',
    shortName: 'Chợ Đêm Ẩm Thực',
    icon: '🍜',
    pos: { x: 13.0, z: -8.0 },
    characteristicId: 'quan-ly',
    baocapState: 'baocap',
    marketState: 'private',
    choices: {
      private: {
        id: 'private',
        badge: 'Tư nhân thả nổi',
        label: 'Quán ăn tự quản',
        policy: 'Để các cơ sở tự quyết định giá bán, quy trình vệ sinh và cách xử lý rác.',
        explanation: 'Ít ràng buộc giúp quán mở nhanh và tăng doanh thu. Sinh viên khó kiểm tra quy trình vệ sinh trước khi mua, còn ô nhiễm do quán có thể ảnh hưởng cả khu phố. Mục 5.1.2 giải thích vì sao các chi phí này có thể nằm ngoài giá bán.',
        cost: -10,
        economy: 9,
        studentLife: -11,
        desc: 'Thu +10tr, Kinh tế +9, nhưng rác thải, lấn vỉa hè & đồ ăn kém an toàn (-11 Đời sống).'
      },
      state: {
        id: 'state',
        badge: 'Bao cấp toàn phần',
        label: 'Căng tin quốc doanh duy nhất',
        policy: 'Dùng ngân sách vận hành một căng tin và giới hạn dịch vụ ăn uống trong khu vào căng tin đó.',
        explanation: 'Một đơn vị giúp quản lý giá và quy trình chế biến tập trung. Công suất của một căng tin khó đáp ứng giờ cao điểm và người ăn có ít lựa chọn. Mục 5.1.2 liên hệ hạn chế này với việc phân bổ dịch vụ theo kế hoạch.',
        cost: 34,
        economy: -6,
        studentLife: 6,
        desc: 'Tốn 34tr ngân sách, thực đơn đơn điệu và xếp hàng lâu giờ trưa (-6 Kinh tế).'
      },
      xhcn: {
        id: 'xhcn',
        badge: 'Định hướng XHCN',
        label: 'Quán ăn hoạt động theo tiêu chuẩn chung',
        policy: 'Cho các cơ sở mở quán theo quy định về an toàn thực phẩm, xử lý rác và cạnh tranh.',
        explanation: 'Nhiều quán tạo thêm lựa chọn, trong khi chuẩn chung giảm rủi ro vệ sinh và ô nhiễm. Hiệu quả phụ thuộc vào chất lượng kiểm tra và mức chi phí tuân thủ. Đây là vai trò quản lý bằng pháp luật trong mục 5.1.3.',
        cost: 14,
        economy: 9,
        studentLife: 12,
        unlocks: ['quan-ly'],
        desc: 'Sinh viên thoải mái chọn quán ngon sạch, tiểu thương cạnh tranh công bằng (+9 Kinh tế, +12 Đời sống).',
        insight:
          'Đặc trưng 3 (Quản lý): Nhà nước quản lý bằng pháp luật & kiểm chuẩn ATTP để thị trường vận hành lành mạnh!',
        limitTag: '⚖️ Hóa giải giới hạn CNTB: Thất bại thị trường & ô nhiễm'
      }
    }
  },
  {
    id: 'transit',
    name: 'Bến Xe Buýt 08/33 & Ga Metro Số 1',
    shortName: 'Buýt & Metro',
    icon: '🚌',
    pos: { x: 0.0, z: 9.2 },
    characteristicId: 'gan-ket',
    baocapState: 'fenced',
    marketState: 'private',
    choices: {
      private: {
        id: 'private',
        badge: 'Tư nhân thả nổi',
        label: 'Bãi giữ xe tư nhân',
        policy: 'Cho doanh nghiệp vận hành bãi xe và áp dụng mức phí 50.000 đồng mỗi lượt vào giờ cao điểm.',
        explanation: 'Bãi xe tạo doanh thu và bổ sung chỗ đỗ. Khi người đi học vẫn phụ thuộc vào xe cá nhân, phí cao tăng chi phí đi lại và mở bãi riêng lẻ khó giải quyết ùn tắc cả khu. Mục 5.1.2 liên hệ tăng trưởng dịch vụ với chi phí xã hội của giao thông.',
        cost: -12,
        economy: 7,
        studentLife: -12,
        desc: 'Thu +12tr, Kinh tế +7, nhưng ùn tắc xe máy kín đường và tốn kém cho SV (-12 Đời sống).'
      },
      state: {
        id: 'state',
        badge: 'Bao cấp toàn phần',
        label: 'Vé đi lại theo chỉ tiêu',
        policy: 'Hạn chế xe cá nhân và dùng ngân sách để cấp vé đi lại theo chỉ tiêu.',
        explanation: 'Hạn chế xe cá nhân giảm áp lực chỗ đỗ và vé cấp phát giúp giảm tiền đi lại. Khi lịch học hoặc làm thêm thay đổi, chỉ tiêu cố định khó đáp ứng đúng giờ và tuyến. Đây là giới hạn của phân bổ tập trung trong mục 5.1.2.',
        cost: 36,
        economy: -5,
        studentLife: 6,
        desc: 'Tốn 36tr, hạn chế đi lại làm thêm & học nhóm (-5 Kinh tế).'
      },
      xhcn: {
        id: 'xhcn',
        badge: 'Định hướng XHCN',
        label: 'Xe buýt trợ giá và kết nối Metro',
        policy: 'Tổ chức tuyến buýt giá vé 3.000 đồng và đầu tư hoàn thiện kết nối Ga Metro Số 1.',
        explanation: 'Buýt kết nối Metro giúp sinh viên bớt phụ thuộc vào xe cá nhân, mở rộng khả năng đi học và đi làm. Quỹ phải chi cho hạ tầng và trợ giá, còn hiệu quả phụ thuộc vào tần suất và lượng khách. Đây là ví dụ gắn tăng trưởng với công bằng trong mục 5.1.3.',
        cost: 20,
        economy: 6,
        studentLife: 15,
        unlocks: ['gan-ket'],
        desc: 'Đồng bộ Ga Metro ĐHQG & xe buýt xanh 3.000đ chạy thông thoáng khắp Làng ĐH, giảm hẳn kẹt xe (+6 Kinh tế, +15 Đời sống)!',
        insight:
          'Đặc trưng 5 (Công bằng): Hạ tầng Metro & xe buýt trợ giá gắn tăng trưởng với tiện ích mọi sinh viên.',
        limitTag: '⚖️ Hóa giải giới hạn CNTB: Mục tiêu lợi nhuận thuần túy'
      }
    }
  },
  {
    id: 'jobs',
    name: 'Khu Khởi Nghiệp & Công Nghệ (UIT/BK)',
    shortName: 'Hub Khởi Nghiệp',
    icon: '💼',
    pos: { x: -13.0, z: 7.8 },
    characteristicId: 'muc-tieu',
    baocapState: 'fenced',
    marketState: 'private',
    choices: {
      private: {
        id: 'private',
        badge: 'Tư nhân thả nổi',
        label: 'Hợp tác với doanh nghiệp lớn',
        policy: 'Dành ưu đãi cho doanh nghiệp lớn và để doanh nghiệp tự thỏa thuận chế độ thực tập.',
        explanation: 'Doanh nghiệp lớn có thể đưa vốn và việc làm vào khu nhanh. Khi chỉ có ít nơi tuyển dụng, sinh viên có ít lựa chọn để thương lượng lương thực tập. Mục 5.1.2 liên hệ động lực đầu tư với rủi ro tập trung quyền lực thị trường.',
        cost: -25,
        economy: 14,
        studentLife: -8,
        desc: 'Thu +25tr, Kinh tế +14, nhưng nhiều SV thực tập bị bóc lột không lương (-8 Đời sống).'
      },
      state: {
        id: 'state',
        badge: 'Bao cấp toàn phần',
        label: 'Phân công việc làm theo kế hoạch',
        policy: 'Dùng ngân sách để bố trí sinh viên vào các vị trí theo chỉ tiêu và lịch cố định.',
        explanation: 'Bố trí theo kế hoạch tạo vị trí ổn định, nhưng phân công cứng dễ lệch kỹ năng và nhu cầu tuyển dụng. Quỹ phải duy trì các vị trí kể cả khi nhu cầu đổi. Mục 5.1.2 liên hệ hạn chế này với cơ chế kế hoạch hóa tập trung.',
        cost: 28,
        economy: -5,
        studentLife: 5,
        desc: 'Tốn 28tr, triệt tiêu sáng tạo và không thu hút được dự án mới (-5 Kinh tế).'
      },
      xhcn: {
        id: 'xhcn',
        badge: 'Định hướng XHCN',
        label: 'Hub khởi nghiệp và hợp tác doanh nghiệp',
        policy: 'Mở không gian khởi nghiệp cho sinh viên, thu hút doanh nghiệp có vốn nước ngoài và thu thuế.',
        explanation: 'Hub hỗ trợ nhóm sinh viên tiếp cận việc làm và thử nghiệm dự án, còn thuế tạo nguồn để tái đầu tư. Hiệu quả phụ thuộc vào dự án thực sự hoạt động, chất lượng việc làm và thực thi nghĩa vụ thuế. Mục 5.1.3 gắn phát triển lực lượng sản xuất với nâng cao đời sống.',
        cost: -35,
        economy: 16,
        studentLife: 10,
        unlocks: ['muc-tieu'],
        desc: 'Tạo nguồn thu +35tr ngân sách để tái đầu tư toàn khu, mở nhiều việc làm trả lương xứng đáng!',
        insight:
          'Đặc trưng 1 (Mục tiêu): Phát triển lực lượng sản xuất hiện đại gắn nâng cao đời sống và tạo quỹ xã hội!',
        limitTag: '⚖️ Hóa giải giới hạn CNTB: Phát triển LLSX vì con người'
      }
    }
  },
  {
    id: 'study',
    name: 'Nhà Văn Hóa SV & Thư Viện Mở',
    shortName: 'NVH Sinh Viên',
    icon: '📚',
    pos: { x: 0.0, z: -10.0 },
    characteristicId: 'phan-phoi',
    baocapState: 'fenced',
    marketState: 'private',
    choices: {
      private: {
        id: 'private',
        badge: 'Tư nhân thả nổi',
        label: 'Không gian học tập có thu phí',
        policy: 'Cho chuỗi cà phê vận hành chỗ học và đặt mức giá 90.000 đồng mỗi ly.',
        explanation: 'Doanh thu giúp duy trì chỗ ngồi và dịch vụ, nhưng tiếp cận phụ thuộc khả năng chi trả. Sinh viên có ít thu nhập dễ mất chỗ học phù hợp. Mục 5.1.2 minh họa giới hạn của giá thị trường khi dịch vụ gắn với cơ hội học tập.',
        cost: -10,
        economy: 8,
        studentLife: -9,
        desc: 'Thu +10tr, Kinh tế +8, nhưng sinh viên không đủ tiền đành ngồi hành lang (-9 Đời sống).'
      },
      state: {
        id: 'state',
        badge: 'Bao cấp toàn phần',
        label: 'Phòng đọc công theo giờ cố định',
        policy: 'Dùng ngân sách vận hành phòng đọc hiện có theo khung giờ cố định.',
        explanation: 'Phòng đọc công tạo chỗ học với chi phí thấp cho người dùng. Giờ mở cố định và nguồn lực hạn chế có thể gây quá tải vào mùa thi. Mục 5.1.3 liên hệ việc cung cấp phúc lợi với cách phân bổ nguồn lực theo nhu cầu.',
        cost: 28,
        economy: -2,
        studentLife: 7,
        desc: 'Tốn 28tr, thiếu Wi-Fi tốc độ cao và phòng làm việc nhóm (-2 Kinh tế).'
      },
      xhcn: {
        id: 'xhcn',
        badge: 'Định hướng XHCN',
        label: 'Thư viện mở và khu cà phê sinh viên',
        policy: 'Mở thư viện có Wi-Fi miễn phí và bố trí khu cà phê sinh viên.',
        explanation: 'Wi-Fi và chỗ học dùng chung giúp sinh viên có cơ hội học tập, làm việc nhóm dù khả năng chi trả khác nhau. Quỹ cần chi cho vận hành và phải quản lý công suất. Đây là phân phối qua phúc lợi xã hội trong mục 5.1.3.',
        cost: 16,
        economy: 7,
        studentLife: 13,
        unlocks: ['phan-phoi'],
        desc: 'Không gian sáng tạo miễn phí cho mọi SV, nâng mặt bằng tri thức & thu hút startup (+7 Kinh tế, +13 Đời sống).',
        insight:
          'Đặc trưng 4 (Phân phối): Tái phân phối nguồn thuế qua hạ tầng tri thức công giúp thu hẹp khoảng cách cơ hội.',
        limitTag: '⚖️ Hóa giải giới hạn CNTB: Thương mại hóa giáo dục & phúc lợi'
      }
    }
  },
  {
    id: 'welfare',
    name: 'Trạm Y Tế ĐHQG & Quỹ Học Bổng',
    shortName: 'Y Tế & Học Bổng',
    icon: '🎓',
    pos: { x: 13.0, z: 7.8 },
    characteristicId: 'phan-phoi',
    baocapState: 'fenced',
    marketState: 'private',
    choices: {
      private: {
        id: 'private',
        badge: 'Tư nhân thả nổi',
        label: 'Phòng khám tư và dừng học bổng',
        policy: 'Cho cơ sở tư nhân vận hành phòng khám, tự định giá dịch vụ và dừng chương trình học bổng.',
        explanation: 'Phòng khám tư huy động nguồn lực ngoài ngân sách. Viện phí do cơ sở quyết định và việc dừng học bổng làm tăng gánh nặng với sinh viên ít thu nhập. Mục 5.1.2 liên hệ quyền tiếp cận dịch vụ thiết yếu với giới hạn của phân bổ theo khả năng chi trả.',
        cost: -12,
        economy: 6,
        studentLife: -12,
        desc: 'Thu +12tr, nhưng chi phí khám bệnh cao và nhiều SV giỏi thiếu học bổng (-12 Đời sống).'
      },
      state: {
        id: 'state',
        badge: 'Bao cấp toàn phần',
        label: 'Hỗ trợ đồng đều',
        policy: 'Dùng ngân sách cấp mức hỗ trợ như nhau cho sinh viên, không xét kết quả học tập.',
        explanation: 'Chia đều đơn giản và cho mọi sinh viên một khoản hỗ trợ. Cùng một mức chi có thể chưa đủ cho người gặp khó khăn và chưa ghi nhận kết quả học tập. Mục 5.1.3 đặt vấn đề kết hợp nhiều căn cứ phân phối.',
        cost: 38,
        economy: -4,
        studentLife: 8,
        desc: 'Tốn 38tr, chia đều không tạo động lực vươn lên (-4 Kinh tế).'
      },
      xhcn: {
        id: 'xhcn',
        badge: 'Định hướng XHCN',
        label: 'Học bổng, y tế KTX và đào tạo kỹ năng',
        policy: 'Cấp học bổng theo kết quả học tập, mở dịch vụ y tế tại KTX và tổ chức đào tạo thực hành.',
        explanation: 'Học bổng ghi nhận kết quả học tập, còn dịch vụ y tế giúp giảm rào cản chăm sóc sức khỏe. Quỹ phải chọn tiêu chí xét minh bạch và duy trì kinh phí. Mục 5.1.3 minh họa phân phối theo đóng góp kết hợp với an sinh.',
        cost: 22,
        economy: 10,
        studentLife: 14,
        unlocks: ['phan-phoi', 'gan-ket'],
        desc: 'Khen thưởng đúng năng lực đi đôi y tế an sinh giá rẻ — vừa công bằng vừa nâng chất lượng nhân lực (+10 Kinh tế, +14 Đời sống)!',
        insight:
          'Đặc trưng 4 & 5: Kết hợp phân phối theo năng lực học tập với an sinh Y tế ngay trong từng bước phát triển!',
        limitTag: '⚖️ Hóa giải giới hạn CNTB: Phân phối bất bình đẳng & an sinh'
      }
    }
  }
];

export const EVENTS = [
  {
    id: 'ev-rent-surge',
    triggerAfterLots: 3,
    number: 1,
    title: 'Nhu cầu tăng vọt, cò trọ & giá sinh hoạt leo thang!',
    prompt:
      'Mùa nhập học, số sinh viên tìm trọ vượt số phòng còn trống và giá thuê tăng. Cơ quan quản lý sẽ xử lý thế nào?',
    optionA: {
      id: 'A',
      label: 'Để thị trường điều chỉnh giá thuê',
      policy: 'Giữ cơ chế định giá hiện tại và để các bên tự điều chỉnh theo cung cầu.',
      badge: 'Thị trường tự điều chỉnh',
      explanation: 'Giá tăng báo hiệu thiếu phòng và có thể thu hút nguồn cung mới. Xây thêm phòng cần thời gian nên người thuê ít thu nhập chịu áp lực ngay. Mục 5.1.2 cho thấy tín hiệu giá và khả năng tiếp cận có thể thay đổi khác nhau.',
      summary: 'Không chi ngân sách (+10tr Quỹ, +4 Kinh tế), nhưng sinh viên thu nhập thấp chịu giá cắt cổ (-10 Đời sống).',
      shortTag: 'Thả nổi giá trọ',
      budgetDelta: 10,
      economyDelta: 4,
      studentLifeDelta: -10
    },
    optionB: {
      id: 'B',
      label: 'Công khai nguồn cung và hỗ trợ suất KTX',
      policy: 'Công bố giá và số phòng còn trống, dành suất KTX cho sinh viên theo tiêu chí hỗ trợ.',
      badge: 'Điều tiết theo định hướng XHCN',
      explanation: 'Thông tin giúp người thuê so sánh giá và suất KTX hỗ trợ nhóm chịu tác động mạnh. Quỹ phải chi và hiệu quả phụ thuộc vào dữ liệu cập nhật cùng tiêu chí xét rõ ràng. Mục 5.1.3 liên hệ quản lý thị trường với công bằng xã hội.',
      summary: 'Chi 12tr ngân sách (-12tr Quỹ), minh bạch giá & hỗ trợ nhóm dễ tổn thương (+3 Kinh tế, +10 Đời sống SV).',
      shortTag: 'Công khai nguồn cung & KTX hỗ trợ',
      budgetDelta: -12,
      economyDelta: 3,
      studentLifeDelta: 10
    }
  },
  {
    id: 'ev-vested-interest',
    triggerAfterLots: 5,
    number: 3,
    title: 'Đề xuất chỉ định thầu và điều chỉnh tiêu chuẩn môi trường',
    prompt:
      'Một nhóm nhà đầu tư đề nghị chỉ định nhà thầu KTX công và điều chỉnh tiêu chuẩn môi trường để rút ngắn tiến độ. Một số thành viên còn đề nghị chi tiền ngoài quy trình. Bạn sẽ xử lý thế nào?',
    optionA: {
      id: 'A',
      label: 'Chấp thuận đề xuất của nhà đầu tư',
      policy: 'Chỉ định nhà thầu KTX theo đề xuất và điều chỉnh tiêu chuẩn môi trường của dự án.',
      badge: 'Nới lỏng quản lý',
      explanation: 'Bỏ khâu cạnh tranh và nới chuẩn giúp dự án khởi động nhanh, nhưng hạn chế cơ hội so sánh chi phí và làm yếu giám sát chất lượng. Mục 5.1.3 cho thấy hiệu quả quản lý phụ thuộc vào cách thực thi quy định, kể cả khi dự án có tiến độ tốt.',
      summary: 'Lợi trước mắt (+14tr Quỹ, +4 Kinh tế), nhưng công cụ Nhà nước mất tác dụng: 4 giới hạn CNTB vọt +15%, -12 Đời sống.',
      shortTag: 'Làm ngơ lợi ích nhóm (+15% giới hạn)',
      budgetDelta: 14,
      economyDelta: 4,
      studentLifeDelta: -12
    },
    optionB: {
      id: 'B',
      label: 'Đấu thầu và giám sát công khai',
      policy: 'Mở thầu công khai, giữ tiêu chuẩn môi trường và tổ chức kiểm toán, giám sát cộng đồng.',
      badge: 'Điều tiết theo định hướng XHCN',
      explanation: 'Đấu thầu cho phép so sánh hồ sơ theo cùng tiêu chí, còn kiểm toán giúp phát hiện sai lệch. Quy trình cần thêm thời gian và ngân sách, hiệu quả phụ thuộc vào công khai thông tin và xử lý vi phạm. Đây là vai trò quản lý bằng pháp luật trong mục 5.1.3.',
      summary: 'Chi 6tr kiểm toán (-6tr Quỹ), giữ vững kỷ cương thể chế (+4 Kinh tế, +8 Đời sống SV).',
      shortTag: 'Đấu thầu công khai & kiểm toán',
      budgetDelta: -6,
      economyDelta: 4,
      studentLifeDelta: 8
    }
  },
  {
    id: 'ev-grad-skills',
    triggerAfterLots: 6,
    number: 2,
    title: 'Doanh nghiệp đổi mới công nghệ — sinh viên cần kỹ năng mới!',
    prompt:
      'Các xưởng/công ty Làng ĐH đưa công nghệ mới vào sản xuất để nâng năng suất, nhưng nhiều sinh viên năm cuối chưa kịp thích nghi kỹ năng thực chiến.',
    optionA: {
      id: 'A',
      label: 'Sinh viên tự chọn khóa đào tạo',
      policy: 'Để sinh viên tự chọn và chi trả cho các khóa kỹ năng bên ngoài.',
      badge: 'Thị trường tự điều chỉnh',
      explanation: 'Người học có thể chọn khóa phù hợp và quỹ công không phải chi. Học phí và thông tin về chất lượng khóa học khiến khả năng thích nghi khác nhau. Mục 5.1.2 liên hệ động lực đổi mới với rào cản tiếp cận kỹ năng.',
      summary: 'Giữ ngân sách (+12tr Quỹ, +2 Kinh tế), nhưng lao động trẻ khó thích nghi làm giảm cơ hội việc làm (-10 Đời sống).',
      shortTag: 'Để SV tự xoay xở',
      budgetDelta: 12,
      economyDelta: 2,
      studentLifeDelta: -10
    },
    optionB: {
      id: 'B',
      label: 'Phối hợp đào tạo kỹ năng và cấp học bổng',
      policy: 'Dùng ngân sách phối hợp với doanh nghiệp tổ chức khóa thực hành và cấp học bổng.',
      badge: 'Điều tiết theo định hướng XHCN',
      explanation: 'Doanh nghiệp góp thông tin về kỹ năng đang cần, còn học bổng giúp thêm sinh viên tham gia. Ngân sách phải chi trước và kết quả phụ thuộc vào chất lượng khóa học, cam kết tuyển dụng. Mục 5.1.3 gắn phát triển lực lượng sản xuất với mở rộng cơ hội việc làm.',
      summary: 'Đầu tư -14tr Quỹ giúp SV thích nghi công nghệ mới, vừa phát triển LLSX (+10 Kinh tế) vừa mở rộng việc làm (+10 Đời sống SV)!',
      shortTag: 'Đào tạo kỹ năng & Học bổng DN',
      budgetDelta: -14,
      economyDelta: 10,
      studentLifeDelta: 10
    }
  }
];

export const CHARACTERISTICS = [
  {
    id: 'muc-tieu',
    order: 1,
    name: 'Mục tiêu',
    shortName: '1. Mục tiêu',
    icon: '💼',
    focusLotId: 'jobs',
    keywords: ['Phát triển lực lượng sản xuất', 'Cơ sở vật chất – kỹ thuật', 'Dân giàu, nước mạnh, dân chủ, công bằng, văn minh'],
    textbook:
      'Phát triển **lực lượng sản xuất**, xây dựng **cơ sở vật chất – kỹ thuật** và nâng cao đời sống nhân dân, hướng tới **“dân giàu, nước mạnh, dân chủ, công bằng, văn minh”**.',
    campusExample:
      '**Làng ĐH 3D:** Mở **Hub Khởi Nghiệp & hạ tầng kỹ năng** tạo việc làm lương tốt + **+35tr thuế** tái đầu tư toàn khu.'
  },
  {
    id: 'so-huu',
    order: 2,
    name: 'Quan hệ sở hữu và thành phần kinh tế',
    shortName: '2. Sở hữu',
    icon: '🏠',
    focusLotId: 'housing',
    keywords: ['Nhiều hình thức sở hữu', 'Kinh tế nhà nước chủ đạo (Điều 51)', 'Bình đẳng, hợp tác, cạnh tranh'],
    textbook:
      '**Nhiều hình thức sở hữu** và **nhiều thành phần kinh tế** cùng tồn tại; **Kinh tế nhà nước giữ vai trò chủ đạo** (Điều 51 Hiến pháp); các chủ thể bình đẳng, hợp tác và cạnh tranh theo pháp luật.',
    campusExample:
      '**Làng ĐH 3D:** **KTX Nhà nước** giữ vai trò chủ đạo ổn định giá trần, song hành cùng **nhà trọ tư nhân & hợp tác xã dịch vụ SV**.'
  },
  {
    id: 'quan-ly',
    order: 3,
    name: 'Quan hệ quản lý nền kinh tế',
    shortName: '3. Quản lý',
    icon: '🍜',
    focusLotId: 'food',
    keywords: ['Nhà nước pháp quyền XHCN', 'Đảng lãnh đạo', 'Pháp luật, chiến lược, chính sách'],
    textbook:
      '**Nhà nước pháp quyền XHCN** quản lý nền kinh tế bằng **pháp luật, chiến lược và chính sách** dưới sự lãnh đạo của **Đảng Cộng sản Việt Nam** nhằm khắc phục khuyết tật thị trường.',
    campusExample:
      '**Làng ĐH 3D:** Đặt quy tắc cạnh tranh công bằng, kiểm chuẩn **ATTP** & xử lý rác thải/ô nhiễm tại **Chợ Đêm Ẩm Thực**.'
  },
  {
    id: 'phan-phoi',
    order: 4,
    name: 'Quan hệ phân phối',
    shortName: '4. Phân phối',
    icon: '📚',
    focusLotId: 'study',
    keywords: ['Kết quả lao động & hiệu quả', 'Đóng góp vốn, nguồn lực', 'An sinh & phúc lợi xã hội'],
    textbook:
      'Phân phối chủ yếu theo **kết quả lao động** và **hiệu quả kinh tế**, đồng thời theo **mức đóng góp vốn, nguồn lực khác** và thông qua **an sinh, phúc lợi xã hội**.',
    campusExample:
      '**Làng ĐH 3D:** Tiền lương xứng đáng, **học bổng tài năng** kết hợp phúc lợi công (**NVH SV, Thư viện mở & Wi-Fi miễn phí**).'
  },
  {
    id: 'gan-ket',
    order: 5,
    name: 'Tăng trưởng và công bằng xã hội',
    shortName: '5. Công bằng',
    icon: '🚌',
    focusLotId: 'transit',
    keywords: ['Từng bước phát triển', 'Từng chính sách', 'Dịch vụ thiết yếu cho mọi SV'],
    textbook:
      'Gắn **tăng trưởng kinh tế** với **tiến bộ, công bằng xã hội** trong **từng bước phát triển** và **từng chính sách**, mở rộng tiếp cận dịch vụ thiết yếu.',
    campusExample:
      '**Làng ĐH 3D:** Đầu tư ngay **Xe buýt 3.000đ, Metro Số 1** cùng **giáo dục & y tế KTX** song song lúc mở rộng khu phố.'
  }
];

export const CAPITALISM_DEBATE_VERDICT = {
  question: 'KTTT định hướng XHCN có giải quyết được giới hạn lịch sử của CNTB?',
  shortAnswer: 'Khắc phục & hạn chế tốt, nhưng chưa triệt để trong thời kỳ quá độ.',
  practicalNote: 'Kết quả phụ thuộc **năng lực quản trị**, **pháp luật** và **trình độ LLSX**.',
  pollOptions: [
    {
      id: 'full',
      label: 'A · Có, giải quyết sạch 100%',
      correct: false,
      feedback: 'Chưa đúng — thời kỳ quá độ vẫn còn mức sàn (20–30%), chưa về 0 được.'
    },
    {
      id: 'partial',
      label: 'B · Khắc phục & hạn chế tốt, nhưng chưa triệt để ở thời kỳ quá độ',
      correct: true,
      feedback: 'Chuẩn xác! KTTT ĐHXHCN kéo 4 giới hạn xuống sát mức sàn, nhưng chưa xóa sạch 100%.'
    },
    {
      id: 'none',
      label: 'C · Không, vì vẫn là kinh tế thị trường',
      correct: false,
      feedback: 'Chưa đúng — công cụ quản lý XHCN hạ rõ rệt mức độ gay gắt của cả 4 giới hạn.'
    }
  ],
  answerPoints: [
    '**Khắc phục được:** Pháp luật, **KT nhà nước chủ đạo** & an sinh giúp kìm khuyết tật thị trường.',
    '**Chưa triệt để:** Còn tư nhân, phân phối theo vốn & sốc toàn cầu → **không về 0 (sàn 20–30%)**.',
    '**Tùy quản trị:** Quản trị minh bạch thì hiệu quả; để **lợi ích nhóm** thì khuyết tật quay lại.'
  ]
};

export const CAPITALISM_LIMITS = [
  {
    id: 'so-huu-tlsx',
    order: 1,
    shortName: '1. Độc quyền',
    icon: '🏠',
    focusLotId: 'housing',
    requiredLots: ['housing'],
    afterStage2: 85,
    floor: 25,
    limitTitle: 'Độc quyền & chiếm hữu tư nhân TLSX',
    limitDetail: 'Tư nhân gom **tư liệu sản xuất** → dễ độc quyền, thổi giá trọ x3 (Chặng 2).',
    solutionTitle: 'Sở hữu đa dạng · KT Nhà nước chủ đạo',
    solutionDetail: '**Nhiều thành phần**, **KT Nhà nước chủ đạo** (KTX công) giữ giá trần minh bạch.',
    residualReason: 'Kinh tế tư nhân vẫn được bảo hộ → Nhà nước **chống độc quyền**, không xóa sở hữu tư nhân.',
    stage3Proof: 'KTX Nhà nước giữ giá chuẩn + trọ tư nhân cạnh tranh.'
  },
  {
    id: 'khung-hoang-that-bai-tt',
    order: 2,
    shortName: '2. Khủng hoảng',
    icon: '📉',
    focusLotId: 'jobs',
    requiredLots: ['jobs', 'transit'],
    afterStage2: 75,
    floor: 30,
    limitTitle: 'Khủng hoảng chu kỳ & thất bại thị trường',
    limitDetail: 'Thị trường tự phát dễ **sản xuất vô chính phủ**, sốc việc làm & kẹt hạ tầng.',
    solutionTitle: 'Quản lý bằng pháp luật & điều tiết vĩ mô',
    solutionDetail: 'Dùng **pháp luật, quy hoạch, tài khóa – tiền tệ** & đào tạo kỹ năng để ổn định.',
    residualReason: 'Hội nhập quốc tế nên vẫn chịu cú sốc bên ngoài → chỉ **giảm biên độ & phục hồi nhanh**.',
    stage3Proof: 'Hub Khởi Nghiệp + đào tạo kỹ năng + hạ tầng công đồng bộ.'
  },
  {
    id: 'loi-nhuan-con-nguoi',
    order: 3,
    shortName: '3. Lợi nhuận',
    icon: '🍜',
    focusLotId: 'food',
    requiredLots: ['food', 'transit'],
    afterStage2: 80,
    floor: 20,
    limitTitle: 'Lợi nhuận trên con người & môi trường',
    limitDetail: 'Chạy theo lợi nhuận → **thương mại hóa** dịch vụ thiết yếu, quán ăn xả thải mất ATTP.',
    solutionTitle: 'Gắn tăng trưởng với công bằng & môi trường',
    solutionDetail: 'Đặt **con người làm trung tâm**, áp **chuẩn ATTP** & đầu tư Buýt 3.000đ, Metro.',
    residualReason: '**Lợi nhuận** vẫn là động lực thị trường → luật chỉ **hạn chế** mặt trái, không xóa hẳn.',
    stage3Proof: 'Chợ Đêm chuẩn ATTP xanh sạch + Xe buýt 3.000đ trợ giá.'
  },
  {
    id: 'phan-phoi-bat-binh-dang',
    order: 4,
    shortName: '4. Giàu nghèo',
    icon: '🎓',
    focusLotId: 'welfare',
    requiredLots: ['welfare', 'study'],
    afterStage2: 90,
    floor: 30,
    limitTitle: 'Phân hóa giàu nghèo & phân phối lệch',
    limitDetail: 'Tài sản dồn vào thiểu số → Cafe VIP 90k, viện phí cao, **cắt học bổng SV**.',
    solutionTitle: 'Phân phối đa dạng & an sinh phúc lợi',
    solutionDetail: 'Theo **lao động & hiệu quả**, kết hợp **góp vốn** và tái phân phối qua **an sinh, học bổng**.',
    residualReason: 'Vẫn **phân phối theo vốn & nguồn lực** → thuế & phúc lợi giúp **thu hẹp**, không xóa hết.',
    stage3Proof: 'Quỹ Học bổng Tài năng, Y tế KTX & Thư viện Mở miễn phí.'
  }
];

export const LESSON_NOTES = {
  conceptHighlights: ['Hiện đại, hội nhập quốc tế', 'Cung cầu – Giá trị – Cạnh tranh', 'Nhà nước pháp quyền XHCN (Đảng lãnh đạo)'],
  fullConcept:
    'Nền kinh tế **hiện đại, hội nhập quốc tế**, vận hành đầy đủ và đồng bộ theo **các quy luật thị trường (cung cầu, giá trị, cạnh tranh)**, dưới sự quản lý của **Nhà nước pháp quyền XHCN** (Đảng Cộng sản Việt Nam lãnh đạo), vì mục tiêu **“Dân giàu, nước mạnh, dân chủ, công bằng, văn minh”**.',
  milestones: [
    '**1986 · Đại hội VI:** Khởi xướng Đổi mới, thừa nhận sản xuất hàng hóa.',
    '**1991 · Đại hội VII:** Kinh tế hàng hóa nhiều thành phần, vận hành theo cơ chế thị trường có quản lý Nhà nước.',
    '**1996 · Đại hội VIII:** Làm rõ quan hệ sản xuất hàng hóa – CNXH và kế hoạch – thị trường.',
    '**2001 · Đại hội IX:** Xác định **KTTT định hướng XHCN** là mô hình kinh tế tổng quát.'
  ],
  inevitabilityPoints: [
    {
      title: '1. Phù hợp với quy luật phát triển khách quan',
      detail:
        'Phân công lao động xã hội và nhiều chủ thể độc lập tạo nhu cầu trao đổi; **Chặng 1 (Kế hoạch hóa tập trung)** tắc nghẽn → cơ chế thị trường kết nối người mua–bán và điều phối nguồn lực.'
    },
    {
      title: '2. Phát huy ưu thế của KTTT trong thúc đẩy phát triển',
      detail:
        'Giá cả, cung cầu và cạnh tranh tạo động lực tiết kiệm chi phí, đổi mới công nghệ, nâng năng suất (**Đầu Chặng 2**); Nhà nước dùng pháp luật, chính sách xử lý độc quyền, ô nhiễm, chênh lệch thu nhập.'
    },
    {
      title: '3. Phù hợp với nguyện vọng của nhân dân',
      detail:
        'Phát triển KTTT gắn nâng cao đời sống, mở rộng tiếp cận **giáo dục, y tế, việc làm** và thực hiện **tiến bộ, công bằng xã hội** (**Chặng 3**).'
    }
  ],
  discussionTitle: '4. Giải đáp: KTTT ĐHXHCN có giải quyết được giới hạn lịch sử của CNTB?',
  discussionQuestion:
    '**Khắc phục & hạn chế tốt, nhưng chưa triệt để trong thời kỳ quá độ.** Mức độ phụ thuộc **năng lực quản trị**, **pháp luật** và **trình độ LLSX**.',
  presentationUrl: 'https://ss008-gvilmvlp3-bamboyus-projects.vercel.app/'
};
