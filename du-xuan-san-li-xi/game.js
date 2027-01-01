(() => {
  'use strict';

  const fmtVND = (n) => `${Math.round(n).toLocaleString('vi-VN')}đ`;

  // --- Festive Web Audio (including Firework Launch & Boom!) ---
  class TetAudio {
    constructor() { this.ctx = null; this.muted = false; }
    ensure() {
      if (this.muted) return null;
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) this.ctx = new AC();
      }
      if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
      return this.ctx;
    }
    note(freq, dur = 0.14, type = 'triangle', vol = 0.11, delay = 0) {
      const ctx = this.ensure();
      if (!ctx) return;
      const t = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + dur + 0.02);
    }
    click() { this.note(523.25, 0.08, 'triangle', 0.1); }
    pickup() { this.note(659.25, 0.09, 'sine', 0.11); this.note(880, 0.12, 'sine', 0.11, 0.05); }
    good() { [523.25, 659.25, 783.99].forEach((f, i) => this.note(f, 0.14, 'triangle', 0.12, i * 0.06)); }
    jackpot() { [523.25, 587.33, 659.25, 783.99, 1046.5].forEach((f, i) => this.note(f, 0.18, 'sine', 0.13, i * 0.06)); }
    awkward() { this.note(260, 0.14, 'sawtooth', 0.06, 0); this.note(210, 0.2, 'sawtooth', 0.06, 0.1); }
    fireworkBoom() {
      const ctx = this.ensure();
      if (!ctx) return;
      // Soft crackle noise burst + low thump
      const bufferSize = ctx.sampleRate * 0.28;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.08));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 900;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.18, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.28);
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start();
      this.note(130, 0.18, 'sine', 0.14, 0);
    }
    templeBell() {
      this.note(392, 0.55, 'sine', 0.14, 0);
      this.note(784, 0.45, 'sine', 0.06, 0.02);
    }
  }
  const sfx = new TetAudio();

  // --- World Config ---
  const WORLD = { w: 1680, h: 1080 };

  // --- Outfits, Accessories, Vehicles Catalog ---
  const OUTFITS = [
    { id: 'starter_red', name: 'Áo Dài Đỏ', color: '#e5485b', trim: '#ffd166', price: 0, aura: false, bonus: 0 },
    { id: 'starter_pink', name: 'Áo Dài Hồng', color: '#ff85a2', trim: '#fff3b0', price: 0, aura: false, bonus: 0 },
    { id: 'starter_yellow', name: 'Áo Dài Vàng', color: '#f4b942', trim: '#e5485b', price: 0, aura: false, bonus: 0 },
    { id: 'starter_blue', name: 'Áo Dài Xanh', color: '#4ea8de', trim: '#ffe680', price: 0, aura: false, bonus: 0 },
    { id: 'gam_do', name: 'Áo Dài Gấm Đỏ VIP', icon: '👘', color: '#c9182b', trim: '#ffd166', price: 180000, aura: true, bonus: 0.25, desc: 'Hào quang vàng rực rỡ, +25% lì xì & giảm 50% tụt Bình tĩnh!' },
    { id: 'mint_pastel', name: 'Áo Dài Ngọc Bích', icon: '👗', color: '#4ecdc4', trim: '#fff3b0', price: 140000, aura: true, bonus: 0.18, desc: 'Tone xanh ngọc pastel sang xịn, +18% tiền lì xì!' },
    { id: 'royal_purple', name: 'Cổ Phục Tím Huế', icon: '👑', color: '#8358c9', trim: '#ffd166', price: 220000, aura: true, bonus: 0.30, desc: 'Cổ phục hoàng cung cực sang, +30% tiền lì xì!' }
  ];

  const ACCESSORIES = [
    { id: 'none', slot: 'head', name: 'Không đội mũ', icon: '✨', price: 0 },
    { id: 'non_la', slot: 'head', name: 'Nón Lá Việt', icon: '👒', price: 70000, desc: 'Nón lá truyền thống cực duyên dáng (+5% lì xì).' },
    { id: 'hoa_dao', slot: 'head', name: 'Cài Hoa Đào', icon: '🌸', price: 60000, desc: 'Cài hoa đào hồng xinh xắn trên tóc (+5% lì xì).' },
    { id: 'dau_lan', slot: 'head', name: 'Mũ Đầu Lân Mini', icon: '🦁', price: 130000, desc: 'Đội đầu lân đón lộc cực nổi bật (+12% lì xì)!' },
    { id: 'glasses_none', slot: 'face', name: 'Không đeo kính', icon: '👀', price: 0 },
    { id: 'sunglasses', slot: 'face', name: 'Kính Râm Ngầu', icon: '🕶️', price: 85000, desc: 'Đeo kính râm du xuân cực chất (+8% lì xì)!' },
    { id: 'hand_none', slot: 'hand', name: 'Tay không', icon: '✋', price: 0 },
    { id: 'gift_basket', slot: 'hand', name: 'Giỏ Quà Tết', icon: '🍊', price: 120000, desc: 'Cầm giỏ quà đi chúc Tết, tăng +25% tiền lì xì!' },
    { id: 'lantern_hand', slot: 'hand', name: 'Đèn Lồng Cầm Tay', icon: '🏮', price: 90000, desc: 'Cầm đèn lồng đỏ rực rỡ (+10% lì xì)!' }
  ];

  const VEHICLES = [
    { id: 'walk', name: 'Đi bộ', icon: '🚶', speedMult: 1.0, price: 0 },
    { id: 'bicycle', name: 'Xe Đạp Phượng Hoàng', icon: '🚲', speedMult: 1.48, price: 100000, desc: 'Đạp xe vi vu quanh Xóm Tết nhanh hơn 48%!' },
    { id: 'scooter', name: 'Xe Máy Vespa Xuân', icon: '🛵', speedMult: 1.92, price: 240000, desc: 'Chạy xe máy cực lướt (gần gấp đôi tốc độ) kèm hiệu ứng sao!' }
  ];

  const CONSUMABLES = [
    { id: 'luckyCharm', icon: '🧨', name: 'Bùa Lộc Đầu Năm', price: 150000, oneTime: true, desc: 'Tăng mạnh tỉ lệ bốc trúng bao lì xì 300k – 500k!' },
    { id: 'banhChung', icon: '🥟', name: 'Bánh Chưng Nóng', price: 40000, oneTime: false, desc: 'Ăn ngay hồi +30% Bình tĩnh & thêm +1 lượt ghé nhà hôm nay!' }
  ];

  // --- Temple Fortunes (Quẻ Xăm Đầu Năm) ---
  const FORTUNES = [
    {
      tier: '✨ QUẺ THƯỢNG THƯỢNG ✨',
      title: 'Lộc Trời Ban Tặng',
      poem: 'Hoa đào nở rộ trước hiên nhà,\nTài lộc tự nhiên ghé bước qua.\nĐi đâu cũng gặp người hào phóng,\nLì xì đỏ chót ngập bao la!',
      buffLabel: '🧧 +30% Tiền Lì Xì hôm nay',
      buffType: 'money_boost',
      instantBonus: 30000
    },
    {
      tier: '🌟 QUẺ ĐẠI CÁT 🌟',
      title: 'Miệng Ngọt Như Mứt Tết',
      poem: 'Lời hay ý đẹp tựa hoa mai,\nHọ hàng khen ngợi chẳng chê ai.\nCâu hỏi khó đỡ đều hóa giải,\nBình tĩnh an nhiên suốt dặm dài!',
      buffLabel: '❤️ Hồi đầy 100% Bình tĩnh & +1 Lượt ghé nhà',
      buffType: 'mood_turn',
      instantBonus: 20000
    },
    {
      tier: '🔥 QUẺ TRUNG CÁT 🔥',
      title: 'Vía Đỏ Sòng Bầu Cua',
      poem: 'Gà, Nai, Tôm, Cá gọi tên ta,\nLắc bát xuân vui rộn tiếng ca.\nHôm nay vận đỏ đang lên đỉnh,\nMạnh dạn du xuân hái lộc hoa!',
      buffLabel: '🎲 Tặng ngay 60.000đ vốn chơi Bầu Cua',
      buffType: 'baucua_gift',
      instantBonus: 60000
    },
    {
      tier: '🌸 QUẺ BÌNH AN 🌸',
      title: 'Xuân Sang Như Ý',
      poem: 'Gió xuân khe khẽ thổi bên đình,\nVạn sự hanh thông đẹp chữ tình.\nBình an mạnh khỏe là vàng ngọc,\nCười tươi đón tết đẹp lung linh!',
      buffLabel: '✨ +15% Lì Xì hôm nay & +15% Bình tĩnh',
      buffType: 'balanced',
      instantBonus: 25000
    }
  ];

  // --- 6 Visit Houses ---
  const HOUSES = [
    {
      id: 'grandparents', type: 'house', x: 280, y: 240, roofColor: '#d94848', wallColor: '#fff4e0',
      name: 'Nhà Ông Bà Nội', role: 'Ấm áp • Thích lời chúc sức khỏe lễ phép', icon: '👴', bg: '#ffe5d4',
      baseMin: 100000, baseMax: 300000,
      greet: (name) => `"Ôi ${name} sang chúc Tết ông bà đấy à! Năm mới cháu chúc ông bà câu gì nào?"`,
      wishes: [
        { text: '🌸 "Cháu chúc ông bà sống lâu trăm tuổi, lúc nào cũng mạnh khỏe, vui vẻ bên con cháu ạ!"', bonus: 1.35, mood: +10, reply: '"Ôi cháu ngoan quá! Nghe mát lòng mát dạ ghê!"' },
        { text: '💰 "Cháu chúc ông bà năm mới phát tài phát lộc, tiền vào như nước!"', bonus: 1.05, mood: +4, reply: '"Haha cảm ơn cháu, ông bà già rồi chỉ cần khỏe mạnh là vui rồi!"' },
        { text: '😎 "Chúc ông bà mãi keo, mãi đỉnh, năm mới cháy phố cùng tụi cháu nhé!"', bonus: 0.9, mood: +2, reply: '"Ơ cái đứa này nói tiếng gì lạ thế, nhưng nghe vui tai phết!"' }
      ],
      toughQ: {
        question: '"À mà dạo này cháu ăn uống thế nào, ông bà thấy hơi gầy đấy, có ăn hết 2 cái bánh chưng không?"',
        answers: [
          { text: '🥟 "Dạ bánh chưng bà gói ngon nhất quả đất, cháu ăn liền 2 miếng luôn ạ!"', bonus: 1.25, mood: +10, reply: '"Thế mới ngoan! Lại đây ông bà lì xì cho to nhé!"' },
          { text: '😅 "Cháu đang giữ dáng đón Tết ông bà ơi, cho cháu xin 1 góc nhỏ thôi ạ!"', bonus: 1.0, mood: +2, reply: '"Giữ dáng gì tầm này, Tết phải ăn cho có lộc chứ!"' },
          { text: '🏃 "Cháu ăn ngoài quán suốt nên no rồi ạ!"', bonus: 0.85, mood: -5, reply: '"Hừm, đồ ngoài quán sao bằng cơm bà nấu được!"' }
        ]
      }
    },
    {
      id: 'auntie', type: 'house', x: 840, y: 200, roofColor: '#e05d88', wallColor: '#fff0f5',
      name: 'Nhà Cô Ba Hàng Xóm', role: 'Trùm hỏi khó • Cần đối đáp cực khéo', icon: '👩‍🦱', bg: '#ffd6e5',
      baseMin: 50000, baseMax: 200000,
      greet: (name) => `"Chào ${name}! Nay mặc đồ đẹp thế, sang chúc Tết cô câu gì cho duyên nào?"`,
      wishes: [
        { text: '🌷 "Cháu chúc Cô Ba năm mới ngày càng trẻ đẹp, rạng rỡ như hoa đào ngày xuân ạ!"', bonus: 1.4, mood: +10, reply: '"Ôi giời ơi, cái mồm khéo thế không biết! Cô thích lắm đấy!"' },
        { text: '🍵 "Chúc cô năm mới vạn sự như ý, sức khỏe dồi dào ạ!"', bonus: 1.05, mood: +4, reply: '"Cảm ơn cháu nhé, ngồi xuống ăn hạt dưa đi con!"' },
        { text: '🤭 "Chúc cô năm nay bớt soi chuyện hàng xóm để sống thảnh thơi ạ!"', bonus: 0.6, mood: -12, reply: '"Á à, cái đứa này nay gan to thế nhỉ?!"' }
      ],
      toughQ: {
        question: '"Nhân tiện cô hỏi thật: Bao giờ cháu mới dẫn người yêu về ra mắt? Con nhà cô bằng tuổi cháu đã sắp cưới rồi đấy!"',
        answers: [
          { text: '✨ "Dạ cháu đang chờ người vừa duyên dáng vừa tâm lý như Cô Ba mới chịu cưới ạ!"', bonus: 1.45, mood: +12, reply: '"Haha đúng là biết ăn biết nói! Thôi cầm lấy lì xì đi mua trà sữa!"' },
          { text: '🤣 "Cháu đang bận làm giàu trước cô ạ, khi nào đủ tiền mua biệt thự cháu mời cô ăn cỗ!"', bonus: 1.15, mood: +5, reply: '"Nghe cũng có chí khí đấy! Cô nhớ lời cháu rồi nhé!"' },
          { text: '😬 "Cháu... cháu chưa thích cưới cô ơi, hỏi câu khác đi ạ!"', bonus: 0.8, mood: -15, reply: '"Ôi dào, kén cá chọn canh quá là ế đấy con ạ!"' }
        ]
      }
    },
    {
      id: 'uncle', type: 'house', x: 1400, y: 240, roofColor: '#d48c1c', wallColor: '#fff9e6',
      name: 'Nhà Chú Tư Đại Gia', role: 'Hào phóng • Thích chúc làm ăn phát đạt', icon: '🤵', bg: '#fff1b8',
      baseMin: 100000, baseMax: 350000,
      greet: (name) => `"Chào ${name}! Năm mới ghé nhà chú Tư, chúc câu gì cho năm nay trúng lớn nào?"`,
      wishes: [
        { text: '🚀 "Cháu chúc Chú Tư năm mới mã đáo thành công, ký hợp đồng mỏi tay, tiền vô ào ào ạ!"', bonus: 1.45, mood: +8, reply: '"Quá chuẩn! Câu này hợp vía chú lắm, nghe là thấy lộc tới rồi!"' },
        { text: '🏡 "Cháu chúc gia đình chú năm mới bình an, hạnh phúc tràn đầy ạ!"', bonus: 1.05, mood: +5, reply: '"Cảm ơn cháu nhiều nhé!"' },
        { text: '💸 "Cháu chúc chú năm nay lì xì cháu dày gấp đôi năm ngoái ạ!"', bonus: 0.9, mood: +2, reply: '"Haha thẳng thắn phết, để xem chú rút bao nào cho cháu!"' }
      ],
      toughQ: {
        question: '"Nghe nói năm vừa rồi cháu cũng chăm chỉ lắm, thế lương thưởng Tết được mấy chục triệu rồi?"',
        answers: [
          { text: '💼 "Dạ cũng đủ ăn Tết ấm no và dư chút mua quà biếu gia đình chú ạ, vẫn phải học hỏi chú nhiều!"', bonus: 1.35, mood: +10, reply: '"Khiêm tốn thế là tốt! Cầm phong bao lấy vía làm giàu của chú này!"' },
          { text: '📈 "Đủ tiêu chú ơi, năm nay cháu đặt mục tiêu gấp đôi để sang năm biếu chú cặp bánh chưng to!"', bonus: 1.2, mood: +6, reply: '"Chí lớn đấy! Chú thích tinh thần này!"' },
          { text: '😭 "Thôi chú đừng nhắc nữa, cháu nghe mà rớt nước mắt..."', bonus: 0.85, mood: -10, reply: '"Ấy chết, năm mới phải vui lên chứ! Thôi chú lì xì lấy hên!"' }
        ]
      }
    },
    {
      id: 'friends', type: 'house', x: 280, y: 840, roofColor: '#4a90d9', wallColor: '#edf7ff',
      name: 'Hội Bạn Thân Lầy Lội', role: 'Hài hước • Thích chúc bắt trend & vui vẻ', icon: '🥳', bg: '#d9f4ff',
      baseMin: 50000, baseMax: 180000,
      greet: (name) => `"Ê ${name} tới rồi kìa! Nổ ngay một câu chúc cực cháy cho cả hội năm nay lên hương coi!"`,
      wishes: [
        { text: '🔥 "Chúc cả hội năm mới tiền đầy túi, tình đầy tim, không ai bị deadline dí nữa!"', bonus: 1.4, mood: +12, reply: '"Đỉnh nóc kịch trần! Câu này duyệt 10 điểm không có nhưng!"' },
        { text: '🍀 "Chúc mọi người năm mới an khang thịnh vượng, vạn sự như ý nhé."', bonus: 1.0, mood: +4, reply: '"Ủa nay văn vở nghiêm túc thế, nhưng vẫn duyệt nha!"' },
        { text: '😜 "Chúc mấy đứa năm nay trả nợ cũ đầy đủ cho tao nhờ!"', bonus: 0.85, mood: +2, reply: '"Á à, mùng 1 không nhắc chuyện nợ nần nhé bạn hiền!"' }
      ],
      toughQ: {
        question: '"Khai thật đi, hôm nay đi chúc Tết gom được bao nhiêu rồi? Có định khao cả nhóm chầu trà sữa không?"',
        answers: [
          { text: '🧋 "Yên tâm! Tí nữa bốc bao lì xì xong đứa nào hên nhất khao trà sữa full topping!"', bonus: 1.3, mood: +10, reply: '"Chốt kèo! Rút bao lì xì của tụi tao góp vui trước đi!"' },
          { text: '🎲 "Để tao ra sòng Bầu Cua làm ván lớn rồi khao cả hội ăn lẩu luôn!"', bonus: 1.2, mood: +6, reply: '"Chất chơi thế! Chúc mày thắng đậm nha!"' },
          { text: '🙈 "Làm gì có đồng nào, nãy giờ toàn đi ăn ké bánh mứt thôi!"', bonus: 0.9, mood: -5, reply: '"Xạo ke quá nha! Thôi vẫn lì xì cho đỡ tủi!"' }
        ]
      }
    },
    {
      id: 'boss', type: 'house', x: 840, y: 860, roofColor: '#7b5ec9', wallColor: '#f5f0ff',
      name: 'Nhà Sếp / Thầy Cô', role: 'Tinh tế • Chúc chân thành & lịch sự', icon: '🎓', bg: '#e8dcff',
      baseMin: 100000, baseMax: 280000,
      greet: (name) => `"Chào ${name}, cảm ơn em đã ghé chúc Tết đầu năm! Năm mới em có lời chúc gì không?"`,
      wishes: [
        { text: '🌟 "Em chúc anh/chị (thầy/cô) năm mới thật nhiều sức khỏe, sự nghiệp thăng hoa và luôn truyền cảm hứng cho tụi em ạ!"', bonus: 1.45, mood: +10, reply: '"Lời chúc rất chân thành và tinh tế! Cảm ơn em nhiều nhé!"' },
        { text: '🧧 "Chúc năm mới vạn sự như ý, tài lộc đầy nhà ạ!"', bonus: 1.05, mood: +4, reply: '"Cảm ơn em, chúc em năm mới cũng thật nhiều thành công!"' },
        { text: '😴 "Em chúc năm nay cho tụi em nghỉ lễ dài hơn và ít deadline hơn ạ!"', bonus: 0.75, mood: -8, reply: '"Haha ước mơ chính đáng đấy, nhưng để xem thái độ làm việc đã nhé!"' }
      ],
      toughQ: {
        question: '"Mục tiêu lớn nhất trong năm mới của em là gì nào?"',
        answers: [
          { text: '🚀 "Em muốn nâng cấp bản thân, làm việc hiệu quả hơn và đạt kết quả thật rực rỡ ạ!"', bonus: 1.35, mood: +10, reply: '"Rất tuyệt vời! Cầm bao lì xì lấy may cho mục tiêu năm mới nhé!"' },
          { text: '🌈 "Em mong cân bằng giữa công việc và cuộc sống, luôn vui vẻ và khỏe mạnh ạ!"', bonus: 1.2, mood: +8, reply: '"Suy nghĩ rất tích cực! Chúc em làm được nhé!"' },
          { text: '🤷 "Em cũng chưa nghĩ ra nữa, tới đâu hay tới đó ạ!"', bonus: 0.85, mood: -6, reply: '"Năm mới nên có kế hoạch rõ ràng sẽ dễ thành công hơn em nhé!"' }
        ]
      }
    },
    {
      id: 'crush', type: 'house', x: 1400, y: 840, roofColor: '#f06292', wallColor: '#fff0f6',
      name: 'Nhà Crush / Người Thương', role: 'Ngọt ngào • Tim đập chân run', icon: '💖', bg: '#ffd6e8',
      baseMin: 80000, baseMax: 220000,
      greet: (name) => `"Ơ ${name} sang chúc Tết thật à? Hôm nay nhìn bạn dễ thương quá, chúc mình câu gì đi!"`,
      wishes: [
        { text: '💗 "Chúc cậu năm mới lúc nào cũng cười tươi như hôm nay, và năm nay có thêm mình ở bên cạnh nữa nhé!"', bonus: 1.5, mood: +18, reply: '"Úi... nói thế làm mình ngại đỏ cả mặt rồi nè! 💓"' },
        { text: '🌸 "Chúc cậu năm mới bình an, hạnh phúc và mọi điều ước đều thành hiện thực!"', bonus: 1.15, mood: +8, reply: '"Cảm ơn cậu nha, lời chúc dễ thương quá!"' },
        { text: '🤖 "Chúc bạn năm mới khỏe mạnh, học giỏi, ăn nhiều chóng lớn!"', bonus: 0.85, mood: -4, reply: '"Haha nghe như chúc em bé vậy, nhưng cũng cảm ơn nha!"' }
      ],
      toughQ: {
        question: '"Mùng 2 này cậu có bận đi đâu không? Hay mình đi dạo phố hoa chụp ảnh Tết chung nhé?"',
        answers: [
          { text: '📸 "Với cậu thì lúc nào mình cũng rảnh! Để mình chuẩn bị máy ảnh xịn nhất luôn!"', bonus: 1.4, mood: +15, reply: '"Hẹn rồi đó nha! Tặng cậu bao lì xì giữ chỗ nè! 🧧"' },
          { text: '🧋 "Đi chứ! Mình còn biết quán trà sữa mở xuyên Tết ngon cực!"', bonus: 1.2, mood: +10, reply: '"Tuyệt quá, chốt lịch luôn nha!"' },
          { text: '😅 "Để mình xem lịch họ hàng đã nha..."', bonus: 0.85, mood: -8, reply: '"Ừa... khi nào rảnh thì nhắn mình nhé!"' }
        ]
      }
    }
  ];

  // Special Locations: Bau Cua, Market, and Temple (Chùa Cầu An)
  const STALLS = [
    { id: 'baucua', type: 'baucua', x: 520, y: 540, name: 'Sòng Bầu Cua', icon: '🎲', roofColor: '#e6a825', wallColor: '#fff5d6' },
    { id: 'market', type: 'market', x: 1160, y: 540, name: 'Phiên Chợ Tết', icon: '🛍️', roofColor: '#e55365', wallColor: '#ffeef0' },
    { id: 'temple', type: 'temple', x: 840, y: 500, name: 'Chùa Cầu An (Xin Xăm)', icon: '🛕', roofColor: '#c92a2a', wallColor: '#fff2cc' }
  ];

  const ALL_LOCATIONS = [...HOUSES, ...STALLS];

  const TREES = [
    { x: 120, y: 150, type: 'dao' }, { x: 470, y: 140, type: 'mai' },
    { x: 660, y: 140, type: 'dao' }, { x: 1020, y: 140, type: 'mai' },
    { x: 1210, y: 150, type: 'dao' }, { x: 1560, y: 160, type: 'mai' },
    { x: 120, y: 540, type: 'mai' }, { x: 1560, y: 540, type: 'dao' },
    { x: 130, y: 950, type: 'dao' }, { x: 480, y: 960, type: 'mai' },
    { x: 670, y: 960, type: 'dao' }, { x: 1010, y: 960, type: 'mai' },
    { x: 1210, y: 950, type: 'dao' }, { x: 1560, y: 940, type: 'mai' }
  ];

  const NPCS = [
    { x: 680, y: 360, vx: 26, vy: 0, minX: 560, maxX: 1100, color: '#ff85a2', emoji: '👧', bob: 0 },
    { x: 960, y: 710, vx: -24, vy: 0, minX: 560, maxX: 1100, color: '#4ea8de', emoji: '👦', bob: 1.5 },
    { x: 390, y: 420, vx: 0, vy: 22, minY: 340, maxY: 700, color: '#f4b942', emoji: '🧓', bob: 2.3 },
    { x: 1290, y: 640, vx: 0, vy: -22, minY: 340, maxY: 700, color: '#9b72cf', emoji: '👩', bob: 3.1 }
  ];

  const BC_ANIMALS = [
    { id: 'bau', name: 'Bầu', emoji: '🍐' },
    { id: 'cua', name: 'Cua', emoji: '🦀' },
    { id: 'tom', name: 'Tôm', emoji: '🦐' },
    { id: 'ca', name: 'Cá', emoji: '🐟' },
    { id: 'ga', name: 'Gà', emoji: '🐓' },
    { id: 'nai', name: 'Nai', emoji: '🦌' }
  ];

  const RANDOM_WISHES = [
    '🌸 Chúc bạn năm mới An Khang Thịnh Vượng, tiền vào cửa trước, vàng vào cửa sau, hai cái gặp nhau chui vào két sắt! 🧧✨',
    '🎆 Năm mới chúc bạn: Sức khỏe vô biên, kiếm được nhiều tiền, đời sướng như tiên, chẳng ai làm phiền! 💰🏮',
    '🧧 Xuân sang chúc bạn: Công việc hanh thông, tình duyên nở rộ, deadline tránh xa, lì xì đầy túi! 🌸💖',
    '🏮 Chúc Mừng Năm Mới! Chúc bạn năm nay cười tươi mỗi ngày, đi đâu cũng gặp quý nhân, làm gì cũng đại thắng! ✨🎉'
  ];

  // --- Game State ---
  const state = {
    playerName: 'Bạn Trẻ',
    gender: 'female', // 'female' | 'male'
    day: 1,
    turnsLeft: 5,
    maxTurns: 5,
    money: 80000,
    mood: 100,
    totalVisits: 0,
    visitedToday: new Set(),
    fortuneToday: null,
    luckyCharmOwned: false,
    // Wardrobe owned & equipped
    ownedOutfits: new Set(['starter_red', 'starter_pink', 'starter_yellow', 'starter_blue']),
    ownedAccessories: new Set(['none', 'glasses_none', 'hand_none']),
    ownedVehicles: new Set(['walk']),
    equipped: {
      outfit: 'starter_red',
      head: 'none',
      face: 'glasses_none',
      hand: 'hand_none',
      vehicle: 'walk'
    },
    marketTab: 'all',
    freeMode: false,
    currentVisit: null,
    bcUnit: 20000,
    bcBets: { bau: 0, cua: 0, tom: 0, ca: 0, ga: 0, nai: 0 },
    bcRolling: false,
    // Player 2D physics
    player: {
      x: 840,
      y: 620,
      baseSpeed: 230,
      facing: 1,
      walkPhase: 0,
      moving: false,
      target: null
    },
    camera: { x: 0, y: 0 },
    nearbyLoc: null,
    groundEnvelopes: [],
    petals: [],
    fireworks: [], // rockets & particles on map!
    trailParticles: [] // scooter stars / bike breeze
  };

  const keys = { up: false, down: false, left: false, right: false };

  // --- DOM ---
  const $ = (id) => document.getElementById(id);
  const canvas = $('world-canvas');
  const ctx = canvas.getContext('2d');
  const prevCanvas = $('preview-canvas');
  const pCtx = prevCanvas.getContext('2d');

  const dom = {
    hudDay: $('hud-day'),
    hudTurns: $('hud-turns'),
    hudMood: $('hud-mood'),
    hudMoney: $('hud-money'),
    buffTags: $('buff-tags'),
    fxLayer: $('fx-layer'),
    interactPrompt: $('interact-prompt'),
    interactText: $('interact-text'),
    btnInteract: $('btn-interact'),
    modalWelcome: $('modal-welcome'),
    modalVisit: $('modal-visit'),
    modalTemple: $('modal-temple'),
    modalWardrobe: $('modal-wardrobe'),
    modalBauCua: $('modal-baucua'),
    modalMarket: $('modal-market'),
    modalSummary: $('modal-summary'),
    modalShare: $('modal-share'),
    visitAvatar: $('visit-avatar'),
    visitHouseName: $('visit-house-name'),
    visitHostRole: $('visit-host-role'),
    visitStepBadge: $('visit-step-badge'),
    visitDialogue: $('visit-dialogue'),
    visitChoices: $('visit-choices'),
    envelopesStage: $('envelopes-stage'),
    visitResult: $('visit-result'),
    visitResultText: $('visit-result-text'),
    shakerCup: $('shaker-cup'),
    fortunePaper: $('fortune-paper'),
    fortuneTier: $('fortune-tier'),
    fortuneTitle: $('fortune-title'),
    fortunePoem: $('fortune-poem'),
    fortuneBuff: $('fortune-buff'),
    btnDrawFortune: $('btn-draw-fortune'),
    previewSpeed: $('preview-speed'),
    wardrobeSections: $('wardrobe-sections'),
    marketMoney: $('market-money'),
    marketGrid: $('market-grid'),
    bcMoney: $('bc-money'),
    bcTotalBet: $('bc-total-bet'),
    bcBoard: $('baucua-board'),
    bcResultMsg: $('bc-result-msg'),
    summaryTitle: $('summary-title'),
    summaryRank: $('summary-rank'),
    sumMoney: $('sum-money'),
    sumVisits: $('sum-visits'),
    sumMood: $('sum-mood'),
    summaryNote: $('summary-note'),
    sharePreview: $('share-preview')
  };

  function isModalOpen() {
    return (
      !dom.modalWelcome.classList.contains('hidden') ||
      !dom.modalVisit.classList.contains('hidden') ||
      !dom.modalTemple.classList.contains('hidden') ||
      !dom.modalWardrobe.classList.contains('hidden') ||
      !dom.modalBauCua.classList.contains('hidden') ||
      !dom.modalMarket.classList.contains('hidden') ||
      !dom.modalSummary.classList.contains('hidden') ||
      !dom.modalShare.classList.contains('hidden')
    );
  }

  function floatText(text, color = '#d92b40') {
    const el = document.createElement('div');
    el.className = 'float-fx';
    el.textContent = text;
    el.style.left = `${window.innerWidth / 2 + (Math.random() * 100 - 50)}px`;
    el.style.top = `${window.innerHeight * 0.42}px`;
    el.style.color = color;
    dom.fxLayer.appendChild(el);
    setTimeout(() => el.remove(), 1100);
  }

  // --- Equipped Helpers ---
  function getEquippedOutfit() { return OUTFITS.find((o) => o.id === state.equipped.outfit) || OUTFITS[0]; }
  function getEquippedVehicle() { return VEHICLES.find((v) => v.id === state.equipped.vehicle) || VEHICLES[0]; }

  function getTotalMoneyMultiplier() {
    let mult = 1;
    mult += getEquippedOutfit().bonus || 0;
    if (state.equipped.head === 'non_la') mult += 0.05;
    if (state.equipped.head === 'hoa_dao') mult += 0.05;
    if (state.equipped.head === 'dau_lan') mult += 0.12;
    if (state.equipped.face === 'sunglasses') mult += 0.08;
    if (state.equipped.hand === 'gift_basket') mult += 0.25;
    if (state.equipped.hand === 'lantern_hand') mult += 0.10;
    if (state.fortuneToday?.buffType === 'money_boost') mult += 0.30;
    if (state.fortuneToday?.buffType === 'balanced') mult += 0.15;
    return mult;
  }

  // --- Fireworks System on Map ---
  function launchFireworks(count = 3) {
    const colors = ['#ff4d6d', '#ffd166', '#4cc9f0', '#ff9ebb', '#80ed99', '#c77dff'];
    for (let i = 0; i < count; i++) {
      setTimeout(() => {
        const cx = state.camera.x + 180 + Math.random() * (canvas.width - 360);
        const cy = state.camera.y + 90 + Math.random() * (canvas.height * 0.45);
        const color = colors[Math.floor(Math.random() * colors.length)];
        const color2 = colors[Math.floor(Math.random() * colors.length)];
        sfx.fireworkBoom();

        const particles = [];
        const total = 34;
        for (let j = 0; j < total; j++) {
          const angle = (Math.PI * 2 * j) / total + (Math.random() * 0.15);
          const speed = 70 + Math.random() * 140;
          particles.push({
            x: cx,
            y: cy,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            life: 1,
            decay: 0.75 + Math.random() * 0.45,
            size: 3 + Math.random() * 3,
            color: j % 2 === 0 ? color : color2
          });
        }
        state.fireworks.push(...particles);
      }, i * 240);
    }
  }

  // --- Ground Envelopes & Petals ---
  function spawnGroundEnvelopes() {
    const spots = [
      { x: 450, y: 360 }, { x: 1200, y: 360 },
      { x: 450, y: 710 }, { x: 1200, y: 710 },
      { x: 680, y: 540 }, { x: 1000, y: 540 }
    ];
    state.groundEnvelopes = spots.map((s, i) => ({
      id: i,
      x: s.x + (Math.random() * 60 - 30),
      y: s.y + (Math.random() * 40 - 20),
      amount: Math.random() < 0.4 ? 20000 : 10000,
      collected: false,
      bob: Math.random() * Math.PI * 2
    }));
  }

  function initPetals() {
    state.petals = Array.from({ length: 34 }, () => ({
      x: Math.random() * WORLD.w,
      y: Math.random() * WORLD.h,
      vx: 14 + Math.random() * 18,
      vy: 20 + Math.random() * 20,
      size: 4 + Math.random() * 4,
      color: Math.random() < 0.55 ? '#ff9ebb' : '#ffe066',
      rot: Math.random() * Math.PI * 2
    }));
  }

  // --- HUD ---
  function updateHUD() {
    dom.hudDay.textContent = `Mùng ${state.day} Tết`;
    dom.hudTurns.textContent = `${state.turnsLeft}/${state.maxTurns}`;
    dom.hudMood.textContent = `${state.mood}%`;
    dom.hudMoney.textContent = fmtVND(state.money);

    const chips = [];
    const veh = getEquippedVehicle();
    chips.push(`<span class="buff-chip">${veh.icon} ${veh.name} (${veh.speedMult}x)</span>`);
    const out = getEquippedOutfit();
    chips.push(`<span class="buff-chip">👘 ${out.name}</span>`);
    if (state.equipped.head !== 'none') {
      const a = ACCESSORIES.find((x) => x.id === state.equipped.head);
      if (a) chips.push(`<span class="buff-chip">${a.icon} ${a.name}</span>`);
    }
    if (state.equipped.hand !== 'hand_none') {
      const a = ACCESSORIES.find((x) => x.id === state.equipped.hand);
      if (a) chips.push(`<span class="buff-chip">${a.icon} ${a.name}</span>`);
    }
    if (state.fortuneToday) {
      chips.push(`<span class="buff-chip fortune-chip">🎋 ${state.fortuneToday.title}</span>`);
    }
    dom.buffTags.innerHTML = chips.join('');
  }

  // --- Interactions ---
  function interactWithLocation(loc) {
    if (!loc) return;
    state.player.target = null;
    if (loc.type === 'baucua') {
      sfx.click();
      renderBauCua();
      dom.modalBauCua.classList.remove('hidden');
      return;
    }
    if (loc.type === 'market') {
      sfx.click();
      renderMarket();
      dom.modalMarket.classList.remove('hidden');
      return;
    }
    if (loc.type === 'temple') {
      openTemple();
      return;
    }
    if (loc.type === 'house') {
      if (state.visitedToday.has(loc.id)) {
        floatText(`✅ Hôm nay bạn đã ghé ${loc.name} rồi!`, '#2f9e73');
        sfx.click();
        return;
      }
      startVisit(loc);
    }
  }

  // --- Temple (Đi Chùa Xin Xăm) ---
  function openTemple() {
    sfx.templeBell();
    dom.modalTemple.classList.remove('hidden');
    if (state.fortuneToday) {
      showFortunePaper(state.fortuneToday);
      dom.btnDrawFortune.disabled = true;
      dom.btnDrawFortune.textContent = '✅ Đã xin xăm hôm nay (Mùng sau xin tiếp nhé!)';
    } else {
      dom.fortunePaper.classList.add('hidden');
      dom.btnDrawFortune.disabled = false;
      dom.btnDrawFortune.textContent = '🎋 Lắc Ống Xin Xăm!';
    }
  }

  function showFortunePaper(f) {
    dom.fortuneTier.textContent = f.tier;
    dom.fortuneTitle.textContent = f.title;
    dom.fortunePoem.textContent = f.poem;
    dom.fortuneBuff.textContent = f.buffLabel;
    dom.fortunePaper.classList.remove('hidden');
  }

  function drawFortune() {
    if (state.fortuneToday) return;
    dom.btnDrawFortune.disabled = true;
    dom.shakerCup.classList.add('shaking');
    sfx.click();

    setTimeout(() => {
      dom.shakerCup.classList.remove('shaking');
      const f = FORTUNES[Math.floor(Math.random() * FORTUNES.length)];
      state.fortuneToday = f;
      state.money += f.instantBonus;
      if (f.buffType === 'mood_turn') {
        state.mood = 100;
        state.turnsLeft += 1;
      } else if (f.buffType === 'balanced') {
        state.mood = Math.min(100, state.mood + 15);
      }
      sfx.templeBell();
      sfx.jackpot();
      showFortunePaper(f);
      dom.btnDrawFortune.textContent = '✅ Đã nhận lộc quẻ xăm hôm nay!';
      floatText(`🎋 Quẻ ${f.title}! +${fmtVND(f.instantBonus)}`, '#c92a2a');
      updateHUD();
    }, 850);
  }

  // --- Wardrobe (Tủ Đồ & Mặc Thử) ---
  function openWardrobe() {
    sfx.click();
    renderWardrobe();
    dom.modalWardrobe.classList.remove('hidden');
  }

  function renderWardrobe() {
    $('btn-w-female').classList.toggle('active', state.gender === 'female');
    $('btn-w-male').classList.toggle('active', state.gender === 'male');
    const veh = getEquippedVehicle();
    dom.previewSpeed.textContent = `${veh.icon} ${veh.name} (${veh.speedMult}x)`;

    const groups = [
      {
        title: '👘 Trang phục Áo Dài',
        items: OUTFITS.map((o) => ({
          id: o.id,
          label: `${o.icon || '👘'} ${o.name}`,
          owned: state.ownedOutfits.has(o.id),
          equipped: state.equipped.outfit === o.id,
          onSelect: () => { state.equipped.outfit = o.id; }
        }))
      },
      {
        title: '👒 Phụ kiện đầu (Mũ / Hoa / Đầu Lân)',
        items: ACCESSORIES.filter((a) => a.slot === 'head').map((a) => ({
          id: a.id,
          label: `${a.icon} ${a.name}`,
          owned: state.ownedAccessories.has(a.id),
          equipped: state.equipped.head === a.id,
          onSelect: () => { state.equipped.head = a.id; }
        }))
      },
      {
        title: '🕶️ Phụ kiện mắt & 🍊 Cầm tay',
        items: ACCESSORIES.filter((a) => a.slot === 'face' || a.slot === 'hand').map((a) => ({
          id: a.id,
          label: `${a.icon} ${a.name}`,
          owned: state.ownedAccessories.has(a.id),
          equipped: state.equipped[a.slot] === a.id,
          onSelect: () => { state.equipped[a.slot] = a.id; }
        }))
      },
      {
        title: '🛵 Phương tiện di chuyển (Chạy nhanh trên map)',
        items: VEHICLES.map((v) => ({
          id: v.id,
          label: `${v.icon} ${v.name} (${v.speedMult}x)`,
          owned: state.ownedVehicles.has(v.id),
          equipped: state.equipped.vehicle === v.id,
          onSelect: () => { state.equipped.vehicle = v.id; }
        }))
      }
    ];

    dom.wardrobeSections.innerHTML = '';
    groups.forEach((g) => {
      const wrap = document.createElement('div');
      wrap.innerHTML = `<div class="w-group-title">${g.title}</div><div class="w-items-row"></div>`;
      const row = wrap.querySelector('.w-items-row');
      g.items.forEach((it) => {
        const btn = document.createElement('button');
        btn.className = `w-chip${it.equipped ? ' equipped' : ''}${it.owned ? '' : ' locked'}`;
        btn.textContent = it.owned ? it.label : `🔒 ${it.label}`;
        if (it.owned) {
          btn.addEventListener('click', () => {
            it.onSelect();
            sfx.click();
            updateHUD();
            renderWardrobe();
          });
        }
        row.appendChild(btn);
      });
      dom.wardrobeSections.appendChild(wrap);
    });
  }

  // --- Market (Chợ Tết) ---
  function renderMarket() {
    dom.marketMoney.textContent = fmtVND(state.money);
    const allItems = [
      ...VEHICLES.filter((v) => v.price > 0).map((v) => ({
        ...v, cat: 'vehicle', owned: state.ownedVehicles.has(v.id),
        buy: () => { state.ownedVehicles.add(v.id); state.equipped.vehicle = v.id; }
      })),
      ...OUTFITS.filter((o) => o.price > 0).map((o) => ({
        ...o, cat: 'outfit', owned: state.ownedOutfits.has(o.id),
        buy: () => { state.ownedOutfits.add(o.id); state.equipped.outfit = o.id; }
      })),
      ...ACCESSORIES.filter((a) => a.price > 0).map((a) => ({
        ...a, cat: 'accessory', owned: state.ownedAccessories.has(a.id),
        buy: () => { state.ownedAccessories.add(a.id); state.equipped[a.slot] = a.id; }
      })),
      ...CONSUMABLES.map((c) => ({
        ...c, cat: 'consumable', owned: c.oneTime && state.luckyCharmOwned,
        buy: () => {
          if (c.id === 'luckyCharm') state.luckyCharmOwned = true;
          else if (c.id === 'banhChung') {
            state.mood = Math.min(100, state.mood + 30);
            state.turnsLeft += 1;
          }
        }
      }))
    ];

    const filtered = state.marketTab === 'all' ? allItems : allItems.filter((i) => i.cat === state.marketTab);
    dom.marketGrid.innerHTML = '';

    filtered.forEach((item) => {
      const canBuy = !item.owned && state.money >= item.price;
      const card = document.createElement('div');
      card.className = 'market-item';
      card.innerHTML = `
        <div class="market-item-top"><span style="font-size:1.45rem">${item.icon || '🎁'}</span><span>${item.name}</span></div>
        <p>${item.desc}</p>
        <button class="buy-market-btn${item.owned ? ' owned-btn' : ''}" ${canBuy ? '' : 'disabled'}>
          ${item.owned ? '✅ Đã mua (Mặc trong Tủ Đồ)' : `Mua & Mặc ngay • ${fmtVND(item.price)}`}
        </button>
      `;
      const btn = card.querySelector('.buy-market-btn');
      if (canBuy) {
        btn.addEventListener('click', () => {
          state.money -= item.price;
          item.buy();
          sfx.good();
          floatText(`Đã sắm ${item.icon || ''} ${item.name}!`, '#2f9e73');
          updateHUD();
          renderMarket();
        });
      }
      dom.marketGrid.appendChild(card);
    });
  }

  // --- Visit Flow ---
  function startVisit(house) {
    if (state.turnsLeft <= 0) { advanceDay(); return; }
    sfx.click();
    state.currentVisit = { house, step: 1, multiplier: 1 };

    dom.visitAvatar.textContent = house.icon;
    dom.visitAvatar.style.background = house.bg;
    dom.visitHouseName.textContent = house.name;
    dom.visitHostRole.textContent = house.role;
    dom.visitStepBadge.textContent = 'Bước 1/3 • Chúc Tết';
    dom.visitDialogue.textContent = house.greet(state.playerName);
    dom.envelopesStage.classList.add('hidden');
    dom.visitResult.classList.add('hidden');
    renderChoices(house.wishes, handleWishChoice);
    dom.modalVisit.classList.remove('hidden');
  }

  function renderChoices(list, handler) {
    dom.visitChoices.innerHTML = '';
    dom.visitChoices.classList.remove('hidden');
    list.forEach((opt) => {
      const btn = document.createElement('button');
      btn.className = 'choice-btn';
      btn.textContent = opt.text;
      btn.addEventListener('click', () => handler(opt));
      dom.visitChoices.appendChild(btn);
    });
  }

  function applyMood(delta) {
    let actual = delta;
    if (actual < 0 && state.equipped.outfit === 'gam_do') actual = Math.round(actual * 0.5);
    state.mood = Math.max(0, Math.min(100, state.mood + actual));
    updateHUD();
  }

  function handleWishChoice(opt) {
    const v = state.currentVisit;
    v.multiplier *= opt.bonus;
    applyMood(opt.mood);
    if (opt.bonus >= 1.2) sfx.good();
    else if (opt.bonus < 0.9) sfx.awkward();
    else sfx.click();
    v.step = 2;
    dom.visitStepBadge.textContent = 'Bước 2/3 • Đối đáp Tết';
    dom.visitDialogue.textContent = `${opt.reply}\n\n${v.house.toughQ.question}`;
    renderChoices(v.house.toughQ.answers, handleToughAnswer);
  }

  function handleToughAnswer(opt) {
    const v = state.currentVisit;
    v.multiplier *= opt.bonus;
    applyMood(opt.mood);
    if (opt.bonus >= 1.2) sfx.good();
    else if (opt.bonus < 0.9) sfx.awkward();
    else sfx.click();
    v.step = 3;
    dom.visitStepBadge.textContent = 'Bước 3/3 • Bốc Lì Xì';
    dom.visitDialogue.textContent = opt.reply;
    dom.visitChoices.classList.add('hidden');
    dom.envelopesStage.classList.remove('hidden');
  }

  function pickEnvelope() {
    const v = state.currentVisit;
    if (!v || v.step !== 3) return;
    v.step = 4;

    const itemMult = getTotalMoneyMultiplier();
    const luckyBoost = state.luckyCharmOwned ? 1.3 : 1;
    const raw = (v.house.baseMin + Math.random() * (v.house.baseMax - v.house.baseMin)) * v.multiplier * itemMult * luckyBoost;
    const reward = Math.max(20000, Math.round(raw / 10000) * 10000);

    state.money += reward;
    state.totalVisits += 1;
    state.turnsLeft -= 1;
    state.visitedToday.add(v.house.id);

    sfx.jackpot();
    floatText(`+${fmtVND(reward)} 🧧`, '#d92b40');
    dom.envelopesStage.classList.add('hidden');
    dom.visitResultText.textContent = `🎉 Chúc mừng! Bạn mở bao lì xì được ${fmtVND(reward)}!`;
    dom.visitResult.classList.remove('hidden');
    updateHUD();
  }

  function finishVisit() {
    dom.modalVisit.classList.add('hidden');
    state.currentVisit = null;
    launchFireworks(2);
    if (state.turnsLeft <= 0 || state.visitedToday.size >= HOUSES.length) {
      advanceDay();
    }
  }

  function advanceDay() {
    if (state.day === 3 && !state.freeMode) {
      showSummary();
      return;
    }
    state.day += 1;
    state.turnsLeft = state.maxTurns;
    state.visitedToday.clear();
    state.fortuneToday = null;
    spawnGroundEnvelopes();
    launchFireworks(4);
    floatText(`🌅 Chào Mùng ${state.day} Tết! Lì xì rơi mới & Quẻ xăm mới!`, '#c97b00');
    sfx.good();
    updateHUD();
  }

  function getRank() {
    if (state.money >= 2500000) return '👑 Đại Gia Mùa Xuân';
    if (state.money >= 1500000) return '🧧 Chiến Thần Săn Lì Xì';
    if (state.money >= 800000) return '🌸 Cao Thủ Chúc Tết';
    return '🐱 Bé Ngoan Hái Lộc';
  }

  function showSummary() {
    dom.summaryTitle.textContent = `🎆 Hoàn thành 3 ngày Tết rực rỡ, ${state.playerName}!`;
    dom.summaryRank.textContent = `Danh hiệu: ${getRank()}`;
    dom.sumMoney.textContent = fmtVND(state.money);
    dom.sumVisits.textContent = `${state.totalVisits} nhà`;
    dom.sumMood.textContent = `${state.mood}%`;
    dom.summaryNote.textContent = 'Một mùa xuân đầy tiếng cười, pháo hoa và lì xì! Bạn có thể copy thiệp khoe bạn bè hoặc tiếp tục dạo phố Mùng 4+.';
    dom.modalSummary.classList.remove('hidden');
    launchFireworks(5);
    sfx.jackpot();
  }

  // --- Bau Cua ---
  function renderBauCua() {
    dom.bcMoney.textContent = fmtVND(state.money);
    const totalBet = Object.values(state.bcBets).reduce((a, b) => a + b, 0);
    dom.bcTotalBet.textContent = fmtVND(totalBet);
    dom.bcBoard.innerHTML = '';
    BC_ANIMALS.forEach((a) => {
      const bet = state.bcBets[a.id];
      const cell = document.createElement('div');
      cell.className = `bc-cell${bet > 0 ? ' has-bet' : ''}`;
      cell.innerHTML = `<span class="bc-emoji">${a.emoji}</span><span class="bc-name">${a.name}</span><span class="bc-bet-amt">${bet > 0 ? fmtVND(bet) : ''}</span>`;
      cell.addEventListener('click', () => {
        if (state.bcRolling) return;
        if (state.money < state.bcUnit) { dom.bcResultMsg.textContent = '😅 Không đủ tiền trong ví!'; sfx.awkward(); return; }
        state.money -= state.bcUnit;
        state.bcBets[a.id] += state.bcUnit;
        sfx.click();
        updateHUD();
        renderBauCua();
      });
      dom.bcBoard.appendChild(cell);
    });
  }

  function clearBauCuaBets() {
    if (state.bcRolling) return;
    let refund = 0;
    Object.keys(state.bcBets).forEach((k) => { refund += state.bcBets[k]; state.bcBets[k] = 0; });
    state.money += refund;
    updateHUD();
    renderBauCua();
  }

  function rollBauCua() {
    if (state.bcRolling) return;
    const totalBet = Object.values(state.bcBets).reduce((a, b) => a + b, 0);
    if (totalBet <= 0) { dom.bcResultMsg.textContent = '👉 Hãy đặt cược ít nhất 1 con vật trước nhé!'; return; }
    state.bcRolling = true;
    sfx.click();
    dom.bcResultMsg.textContent = '🎲 Đang lắc bát Bầu Cua...';
    const diceEls = [$('die-0'), $('die-1'), $('die-2')];
    diceEls.forEach((d) => { d.textContent = '🎲'; d.classList.add('shaking'); });

    setTimeout(() => {
      const results = [0, 1, 2].map(() => BC_ANIMALS[Math.floor(Math.random() * BC_ANIMALS.length)]);
      diceEls.forEach((d, idx) => { d.classList.remove('shaking'); d.textContent = results[idx].emoji; });
      const counts = {};
      results.forEach((r) => { counts[r.id] = (counts[r.id] || 0) + 1; });
      let payout = 0;
      Object.keys(state.bcBets).forEach((id) => {
        const bet = state.bcBets[id];
        if (bet > 0 && counts[id]) payout += bet + bet * counts[id];
        state.bcBets[id] = 0;
      });
      state.money += payout;
      if (payout > 0) {
        sfx.jackpot();
        dom.bcResultMsg.textContent = `🎉 Mở bát: ${results.map(r => r.emoji + ' ' + r.name).join(' • ')} — Nhận về ${fmtVND(payout)}!`;
        floatText(`+${fmtVND(payout)} 🎲`, '#d97706');
      } else {
        sfx.awkward();
        dom.bcResultMsg.textContent = `😅 Mở bát: ${results.map(r => r.emoji + ' ' + r.name).join(' • ')} — Chưa trúng ván này!`;
      }
      state.bcRolling = false;
      updateHUD();
      renderBauCua();
    }, 800);
  }

  // --- Share ---
  let wishIdx = 0;
  function buildShareText() {
    return `${RANDOM_WISHES[wishIdx % RANDOM_WISHES.length]}\n\n— Gửi từ ${state.playerName} 🧧 (Thành tích Du Xuân Săn Lì Xì: ${fmtVND(state.money)} • ${getRank()})`;
  }
  function copyText(text, btnEl) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => {
        const old = btnEl.textContent;
        btnEl.textContent = '✅ Đã copy! Dán gửi ngay';
        setTimeout(() => { btnEl.textContent = old; }, 2200);
      });
    } else {
      dom.sharePreview.select();
      document.execCommand('copy');
    }
  }

  // =========================================================================
  // CHARACTER RENDERER (Shared between 2D Map & Wardrobe Live Preview!)
  // =========================================================================
  function drawCharacter(c, x, y, facing, walkPhase, moving, now, showName = true) {
    const outfit = getEquippedOutfit();
    const veh = getEquippedVehicle();
    const bob = moving
      ? (veh.id === 'walk' ? Math.abs(Math.sin(walkPhase)) * 6 : Math.sin(walkPhase * 1.5) * 2)
      : Math.sin(now * 0.004) * 1.5;

    const rRect = (rx, ry, rw, rh, rr) => { c.beginPath(); c.roundRect(rx, ry, rw, rh, rr); c.fill(); };

    // Ground shadow
    c.fillStyle = 'rgba(84, 50, 42, 0.22)';
    c.beginPath();
    c.ellipse(x, y + 22, veh.id === 'walk' ? 18 : 28, 8, 0, 0, Math.PI * 2);
    c.fill();

    // Outfit golden aura
    if (outfit.aura) {
      c.strokeStyle = 'rgba(255, 209, 102, 0.85)';
      c.lineWidth = 3;
      c.beginPath();
      c.ellipse(x, y + 20, 26, 10, 0, 0, Math.PI * 2);
      c.stroke();
    }

    // Vehicle under player (Bicycle or Vespa Scooter!)
    const seatLift = veh.id === 'walk' ? 0 : 7;
    if (veh.id === 'bicycle') {
      // Two wheels
      c.strokeStyle = '#3b4252';
      c.lineWidth = 3;
      c.beginPath(); c.arc(x - 16, y + 16, 9, 0, Math.PI * 2); c.stroke();
      c.beginPath(); c.arc(x + 16, y + 16, 9, 0, Math.PI * 2); c.stroke();
      // Pastel mint frame
      c.strokeStyle = '#2ec4b6';
      c.lineWidth = 3.5;
      c.beginPath();
      c.moveTo(x - 16, y + 16); c.lineTo(x, y + 6); c.lineTo(x + 16, y + 16);
      c.moveTo(x + 12 * facing, y + 14); c.lineTo(x + 10 * facing, y - 4);
      c.stroke();
    } else if (veh.id === 'scooter') {
      // Vespa wheels
      c.fillStyle = '#3b4252';
      c.beginPath(); c.arc(x - 17, y + 18, 7.5, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(x + 17, y + 18, 7.5, 0, Math.PI * 2); c.fill();
      // Cute red-cream Vespa body
      c.fillStyle = '#ff6b6b';
      rRect(x - 22, y + 3 - bob * 0.4, 44, 15, 8);
      c.fillStyle = '#fff3d6';
      rRect(x + (facing > 0 ? 10 : -20), y - 8 - bob * 0.4, 10, 20, 5);
      // Headlight
      c.fillStyle = '#ffe066';
      c.beginPath(); c.arc(x + facing * 21, y - 3 - bob * 0.4, 4, 0, Math.PI * 2); c.fill();
    } else {
      // Walking feet
      const legSwing = moving ? Math.sin(walkPhase) * 5 : 0;
      c.fillStyle = '#54322a';
      c.beginPath();
      c.arc(x - 6, y + 16 + legSwing * 0.4, 4.5, 0, Math.PI * 2);
      c.arc(x + 6, y + 16 - legSwing * 0.4, 4.5, 0, Math.PI * 2);
      c.fill();
    }

    const py = y - seatLift - bob;

    // Female long hair behind back
    if (state.gender === 'female') {
      c.fillStyle = '#4a2c24';
      rRect(x - 15, py - 20, 30, 28, 12);
    }

    // Áo Dài body
    c.fillStyle = outfit.color;
    c.beginPath();
    c.moveTo(x - 11, py - 6);
    c.lineTo(x + 11, py - 6);
    c.lineTo(x + 14, py + 15);
    c.lineTo(x - 14, py + 15);
    c.closePath();
    c.fill();

    // Trim & festive button
    c.fillStyle = outfit.trim;
    c.beginPath(); c.arc(x, py + 2, 3.5, 0, Math.PI * 2); c.fill();
    c.fillRect(x - 11, py + 12, 22, 2.5);

    // Head
    c.fillStyle = '#ffe0cc';
    c.strokeStyle = '#54322a';
    c.lineWidth = 2;
    c.beginPath(); c.arc(x, py - 16, 14, 0, Math.PI * 2); c.fill(); c.stroke();

    // Hair bangs (gender difference!)
    c.fillStyle = '#4a2c24';
    c.beginPath(); c.arc(x, py - 19, 14, Math.PI, Math.PI * 2); c.fill();
    if (state.gender === 'female') {
      // Cute side hair & pink ribbon
      c.fillStyle = '#ff7096';
      c.beginPath(); c.arc(x - 11, py - 25, 4, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(x + 11, py - 25, 4, 0, Math.PI * 2); c.fill();
    } else {
      // Male spiky fringe
      c.beginPath();
      c.moveTo(x - 8, py - 30); c.lineTo(x - 2, py - 36); c.lineTo(x + 4, py - 30);
      c.fill();
    }

    // Eyes / Sunglasses
    const eyeOff = facing * 3;
    if (state.equipped.face === 'sunglasses') {
      c.fillStyle = '#1f2937';
      rRect(x - 10 + eyeOff, py - 19, 9, 6, 2);
      rRect(x + 1 + eyeOff, py - 19, 9, 6, 2);
      c.fillRect(x - 1 + eyeOff, py - 17, 2, 2);
    } else {
      c.fillStyle = '#3b211a';
      c.beginPath();
      c.arc(x - 4 + eyeOff, py - 15, 2.2, 0, Math.PI * 2);
      c.arc(x + 4 + eyeOff, py - 15, 2.2, 0, Math.PI * 2);
      c.fill();
    }

    // Blush
    c.fillStyle = 'rgba(255, 130, 155, 0.65)';
    c.beginPath();
    c.arc(x - 8 + eyeOff, py - 12, 2.6, 0, Math.PI * 2);
    c.arc(x + 8 + eyeOff, py - 12, 2.6, 0, Math.PI * 2);
    c.fill();

    // Head Accessory
    if (state.equipped.head === 'non_la') {
      c.fillStyle = '#f3d9a4';
      c.strokeStyle = '#c9a66b';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(x - 20, py - 24);
      c.lineTo(x, py - 41);
      c.lineTo(x + 20, py - 24);
      c.closePath();
      c.fill();
      c.stroke();
    } else if (state.equipped.head === 'hoa_dao') {
      c.font = '16px Nunito, sans-serif';
      c.textAlign = 'center';
      c.fillText('🌸', x + 10, py - 29);
    } else if (state.equipped.head === 'dau_lan') {
      c.font = '22px Nunito, sans-serif';
      c.textAlign = 'center';
      c.fillText('🦁', x, py - 33);
    }

    // Hand Accessory
    if (state.equipped.hand === 'gift_basket') {
      c.font = '17px Nunito, sans-serif';
      c.textAlign = 'center';
      c.fillText('🍊', x + facing * 19, py + 4);
    } else if (state.equipped.hand === 'lantern_hand') {
      c.font = '17px Nunito, sans-serif';
      c.textAlign = 'center';
      c.fillText('🏮', x + facing * 19, py + 4);
    }

    // Name Tag
    if (showName) {
      c.font = '900 12px Nunito, sans-serif';
      c.textAlign = 'center';
      const nw = c.measureText(state.playerName).width + 14;
      c.fillStyle = 'rgba(255, 255, 255, 0.9)';
      rRect(x - nw / 2, py - 52, nw, 18, 9);
      c.fillStyle = '#c43043';
      c.fillText(state.playerName, x, py - 43);
    }
  }

  // =========================================================================
  // 2D WORLD UPDATE & RENDER
  // =========================================================================
  function updateWorld(dt, now) {
    // Petals
    state.petals.forEach((p) => {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += dt * 1.4;
      if (p.x > WORLD.w) p.x = -10;
      if (p.y > WORLD.h) p.y = -10;
    });

    // Fireworks particles
    for (let i = state.fireworks.length - 1; i >= 0; i--) {
      const f = state.fireworks[i];
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      f.vy += 110 * dt; // gravity
      f.vx *= 0.985;
      f.life -= f.decay * dt;
      if (f.life <= 0) state.fireworks.splice(i, 1);
    }

    // Vehicle trail stars
    for (let i = state.trailParticles.length - 1; i >= 0; i--) {
      const t = state.trailParticles[i];
      t.life -= dt * 2.2;
      t.y -= dt * 12;
      if (t.life <= 0) state.trailParticles.splice(i, 1);
    }

    // NPCs
    NPCS.forEach((n) => {
      n.x += n.vx * dt;
      n.y += n.vy * dt;
      n.bob += dt * 5;
      if (n.vx !== 0 && (n.x < n.minX || n.x > n.maxX)) n.vx *= -1;
      if (n.vy !== 0 && (n.y < n.minY || n.y > n.maxY)) n.vy *= -1;
    });

    if (isModalOpen()) {
      state.player.moving = false;
      return;
    }

    const p = state.player;
    const speed = p.baseSpeed * getEquippedVehicle().speedMult;
    let dx = 0;
    let dy = 0;
    if (keys.left) dx -= 1;
    if (keys.right) dx += 1;
    if (keys.up) dy -= 1;
    if (keys.down) dy += 1;

    if (dx !== 0 || dy !== 0) {
      p.target = null;
      const len = Math.hypot(dx, dy);
      dx /= len; dy /= len;
      p.x += dx * speed * dt;
      p.y += dy * speed * dt;
      if (dx !== 0) p.facing = dx > 0 ? 1 : -1;
      p.moving = true;
      p.walkPhase += dt * 11;
    } else if (p.target) {
      const tx = p.target.x - p.x;
      const ty = p.target.y - p.y;
      const dist = Math.hypot(tx, ty);
      if (dist < 10) {
        const autoLoc = p.target.autoInteract;
        p.target = null;
        p.moving = false;
        if (autoLoc) interactWithLocation(autoLoc);
      } else {
        p.x += (tx / dist) * speed * dt;
        p.y += (ty / dist) * speed * dt;
        if (Math.abs(tx) > 2) p.facing = tx > 0 ? 1 : -1;
        p.moving = true;
        p.walkPhase += dt * 11;
      }
    } else {
      p.moving = false;
    }

    // Scooter / Bike trail sparkles
    if (p.moving && state.equipped.vehicle !== 'walk' && Math.random() < 0.35) {
      state.trailParticles.push({
        x: p.x - p.facing * 18,
        y: p.y + 14,
        life: 1,
        color: state.equipped.vehicle === 'scooter' ? '#ffd166' : '#ffffff'
      });
    }

    p.x = Math.max(55, Math.min(WORLD.w - 55, p.x));
    p.y = Math.max(70, Math.min(WORLD.h - 55, p.y));

    // Ground envelopes
    state.groundEnvelopes.forEach((env) => {
      if (env.collected) return;
      env.bob += dt * 4;
      if (Math.hypot(p.x - env.x, p.y - env.y) < 40) {
        env.collected = true;
        state.money += env.amount;
        sfx.pickup();
        floatText(`Nhặt lì xì +${fmtVND(env.amount)} 🧧`, '#d92b40');
        updateHUD();
      }
    });

    // Nearby location
    let closest = null;
    let closestDist = 115;
    ALL_LOCATIONS.forEach((loc) => {
      const doorY = loc.y + 44;
      const d = Math.hypot(p.x - loc.x, p.y - doorY);
      if (d < closestDist) { closestDist = d; closest = loc; }
    });

    state.nearbyLoc = closest;
    if (closest) {
      const visited = closest.type === 'house' && state.visitedToday.has(closest.id);
      dom.interactText.textContent = `${closest.icon} ${closest.name}${visited ? ' (Đã ghé)' : ''}`;
      dom.btnInteract.textContent = visited ? 'Đã ghé hôm nay' : 'Vào (Space)';
      dom.interactPrompt.classList.remove('hidden');
    } else {
      dom.interactPrompt.classList.add('hidden');
    }

    // Smooth camera
    const targetCamX = Math.max(0, Math.min(WORLD.w - canvas.width, p.x - canvas.width / 2));
    const targetCamY = Math.max(0, Math.min(WORLD.h - canvas.height, p.y - canvas.height / 2));
    state.camera.x += (targetCamX - state.camera.x) * Math.min(1, dt * 8);
    state.camera.y += (targetCamY - state.camera.y) * Math.min(1, dt * 8);
  }

  function drawRoundedRect(x, y, w, h, r) {
    ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
  }

  function drawWorld(now) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.translate(-state.camera.x, -state.camera.y);

    // Grass
    ctx.fillStyle = '#c8ebc0';
    ctx.fillRect(0, 0, WORLD.w, WORLD.h);
    ctx.fillStyle = '#bce3b3';
    for (let gx = 80; gx < WORLD.w; gx += 180) {
      for (let gy = 80; gy < WORLD.h; gy += 160) {
        ctx.beginPath(); ctx.ellipse(gx, gy, 42, 20, 0, 0, Math.PI * 2); ctx.fill();
      }
    }

    // Roads
    ctx.fillStyle = '#f6dfc1';
    drawRoundedRect(180, 500, 1320, 100, 36);
    drawRoundedRect(230, 305, 1220, 68, 28);
    drawRoundedRect(230, 705, 1220, 68, 28);
    drawRoundedRect(250, 290, 68, 520, 24);
    drawRoundedRect(806, 250, 68, 590, 24);
    drawRoundedRect(1366, 290, 68, 520, 24);

    // Central Square around Temple
    ctx.fillStyle = '#fde7cc';
    ctx.beginPath(); ctx.arc(840, 550, 135, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#f0be86'; ctx.lineWidth = 5; ctx.stroke();

    // Koi Ponds
    drawKoiPond(540, 390, now);
    drawKoiPond(1140, 700, now);

    // Trees
    TREES.forEach((t) => drawBlossomTree(t.x, t.y, t.type, now));

    // Locations
    ALL_LOCATIONS.forEach((loc) => drawLocation(loc, now));

    // Ground Envelopes
    state.groundEnvelopes.forEach((env) => {
      if (env.collected) return;
      const bounce = Math.sin(env.bob) * 5;
      ctx.fillStyle = 'rgba(84, 50, 42, 0.16)';
      ctx.beginPath(); ctx.ellipse(env.x, env.y + 14, 14, 6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.font = '26px Nunito, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('🧧', env.x, env.y + bounce);
    });

    // Click target marker
    if (state.player.target) {
      const pulse = 10 + Math.sin(now * 0.01) * 4;
      ctx.strokeStyle = '#e5485b'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(state.player.target.x, state.player.target.y, pulse, 0, Math.PI * 2); ctx.stroke();
    }

    // Vehicle trail sparkles
    state.trailParticles.forEach((t) => {
      ctx.globalAlpha = Math.max(0, t.life);
      ctx.fillStyle = t.color;
      ctx.beginPath(); ctx.arc(t.x, t.y, 4.5, 0, Math.PI * 2); ctx.fill();
    });
    ctx.globalAlpha = 1;

    // NPCs & Player sorted by Y
    const actors = [
      ...NPCS.map((n) => ({ kind: 'npc', y: n.y, data: n })),
      { kind: 'player', y: state.player.y, data: state.player }
    ].sort((a, b) => a.y - b.y);

    actors.forEach((a) => {
      if (a.kind === 'npc') drawNPC(a.data);
      else drawCharacter(ctx, a.data.x, a.data.y, a.data.facing, a.data.walkPhase, a.data.moving, now, true);
    });

    // Falling Petals
    state.petals.forEach((pt) => {
      ctx.save();
      ctx.translate(pt.x, pt.y);
      ctx.rotate(pt.rot);
      ctx.fillStyle = pt.color;
      ctx.beginPath(); ctx.ellipse(0, 0, pt.size, pt.size * 0.55, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    });

    // Fireworks Sparks in Sky!
    state.fireworks.forEach((f) => {
      ctx.globalAlpha = Math.max(0, f.life);
      ctx.fillStyle = f.color;
      ctx.beginPath(); ctx.arc(f.x, f.y, f.size, 0, Math.PI * 2); ctx.fill();
    });
    ctx.globalAlpha = 1;

    ctx.restore();
    drawMiniMap();

    // Update Wardrobe Live Preview when open
    if (!dom.modalWardrobe.classList.contains('hidden')) {
      pCtx.clearRect(0, 0, prevCanvas.width, prevCanvas.height);
      pCtx.save();
      pCtx.translate(100, 128);
      pCtx.scale(1.65, 1.65);
      drawCharacter(pCtx, 0, 0, 1, now * 0.008, true, now, false);
      pCtx.restore();
    }
  }

  function drawKoiPond(x, y, now) {
    ctx.fillStyle = '#9bdbf5'; ctx.strokeStyle = '#e0c7a5'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.ellipse(x, y, 54, 28, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    const fx = x + Math.cos(now * 0.0018) * 24;
    const fy = y + Math.sin(now * 0.0022) * 10;
    ctx.fillStyle = '#ff7b54';
    ctx.beginPath(); ctx.ellipse(fx, fy, 7, 4, 0, 0, Math.PI * 2); ctx.fill();
  }

  function drawBlossomTree(x, y, type, now) {
    const sway = Math.sin(now * 0.002 + x) * 2.5;
    ctx.fillStyle = 'rgba(84, 50, 42, 0.14)';
    ctx.beginPath(); ctx.ellipse(x, y + 26, 32, 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8b5a3c';
    drawRoundedRect(x - 7, y - 4, 14, 32, 5);
    ctx.fillStyle = type === 'dao' ? '#ff9ebb' : '#ffe066';
    ctx.beginPath();
    ctx.arc(x + sway, y - 22, 28, 0, Math.PI * 2);
    ctx.arc(x - 20 + sway, y - 10, 20, 0, Math.PI * 2);
    ctx.arc(x + 20 + sway, y - 10, 20, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawLocation(loc, now) {
    const isNear = state.nearbyLoc && state.nearbyLoc.id === loc.id;
    const visited = loc.type === 'house' && state.visitedToday.has(loc.id);

    ctx.fillStyle = isNear ? 'rgba(229, 72, 91, 0.28)' : 'rgba(255, 209, 102, 0.35)';
    ctx.beginPath(); ctx.ellipse(loc.x, loc.y + 48, isNear ? 44 : 34, isNear ? 18 : 13, 0, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = 'rgba(84, 50, 42, 0.16)';
    drawRoundedRect(loc.x - 68, loc.y + 22, 136, 26, 12);

    ctx.fillStyle = loc.wallColor; ctx.strokeStyle = '#d9b59c'; ctx.lineWidth = 3;
    drawRoundedRect(loc.x - 60, loc.y - 24, 120, 62, 12); ctx.stroke();

    ctx.fillStyle = loc.type === 'temple' ? '#b82525' : '#a85a3a';
    drawRoundedRect(loc.x - 16, loc.y + 6, 32, 32, 8);

    // Temple has tiered pagoda roof!
    ctx.fillStyle = loc.roofColor;
    ctx.beginPath();
    ctx.moveTo(loc.x - 76, loc.y - 18);
    ctx.lineTo(loc.x, loc.y - 68);
    ctx.lineTo(loc.x + 76, loc.y - 18);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3; ctx.stroke();

    if (loc.type === 'temple') {
      ctx.beginPath();
      ctx.moveTo(loc.x - 46, loc.y - 46);
      ctx.lineTo(loc.x, loc.y - 82);
      ctx.lineTo(loc.x + 46, loc.y - 46);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    const lSway = Math.sin(now * 0.004 + loc.x) * 2;
    ctx.fillStyle = '#ff4d5a';
    ctx.beginPath();
    ctx.arc(loc.x - 52 + lSway, loc.y - 8, 7, 0, Math.PI * 2);
    ctx.arc(loc.x + 52 + lSway, loc.y - 8, 7, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = '26px Nunito, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(loc.icon, loc.x, loc.y - 34);

    const label = `${loc.name}${visited ? ' ✅' : ''}`;
    ctx.font = '800 13px Nunito, sans-serif';
    const tw = ctx.measureText(label).width + 20;
    const labelY = loc.type === 'temple' ? loc.y - 108 : loc.y - 96;
    ctx.fillStyle = visited ? 'rgba(235, 252, 244, 0.94)' : 'rgba(255, 252, 246, 0.95)';
    ctx.strokeStyle = isNear ? '#e5485b' : '#f0c4b6'; ctx.lineWidth = 2.5;
    drawRoundedRect(loc.x - tw / 2, labelY, tw, 24, 12); ctx.stroke();
    ctx.fillStyle = visited ? '#257a58' : '#54322a';
    ctx.fillText(label, loc.x, labelY + 12);
  }

  function drawNPC(n) {
    const bob = Math.abs(Math.sin(n.bob)) * 4;
    ctx.fillStyle = 'rgba(84, 50, 42, 0.16)';
    ctx.beginPath(); ctx.ellipse(n.x, n.y + 18, 15, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = n.color;
    drawRoundedRect(n.x - 10, n.y - 2 - bob, 20, 20, 8);
    ctx.font = '24px Nunito, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(n.emoji, n.x, n.y - 12 - bob);
  }

  function drawMiniMap() {
    const mw = 164; const mh = 106;
    const mx = canvas.width - mw - 14; const my = 12;
    ctx.save();
    ctx.fillStyle = 'rgba(255, 250, 244, 0.9)';
    ctx.strokeStyle = '#e5485b'; ctx.lineWidth = 2.5;
    drawRoundedRect(mx, my, mw, mh, 12); ctx.stroke();
    const sx = mw / WORLD.w; const sy = mh / WORLD.h;

    ALL_LOCATIONS.forEach((loc) => {
      const visited = loc.type === 'house' && state.visitedToday.has(loc.id);
      ctx.fillStyle = loc.type === 'temple' ? '#9b5de5' : (loc.type === 'house' ? (visited ? '#52b788' : '#e5485b') : '#f4b942');
      ctx.beginPath(); ctx.arc(mx + loc.x * sx, my + loc.y * sy, 4.5, 0, Math.PI * 2); ctx.fill();
    });

    ctx.fillStyle = '#1d4ed8'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(mx + state.player.x * sx, my + state.player.y * sy, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  // --- Loop ---
  let lastTs = 0;
  function loop(ts) {
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.06, (ts - lastTs) / 1000);
    lastTs = ts;
    updateWorld(dt, ts);
    drawWorld(ts);
    requestAnimationFrame(loop);
  }

  // --- Controls ---
  window.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
    const k = e.key.toLowerCase();
    if (k === 'w' || e.key === 'ArrowUp') { keys.up = true; e.preventDefault(); }
    if (k === 's' || e.key === 'ArrowDown') { keys.down = true; e.preventDefault(); }
    if (k === 'a' || e.key === 'ArrowLeft') { keys.left = true; e.preventDefault(); }
    if (k === 'd' || e.key === 'ArrowRight') { keys.right = true; e.preventDefault(); }
    if (k === 'f' && !isModalOpen()) { launchFireworks(3); }
    if ((e.key === ' ' || k === 'e' || e.key === 'Enter') && !isModalOpen() && state.nearbyLoc) {
      e.preventDefault();
      interactWithLocation(state.nearbyLoc);
    }
  });

  window.addEventListener('keyup', (e) => {
    const k = e.key.toLowerCase();
    if (k === 'w' || e.key === 'ArrowUp') keys.up = false;
    if (k === 's' || e.key === 'ArrowDown') keys.down = false;
    if (k === 'a' || e.key === 'ArrowLeft') keys.left = false;
    if (k === 'd' || e.key === 'ArrowRight') keys.right = false;
  });

  canvas.addEventListener('click', (e) => {
    if (isModalOpen()) return;
    const rect = canvas.getBoundingClientRect();
    const worldX = (e.clientX - rect.left) * (canvas.width / rect.width) + state.camera.x;
    const worldY = (e.clientY - rect.top) * (canvas.height / rect.height) + state.camera.y;

    let clickedLoc = null;
    for (const loc of ALL_LOCATIONS) {
      if (Math.hypot(worldX - loc.x, worldY - loc.y) < 84) { clickedLoc = loc; break; }
    }
    if (clickedLoc) {
      state.player.target = { x: clickedLoc.x, y: clickedLoc.y + 48, autoInteract: clickedLoc };
    } else {
      state.player.target = { x: worldX, y: worldY, autoInteract: null };
    }
  });

  document.querySelectorAll('.dpad-btn[data-dir]').forEach((btn) => {
    const dir = btn.dataset.dir;
    const on = (e) => { e.preventDefault(); keys[dir] = true; };
    const off = () => { keys[dir] = false; };
    btn.addEventListener('mousedown', on);
    btn.addEventListener('mouseup', off);
    btn.addEventListener('mouseleave', off);
    btn.addEventListener('touchstart', on, { passive: false });
    btn.addEventListener('touchend', off);
  });

  $('dpad-action').addEventListener('click', () => {
    if (!isModalOpen() && state.nearbyLoc) interactWithLocation(state.nearbyLoc);
  });
  dom.btnInteract.addEventListener('click', () => { if (state.nearbyLoc) interactWithLocation(state.nearbyLoc); });

  // Welcome Pickers
  $('gender-row').addEventListener('click', (e) => {
    const btn = e.target.closest('.outfit-btn[data-gender]');
    if (!btn) return;
    state.gender = btn.dataset.gender;
    document.querySelectorAll('#gender-row .outfit-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    sfx.click();
  });

  $('outfit-row').addEventListener('click', (e) => {
    const btn = e.target.closest('.outfit-btn[data-outfit]');
    if (!btn) return;
    state.equipped.outfit = btn.dataset.outfit;
    document.querySelectorAll('#outfit-row .outfit-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    sfx.click();
  });

  $('btn-start-tet').addEventListener('click', () => {
    const val = $('player-name-input').value.trim();
    if (val) state.playerName = val;
    dom.modalWelcome.classList.add('hidden');
    launchFireworks(3);
    updateHUD();
  });

  // Top Map Quick Buttons
  $('btn-fireworks').addEventListener('click', () => launchFireworks(4));
  $('btn-open-wardrobe').addEventListener('click', openWardrobe);
  $('btn-close-wardrobe').addEventListener('click', () => dom.modalWardrobe.classList.add('hidden'));
  $('btn-w-female').addEventListener('click', () => { state.gender = 'female'; sfx.click(); renderWardrobe(); });
  $('btn-w-male').addEventListener('click', () => { state.gender = 'male'; sfx.click(); renderWardrobe(); });

  $('btn-open-market').addEventListener('click', () => { sfx.click(); renderMarket(); dom.modalMarket.classList.remove('hidden'); });
  $('btn-close-market').addEventListener('click', () => dom.modalMarket.classList.add('hidden'));
  $('btn-market-to-wardrobe').addEventListener('click', () => {
    dom.modalMarket.classList.add('hidden');
    openWardrobe();
  });
  $('market-tabs').addEventListener('click', (e) => {
    const btn = e.target.closest('.tab-btn[data-tab]');
    if (!btn) return;
    state.marketTab = btn.dataset.tab;
    document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    renderMarket();
  });

  // Temple
  $('btn-close-temple').addEventListener('click', () => dom.modalTemple.classList.add('hidden'));
  dom.btnDrawFortune.addEventListener('click', drawFortune);

  // Visit
  document.querySelectorAll('.envelope-btn').forEach((btn) => btn.addEventListener('click', pickEnvelope));
  $('btn-finish-visit').addEventListener('click', finishVisit);

  // Bau Cua
  $('btn-open-baucua').addEventListener('click', () => { sfx.click(); renderBauCua(); dom.modalBauCua.classList.remove('hidden'); });
  $('btn-close-baucua').addEventListener('click', () => { clearBauCuaBets(); dom.modalBauCua.classList.add('hidden'); });
  $('bet-chips-row').addEventListener('click', (e) => {
    const btn = e.target.closest('.chip-btn[data-bet]');
    if (!btn) return;
    state.bcUnit = Number(btn.dataset.bet);
    document.querySelectorAll('.chip-btn[data-bet]').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    sfx.click();
  });
  $('btn-clear-bet').addEventListener('click', clearBauCuaBets);
  $('btn-roll-baucua').addEventListener('click', rollBauCua);

  // Sound & Share & Summary
  $('btn-sound').addEventListener('click', () => {
    sfx.muted = !sfx.muted;
    $('btn-sound').textContent = sfx.muted ? '🔇' : '🔊';
  });
  $('btn-share').addEventListener('click', () => { dom.sharePreview.value = buildShareText(); dom.modalShare.classList.remove('hidden'); });
  $('btn-close-share').addEventListener('click', () => dom.modalShare.classList.add('hidden'));
  $('btn-random-wish').addEventListener('click', () => { wishIdx += 1; dom.sharePreview.value = buildShareText(); sfx.click(); });
  $('btn-copy-share').addEventListener('click', (e) => copyText(dom.sharePreview.value, e.target));
  $('btn-copy-summary').addEventListener('click', (e) => copyText(buildShareText(), e.target));
  $('btn-continue-free').addEventListener('click', () => { state.freeMode = true; dom.modalSummary.classList.add('hidden'); advanceDay(); });
  $('btn-replay-tet').addEventListener('click', () => {
    state.day = 1; state.turnsLeft = state.maxTurns; state.money = 80000; state.mood = 100;
    state.totalVisits = 0; state.visitedToday.clear(); state.fortuneToday = null;
    state.freeMode = false; state.player.x = 840; state.player.y = 620; state.player.target = null;
    spawnGroundEnvelopes();
    dom.modalSummary.classList.add('hidden');
    updateHUD();
  });

  // Boot
  spawnGroundEnvelopes();
  initPetals();
  updateHUD();
  requestAnimationFrame(loop);
})();
