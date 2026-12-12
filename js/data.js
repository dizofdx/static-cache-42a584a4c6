(function () {
  const G = (window.OurGame = window.OurGame || {});

  G.MUSIC_TRACKS = [
    { id: 't01', title: 'Alex G — Not Anywhere', chapter: 'Июнь', src: './assets/music/01_alex_g_not_anywhere.mp3' },
    { id: 't02', title: 'Melanie Martinez — Play Date', chapter: 'Июнь / Финал', src: './assets/music/02_melanie_martinez_play_date.mp3' },
    { id: 't03', title: 'алёна швец. — Расстрел', chapter: 'Июнь', src: './assets/music/03_alyona_shvets_rasstrel.mp3' },
    { id: 't04', title: 'INSPACE × Три дня дождя — Кроме твоего лица', chapter: 'Июль', src: './assets/music/04_inspace_tdd_krome_tvoego_litsa.mp3' },
    { id: 't05', title: 'Три дня дождя — Слаб', chapter: 'Июль', src: './assets/music/05_tdd_slab.mp3' },
    { id: 't06', title: 'Три дня дождя — Сегодня', chapter: 'Июль', src: './assets/music/06_tdd_segodnya.mp3' },
    { id: 't07', title: 'Три дня дождя — Малышка Рок-Н-Ролл', chapter: 'Июль', src: './assets/music/07_tdd_malyshka_rock_n_roll.mp3' },
    { id: 't08', title: 'Нервы — Май-Bye', chapter: 'Август', src: './assets/music/08_nervy_may_bye.mp3' },
    { id: 't09', title: 'Валентин Стрыкало — Я бью женщин и детей', chapter: 'Август', src: './assets/music/09_strykalo_ya_byu.mp3' },
    { id: 't10', title: 'Nirvana — Drain You', chapter: 'Август', src: './assets/music/10_nirvana_drain_you.mp3' },
    { id: 't11', title: 'Три дня дождя — Осень и алкоголь', chapter: 'Сентябрь', src: './assets/music/11_tdd_osen_i_alkogol.mp3' },
    { id: 't12', title: 'Mzlff — айзек', chapter: 'Сентябрь', src: './assets/music/12_mzlff_aizek.mp3' }
  ];

  G.VOICES = {
    v2: {
      id: 'v2',
      title: 'Ночное голосовое #1 (Твая❤️)',
      date: '3 июля, 23:43',
      src: './assets/voices/audio_2@03-07-2026_23-43-23.mp3',
      duration: 10.0,
      peaks: [0.18, 0.18, 0.18, 0.18, 0.47, 0.73, 0.18, 0.95, 0.18, 0.18, 0.18, 0.18, 0.19, 0.18, 0.28, 0.18, 0.18, 0.18, 0.55, 0.21, 0.18, 0.92, 0.18, 0.18, 0.18, 0.34, 0.27, 0.48, 0.23, 1.0, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18]
    },
    v3: {
      id: 'v3',
      title: 'Ночное голосовое #2 (Твая❤️)',
      date: '3 июля, 23:43',
      src: './assets/voices/audio_3@03-07-2026_23-43-41.mp3',
      duration: 7.4,
      peaks: [0.18, 0.18, 0.18, 0.49, 0.57, 0.38, 0.18, 0.18, 0.18, 0.96, 1.0, 0.92, 0.85, 0.52, 0.28, 0.45, 0.18, 0.18, 0.56, 0.78, 0.27, 0.44, 0.53, 0.29, 0.18, 0.33, 0.47, 0.29, 0.42, 0.45, 0.26, 0.23, 0.18, 0.18, 0.18, 0.18]
    },
    v5: {
      id: 'v5',
      title: 'Фирменный АСМР (32 сек)',
      date: '3 июля, 23:44',
      src: './assets/voices/audio_5@03-07-2026_23-44-38.mp3',
      duration: 32.4,
      peaks: [0.18, 0.8, 0.2, 0.18, 0.21, 0.18, 0.18, 0.18, 0.28, 0.23, 0.26, 1.0, 0.8, 1.0, 0.18, 0.18, 0.64, 0.19, 0.18, 0.28, 0.2, 0.3, 0.33, 0.58, 0.42, 0.22, 0.4, 0.24, 0.18, 0.18, 0.18, 0.38, 0.19, 0.18, 0.18, 0.28]
    },
    v10: {
      id: 'v10',
      title: 'Ночной голос Артёма',
      date: '8 июля, 00:43',
      src: './assets/voices/audio_10@08-07-2026_00-43-14.mp3',
      duration: 21.4,
      peaks: [0.52, 0.86, 0.51, 0.55, 0.55, 0.7, 0.54, 0.18, 1.0, 0.55, 0.57, 0.69, 0.65, 0.79, 0.25, 0.76, 0.41, 0.45, 0.64, 0.46, 0.99, 0.46, 0.44, 0.67, 0.94, 0.18, 0.49, 0.63, 0.37, 0.41, 0.41, 0.51, 0.54, 0.47, 0.56, 0.33]
    },
    v58: {
      id: 'v58',
      title: 'Так приятно твой голос слышать',
      date: '27 августа, 22:38',
      src: './assets/voices/audio_58@27-08-2026_22-38-23.mp3',
      duration: 32.3,
      peaks: [0.18, 0.42, 0.32, 0.18, 0.18, 0.22, 0.22, 0.29, 0.3, 0.24, 0.38, 0.31, 0.2, 0.18, 0.42, 0.33, 0.52, 0.25, 0.34, 0.21, 0.3, 0.22, 0.32, 0.19, 1.0, 0.44, 0.25, 0.3, 0.18, 0.37, 0.21, 0.27, 0.21, 0.44, 0.34, 0.18]
    }
  };

  G.STICKERS = [
    { id: 'winx', chapterId: 'june', icon: '✨', title: 'Брелок Винкс ✨', short: 'Винкс' },
    { id: 'bouquet', chapterId: 'july', icon: '💐', title: 'Букет невесты 💐', short: 'Букет' },
    { id: 'courier', chapterId: 'august', icon: '🚲', title: 'Курьер SS-ранга 🚲', short: 'Курьер' },
    { id: 'portal', chapterId: 'september', icon: '🌀', title: 'Портал любви 🌀', short: 'Портал' }
  ];

  G.MEME_BUBBLES = [
    '«Ты не человек, ты Артём» — «СС ранг Артём» 💟',
    '«Бедная» — «Нет, богатая!»',
    '«Это Красти Краб?» — «Нет, это Патрик» 🦀',
    '«Кладовщик — это которые на кладбище работают?»',
    '«Я экспонат, ты мой фанат» ✨',
    '«Хочешь — пирожки продавай» — «Я их сама лучше съем» 🥟',
    '«Я так стул кататься на велосипеде» → «Стул» 🪑',
    '«Ты в темноте писатель, что ли?» 🕯️',
    '«Я твая каралева, а ты мой король» 👑',
    '«А мне нравится каждый твой прыщик» ❤️',
    '«Уфалем! Коч братан! Зарядись 67!» ⚡',
    'Перекличка: Мяу / Мав / Аф / Гав-гав / Ня! 🐾',
    'Золотое правило: строго «Сладких снов», никакого «Спокойной ночи» 🌙',
    'Булка❤️ — самая лучшая умничка!'
  ];

  G.HUG_LINES = [
    'Мяу! 💟',
    'Умничка моя! ♥',
    'Сладких снов 🌙',
    'Булка❤️',
    'Я люблю Алёну! 💟',
    'СС ранг Артём ♥'
  ];

  G.ALENA_LINES = [
    'Доброе утречко, Артёмочка! ♥',
    'У меня всё на месте, не паникуй!',
    'Сладких снов, мой СС ранг Артём 💟',
    'Ня! Хочу скетчбук, Monster и обнимашки!',
    'Мяу-мав! Погладь Мелиссу!'
  ];

  G.ARTYOM_LINES = [
    'Булка❤️, ты самая лучшая умничка!',
    'Для меня у тебя нет минусов, ты идеальная.',
    'У меня там вообще-то написано "Я люблю Алёну" 💟',
    'В холодильнике для тебя припасён Monster!',
    'Коч братан, зарядись 67!'
  ];

  G.CHAPTERS = [
    {
      id: 'june',
      index: 0,
      short: 'ИЮН',
      name: 'ИЮНЬ',
      monthTitle: 'ИЮНЬ',
      year: 2026,
      daysInMonth: 30,
      firstWeekdayOffset: 0,
      heroDate: 29,
      defaultOutfit: 'hoodie',
      calDecor: {
        tapeA: '#f5b7c8',
        tapeB: '#b99be8',
        stickers: ['💟', '🌸', '🐾', '✨']
      },
      title: 'Глава 1. Конец июня',
      subtitle: 'Новая глава и фиолетовые сердечки',
      playlist: ['t01', 't02', 't03'],
      worldW: 1440,
      worldH: 960,
      spawn: { x: 425, y: 505 },
      theme: {
        groundA: '#5c8952',
        groundB: '#537d4a',
        pathColor: '#dfc69d',
        pathEdge: '#bfa174',
        ambientTint: 'rgba(255, 198, 128, 0.08)',
        particleKind: 'firefly'
      },
      chestPos: { x: 1245, y: 470 },
      voiceIds: [],
      melissaRoom: { x: 190, y: 650, minX: 115, maxX: 270, minY: 595, maxY: 695 },
      ambientNpcs: [
        { x: 540, y: 315, dir: 'right', mode: 'walk', range: 110, speed: 24, hair: '#4a3222', shirt: '#7aa7d9', pants: '#343b52' },
        { x: 750, y: 485, dir: 'down', mode: 'sit', hair: '#d98a4e', shirt: '#e88da5', pants: '#3c344d' },
        { x: 960, y: 365, dir: 'left', mode: 'walk', range: 95, speed: 22, hair: '#2a2433', shirt: '#f0c85a', pants: '#2c3548' },
        { x: 1165, y: 345, dir: 'down', mode: 'idle', hair: '#6b4730', shirt: '#9cd18f', pants: '#353e4a' },
        { x: 640, y: 760, dir: 'right', mode: 'walk', range: 130, speed: 20, hair: '#b8687a', shirt: '#d7c2f5', pants: '#362e47' }
      ],
      memeNpcs: [
        { id: 'npc_dodo', x: 1155, y: 235, dir: 'down', hair: '#3b2820', shirt: '#ef6c22', pants: '#222430', label: 'Кассир Додо', say: 'Комбо с брелочком Винкс — 700 рублей!' },
        { id: 'npc_kb', x: 955, y: 235, dir: 'down', hair: '#73533d', shirt: '#c82838', pants: '#2c303a', label: 'Парень у КБ', say: 'Новые брелоки за 79₽ уже разобрали!' }
      ],
      nodes: [
        {
          id: 'june_chat',
          x: 240,
          y: 345,
          kind: 'story',
          icon: '📱',
          label: 'Исчезнувший чат',
          dateLabel: '29 июня, понедельник',
          calendarDays: [29],
          title: 'Исчезнувший чат',
          caption: 'Символический старт истории с чистого листа.',
          dialogues: [
            { speaker: 'artyom', name: 'Артём (Дизоф)', text: 'А где весь чат?! 😨' },
            { speaker: 'alena', name: 'Алёна (Булка❤️)', text: 'У меня всё на месте 🙂' },
            { speaker: 'note', name: 'Память', text: 'Так 29 июня открылась наша новая глава.' }
          ],
          photos: [],
          voices: []
        },
        {
          id: 'june_pink_era',
          x: 660,
          y: 390,
          kind: 'photo',
          icon: '🌸',
          label: 'Розовая эра',
          dateLabel: '29–30 июня',
          calendarDays: [29, 30],
          title: 'Розовая эра и аттестат',
          caption: 'Какая красивая ты моя. Розовая эра началась 🌸',
          dialogues: [
            { speaker: 'alena', name: 'Алёна', text: 'Розови! 💗 А ещё: никогда не буду я блондинкой!' },
            { speaker: 'artyom', name: 'Артём', text: '4 раза уснул в очереди за аттестатом после 9 класса и так готовился к прогулке, что перестирал джинсы и носки.' }
          ],
          photos: [
            { src: './assets/photos/photo_1@29-06-2026_20-31-44.jpg', caption: 'Какая красивая ты моя. Розовая эра началась', date: '29 июня, понедельник' },
            { src: './assets/photos/photo_2@30-06-2026_23-48-00.jpg', caption: 'Мы теперь эмо. Плаки-плаки', date: '30 июня, вторник' },
            { src: './assets/photos/photo_3@30-06-2026_23-48-39.jpg', caption: 'Никогда не буду я блондинкой!', date: '30 июня, вторник' }
          ],
          voices: []
        },
        {
          id: 'june_kb_dodo',
          x: 870,
          y: 345,
          kind: 'story',
          icon: '🔑',
          label: 'КБ и Додо «Винкс»',
          dateLabel: '30 июня, вторник',
          calendarDays: [30],
          title: 'Охота за брелоками',
          caption: 'Стенд с брелоками из КБ за 79₽ и комбо «Винкс» в Додо.',
          dialogues: [
            { speaker: 'alena', name: 'Алёна', text: 'Мне бесплатно они должны давать, потому что я тут самый главный фанат!' },
            { speaker: 'artyom', name: 'Артём', text: 'Кладовщик? Это которые на кладбище работают? 😅' }
          ],
          photos: [],
          voices: []
        },
        {
          id: 'june_purple_hearts',
          x: 845,
          y: 625,
          kind: 'story',
          icon: '💟',
          label: 'Тайна сердечек 💟',
          dateLabel: '30 июня, вторник',
          calendarDays: [30],
          title: 'Тайна фиолетовых сердечек 💟',
          caption: 'Над Артёмом всплывают 💟💟💟',
          dialogues: [
            { speaker: 'alena', name: 'Алёна', text: 'Ты теперь фиолетовыми сердечками разговариваешь?' },
            { speaker: 'artyom', name: 'Артём', text: 'А у меня там вообще-то написано «Я люблю Алёну»! 💟' }
          ],
          photos: [],
          voices: []
        },
        {
          id: 'june_kamaz',
          x: 1120,
          y: 700,
          kind: 'story',
          icon: '🚛',
          label: 'Сон про КАМАЗ',
          dateLabel: '30 июня, вторник',
          calendarDays: [30],
          title: 'Сон про КАМАЗ',
          caption: 'Реалистичный сон прямо как сцена из аниме.',
          dialogues: [
            { speaker: 'alena', name: 'Алёна', text: 'Мне сегодня такой реалистичный сон с КАМАЗом приснился…' },
            { speaker: 'artyom', name: 'Артём', text: 'Как в аниме прям! Только аккуратнее, моя Булка ❤️' }
          ],
          photos: [],
          voices: []
        },
        {
          id: 'june_melissa',
          x: 190,
          y: 650,
          kind: 'cat',
          icon: '🐾',
          label: 'Кошка Мелисса',
          dateLabel: 'Пасхалка • Дома',
          calendarDays: [],
          isEasterEgg: true,
          title: 'Кошка Мелисса 🐾',
          caption: 'Мурр… Мелисса — мастер по пирсингу!',
          dialogues: [
            { speaker: 'note', name: 'Мелисса', text: 'Мурр… Мелисса — мастер по пирсингу. Месит лапками плед с мишками и важно смотрит снизу вверх.' },
            { speaker: 'alena', name: 'Алёна', text: 'Самая важная булочка-помощница в доме!' }
          ],
          photos: [
            { src: './assets/photos/melissa_cat.jpg', caption: 'Мурр… Мелисса — мастер по пирсингу', date: 'Домашняя пасхалка 🐾' }
          ],
          voices: []
        },
        {
          id: 'june_easter_crab',
          x: 1215,
          y: 235,
          kind: 'easter',
          icon: '🦀',
          label: 'Звонок в Додо',
          dateLabel: 'Пасхалка • Шутка',
          calendarDays: [],
          isEasterEgg: true,
          title: 'Алло, это пиццерия?',
          caption: '— Это Красти Краб? — Нет, это Патрик!',
          dialogues: [
            { speaker: 'alena', name: 'Алёна', text: 'Это Красти Краб?' },
            { speaker: 'artyom', name: 'Артём', text: 'Нет, это Патрик! 🦀⭐' }
          ],
          photos: [],
          voices: []
        },
        {
          id: 'june_minigame',
          x: 560,
          y: 675,
          kind: 'minigame',
          minigameId: 'june_catcher',
          icon: '🎮',
          label: 'Ловец 💟 и Винкс',
          dateLabel: 'Мини-игра • Июнь',
          calendarDays: [],
          isEasterEgg: true,
          title: 'Ловец 💟 и брелоков',
          caption: 'Собери 12 сердечек и брелоков за 25 секунд!',
          dialogues: [],
          photos: [],
          voices: []
        }
      ]
    },
    {
      id: 'july',
      index: 1,
      short: 'ИЮЛ',
      name: 'ИЮЛЬ',
      monthTitle: 'ИЮЛЬ',
      year: 2026,
      daysInMonth: 31,
      firstWeekdayOffset: 2,
      heroDate: 26,
      defaultOutfit: 'summer',
      calDecor: {
        tapeA: '#ffd27d',
        tapeB: '#95d6f5',
        stickers: ['💐', '🍓', '🚃', '🌞']
      },
      title: 'Глава 2. Июль',
      subtitle: 'Душный автобус, букет невесты и стучащий трамвай',
      playlist: ['t04', 't05', 't06', 't07'],
      worldW: 1440,
      worldH: 960,
      spawn: { x: 205, y: 505 },
      theme: {
        groundA: '#689b55',
        groundB: '#5f904c',
        pathColor: '#e4cf9f',
        pathEdge: '#c3aa75',
        ambientTint: 'rgba(255, 224, 130, 0.06)',
        particleKind: 'sparkle'
      },
      chestPos: { x: 1290, y: 475 },
      voiceIds: ['v2', 'v3', 'v5', 'v10'],
      ambientNpcs: [
        { x: 295, y: 245, dir: 'right', mode: 'idle', hair: '#2e2524', shirt: '#a8d5ff', pants: '#30394a' },
        { x: 485, y: 495, dir: 'down', mode: 'sit', hair: '#8d5d3c', shirt: '#ffcad4', pants: '#3e334a' },
        { x: 750, y: 455, dir: 'left', mode: 'walk', range: 110, speed: 24, hair: '#e5b55c', shirt: '#7ec8a7', pants: '#2f3d47' },
        { x: 1020, y: 235, dir: 'right', mode: 'walk', range: 120, speed: 26, hair: '#3d2c28', shirt: '#f4a261', pants: '#2b2d42' },
        { x: 1160, y: 540, dir: 'down', mode: 'idle', hair: '#a85a6f', shirt: '#fef0d6', pants: '#3b374d' }
      ],
      memeNpcs: [
        { id: 'npc_sup', x: 505, y: 795, dir: 'down', hair: '#4a3525', shirt: '#4eb8dd', pants: '#274059', label: 'Друзья с сапами', say: 'Переплываем на тот берег!' },
        { id: 'npc_wedding', x: 800, y: 605, dir: 'right', hair: '#d47c8e', shirt: '#ffe5f0', pants: '#45354f', label: 'Гости на свадьбе', say: 'Кто поймает букет?!' }
      ],
      nodes: [
        {
          id: 'july_crepes_moscow',
          x: 240,
          y: 270,
          kind: 'photo',
          icon: '🥞',
          label: 'Блинчики и Москва',
          dateLabel: '1–2 июля',
          calendarDays: [1, 2],
          title: 'Клубничные блинчики и архив',
          caption: 'Кхехех — Красивенько 🍓',
          dialogues: [
            { speaker: 'alena', name: 'Алёна', text: 'Кхехех' },
            { speaker: 'artyom', name: 'Артём', text: 'Красивенько! И та самая архивная Алёна в Москве по пути в Иркутск.' }
          ],
          photos: [
            { src: './assets/photos/photo_17@01-07-2026_22-03-18.jpg', caption: 'Кхехех — Красивенько', date: '1 июля, среда' },
            { src: './assets/photos/photo_31@02-07-2026_22-10-07.jpg', caption: 'Архивная Алёна в Москве (пересадка на пути в Иркутск)', date: '2 июля, четверг' }
          ],
          voices: []
        },
        {
          id: 'july_asmr_spider',
          x: 430,
          y: 350,
          kind: 'voice',
          icon: '🕷️',
          label: 'АСМР и паучок',
          dateLabel: '3–4 июля',
          calendarDays: [3, 4],
          title: 'Ночной АСМР и паучок из Миядзаки',
          caption: 'Твая❤️ + паучок-чернушка и «Магичка».',
          dialogues: [
            { speaker: 'alena', name: 'Алёна', text: 'Посмотри какой милый паучок из «Унесённых призраками»! А пойдём ещё «Магичку» смотреть?' },
            { speaker: 'artyom', name: 'Артём', text: 'Лан, крутая, смотреть не буду 😄' }
          ],
          photos: [
            { src: './assets/photos/photo_36@03-07-2026_23-36-25.jpg', caption: 'Мау', date: '3 июля, пятница' },
            { src: './assets/photos/photo_35@03-07-2026_23-47-38.jpg', caption: 'Гордость Алёны — коллекция Hello Kitty', date: '3 июля, пятница' },
            { src: './assets/photos/photo_37@04-07-2026_23-22-06.jpg', caption: 'Милый паучок из «Унесённых призраками»', date: '4 июля, суббота' }
          ],
          voices: ['v2', 'v3', 'v5']
        },
        {
          id: 'july_chair_bus',
          x: 335,
          y: 660,
          kind: 'story',
          icon: '🪑',
          label: '«Я так стул» и автобус',
          dateLabel: '6 июля, понедельник',
          calendarDays: [6],
          title: 'Ночь колыбельной, «Я так стул» и жара',
          caption: 'Пединститут → Бумажников и фирменный чай в бутылке.',
          dialogues: [
            { speaker: 'artyom', name: 'Артём', text: 'Я так стул кататься на велосипеде… Убаюкай меня 🪑' },
            { speaker: 'alena', name: 'Алёна', text: 'Спи, моя радость, усни…' },
            { speaker: 'artyom', name: 'Артём', text: 'Для меня у тебя нет минусов, ты идеальная ❤️' }
          ],
          photos: [],
          voices: []
        },
        {
          id: 'july_sled_lights',
          x: 615,
          y: 525,
          kind: 'voice',
          icon: '🛷',
          label: 'Фонари и санки',
          dateLabel: '7–9 июля',
          calendarDays: [7, 8, 9],
          title: 'Июльские санки и свет в мини-парке',
          caption: 'Зажглись фонари у дома, а посреди июля стоят зимние санки.',
          dialogues: [
            { speaker: 'artyom', name: 'Артём', text: 'Норм фотка на паспорт?' },
            { speaker: 'alena', name: 'Алёна', text: 'Офигенна! А ещё смотри — мальчик кпоп и загадочные санки посреди июля!' }
          ],
          photos: [
            { src: './assets/photos/photo_43@07-07-2026_18-45-31.jpg', caption: 'Норм фотка на паспорт? — Офигенна', date: '7 июля, вторник' },
            { src: './assets/photos/photo_47@08-07-2026_11-33-58.jpg', caption: 'Мальчик кпоп', date: '8 июля, среда' }
          ],
          voices: ['v10']
        },
        {
          id: 'july_birthday',
          x: 785,
          y: 265,
          kind: 'story',
          icon: '🎂',
          label: 'День рождения',
          dateLabel: '10 июля, пятница',
          calendarDays: [10],
          title: 'Важность дня рождения',
          caption: 'Тёплый разговор под июльскими звёздами.',
          dialogues: [
            { speaker: 'alena', name: 'Алёна', text: 'Я хочу, чтобы ты чувствовал себя особенным. День рождения — это как воспоминание, какой ты был маленьким.' },
            { speaker: 'artyom', name: 'Артём', text: 'Спасибо, Булка… С тобой каждый день особенный 💛' }
          ],
          photos: [],
          voices: []
        },
        {
          id: 'july_samara_wedding',
          x: 945,
          y: 625,
          kind: 'photo',
          icon: '💐',
          label: 'Свадьба и букет',
          dateLabel: '24–26 июля',
          calendarDays: [24, 25, 26],
          title: 'Свадьба в Самаре и букет невесты',
          caption: '«Чтоб наверняка пожениться на тебе! Мы в любом случае поженимся» 💐',
          dialogues: [
            { speaker: 'alena', name: 'Алёна', text: 'Прячусь за дверью в тишине, чтобы написать тебе… А потом как зверь накинулась и поймала букет невесты!' },
            { speaker: 'artyom', name: 'Артём', text: 'Мы как Пушин и Томми. Точно поженимся, моя каралева ❤️' }
          ],
          photos: [
            { src: './assets/photos/photo_111@25-07-2026_03-13-54.jpg', caption: 'Мы как Пушин и Томми', date: '25 июля, суббота' },
            { src: './assets/photos/photo_113@25-07-2026_13-22-59.jpg', caption: 'Рисунок Алёны', date: '25 июля, суббота' },
            { src: './assets/photos/photo_115@25-07-2026_20-19-07.jpg', caption: 'Да, это мы', date: '25 июля, суббота' },
            { src: './assets/photos/photo_118@26-07-2026_11-46-40.jpg', caption: 'Та самая свадьба в Самаре', date: '26 июля, воскресенье' }
          ],
          voices: []
        },
        {
          id: 'july_sup_buldak',
          x: 690,
          y: 760,
          kind: 'story',
          icon: '🍜',
          label: 'Сапы, Бульдак и Monster',
          dateLabel: '26–27 июля',
          calendarDays: [27],
          title: 'Сапы, Бульдак и Monster в холодильнике',
          caption: 'Переплыть реку, сварить два Бульдака и приберечь Monster для Алёны.',
          dialogues: [
            { speaker: 'artyom', name: 'Артём', text: 'Переплыл реку на сапе, сварил дома две пачки Бульдака, а банку Monster бережно храню в холодильнике до твоего возвращения!' },
            { speaker: 'alena', name: 'Алёна', text: 'Умничка моя заботливая 🥺💚' }
          ],
          photos: [],
          voices: []
        },
        {
          id: 'july_tram',
          x: 1125,
          y: 345,
          kind: 'photo',
          icon: '🚃',
          label: 'Стучащий трамвай',
          dateLabel: '29–31 июля',
          calendarDays: [29, 30, 31],
          title: 'Стучащий трамвай и «Ляйт»',
          caption: 'Нариманова → Пединститут → Бумажников → Центральная — и долгожданные объятия.',
          dialogues: [
            { speaker: 'alena', name: 'Алёна', text: 'Розовая чёлка как у Юно — еду к тебе в стучащем трамвае!' },
            { speaker: 'artyom', name: 'Артём', text: 'Верните обратно мою Алёнку! (история про Ляйта) 😅❤️' }
          ],
          photos: [
            { src: './assets/photos/photo_137@30-07-2026_02-46-32.jpg', caption: 'Розовая чёлка как у Юно', date: '30 июля, четверг' },
            { src: './assets/photos/photo_141@31-07-2026_00-58-20.jpg', caption: 'Верните обратно мою Алёнку! (история про Ляйта)', date: '31 июля, пятница' }
          ],
          voices: []
        },
        {
          id: 'july_easter_pirozhki',
          x: 1150,
          y: 745,
          kind: 'easter',
          icon: '🥟',
          label: 'Пирожки и «Бедная»',
          dateLabel: 'Пасхалка • Мем',
          calendarDays: [],
          isEasterEgg: true,
          title: 'Локальные шутки июля',
          caption: '«Я же не мастер слова, который может своё сожаление высказать»',
          dialogues: [
            { speaker: 'artyom', name: 'Артём', text: 'Бедная!' },
            { speaker: 'alena', name: 'Алёна', text: 'Нет, богатая! Хочешь — пирожки продавай… Я их сама лучше съем! 🥟' }
          ],
          photos: [],
          voices: []
        },
        {
          id: 'july_minigame',
          x: 960,
          y: 445,
          kind: 'minigame',
          minigameId: 'july_bouquet',
          icon: '🎮',
          label: 'Поймай букет!',
          dateLabel: 'Мини-игра • Июль',
          calendarDays: [],
          isEasterEgg: true,
          title: 'Поймай букет невесты!',
          caption: '3 быстрых раунда на реакцию: поймай букет в розовой зоне!',
          dialogues: [],
          photos: [],
          voices: []
        }
      ]
    },
    {
      id: 'august',
      index: 2,
      short: 'АВГ',
      name: 'АВГУСТ',
      monthTitle: 'АВГУСТ',
      year: 2026,
      daysInMonth: 31,
      firstWeekdayOffset: 5,
      heroDate: 27,
      defaultOutfit: 'summer',
      calDecor: {
        tapeA: '#f5c76b',
        tapeB: '#95d388',
        stickers: ['🍯', '🚲', '🌻', '📶']
      },
      title: 'Глава 3. Август',
      subtitle: 'Велокурьер, 300 литров мёда и правило «Сладких снов»',
      playlist: ['t08', 't09', 't10'],
      worldW: 1440,
      worldH: 960,
      spawn: { x: 185, y: 500 },
      theme: {
        groundA: '#72994d',
        groundB: '#668c44',
        pathColor: '#d9c396',
        pathEdge: '#b69c68',
        ambientTint: 'rgba(255, 208, 112, 0.06)',
        particleKind: 'bee'
      },
      chestPos: { x: 1290, y: 475 },
      voiceIds: ['v58'],
      ambientNpcs: [
        { x: 310, y: 465, dir: 'right', mode: 'walk', range: 110, speed: 24, hair: '#3b2c25', shirt: '#8eb8f5', pants: '#2d3748' },
        { x: 560, y: 295, dir: 'down', mode: 'idle', hair: '#a05d44', shirt: '#f7d674', pants: '#34364a' },
        { x: 750, y: 420, dir: 'down', mode: 'sit', hair: '#4a3548', shirt: '#ffb5c2', pants: '#2f3245' },
        { x: 930, y: 515, dir: 'left', mode: 'walk', range: 95, speed: 21, hair: '#6b4932', shirt: '#99d98c', pants: '#46372d' },
        { x: 1210, y: 710, dir: 'right', mode: 'walk', range: 85, speed: 22, hair: '#d89a56', shirt: '#fefae0', pants: '#584231' }
      ],
      memeNpcs: [
        { id: 'npc_durov', x: 390, y: 280, dir: 'down', hair: '#252126', shirt: '#2b2d38', pants: '#1b1d26', label: 'Павел Дуров', say: 'Сделай шаурму, и я верну стену.' },
        { id: 'npc_girls', x: 590, y: 650, dir: 'left', hair: '#f4c266', shirt: '#ff9ebb', pants: '#fff1f6', label: 'Девочки с цветами', say: 'Вот тебе цветочек с сердечком! 🌸♥', giftFlower: true },
        { id: 'npc_beekeeper', x: 1110, y: 295, dir: 'down', hair: '#8d6e4c', shirt: '#f6df98', pants: '#524436', label: 'Пасечник в Усакле', say: 'Уже 300 литров мёда накачали!' }
      ],
      nodes: [
        {
          id: 'aug_home_dreams',
          x: 225,
          y: 295,
          kind: 'photo',
          icon: '🏡',
          label: 'Мечты о доме',
          dateLabel: '4–5 августа',
          calendarDays: [4, 5],
          title: 'Мечты о нашем доме',
          caption: 'Артём на связи — и планы на будущее вместе.',
          dialogues: [
            { speaker: 'alena', name: 'Алёна', text: 'Хочу уже вместе с тобой жить. Каждый день с тобой просыпаться и обниматься. Будем кушать готовить вместе и дома вместе убираться.' },
            { speaker: 'artyom', name: 'Артём', text: 'И я этого больше всего жду, Булка ❤️' }
          ],
          photos: [
            { src: './assets/photos/photo_168@05-08-2026_14-04-28.jpg', caption: 'Артём на связи', date: '5 августа, среда' }
          ],
          voices: []
        },
        {
          id: 'aug_drawings',
          x: 395,
          y: 685,
          kind: 'photo',
          icon: '🎨',
          label: 'Рисунки Алёны',
          dateLabel: '7 августа, пятница',
          calendarDays: [7],
          title: 'Рисунки Алёны',
          caption: 'Ня… семпай! 🎨✨',
          dialogues: [
            { speaker: 'alena', name: 'Алёна', text: 'Смотри, что нарисовала! В серой кофте и в полосатой, с нарутомаки в волосах 🌸' },
            { speaker: 'artyom', name: 'Артём', text: 'Умничка моя, рисунки просто имба!' }
          ],
          photos: [
            { src: './assets/photos/photo_179@07-08-2026_08-38-27.jpg', caption: 'Рисунок Алёны', date: '7 августа, пятница' },
            { src: './assets/photos/photo_182@07-08-2026_19-05-46.jpg', caption: 'Рисунки Алёны — «Ня... семпай»', date: '7 августа, пятница' }
          ],
          voices: []
        },
        {
          id: 'aug_courier_match',
          x: 490,
          y: 390,
          kind: 'story',
          icon: '🚴',
          label: 'Велокурьер и «Сводники»',
          dateLabel: '10–14 августа',
          calendarDays: [10, 13, 14],
          title: 'Курьерские будни и операция «Сводники»',
          caption: 'Ситимолл, «Павел Дуров в шаурмечке» и первые чаевые.',
          dialogues: [
            { speaker: 'artyom', name: 'Артём', text: 'Поймал заказ у «Павла Дурова в шаурмечке» в Ситимолле, получил первые чаевые, а маленькие девочки подарили мне цветочки!' },
            { speaker: 'alena', name: 'Алёна', text: 'А ещё наш секретный план познакомить Амира и Ксюшу! Потом будут меня хвалить, что мужа нашла!' },
            { speaker: 'artyom', name: 'Артём', text: 'Нас* 😉' }
          ],
          photos: [],
          voices: []
        },
        {
          id: 'aug_flat_tire',
          x: 685,
          y: 535,
          kind: 'story',
          icon: '🚲',
          label: 'Шина и «Сладких снов»',
          dateLabel: '18 августа, вторник',
          calendarDays: [18],
          title: 'Проколотое колесо и правило «Сладких снов»',
          caption: '3 часа пешком от «Ленты» и самое главное ночное правило пары.',
          dialogues: [
            { speaker: 'artyom', name: 'Артём', text: 'Пробил колесо у «Ленты» — шёл 3 часа пешком домой с великом…' },
            { speaker: 'alena', name: 'Алёна', text: 'Бедный мой котек! Но запомни золотое правило: перед сном всегда желаем именно «Сладких снов», а не сухое «Спокойной ночи» 🌙' }
          ],
          photos: [],
          voices: []
        },
        {
          id: 'aug_usakla_honey',
          x: 965,
          y: 280,
          kind: 'photo',
          icon: '🍯',
          label: 'Усакла: 300 л мёда',
          dateLabel: '20–25 августа',
          calendarDays: [20, 23],
          title: 'Деревенский квест в Усакле',
          caption: '300 литров мёда, укус пчелы, упавшее дерево и охота за связью.',
          dialogues: [
            { speaker: 'artyom', name: 'Артём', text: 'Накачали 300 литров мёда, получил укус пчелы, пережил шторм и упавшее дерево. Бегаю по полю за палочками сети ради одного «Люблю тебя»!' },
            { speaker: 'artyom', name: 'Артём', text: 'Я служу связи! Связь придаёт мне силы! 📶' },
            { speaker: 'alena', name: 'Алёна', text: 'А я в ответ нарисовала для тебя сову 🦉' }
          ],
          photos: [
            { src: './assets/photos/photo_220@23-08-2026_18-54-28.jpg', caption: 'Сова, нарисованная Алёной', date: '23 августа, воскресенье' }
          ],
          voices: []
        },
        {
          id: 'aug_why_love',
          x: 985,
          y: 660,
          kind: 'photo',
          icon: '🍵',
          label: '«Почему любишь?»',
          dateLabel: '26 августа, среда',
          calendarDays: [26],
          title: '«Почему ты меня любишь?» и трек Мильковского',
          caption: 'Чаёк во время болезни и любимый трек августа.',
          dialogues: [
            { speaker: 'alena', name: 'Алёна', text: 'Помню, как ты делал мне чаёк, когда я болела… Ты самый добрый и заботливый на свете.' },
            { speaker: 'artyom', name: 'Артём', text: 'А мне достаточно просто лежать рядом с тобой и обниматься 💛' }
          ],
          photos: [
            { src: './assets/photos/photo_229@26-08-2026_20-10-15.jpg', caption: 'Любимый трек августа (Мильковский — Я + ты)', date: '26 августа, среда' }
          ],
          voices: []
        },
        {
          id: 'aug_reunion_voice',
          x: 1170,
          y: 495,
          kind: 'voice',
          icon: '🎧',
          label: 'Голос и Яндекс Плюс',
          dateLabel: '27–28 августа',
          calendarDays: [27, 28],
          title: 'Общий Яндекс Плюс и возвращение из деревни',
          caption: 'Подготовка к школе, семейная подписка «на двоих» и самое тёплое голосовое.',
          dialogues: [
            { speaker: 'alena', name: 'Алёна', text: 'Так приятно твой голос слышать… Скорее возвращайся из Усаклы!' },
            { speaker: 'artyom', name: 'Артём', text: 'Подключили наш общий Яндекс Плюс, готовимся к школе — и наконец-то обнялись после деревни!' }
          ],
          photos: [],
          voices: ['v58']
        },
        {
          id: 'aug_easter_darkness',
          x: 785,
          y: 785,
          kind: 'easter',
          icon: '🕯️',
          label: 'Тайный сигнал',
          dateLabel: 'Пасхалка • Шутка',
          calendarDays: [],
          isEasterEgg: true,
          title: 'Локальный мем',
          caption: 'Ты в темноте писатель, что ли?',
          dialogues: [
            { speaker: 'alena', name: 'Алёна', text: 'Ты в темноте писатель, что ли? 😂' },
            { speaker: 'artyom', name: 'Артём', text: 'Зато «Уфалем» и «Зарядись 67» всегда со мной!' }
          ],
          photos: [],
          voices: []
        },
        {
          id: 'aug_minigame',
          x: 410,
          y: 520,
          kind: 'minigame',
          minigameId: 'aug_courier',
          icon: '🎮',
          label: 'Велокурьер на смене',
          dateLabel: 'Мини-игра • Август',
          calendarDays: [],
          isEasterEgg: true,
          title: 'Велокурьер на смене',
          caption: 'Объезжай пробки и гвозди, собирай заказы и чаевые за 20 сек!',
          dialogues: [],
          photos: [],
          voices: []
        }
      ]
    },
    {
      id: 'september',
      index: 3,
      short: 'СЕН',
      name: 'СЕНТЯБРЬ',
      monthTitle: 'СЕНТЯБРЬ',
      year: 2026,
      daysInMonth: 30,
      firstWeekdayOffset: 1,
      heroDate: 9,
      defaultOutfit: 'hoodie',
      calDecor: {
        tapeA: '#e88b4e',
        tapeB: '#8ee68a',
        stickers: ['🍁', '🐾', '🌀', '📚']
      },
      title: 'Глава 4. Сентябрь',
      subtitle: 'UwU-эра, мультивселенная и осенний уют',
      playlist: ['t11', 't12', 't02'],
      worldW: 1440,
      worldH: 960,
      spawn: { x: 185, y: 500 },
      theme: {
        groundA: '#c48d46',
        groundB: '#b57e3c',
        pathColor: '#e9d6b3',
        pathEdge: '#bf9e6a',
        ambientTint: 'rgba(255, 165, 82, 0.08)',
        particleKind: 'leaf'
      },
      chestPos: { x: 1120, y: 715 },
      voiceIds: [],
      melissaRoom: { x: 1235, y: 315, minX: 1150, maxX: 1315, minY: 280, maxY: 385 },
      ambientNpcs: [
        { x: 325, y: 485, dir: 'right', mode: 'walk', range: 110, speed: 22, hair: '#402c22', shirt: '#f4f4f8', pants: '#272a36' },
        { x: 480, y: 235, dir: 'left', mode: 'idle', hair: '#c97a4b', shirt: '#e6e8f2', pants: '#272b3a' },
        { x: 700, y: 635, dir: 'down', mode: 'sit', hair: '#2e2738', shirt: '#f0b27a', pants: '#353147' },
        { x: 920, y: 390, dir: 'left', mode: 'walk', range: 95, speed: 24, hair: '#b88652', shirt: '#a9d6e5', pants: '#2b3240' },
        { x: 960, y: 620, dir: 'right', mode: 'idle', hair: '#543b2c', shirt: '#e29578', pants: '#302b3d' }
      ],
      memeNpcs: [
        { id: 'npc_classmates', x: 435, y: 255, dir: 'right', hair: '#694633', shirt: '#eef1f8', pants: '#272a38', label: 'Одноклассники', say: 'Опять квадратные корни… зато история — 5!' },
        { id: 'npc_toretto', x: 635, y: 268, dir: 'down', bald: true, tall: true, shirt: '#222229', pants: '#18181f', label: 'Учитель ОБЖ', say: 'Главное на уроке — это семья.' }
      ],
      nodes: [
        {
          id: 'sep_uwu',
          x: 270,
          y: 330,
          kind: 'photo',
          icon: '🌸',
          label: 'UwU-эра и рамка',
          dateLabel: '1–3 сентября',
          calendarDays: [1, 2],
          title: 'UwU-эра (*¯︶¯*)',
          caption: '«В рамку меня» — Булка❤️: Сладких снов любимый мой',
          dialogues: [
            { speaker: 'artyom', name: 'Артём-кун', text: '(*¯︶¯*) *прыгает от радости* Доброе утричко!!' },
            { speaker: 'alena', name: 'Алёна', text: 'Оригато🌸 Артём-кун, п-почему мы заикаемся?' },
            { speaker: 'alena', name: 'Алёна (день 3)', text: 'Сё. Пиши нармальна 😭' }
          ],
          photos: [
            { src: './assets/photos/photo_243@01-09-2026_22-59-17.jpg', caption: 'В рамку меня', date: '1 сентября, вторник' }
          ],
          voices: []
        },
        {
          id: 'sep_support',
          x: 410,
          y: 655,
          kind: 'story',
          icon: '🤍',
          label: 'Тихая опора',
          dateLabel: '3 сентября, четверг',
          calendarDays: [3],
          title: 'Тихая опора',
          caption: 'Момент, когда слова греют сильнее любого пледа.',
          dialogues: [
            { speaker: 'artyom', name: 'Артём', text: 'Я с тобой, я никуда не денусь… Спасибо, что рассказала мне, ты больше не одна.' },
            { speaker: 'alena', name: 'Алёна', text: 'Спасибо, мой самый родной мальчик 🤍' }
          ],
          photos: [],
          voices: []
        },
        {
          id: 'sep_school_bosses',
          x: 560,
          y: 315,
          kind: 'story',
          icon: '📚',
          label: 'Школьные боссы и ОБЖ',
          dateLabel: '1–11 сентября',
          calendarDays: [4, 7],
          title: 'Школьные боссы и Доминик Торетто',
          caption: 'Тяжёлые учебники, победа над квадратными корнями и пятёрки по истории.',
          dialogues: [
            { speaker: 'alena', name: 'Алёна', text: 'Учебники весят тонну, но квадратные корни повержены, а по истории — пятёрки!' },
            { speaker: 'note', name: 'Учитель ОБЖ (2м)', text: 'Стоит и сурово напоминает Доминика Торетто: «Главное — семья».' }
          ],
          photos: [],
          voices: []
        },
        {
          id: 'sep_multiverse',
          x: 785,
          y: 470,
          kind: 'photo',
          icon: '🌀',
          label: 'Мультивселенная',
          dateLabel: '9 сентября, среда',
          calendarDays: [9],
          title: 'Теория мультивселенной',
          caption: 'Мы в другой вселенной — но всё равно вместе 🌀',
          dialogues: [
            { speaker: 'artyom', name: 'Артём', text: 'Если вселенные бесконечны — значит, в какой-то из них мы выглядим так и всё равно встречаемся!' },
            { speaker: 'alena', name: 'Алёна', text: 'Осторожно, портал Рика и Морти перелистывает наши альтернативные версии! ✨' }
          ],
          photos: [
            { src: './assets/photos/photo_273@09-09-2026_21-07-04.jpg', caption: 'Мы в другой вселенной (версия 1)', date: '9 сентября, среда' },
            { src: './assets/photos/photo_274@09-09-2026_21-07-07.jpg', caption: 'Мы в другой вселенной (версия 2)', date: '9 сентября, среда' },
            { src: './assets/photos/photo_275@09-09-2026_21-12-14.jpg', caption: 'Мы в другой вселенной (версия 3)', date: '9 сентября, среда' },
            { src: './assets/photos/photo_276@09-09-2026_21-12-14.jpg', caption: 'Мы в другой вселенной (версия 4)', date: '9 сентября, среда' }
          ],
          voices: []
        },
        {
          id: 'sep_brian_nya',
          x: 1080,
          y: 365,
          kind: 'photo',
          icon: '🦷',
          label: 'Выбор сердца, Ня и Брайн',
          dateLabel: '10–11 сентября',
          calendarDays: [10, 11],
          title: 'Выбор сердца, Ня и Брайн Мапс',
          caption: 'Умничка ты моя, справилась после стоматолога ❤️',
          dialogues: [
            { speaker: 'artyom', name: 'Артём', text: 'Выбрал встречу с тобой вместо рабочей смены. Умничка ты моя, справилась у стоматолога!' },
            { speaker: 'alena', name: 'Алёна', text: 'Ня! А теперь под тёплое двухтонное одеяло — смотреть Брайна Мапса!' }
          ],
          photos: [
            { src: './assets/photos/photo_283@10-09-2026_20-24-59.jpg', caption: 'Ня', date: '10 сентября, четверг' }
          ],
          voices: []
        },
        {
          id: 'sep_melissa',
          x: 1235,
          y: 315,
          kind: 'cat',
          icon: '🐾',
          label: 'Кошка Мелисса',
          dateLabel: 'Осенний уют • Дома',
          calendarDays: [],
          isEasterEgg: true,
          title: 'Мелисса в осенней комнате 🐾',
          caption: 'Мурр… Мелисса — мастер по пирсингу!',
          dialogues: [
            { speaker: 'note', name: 'Мелисса', text: 'Мурлычет под шум осеннего дождя за окном и греет «двухтонное одеяло».' },
            { speaker: 'alena', name: 'Алёна', text: 'Наш главный пушистый талисман дома 💛' }
          ],
          photos: [
            { src: './assets/photos/melissa_cat.jpg', caption: 'Мурр… Мелисса — мастер по пирсингу', date: 'Мелисса дома 🐾' }
          ],
          voices: []
        },
        {
          id: 'sep_minigame',
          x: 685,
          y: 720,
          kind: 'minigame',
          minigameId: 'sep_pairs',
          icon: '🎮',
          label: 'Порталы: найди пары',
          dateLabel: 'Мини-игра • Сентябрь',
          calendarDays: [],
          isEasterEgg: true,
          title: 'Порталы мультивселенной',
          caption: 'Открой все 6 пар наших общих воспоминаний!',
          dialogues: [],
          photos: [],
          voices: []
        },
        {
          id: 'sep_finale_gift',
          x: 1295,
          y: 525,
          kind: 'finale',
          icon: '🎁',
          label: 'ФИНАЛ: ПОДАРОК',
          dateLabel: 'Сердце и письмо',
          calendarDays: [],
          title: 'Открыть финал',
          caption: 'Соберём все наши фото в сердце?',
          dialogues: [],
          photos: [],
          voices: []
        }
      ]
    }
  ];

  G.FINAL_LETTER_PARAGRAPHS = [
    'Если ты дошла до этой комнаты, значит, мы только что снова пробежались по нашим летним и осенним дням — от пропавшего чата и твоей розовой чёлки до стучащего трамвая, 300 литров мёда в Усакле, курьерского велика и наших мультивселенных.',
    'Я всё ещё помню, как ты поймала тот самый букет невесты в Самаре, как объясняла мне, почему важно чувствовать себя особенным в свой день рождения, и как мы ловили сеть в деревне ради одного «люблю тебя». Для меня ты правда идеальная — с твоими рисунками сов, полосатыми кофточками, Мелиссой и привычкой кутаться в «двухтонное одеяло» даже в жару.',
    'Если вселенных и правда бесконечно много, я уверен, что в каждой из них я всё равно выберу тебя, припасу для тебя Monster в холодильнике, заварю чаёк и буду просто лежать рядом и обниматься.',
    'Спасибо, что ты есть у меня. Ты — моя самая лучшая умничка.'
  ];

  G.getAllPhotos = function () {
    const out = [];
    const seen = new Set();
    G.CHAPTERS.forEach((ch) => {
      ch.nodes.forEach((node) => {
        (node.photos || []).forEach((p) => {
          if (!seen.has(p.src)) {
            seen.add(p.src);
            out.push({
              src: p.src,
              caption: p.caption,
              date: p.date,
              chapterTitle: ch.title
            });
          }
        });
      });
    });
    return out;
  };
})();
