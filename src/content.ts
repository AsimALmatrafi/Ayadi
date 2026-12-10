// Domain content for the Ayadi prototype. All professionals, prices and reviews are fictional.
export type Text = { en: string; ar: string };
export type Job = {
  id: string;
  name: Text;
  desc: Text;
  /**
   * What the customer pays, set by Ayadi and the same with every professional. If they find a bigger problem on
   * site, they say the extra cost before starting and the customer can say no.
   */
  price: number;
  /** typical time on site, in minutes (a range) */
  mins: [number, number];
  visit?: boolean;
};
export type CategorySlug =
  | "electrical"
  | "plumbing"
  | "ac"
  | "painting"
  | "carpentry"
  | "cleaning"
  | "appliances"
  | "handyman";
export type Category = {
  slug: CategorySlug;
  name: Text;
  short: Text;
  intro: Text;
  keywords: string;
  jobs: Job[];
};
export type Review = { author: Text; rating: number; date: string; text: Text };
export type Provider = {
  id: number;
  name: Text;
  category: CategorySlug;
  team?: boolean;
  rating: number;
  reviewCount: number;
  years: number;
  jobsDone: number;
  today: boolean;
  languages: ("ar" | "en" | "ur")[];
  responseMins: number;
  /** other services this professional is verified for (related trades only) */
  also: CategorySlug[];
  bio: Text;
  reviews: Review[];
};

const t = (en: string, ar: string): Text => ({ en, ar });
/** One price for every inspection or quote visit, in every service. It counts toward the work if they go ahead. */
export const INSPECTION_PRICE = 50;
/**
 * For "I don't know what's wrong": the professional finds the cause and tells the price of the repair, and the
 * customer decides. A small fixed fee for their time, which counts toward the repair if the customer goes ahead.
 */
const visit = (id: string): Job => ({
  id,
  name: t("Inspection visit", "زيارة فحص"),
  desc: t(
    "They find the cause and tell you the repair price before any work.",
    "يحدد المختص السبب ويخبرك بسعر الإصلاح قبل أي عمل.",
  ),
  price: INSPECTION_PRICE,
  mins: [30, 30],
  visit: true,
});

export const categories: Category[] = [
  {
    slug: "electrical",
    name: t("Electrical", "الكهرباء"),
    short: t("Sockets, lighting, wiring", "مقابس، إنارة، تمديدات"),
    intro: t(
      "Faulty sockets, flickering lights or a breaker that keeps tripping. A certified electrician finds the cause and fixes it safely.",
      "مقبس معطّل، أو إنارة تومض، أو قاطع يفصل باستمرار؟ يحدد الكهربائي المعتمد السبب ويصلحه بأمان.",
    ),
    keywords:
      "electric electrician socket switch outlet plug light lighting lamp wiring power breaker fuse fan كهرباء كهربائي فيش افياش مقبس مفتاح انارة لمبه لمبات اضاءه تمديدات قاطع فيوز انقطاع مروحه",
    jobs: [
      visit("e-visit"),
      {
        id: "e-socket",
        name: t("Fix a socket or switch", "إصلاح مقبس أو مفتاح"),
        desc: t(
          "Loose, sparking or dead sockets and switches.",
          "مقابس أو مفاتيح مفكوكة أو معطّلة أو تصدر شرارة.",
        ),
        price: 100,
        mins: [45, 45],
      },
      {
        id: "e-light",
        name: t("Install a light fitting", "تركيب وحدة إنارة"),
        desc: t(
          "Ceiling lights, spotlights and chandeliers.",
          "إنارة السقف، والسبوت لايت، والثريات.",
        ),
        price: 140,
        mins: [60, 60],
      },
      {
        id: "e-power",
        name: t("Power cut or tripping breaker", "انقطاع الكهرباء أو فصل القاطع"),
        desc: t(
          "Find and fix the fault behind lost power.",
          "تحديد العطل المسبب لانقطاع الكهرباء وإصلاحه.",
        ),
        price: 180,
        mins: [60, 120],
      },
    ],
  },
  {
    slug: "plumbing",
    name: t("Plumbing", "السباكة"),
    short: t("Leaks, drains, water heaters", "تسريبات، تسليك، سخانات"),
    intro: t(
      "From a dripping tap to a blocked drain, a plumber arrives with the right tools to stop the problem at its source.",
      "من صنبور يقطّر إلى مجرى مسدود، يصل السبّاك بالأدوات المناسبة ليوقف المشكلة من مصدرها.",
    ),
    keywords:
      "plumber plumbing leak leaking tap faucet sink drain blocked toilet pipe water heater boiler shower سباك سباكه تسريب تسرب تهريب مويه ماء موية حنفيه صنبور مغسله مجاري تسليك انسداد سيفون حمام مواسير سخان دش",
    jobs: [
      visit("p-visit"),
      {
        id: "p-leak",
        name: t("Fix a leak", "إصلاح تسريب"),
        desc: t(
          "Taps, pipes and under-sink leaks.",
          "تسريبات الصنابير والمواسير وأسفل المغاسل.",
        ),
        price: 120,
        mins: [60, 60],
      },
      {
        id: "p-drain",
        name: t("Unblock a drain", "تسليك مجرى مسدود"),
        desc: t(
          "Sinks, showers and toilets that won’t drain.",
          "مغاسل ودشّات ومراحيض لا يتصرّف منها الماء.",
        ),
        price: 140,
        mins: [60, 60],
      },
      {
        id: "p-heater",
        name: t("Install a water heater", "تركيب سخان ماء"),
        desc: t(
          "Fitting and testing. The heater itself is not included.",
          "تركيب وتجربة، ولا يشمل سعر السخان نفسه.",
        ),
        price: 220,
        mins: [120, 120],
      },
    ],
  },
  {
    slug: "ac",
    name: t("Air conditioning", "التكييف"),
    short: t("Repair, cleaning, installation", "صيانة، تنظيف، تركيب"),
    intro: t(
      "When the AC stops cooling in the heat, a technician checks the gas, filters and electrics and gets it running again.",
      "حين يتوقف المكيف عن التبريد في عزّ الحر، يفحص الفني الغاز والفلاتر والكهرباء ويعيده للعمل.",
    ),
    keywords:
      "ac a/c air conditioner conditioning aircon cooling split window unit freon gas filter hvac مكيف مكيفات تكييف تبريد سبليت شباك فريون غاز فلتر وحده",
    jobs: [
      visit("a-visit"),
      {
        id: "a-cool",
        name: t("AC not cooling", "المكيف لا يبرّد"),
        desc: t(
          "Gas, filter and electrical checks.",
          "فحص الغاز والفلاتر والتوصيلات الكهربائية.",
        ),
        price: 180,
        mins: [60, 120],
      },
      {
        id: "a-clean",
        name: t("Clean a split unit", "تنظيف مكيف سبليت"),
        desc: t(
          "Deep clean of filters, coils and the drain line.",
          "تنظيف عميق للفلاتر والملفات وخط التصريف.",
        ),
        price: 120,
        mins: [60, 60],
      },
      {
        id: "a-install",
        name: t("Install a split unit", "تركيب مكيف سبليت"),
        desc: t(
          "Mounting, piping and testing a new unit.",
          "تثبيت الوحدة وتمديد المواسير وتجربتها.",
        ),
        price: 350,
        mins: [120, 180],
      },
    ],
  },
  {
    slug: "painting",
    name: t("Painting", "الدهان"),
    short: t("Walls, ceilings, touch-ups", "جدران، أسقف، ترميم"),
    intro: t(
      "Fresh walls change how a room feels. Painters protect your furniture, prepare the surface and leave a clean finish.",
      "الجدران المدهونة حديثًا تغيّر إحساس الغرفة. يحمي الدهّان أثاثك، ويجهّز السطح، ويترك تشطيبًا نظيفًا.",
    ),
    keywords:
      "paint painter painting wall walls ceiling room colour color touch up crack دهان دهانات صباغ صبغ بويه جدار جدران سقف غرفه لون الوان ترميم شقوق",
    jobs: [
      {
        id: "pa-quote",
        name: t("Quote visit", "زيارة تسعير"),
        desc: t(
          "They measure the space and give you a fixed price for the job.",
          "يقيس المختص المساحة ويعطيك سعرًا ثابتًا للعمل.",
        ),
        price: INSPECTION_PRICE,
        mins: [30, 30],
        visit: true,
      },
      {
        id: "pa-room",
        name: t("Paint a room", "دهان غرفة"),
        desc: t(
          "Walls of one standard room, paint included.",
          "جدران غرفة واحدة بمقاس قياسي، شاملًا الطلاء.",
        ),
        price: 800,
        mins: [480, 960],
      },
      {
        id: "pa-touch",
        name: t("Touch-ups and patching", "ترميم ولمسات نهائية"),
        desc: t(
          "Fill cracks and holes, then repaint.",
          "سدّ الشقوق والثقوب ثم إعادة الدهان.",
        ),
        price: 220,
        mins: [180, 180],
      },
      {
        id: "pa-door",
        name: t("Paint a door or cabinet", "دهان باب أو خزانة"),
        desc: t(
          "Sanding, primer and two coats.",
          "صنفرة وطبقة أساس وطبقتان من الطلاء.",
        ),
        price: 180,
        mins: [180, 180],
      },
    ],
  },
  {
    slug: "carpentry",
    name: t("Carpentry", "النجارة"),
    short: t("Doors, furniture, cabinets", "أبواب، أثاث، خزائن"),
    intro: t(
      "A door that sticks, a wardrobe to assemble or a cabinet hinge that gave up. A carpenter will set it right.",
      "باب يعلق، أو دولاب يحتاج تركيبًا، أو مفصلة خزانة انكسرت؟ النجار يعيدها كما يجب.",
    ),
    keywords:
      "carpenter carpentry wood door lock hinge furniture assemble wardrobe cabinet shelf ikea نجار نجاره خشب باب ابواب قفل كالون مفصله اثاث تركيب دولاب خزانه خزائن رف رفوف",
    jobs: [
      visit("c-visit"),
      {
        id: "c-door",
        name: t("Fix a door or lock", "إصلاح باب أو قفل"),
        desc: t(
          "Sticking doors, broken handles and locks.",
          "أبواب تعلق، ومقابض وأقفال مكسورة.",
        ),
        price: 130,
        mins: [60, 60],
      },
      {
        id: "c-assemble",
        name: t("Assemble furniture", "تركيب أثاث"),
        desc: t(
          "Beds, wardrobes, desks and more.",
          "أسرّة ودواليب ومكاتب وغيرها.",
        ),
        price: 150,
        mins: [120, 120],
      },
      {
        id: "c-hinge",
        name: t("Fix cabinet hinges", "إصلاح مفصلات الخزائن"),
        desc: t(
          "Align or replace loose kitchen hinges.",
          "ضبط مفصلات المطبخ المرتخية أو استبدالها.",
        ),
        price: 90,
        mins: [60, 60],
      },
    ],
  },
  {
    slug: "cleaning",
    name: t("Cleaning", "التنظيف"),
    short: t("Deep cleans, sofas, kitchens", "تنظيف شامل، كنب، مطابخ"),
    intro: t(
      "Trained cleaning teams bring their own equipment and leave every room ready to enjoy.",
      "فرق تنظيف مدرّبة تحضر بمعداتها، وتترك كل غرفة جاهزة لك.",
    ),
    keywords:
      "clean cleaning cleaner deep maid sofa carpet rug kitchen move sanitize تنظيف نظافه عامله عاملات شركه كنب سجاد موكيت مطبخ تعقيم شامل",
    jobs: [
      {
        id: "cl-home",
        name: t("Home deep clean", "تنظيف شامل للمنزل"),
        desc: t(
          "Every room, top to bottom, by a team of three.",
          "كل الغرف من الأعلى إلى الأسفل، بفريق من ثلاثة.",
        ),
        price: 450,
        mins: [240, 360],
      },
      {
        id: "cl-sofa",
        name: t("Sofa and carpet cleaning", "تنظيف الكنب والسجاد"),
        desc: t(
          "Steam cleaning that lifts stains and dust.",
          "تنظيف بالبخار يزيل البقع والغبار.",
        ),
        price: 220,
        mins: [120, 120],
      },
      {
        id: "cl-kitchen",
        name: t("Kitchen deep clean", "تنظيف المطبخ بعمق"),
        desc: t(
          "Cabinets, appliances, tiles and grease.",
          "الخزائن والأجهزة والبلاط وإزالة الدهون.",
        ),
        price: 280,
        mins: [180, 180],
      },
      {
        id: "cl-move",
        name: t("Move-in or move-out clean", "تنظيف قبل السكن أو بعده"),
        desc: t("An empty home, cleaned and ready.", "منزل فارغ يُنظَّف ويُجهَّز."),
        price: 550,
        mins: [300, 420],
      },
    ],
  },
  {
    slug: "appliances",
    name: t("Appliance repair", "إصلاح الأجهزة"),
    short: t("Washers, fridges, ovens", "غسالات، ثلاجات، أفران"),
    intro: t(
      "Most breakdowns are repaired in a single visit. Technicians carry common parts for the major brands.",
      "معظم الأعطال تُصلَح في زيارة واحدة، ويحمل الفنيون قطع الغيار الشائعة لأشهر الماركات.",
    ),
    keywords:
      "appliance appliances washer washing machine dryer fridge refrigerator freezer oven cooker stove microwave dishwasher اجهزه جهاز غساله غسالات نشافه ثلاجه ثلاجات فريزر فرن طباخه موقد ميكرويف صحون",
    jobs: [
      visit("ap-visit"),
      {
        id: "ap-washer",
        name: t("Washing machine repair", "إصلاح غسالة"),
        desc: t(
          "Not spinning, leaking or not starting.",
          "لا تدور، أو تسرّب، أو لا تعمل.",
        ),
        price: 170,
        mins: [60, 60],
      },
      {
        id: "ap-fridge",
        name: t("Fridge not cooling", "الثلاجة لا تبرّد"),
        desc: t(
          "Thermostat, fan and gas checks.",
          "فحص الحساس والمروحة والغاز.",
        ),
        price: 200,
        mins: [60, 120],
      },
      {
        id: "ap-oven",
        name: t("Oven or cooker repair", "إصلاح فرن أو موقد"),
        desc: t(
          "Burner, ignition and heating faults.",
          "أعطال الشعلات والإشعال والتسخين.",
        ),
        price: 160,
        mins: [60, 60],
      },
    ],
  },
  {
    slug: "handyman",
    name: t("Handyman", "الصيانة العامة"),
    short: t("Mounting, curtains, small fixes", "تعليق، ستائر، إصلاحات صغيرة"),
    intro: t(
      "For the small jobs that pile up: mounting a TV, hanging curtains or a list of quick fixes in one visit.",
      "للمهام الصغيرة التي تتراكم: تعليق شاشة، أو تركيب ستائر، أو قائمة إصلاحات سريعة في زيارة واحدة.",
    ),
    keywords:
      "handyman maintenance general fix repair mount tv shelf shelves curtain curtains blinds picture drill صيانه عامه فني تصليح اصلاح تعليق شاشه تلفزيون رف رفوف ستاره ستائر برادي لوحه دريل",
    jobs: [
      visit("m-visit"),
      {
        id: "m-tv",
        name: t("Mount a TV or shelves", "تعليق شاشة أو رفوف"),
        desc: t(
          "Secure wall mounting with tidy cables.",
          "تثبيت آمن على الجدار مع ترتيب الأسلاك.",
        ),
        price: 120,
        mins: [60, 60],
      },
      {
        id: "m-curtain",
        name: t("Hang curtains or blinds", "تركيب ستائر"),
        desc: t(
          "Rails, rods and blinds, measured and levelled.",
          "مجاري وقضبان وستائر، بقياس وضبط دقيق.",
        ),
        price: 110,
        mins: [60, 60],
      },
      {
        id: "m-list",
        name: t("A list of small fixes", "قائمة إصلاحات صغيرة"),
        desc: t(
          "Up to three hours of mixed jobs.",
          "حتى ثلاث ساعات من مهام متنوعة.",
        ),
        price: 200,
        mins: [120, 180],
      },
    ],
  },
];

const A = [
  t("Noura A.", "نورة ع."),
  t("Saleh M.", "صالح م."),
  t("Reem K.", "ريم ك."),
  t("Abdulrahman S.", "عبدالرحمن س."),
  t("Hind T.", "هند ت."),
  t("Mohammed B.", "محمد ب."),
  t("Lama F.", "لمى ف."),
  t("Ziyad H.", "زياد ح."),
  t("Sara Q.", "سارة ق."),
  t("Hamad R.", "حمد ر."),
  t("Maha J.", "مها ج."),
  t("Ibrahim D.", "إبراهيم د."),
];
const D = [
  "2026-10-24",
  "2026-10-12",
  "2026-10-03",
  "2026-09-21",
  "2026-09-08",
  "2026-08-27",
];
let r = 0;
const rv = (rating: number, en: string, ar: string): Review => {
  const review = { author: A[r % A.length], rating, date: D[r % D.length], text: t(en, ar) };
  r++;
  return review;
};
type Row = [
  string,
  string,
  CategorySlug,
  number,
  number,
  number,
  number,
  boolean,
  Provider["languages"],
  number,
  string,
  string,
  Review[],
  boolean?,
];
const rows: Row[] = [
  ["Fahad Al-Otaibi", "فهد العتيبي", "electrical", 4.9, 214, 12, 1340, true, ["ar", "en"], 10,
    "Licensed electrician who specialises in fault-finding. Explains the problem in plain words before touching anything.",
    "كهربائي مرخّص متخصص في تتبّع الأعطال، يشرح المشكلة بكلمات بسيطة قبل أن يبدأ العمل.",
    [rv(5, "Found the fault in ten minutes and explained everything clearly.", "حدّد العطل خلال عشر دقائق وشرح كل شيء بوضوح."),
     rv(5, "On time, careful and tidy. Will book again.", "وصل في الموعد، دقيق ومرتب. سأحجزه مرة أخرى.")]],
  ["Imran Shaikh", "عمران شيخ", "electrical", 4.7, 156, 9, 870, true, ["ar", "en", "ur"], 15,
    "Neat, careful installer of lighting and chandeliers, who also repairs electric ovens and cookers. Leaves no dust and no loose cables behind.",
    "متخصص في تركيب الإنارة والثريات بعناية، ويصلح الأفران والمواقد الكهربائية أيضًا. لا يترك غبارًا ولا أسلاكًا مكشوفة.",
    [rv(5, "Installed three chandeliers perfectly and cleaned up after.", "ركّب ثلاث ثريات بإتقان ونظّف المكان بعدها."),
     rv(4, "Great work. Arrived 20 minutes late but called ahead.", "عمل ممتاز. تأخر 20 دقيقة لكنه اتصل وأخبرني مسبقًا.")]],
  ["Saeed Al-Ghamdi", "سعيد الغامدي", "electrical", 4.8, 98, 6, 410, false, ["ar"], 20,
    "Quick, friendly and good value for everyday fixes like sockets, switches and ceiling fans.",
    "سريع وودود وأسعاره مناسبة للإصلاحات اليومية مثل المقابس والمفاتيح ومراوح السقف.",
    [rv(5, "Fixed two sockets quickly at a fair price.", "أصلح مقبسين بسرعة وبسعر عادل."),
     rv(4, "Friendly and quick. A small job done well.", "ودود وسريع، وأنجز العمل الصغير بشكل جيد.")]],
  ["Yasser Al-Juhani", "ياسر الجهني", "plumbing", 4.9, 267, 14, 1520, true, ["ar", "en"], 10,
    "Fourteen years of fixing leaks. Finds hidden leaks without breaking more tiles than needed.",
    "أربعة عشر عامًا في إصلاح التسريبات، يكتشف التسريب المخفي دون تكسير بلاط أكثر من اللازم.",
    [rv(5, "Found a hidden leak behind the wall without any mess.", "اكتشف تسريبًا مخفيًا خلف الجدار دون أي فوضى."),
     rv(5, "Very professional. Showed me the old part he replaced.", "محترف جدًا، وأراني القطعة القديمة التي استبدلها.")]],
  ["Mahmoud Fathy", "محمود فتحي", "plumbing", 4.7, 143, 10, 960, true, ["ar"], 15,
    "Drain and water-heater specialist. Brings spare parts, so most jobs finish in one visit.",
    "متخصص في التسليك وتركيب السخانات، يحضر قطع الغيار معه لينهي أغلب الأعمال في زيارة واحدة.",
    [rv(5, "Unblocked the kitchen drain in under an hour.", "سلّك مجرى المطبخ في أقل من ساعة."),
     rv(4, "Installed our water heater well. Price as quoted.", "ركّب السخان بشكل جيد، والسعر كما اتفقنا.")]],
  ["Abdullah Al-Harbi", "عبدالله الحربي", "plumbing", 4.6, 61, 4, 230, false, ["ar", "en"], 25,
    "Newer to Ayadi, with fair prices and strong reviews for bathroom repairs.",
    "انضم حديثًا إلى أيادي، بأسعار عادلة وتقييمات قوية في إصلاحات دورات المياه.",
    [rv(5, "Polite, careful and cheaper than I expected.", "مهذب ودقيق، وأرخص مما توقعت."),
     rv(4, "Fixed the shower mixer. Took a bit longer than planned.", "أصلح خلاط الدش، واستغرق وقتًا أطول قليلًا من المتوقع.")]],
  ["Khalid Al-Qahtani", "خالد القحطاني", "ac", 4.9, 318, 15, 2100, true, ["ar", "en"], 10,
    "AC specialist for split and window units, and a licensed electrician for the wiring behind them. Measures the gas pressure properly instead of guessing.",
    "متخصص في مكيفات السبليت والشباك، وكهربائي مرخّص لتمديداتها. يقيس ضغط الغاز بدقة بدل التخمين.",
    [rv(5, "Our AC cools like new. He measured the gas properly.", "المكيف يبرّد كأنه جديد، وقاس الغاز بدقة."),
     rv(5, "Came the same day during a heatwave. A lifesaver.", "حضر في نفس اليوم خلال موجة حر، وأنقذنا.")]],
  ["Naveed Akhtar", "نويد أختر", "ac", 4.8, 189, 11, 1250, true, ["ar", "en", "ur"], 15,
    "Known for thorough split-unit cleaning that brings back full cooling power.",
    "معروف بتنظيف مكيفات السبليت تنظيفًا شاملًا يعيد لها قوة التبريد كاملة.",
    [rv(5, "The deep clean made a real difference to the airflow.", "التنظيف العميق أحدث فرقًا واضحًا في قوة الهواء."),
     rv(5, "Cleaned four units and covered the walls to protect them.", "نظّف أربع وحدات وغطّى الجدران لحمايتها.")]],
  ["Majed Al-Mutairi", "ماجد المطيري", "ac", 4.7, 87, 7, 520, false, ["ar"], 20,
    "Installs new units cleanly, with neat piping and a full test before leaving.",
    "يركّب الوحدات الجديدة بإتقان، بتمديدات مرتبة وتجربة كاملة قبل المغادرة.",
    [rv(5, "A neat installation. He hid the pipes nicely.", "تركيب مرتب، وأخفى المواسير بشكل جميل."),
     rv(4, "Good job overall. Needed a second visit for the drain line.", "عمل جيد عمومًا، واحتاج زيارة ثانية لخط التصريف.")]],
  ["Omar Al-Zahrani", "عمر الزهراني", "painting", 4.9, 132, 13, 640, false, ["ar", "en"], 20,
    "A precise painter with an eye for colour. Protects floors and furniture before the first brushstroke.",
    "دهّان دقيق ذو حسّ عالٍ بالألوان، يحمي الأرضيات والأثاث قبل أول ضربة فرشاة.",
    [rv(5, "The living room looks amazing, and it was spotless when he left.", "صالة الجلوس تبدو رائعة، وتركها نظيفة تمامًا."),
     rv(5, "Helped us choose the right shade. Very precise.", "ساعدنا في اختيار درجة اللون المناسبة، ودقيق جدًا.")]],
  ["Hassan Ali", "حسن علي", "painting", 4.7, 76, 8, 380, true, ["ar", "en"], 15,
    "Specialises in touch-ups and crack repair, so patched walls match the rest of the room.",
    "متخصص في الترميم وسدّ الشقوق، بحيث يتطابق الجزء المرمّم مع بقية الجدار.",
    [rv(5, "You can’t tell where the cracks were.", "لا يمكنك معرفة مكان الشقوق بعد الترميم."),
     rv(4, "Good touch-up work at a fair price.", "ترميم جيد بسعر عادل.")]],
  ["Bader Al-Rashidi", "بدر الرشيدي", "painting", 4.8, 58, 5, 260, false, ["ar"], 25,
    "Paints doors, cabinets and trims with a smooth, even finish.",
    "يدهن الأبواب والخزائن والحواف بتشطيب ناعم ومتساوٍ.",
    [rv(5, "Our kitchen cabinets look brand new.", "خزائن المطبخ تبدو جديدة تمامًا."),
     rv(4, "Smooth finish on the doors. Took two days, as promised.", "تشطيب ناعم للأبواب، واستغرق يومين كما وعد.")]],
  ["Sultan Al-Anazi", "سلطان العنزي", "carpentry", 4.8, 121, 10, 700, true, ["ar", "en"], 15,
    "Carpenter for doors and locks who also paints what he fixes. Most sticking doors are sorted in under an hour.",
    "نجار متخصص في الأبواب والأقفال، ويدهن ما يصلحه أيضًا. يصلح أغلب الأبواب العالقة في أقل من ساعة.",
    [rv(5, "Fixed a door that had been stuck for months.", "أصلح بابًا كان عالقًا منذ أشهر."),
     rv(4, "Changed our lock quickly. Recommended.", "غيّر القفل بسرعة، أنصح به.")]],
  ["Adel Mansour", "عادل منصور", "carpentry", 4.9, 204, 16, 1180, false, ["ar"], 20,
    "Sixteen years of furniture assembly and repair, from wardrobes to made-to-measure shelves.",
    "ستة عشر عامًا في تركيب الأثاث وإصلاحه، من الدواليب إلى الرفوف المفصّلة.",
    [rv(5, "Assembled a full bedroom set perfectly.", "ركّب غرفة نوم كاملة بإتقان."),
     rv(5, "Built shelves exactly to our measurements.", "صنع رفوفًا بالمقاسات التي طلبناها تمامًا.")]],
  ["Turki Al-Shammari", "تركي الشمري", "carpentry", 4.6, 49, 3, 150, true, ["ar", "en"], 10,
    "Fast and affordable for flat-pack assembly and kitchen hinges.",
    "سريع وبسعر مناسب لتركيب الأثاث الجاهز وضبط مفصلات المطبخ.",
    [rv(5, "Fast, cheap and friendly for flat-pack furniture.", "سريع ورخيص وودود في تركيب الأثاث الجاهز."),
     rv(4, "Kitchen hinges fixed. One door still needs adjusting.", "أصلح مفصلات المطبخ، وباب واحد ما زال يحتاج ضبطًا.")]],
  ["Lamsa Cleaning", "لمسة للتنظيف", "cleaning", 4.8, 296, 7, 1900, true, ["ar", "en"], 10,
    "A team of three trained cleaners who bring their own equipment and eco-friendly products.",
    "فريق من ثلاث عاملات مدرّبات يحضرن بمعداتهن ومنتجات صديقة للبيئة.",
    [rv(5, "The house has never been this clean.", "لم يكن البيت بهذه النظافة من قبل."),
     rv(5, "An organised team that finished in five hours.", "فريق منظم أنهى العمل في خمس ساعات.")], true],
  ["Areej Home Care", "أريج للعناية المنزلية", "cleaning", 4.7, 178, 5, 1100, false, ["ar", "en"], 20,
    "Sofa, carpet and mattress steam cleaning that lifts stubborn stains.",
    "تنظيف الكنب والسجاد والمراتب بالبخار لإزالة البقع العنيدة.",
    [rv(5, "Our sofa stains are completely gone.", "اختفت بقع الكنب تمامًا."),
     rv(4, "The carpets look great, but drying took most of the day.", "السجاد يبدو رائعًا، لكن جفافه استغرق معظم اليوم.")], true],
  ["Nuqa Cleaning", "نقاء للتنظيف", "cleaning", 4.9, 87, 4, 520, true, ["ar"], 15,
    "Kitchen and move-out specialists who leave homes ready for the next family.",
    "متخصصون في تنظيف المطابخ والمنازل عند الانتقال، ويتركون المنزل جاهزًا للأسرة القادمة.",
    [rv(5, "Our move-out clean got the full deposit back.", "تنظيف ما بعد الانتقال أعاد لنا مبلغ التأمين كاملًا."),
     rv(5, "Kitchen grease gone and the cabinets are shining.", "اختفت دهون المطبخ، والخزائن تلمع.")], true],
  ["Waleed Al-Subaie", "وليد السبيعي", "appliances", 4.8, 163, 12, 990, true, ["ar", "en"], 15,
    "Repairs all major washer and fridge brands and services split ACs too, with common parts in the van.",
    "يصلح أشهر ماركات الغسالات والثلاجات ويصون مكيفات السبليت أيضًا، وقطع الغيار الشائعة معه في السيارة.",
    [rv(5, "Fixed the washer on the spot. He had the part with him.", "أصلح الغسالة في الحال، وكانت القطعة معه."),
     rv(4, "The fridge is cooling again. Clear about the cost upfront.", "الثلاجة تبرّد من جديد، وكان واضحًا في السعر من البداية.")]],
  ["Anwar Hussain", "أنور حسين", "appliances", 4.7, 112, 9, 760, false, ["ar", "en", "ur"], 20,
    "Oven and cooker specialist. Checks gas safety on every visit.",
    "متخصص في الأفران والمواقد، ويفحص سلامة الغاز في كل زيارة.",
    [rv(5, "The oven heats evenly again, and he checked the gas too.", "الفرن يسخن بانتظام من جديد، وفحص الغاز أيضًا."),
     rv(4, "Knows cookers well and arrived on time.", "خبير بالمواقد، ووصل في الموعد.")]],
  ["Mazen Al-Saadi", "مازن السعدي", "appliances", 4.6, 44, 3, 140, true, ["ar"], 10,
    "Honest diagnosis: tells you plainly when a repair isn’t worth the cost.",
    "تشخيص صادق: يخبرك بصراحة إن كان الإصلاح لا يستحق التكلفة.",
    [rv(5, "Told us honestly that our old fridge wasn’t worth fixing.", "أخبرنا بصراحة أن ثلاجتنا القديمة لا تستحق الإصلاح."),
     rv(4, "Quick diagnosis and a fair visit fee.", "تشخيص سريع ورسوم زيارة معقولة.")]],
  ["Ahmed Al-Sulami", "أحمد السلمي", "handyman", 4.9, 241, 11, 1400, true, ["ar", "en"], 10,
    "The one to call for a list of small jobs. Mounts TVs and shelves perfectly level.",
    "الشخص المناسب لقائمة المهام الصغيرة، يعلّق الشاشات والرفوف بميزان دقيق.",
    [rv(5, "Mounted the TV and hid every cable. Perfect.", "علّق الشاشة وأخفى كل الأسلاك. ممتاز."),
     rv(5, "Cleared our whole list of small jobs in one visit.", "أنجز قائمتنا كاملة من المهام الصغيرة في زيارة واحدة.")]],
  ["Riyaz Ahmed", "رياض أحمد", "handyman", 4.7, 95, 8, 610, false, ["ar", "en", "ur"], 20,
    "Curtains, blinds and rails, measured and fitted neatly.",
    "يقيس الستائر والمجاري ويركّبها بإتقان.",
    [rv(5, "The curtains hang straight in every room.", "الستائر مستقيمة في كل الغرف."),
     rv(4, "Good work, though he brought the wrong rail size at first.", "عمل جيد، لكنه أحضر مقاس مجرى خاطئًا في البداية.")]],
  ["Faisal Al-Dosari", "فيصل الدوسري", "handyman", 4.8, 67, 6, 330, true, ["ar", "en"], 15,
    "Tidy, punctual and good at explaining the options before starting.",
    "مرتب وملتزم بالمواعيد، ويشرح الخيارات بوضوح قبل البدء.",
    [rv(5, "Punctual, and explained the options clearly.", "ملتزم بالموعد، وشرح الخيارات بوضوح."),
     rv(4, "Hung our shelves and pictures neatly.", "علّق الرفوف واللوحات بشكل مرتب.")]],
];

/** Related second trades, each verified separately: AC + electrical, electrical + cookers,
    carpentry + painting, appliances + AC. Never unrelated pairs such as plumbing + electrical. */
const alsoOffers: Record<number, CategorySlug[]> = { 7: ["electrical"], 2: ["appliances"], 13: ["painting"], 19: ["ac"] };

export const providers: Provider[] = rows.map((row, i) => ({
  id: i + 1,
  name: t(row[0], row[1]),
  category: row[2],
  rating: row[3],
  reviewCount: row[4],
  years: row[5],
  jobsDone: row[6],
  today: row[7],
  languages: row[8],
  responseMins: row[9],
  bio: t(row[10], row[11]),
  reviews: row[12],
  team: row[13] ?? false,
  also: alsoOffers[i + 1] ?? [],
}));

export const URGENT_FEE = 40;
export const category = (slug: string | undefined) =>
  categories.find((c) => c.slug === slug);
export const provider = (id: number | string | undefined) =>
  providers.find((p) => p.id === Number(id));
export const job = (slug: CategorySlug, id: string | null | undefined) =>
  category(slug)?.jobs.find((j) => j.id === id);

/** Job ids are unique across services, so a visit can hold jobs from more than one service. */
const jobIndex = new Map(categories.flatMap((c) => c.jobs.map((j) => [j.id, { job: j, slug: c.slug }] as const)));
export const jobInfo = (id: string) => jobIndex.get(id);
/** Whether a visit includes an inspection or quote, whose repair price is only known on site. */
export const hasInspection = (jobIds: readonly string[]) => jobIds.some((id) => !!jobInfo(id)?.job.visit);
/** The services a professional is verified for, main one first. */
export const servicesOf = (p: Provider): CategorySlug[] => [p.category, ...p.also];
export const offers = (p: Provider, slug: CategorySlug) => servicesOf(p).includes(slug);
/** The services a visit covers, in the order their jobs were chosen. */
export function visitServices(jobIds: readonly string[], fallback?: CategorySlug): CategorySlug[] {
  const out: CategorySlug[] = [];
  for (const id of jobIds) {
    const slug = jobInfo(id)?.slug;
    if (slug && !out.includes(slug)) out.push(slug);
  }
  return out.length ? out : fallback ? [fallback] : [];
}
/**
 * Price for a visit: its jobs added together (they may come from two services), plus the same-day fee once.
 * Prices don't depend on the professional, so a job costs the same on every screen.
 */
export function visitPrice(jobIds: readonly string[], urgent = false): number {
  const jobs = jobIds.reduce((sum, id) => sum + (jobInfo(id)?.job.price ?? 0), 0);
  return jobs + (urgent ? URGENT_FEE : 0);
}
/** Time on site for the chosen jobs, in minutes. */
export function visitMinutes(jobIds: readonly string[]): [number, number] {
  let lo = 0,
    hi = 0;
  for (const id of jobIds) {
    const m = jobInfo(id)?.job.mins;
    if (m) {
      lo += m[0];
      hi += m[1];
    }
  }
  return [lo, hi];
}

export function initials(name: string) {
  const parts = name.replace(/\b(Al|Al-)/g, "").split(/[\s-]+/).filter(Boolean);
  return (parts[0]?.[0] ?? "") + (parts.length > 1 ? parts[parts.length - 1][0] : "");
}
