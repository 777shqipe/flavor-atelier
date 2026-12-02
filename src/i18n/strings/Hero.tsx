import { defineStrings } from "..";

/** The hand-drawn underline under an emphasised word; hero.css styles the wrapper. */
const squiggle = (word: string) => (
  <span className="squiggle">
    {word}
    <svg viewBox="0 0 220 18" preserveAspectRatio="none" aria-hidden="true">
      <path pathLength="1" d="M3 11C22 2 32 2 50 10S82 18 100 9 134 2 152 10 200 17 217 7" />
    </svg>
  </span>
);

/** The highlighter stroke behind an emphasised word. */
const marker = (word: string) => <span className="marker">{word}</span>;

export const heroStrings = defineStrings({
  en: {
    /** Each headline line ends on its decorated word, in every language. */
    lines: [<>Good food.</>, <>Better {squiggle("prices.")}</>, <>Less {marker("waste.")}</>],
    lead: (
      <>
        <strong>Big-name groceries, rescued from waste</strong> and brought to your basket for a fraction of the usual price.
      </>
    ),
    findStore: "Find a store",
    seeFinds: "See this week’s finds",
    ghost: ["Melbourne’s favourite", "discount grocer"],
    stickers: [
      "Extra virgin olive oil",
      "Spicy ramen",
      "Barista oat milk",
      "Blood orange sparkling soda",
      "Strawberry gelato",
      "Strawberry jam",
      "Choc biscuit bar",
    ],
    stickerLink: (label: string) => `${label}. See this week’s finds`,
    bursts: [
      { note: "4 pack", rrp: "Ouch." },
      { note: "Limited", rrp: "Nope." },
    ],
    rrp: "RRP",
    stats: [
      ["Since 1995", "Fighting food waste"],
      ["4 stores", "Across inner Melbourne"],
      ["Millions", "Of kilograms rescued"],
    ],
    ringText: "SINCE 1995 • FIGHTING FOOD WASTE •",
    ringLabel: "Since 1995, fighting food waste",
    apple: {
      stampTop: "SINCE",
      stampYear: "’95",
      stampSub: "NO WASTE",
      fleshTop: "STILL",
      fleshBottom: "GOOD!",
      underTitle: "Still 99% good!",
      underSub: "Fighting waste since ’95",
      hint: "Cut the spot",
      ariaLabel: "Apple with an overripe spot — Since 1995, fighting food waste. Click to slice off the spot.",
    },
    priceGun: {
      cardEyebrow: "Since ’95 · Rescued",
      rrpLabel: "Shelf price",
      basePrice: "$12.00",
      hint: "Click to mark down",
      stages: [
        { price: "$5.00", tag: "Markdown", saved: "−58% · Save $7.00" },
        { price: "$2.50", tag: "Big drop", saved: "−79% · Save $9.50" },
        { price: "$1.00", tag: "CBM steal", saved: "−92% · Same food, zero waste" },
      ],
      ariaLabel: (step: number, price: string) =>
        step === 0
          ? "Price gun over $12.00 shelf tag. Click to stamp a markdown."
          : step < 3
            ? `Marked down to ${price}. Click to mark down further.`
            : `Marked down to ${price}. Click to reset shelf price.`,
    },
  },
  vi: {
    lines: [<>Đồ ăn ngon.</>, <>Giá {squiggle("hời.")}</>, <>Bớt {marker("lãng phí.")}</>],
    lead: (
      <>
        <strong>Thực phẩm hàng hiệu được giải cứu khỏi thùng rác</strong>, rồi vào giỏ của bạn với giá chỉ bằng một phần nhỏ giá thường.
      </>
    ),
    findStore: "Tìm cửa hàng",
    seeFinds: "Xem món hời tuần này",
    ghost: ["Siêu thị giá rẻ", "Melbourne yêu thích"],
    stickers: [
      "Dầu ô liu siêu nguyên chất",
      "Mì ramen cay",
      "Sữa yến mạch cho barista",
      "Soda cam máu",
      "Kem gelato dâu tây",
      "Mứt dâu tây",
      "Thanh bánh quy sô-cô-la",
    ],
    stickerLink: (label: string) => `${label}. Xem món hời tuần này`,
    bursts: [
      { note: "Lốc 4", rrp: "Ối!" },
      { note: "Có hạn", rrp: "Khỏi!" },
    ],
    rrp: "GIÁ GỐC",
    stats: [
      ["Từ 1995", "Chống lãng phí thực phẩm"],
      ["4 cửa hàng", "Khắp nội thành Melbourne"],
      ["Hàng triệu", "kg thực phẩm được giải cứu"],
    ],
    ringText: "TỪ 1995 • CHỐNG LÃNG PHÍ THỰC PHẨM •",
    ringLabel: "Từ 1995, chống lãng phí thực phẩm",
    apple: {
      stampTop: "TỪ NĂM",
      stampYear: "’95",
      stampSub: "CỨU ĐỒ ĂN",
      fleshTop: "VẪN",
      fleshBottom: "NGON!",
      underTitle: "Vẫn ngon 99%!",
      underSub: "Chống lãng phí từ ’95",
      hint: "Cắt chỗ dập",
      ariaLabel: "Quả táo có vết chín sẫm — Từ 1995, chống lãng phí thực phẩm. Nhấn để cắt bỏ phần dập.",
    },
    priceGun: {
      cardEyebrow: "Từ ’95 · Giải cứu",
      rrpLabel: "Giá gốc",
      basePrice: "$12.00",
      hint: "Nhấn để giảm giá",
      stages: [
        { price: "$5.00", tag: "Giảm giá", saved: "−58% · Tiết kiệm $7.00" },
        { price: "$2.50", tag: "Giảm sâu", saved: "−79% · Tiết kiệm $9.50" },
        { price: "$1.00", tag: "Giá hời CBM", saved: "−92% · Vẫn ngon, không lãng phí" },
      ],
      ariaLabel: (step: number, price: string) =>
        step === 0
          ? "Máy bấm giá trên thẻ giá $12.00. Nhấn để dán nhãn giảm giá."
          : step < 3
            ? `Đã giảm còn ${price}. Nhấn để giảm thêm.`
            : `Đã giảm còn ${price}. Nhấn để quay lại giá ban đầu.`,
    },
  },
  zh: {
    lines: [<>好食材。</>, <>更{squiggle("实惠。")}</>, <>少{marker("浪费。")}</>],
    lead: (
      <>
        <strong>大牌食品，从浪费边缘抢救回来</strong>，只花平时几分之一的价钱，就能装进你的购物篮。
      </>
    ),
    findStore: "找门店",
    seeFinds: "看看本周好物",
    ghost: ["墨尔本人最爱的", "折扣超市"],
    stickers: ["特级初榨橄榄油", "辣味拉面", "咖啡师燕麦奶", "血橙气泡水", "草莓意式冰淇淋", "草莓果酱", "巧克力饼干条"],
    stickerLink: (label: string) => `${label}。看看本周好物`,
    bursts: [
      { note: "4 件装", rrp: "哎哟" },
      { note: "限量", rrp: "不买" },
    ],
    rrp: "原价",
    stats: [
      ["1995 年起", "对抗食物浪费"],
      ["4 家门店", "遍布墨尔本市区"],
      ["数百万", "公斤食物免于浪费"],
    ],
    ringText: "1995 年起 • 对抗食物浪费 •",
    ringLabel: "1995 年起，对抗食物浪费",
    apple: {
      stampTop: "始于",
      stampYear: "’95",
      stampSub: "拒绝浪费",
      fleshTop: "依然",
      fleshBottom: "香甜!",
      underTitle: "99% 依然新鲜！",
      underSub: "1995 年起对抗食物浪费",
      hint: "切掉小斑点",
      ariaLabel: "带有一点熟斑的苹果 — 1995 年起对抗食物浪费。点击切掉小斑点。",
    },
    priceGun: {
      cardEyebrow: "始于 ’95 · 抢救好食",
      rrpLabel: "货架原价",
      basePrice: "$12.00",
      hint: "点击打折贴标",
      stages: [
        { price: "$5.00", tag: "直降", saved: "−58% · 立省 $7.00" },
        { price: "$2.50", tag: "大减价", saved: "−79% · 立省 $9.50" },
        { price: "$1.00", tag: "CBM 惊喜价", saved: "−92% · 同等美味，零浪费" },
      ],
      ariaLabel: (step: number, price: string) =>
        step === 0
          ? "标价枪正对准 $12.00 货架价签。点击贴上折扣标签。"
          : step < 3
            ? `已降价至 ${price}。点击继续降价。`
            : `已降价至 ${price}。点击重置为原价。`,
    },
  },
  it: {
    lines: [<>Buon cibo.</>, <>Prezzi {squiggle("bassi.")}</>, <>Meno {marker("sprechi.")}</>],
    lead: (
      <>
        <strong>Prodotti di grandi marche, salvati dallo spreco</strong> e portati nel tuo cestino a una frazione del solito
        prezzo.
      </>
    ),
    findStore: "Trova un negozio",
    seeFinds: "Vedi gli affari della settimana",
    ghost: ["Il preferito di Melbourne", "discount alimentare"],
    stickers: [
      "Olio extravergine d’oliva",
      "Ramen piccante",
      "Bevanda d’avena barista",
      "Aranciata rossa frizzante",
      "Gelato alla fragola",
      "Marmellata di fragole",
      "Barretta di biscotti al cioccolato",
    ],
    stickerLink: (label: string) => `${label}. Vedi gli affari della settimana`,
    bursts: [
      { note: "Pack da 4", rrp: "Ahia!" },
      { note: "Limitato", rrp: "Ma va!" },
    ],
    rrp: "Listino",
    stats: [
      ["Dal 1995", "Contro lo spreco alimentare"],
      ["4 negozi", "Nel cuore di Melbourne"],
      ["Milioni", "kg di cibo salvati"],
    ],
    ringText: "DAL 1995 • CONTRO LO SPRECO ALIMENTARE •",
    ringLabel: "Dal 1995, contro lo spreco alimentare",
    apple: {
      stampTop: "DAL",
      stampYear: "’95",
      stampSub: "NO SPRECHI",
      fleshTop: "ANCORA",
      fleshBottom: "BUONA!",
      underTitle: "Ancora buona al 99%!",
      underSub: "Dal ’95 contro lo spreco",
      hint: "Taglia il punto",
      ariaLabel: "Mela con un punto maturo — Dal 1995 contro lo spreco alimentare. Clicca per tagliare via il pezzettino.",
    },
    priceGun: {
      cardEyebrow: "Dal ’95 · Salvato",
      rrpLabel: "Prezzo pieno",
      basePrice: "$12.00",
      hint: "Clicca per ribassare",
      stages: [
        { price: "$5.00", tag: "Ribasso", saved: "−58% · Risparmi $7.00" },
        { price: "$2.50", tag: "Super calo", saved: "−79% · Risparmi $9.50" },
        { price: "$1.00", tag: "Affare CBM", saved: "−92% · Stesso cibo, zero sprechi" },
      ],
      ariaLabel: (step: number, price: string) =>
        step === 0
          ? "Prezzatrice sopra il cartellino da $12.00. Clicca per applicare il ribasso."
          : step < 3
            ? `Prezzo ribassato a ${price}. Clicca per ribassare ancora.`
            : `Prezzo ribassato a ${price}. Clicca per ripristinare il prezzo pieno.`,
    },
  },
  ja: {
    lines: [<>いい食材。</>, <>もっと{squiggle("お得。")}</>, <>ムダ{marker("控えめ。")}</>],
    lead: (
      <>
        <strong>捨てられるはずだった人気ブランドの食品</strong>を、いつもよりずっと安く、あなたの買い物かごへ。
      </>
    ),
    findStore: "店舗を探す",
    seeFinds: "今週の掘り出し物を見る",
    ghost: ["メルボルンで人気の", "格安スーパー"],
    stickers: [
      "エクストラバージンオリーブオイル",
      "ピリ辛ラーメン",
      "バリスタ用オーツミルク",
      "ブラッドオレンジソーダ",
      "いちごジェラート",
      "いちごジャム",
      "チョコビスケットバー",
    ],
    stickerLink: (label: string) => `${label}。今週の掘り出し物を見る`,
    bursts: [
      { note: "4個入り", rrp: "痛っ" },
      { note: "数量限定", rrp: "ムリ" },
    ],
    rrp: "定価",
    stats: [
      ["1995年〜", "食品ロスと戦い続けて"],
      ["4店舗", "メルボルン市内"],
      ["数百万", "kgの食品を救出"],
    ],
    ringText: "1995年から • 食品ロスと戦う •",
    ringLabel: "1995年から、食品ロスと戦う",
    apple: {
      stampTop: "創業",
      stampYear: "’95",
      stampSub: "食品ロス削減",
      fleshTop: "まだ",
      fleshBottom: "おいしい!",
      underTitle: "99%まだおいしい！",
      underSub: "95年から食品ロスと戦う",
      hint: "傷んだ所をカット",
      ariaLabel: "少し熟した部分があるリンゴ — 1995年から食品ロスと戦う。クリックして傷んだ部分をカット。",
    },
    priceGun: {
      cardEyebrow: "1995年〜 · レスキュー品",
      rrpLabel: "通常価格",
      basePrice: "$12.00",
      hint: "クリックして値下げ",
      stages: [
        { price: "$5.00", tag: "値下げ", saved: "−58% · $7.00お得" },
        { price: "$2.50", tag: "大幅割引", saved: "−79% · $9.50お得" },
        { price: "$1.00", tag: "CBM特価", saved: "−92% · 品質そのまま、ロスゼロ" },
      ],
      ariaLabel: (step: number, price: string) =>
        step === 0
          ? "$12.00の値札の上にある値札ガン。クリックして値下げラベルを貼る。"
          : step < 3
            ? `${price}に値下げされました。クリックしてさらに値下げ。`
            : `${price}に値下げされました。クリックして通常価格に戻す。`,
    },
  },
});
