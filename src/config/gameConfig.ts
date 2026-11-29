export type ChallengeType =
  | 'multiple-choice'
  | 'true-false'
  | 'matching'
  | 'fill-blank'
  | 'simulation';

export type IllustrationKey =
  | 'globe-amanah'
  | 'quran-baqarah'
  | 'scale-justice'
  | 'forest-balance'
  | 'school-action'
  | 'water-conservation';

export interface MatchingPair {
  id: string;
  left: string;
  right: string;
}

export interface SimulationConfig {
  scenario: string;
  targetDescription: string;
  sliders: {
    id: string;
    label: string;
    unit: string;
    min: number;
    max: number;
    step: number;
    defaultValue: number;
    idealMin: number;
    idealMax: number;
    positiveDirection: 'higher' | 'lower';
  }[];
  questionPrompt: string;
  options: string[];
  correctIndex: number;
}

export interface ChallengeItem {
  id: string;
  levelId: number;
  concept: string;
  cognitiveLevel: string;
  type: ChallengeType;
  prompt: string;
  illustrationKey: IllustrationKey;
  hints: [string, string];
  explanation: string;
  misconceptionAddressed: string;
  // Multiple-choice & True-False
  options?: string[];
  correctIndex?: number;
  // Matching
  pairs?: MatchingPair[];
  // Fill in the blank
  acceptedAnswers?: string[];
  blankPlaceholder?: string;
  // Simulation
  simulation?: SimulationConfig;
}

export interface LevelConfig {
  id: number;
  title: string;
  subtitle: string;
  conceptFocus: string;
  mechanicsSummary: string;
  passingPercent: number;
  mascotIntro: string;
}

export interface BadgeConfig {
  id: string;
  title: string;
  description: string;
  iconType: 'seedling' | 'flame' | 'star' | 'globe' | 'crown';
}

export interface GameConfig {
  schoolName: string;
  gradeAndPhase: string;
  subject: string;
  topic: string;
  learningObjectives: string[];
  estimatedDuration: string;
  mascotName: string;
  mascotRole: string;
  rules: {
    basePoints: number;
    maxSpeedBonus: number;
    speedWindowSeconds: number;
    startingLives: number;
    passingPercent: number;
    streakMultipliers: { minStreak: number; multiplier: number; label: string }[];
  };
  langkah0: {
    coreConcept: string;
    misconceptions: { myth: string; correction: string }[];
    references: string[];
  };
  levels: LevelConfig[];
  badges: BadgeConfig[];
  challenges: ChallengeItem[];
  qualityChecklist: string[];
}

export const DEFAULT_GAME_CONFIG: GameConfig = {
  schoolName: 'SMP Negeri 1 Jombang',
  gradeAndPhase: 'Kelas 9 · Fase D',
  subject: 'Pendidikan Agama Islam & Budi Pekerti',
  topic: "Khalifatullah Fil 'Ard",
  learningObjectives: [
    "Memahami makna dan dasar Al-Qur'an tentang peran manusia sebagai khalifatullah fil 'ard.",
    'Mengidentifikasi sifat utama khalifah (amanah, adil, islah, tawazun, dan rahmatan lil alamin) serta membedakannya dari perilaku fasad.',
    'Meneladani sifat khalifah dalam pengambilan keputusan nyata di lingkungan sekolah, rumah, dan alam sekitar.',
  ],
  estimatedDuration: '± 40 menit',
  mascotName: 'Raka',
  mascotRole: 'Kapten Penjelajah Bumi',
  rules: {
    basePoints: 10,
    maxSpeedBonus: 5,
    speedWindowSeconds: 30,
    startingLives: 3,
    passingPercent: 60,
    streakMultipliers: [
      { minStreak: 5, multiplier: 3, label: 'x3 Teladan Utama' },
      { minStreak: 3, multiplier: 2, label: 'x2 Semangat Amanah' },
    ],
  },
  langkah0: {
    coreConcept:
      "Khalifatullah fil 'ard berarti manusia diberi amanah oleh Allah Swt. untuk mengelola, memakmurkan, menjaga keseimbangan, dan menegakkan keadilan di muka bumi tanpa melakukan kerusakan (fasad).",
    misconceptions: [
      {
        myth: 'Khalifah hanya bermakna raja, presiden, atau penguasa negara.',
        correction:
          'Dalam QS. Al-Baqarah [2]: 30, khalifah adalah amanah kemanusiaan bagi setiap muslim dan manusia untuk menjaga dan memakmurkan bumi.',
      },
      {
        myth: 'Karena bumi diciptakan untuk manusia, manusia bebas mengeksploitasi alam tanpa batas.',
        correction:
          "QS. Al-A'raf [7]: 56 dan QS. Ar-Rum [30]: 41 menegaskan larangan berbuat fasad (kerusakan) dan tanggung jawab menjaga keseimbangan (tawazun).",
      },
      {
        myth: 'Menjaga kebersihan sekolah dan hemat energi tidak termasuk nilai ibadah kekhalifahan.',
        correction:
          'Merawat lingkungan dan bersikap amanah atas titipan Allah bernilai ibadah serta wujud nyata rahmatan lil alamin.',
      },
    ],
    references: [
      'Al-Qur’an al-Karim: QS. Al-Baqarah [2]: 30, QS. Al-A’raf [7]: 56, QS. Ar-Rum [30]: 41, QS. Shad [38]: 26, QS. Al-Qashash [28]: 77, QS. Al-Anbiya [21]: 107.',
      'Buku Teks Pendidikan Agama Islam dan Budi Pekerti SMP Kelas IX Kurikulum Merdeka.',
    ],
  },
  levels: [
    {
      id: 1,
      title: 'Memahami Amanah Khalifah',
      subtitle: 'Makna istilah, dalil Al-Qur’an, dan pelurusan miskonsepsi dasar',
      conceptFocus: 'Pengertian Khalifah & Dalil QS. Al-Baqarah [2]: 30',
      mechanicsSummary: 'Pilihan Ganda · Benar/Salah · Isian Singkat',
      passingPercent: 60,
      mascotIntro:
        'Selamat datang di pos pertama! Mari pahami dulu siapa sebenarnya khalifah di bumi menurut Al-Qur’an.',
    },
    {
      id: 2,
      title: 'Pilar Sifat Khalifah',
      subtitle: 'Menyelami sifat amanah, adil, islah, tawazun, dan kasih sayang',
      conceptFocus: 'Sifat Mulia Khalifah vs Perilaku Fasad',
      mechanicsSummary: 'Cocokkan Pasangan · Pilihan Ganda · Benar/Salah',
      passingPercent: 60,
      mascotIntro:
        'Bagus! Sekarang mari kenali sifat-sifat utama yang harus diteladani oleh setiap penjaga bumi.',
    },
    {
      id: 3,
      title: 'Simulasi Ekosistem Amanah',
      subtitle: 'Menguji dampak tindakan manusia terhadap keseimbangan bumi',
      conceptFocus: 'QS. Ar-Rum [30]: 41 & Pengambilan Keputusan Berkelanjutan',
      mechanicsSummary: 'Simulasi Slider Interaktif · Studi Kasus · Isian Singkat',
      passingPercent: 60,
      mascotIntro:
        'Saatnya menguji keputusanmu! Gunakan panel simulasi untuk menjaga keseimbangan bumi dan pecahkan kasus nyata.',
    },
    {
      id: 4,
      title: 'Aksi Nyata Pelajar Teladan',
      subtitle: 'Penalaran HOTS dan keteladanan khalifah di SMPN 1 Jombang',
      conceptFocus: 'Penerapan Sifat Khalifah di Sekolah & Masyarakat',
      mechanicsSummary: 'Analisis HOTS · Cocokkan Aksi · Evaluasi Kasus',
      passingPercent: 60,
      mascotIntro:
        'Tantangan terakhir! Tunjukkan bagaimana kamu meneladani sifat khalifah dalam situasi nyata pelajar.',
    },
  ],
  badges: [
    {
      id: 'pemula',
      title: 'Penjelajah Pemula',
      description: 'Menuntaskan Level 1 dengan ambang lulus minimal 60%.',
      iconType: 'seedling',
    },
    {
      id: 'streak-5',
      title: 'Penjaga Streak 5',
      description: 'Menjawab 5 tantangan benar secara beruntun.',
      iconType: 'flame',
    },
    {
      id: 'tanpa-salah',
      title: 'Amanah Tanpa Cela',
      description: 'Menyelesaikan satu level dengan akurasi 100%.',
      iconType: 'star',
    },
    {
      id: 'pelindung-bumi',
      title: 'Pelindung Ekosistem',
      description: 'Berhasil menyeimbangkan simulasi ekosistem di Level 3.',
      iconType: 'globe',
    },
    {
      id: 'khalifah-teladan',
      title: 'Khalifah Teladan',
      description: 'Menuntaskan seluruh 4 level pembelajaran.',
      iconType: 'crown',
    },
  ],
  challenges: [
    // ================= LEVEL 1 =================
    {
      id: 'L1-Q1',
      levelId: 1,
      concept: 'Makna Khalifatullah Fil Ard',
      cognitiveLevel: 'C1 Mengingat',
      type: 'multiple-choice',
      illustrationKey: 'globe-amanah',
      prompt:
        "Secara istilah dalam Al-Qur'an, apa makna utama pengangkatan manusia sebagai khalifatullah fil 'ard?",
      options: [
        'Penguasa mutlak yang bebas memakai seluruh sumber daya bumi tanpa aturan',
        'Pemimpin dan pengelola bumi yang diberi amanah Allah Swt. untuk memakmurkan dan menjaganya',
        'Jabatan khusus yang hanya diberikan kepada kepala negara atau raja di masa lampau',
        'Makhluk yang bertugas menggantikan seluruh tugas para malaikat di langit',
      ],
      correctIndex: 1,
      hints: [
        'Ingat asal kata khalifah berarti wakil atau penerus yang mengemban amanah, bukan pemilik mutlak.',
        'Tugas ini diberikan Allah Swt. kepada manusia untuk memakmurkan bumi dan menjaga aturannya.',
      ],
      explanation:
        "Khalifatullah fil 'ard berarti manusia diamanahi oleh Allah Swt. sebagai pengelola, pemakmur, dan penjaga bumi sesuai ketentuan-Nya, bukan pemilik mutlak yang bebas merusak.",
      misconceptionAddressed:
        'Meluruskan anggapan bahwa khalifah hanya bermakna raja/jabatan politik atau penguasa tanpa batas.',
    },
    {
      id: 'L1-Q2',
      levelId: 1,
      concept: 'Dalil Pengangkatan Khalifah',
      cognitiveLevel: 'C1 Mengingat',
      type: 'fill-blank',
      illustrationKey: 'quran-baqarah',
      prompt:
        'Lengkapilah nama surah Al-Qur’an berikut: Ayat "Inni ja’ilun fil-ardi khalifah" (Sesungguhnya Aku hendak menjadikan seorang khalifah di muka bumi) terdapat pada Surah ... ayat 30.',
      blankPlaceholder: 'Contoh: Al-Baqarah',
      acceptedAnswers: ['al-baqarah', 'al baqarah', 'baqarah', 'albaqarah'],
      hints: [
        'Surah ini adalah surah ke-2 dalam Al-Qur’an setelah Al-Fatihah.',
        'Namanya berarti "Sapi Betina", ayat 30.',
      ],
      explanation:
        'Surah Al-Baqarah [2]: 30 adalah dalil utama tentang dialog Allah Swt. dengan para malaikat mengenai pengangkatan manusia (Nabi Adam a.s. dan keturunannya) sebagai khalifah di muka bumi.',
      misconceptionAddressed:
        'Memastikan siswa mengetahui sumber rujukan ayat pokok secara tepat.',
    },
    {
      id: 'L1-Q3',
      levelId: 1,
      concept: 'Kewajiban Setiap Manusia',
      cognitiveLevel: 'C2 Memahami',
      type: 'true-false',
      illustrationKey: 'school-action',
      prompt:
        'Benar atau Salah: Tugas menjadi khalifah di muka bumi hanya berlaku bagi pemimpin negara dan tokoh masyarakat, sedangkan pelajar SMP belum memikul amanah tersebut.',
      options: ['Benar', 'Salah'],
      correctIndex: 1,
      hints: [
        'Setiap manusia akan dimintai pertanggungjawaban atas apa yang dipimpin dan dijaganya, minimal dirinya dan lingkungan sekitarnya.',
        'Membuang sampah pada tempatnya dan bersikap jujur di sekolah juga merupakan bagian dari peran khalifah.',
      ],
      explanation:
        'Pernyataan tersebut SALAH. Setiap manusia, termasuk pelajar SMP, mengemban amanah kekhalifahan sesuai kapasitasnya: memimpin diri sendiri, menjaga lingkungan sekolah, dan berlaku adil kepada sesama.',
      misconceptionAddressed:
        'Meluruskan miskonsepsi bahwa peran khalifah bukan tanggung jawab pelajar.',
    },
    {
      id: 'L1-Q4',
      levelId: 1,
      concept: 'Dialog Malaikat & Potensi Manusia',
      cognitiveLevel: 'C2 Memahami',
      type: 'multiple-choice',
      illustrationKey: 'quran-baqarah',
      prompt:
        'Dalam QS. Al-Baqarah [2]: 30, mengapa para malaikat sempat bertanya saat Allah Swt. hendak menjadikan manusia sebagai khalifah di bumi?',
      options: [
        'Karena malaikat khawatir manusia akan membuat kerusakan dan menumpahkan darah di bumi',
        'Karena malaikat menganggap bumi terlalu sempit untuk ditempati manusia',
        'Karena manusia tidak memiliki akal untuk mempelajari nama-nama benda',
        'Karena malaikat ingin menggantikan tugas manusia untuk bercocok tanam',
      ],
      correctIndex: 0,
      hints: [
        'Malaikat membandingkan ketaatan mereka dengan kekhawatiran terhadap dua perilaku buruk manusia di bumi.',
        'Dua perilaku yang dikhawatirkan malaikat adalah merusak (yufsidu fiha) dan menumpahkan darah.',
      ],
      explanation:
        'Para malaikat bertanya karena khawatir manusia akan berbuat kerusakan (fasad) dan menumpahkan darah. Namun Allah Swt. menjawab bahwa Dia mengetahui potensi kebaikan dan ilmu yang diajarkan kepada manusia.',
      misconceptionAddressed:
        'Memahami alasan teologis mengapa manusia harus membuktikan dirinya bukan perusak, melainkan pemakmur bumi.',
    },
    {
      id: 'L1-Q5',
      levelId: 1,
      concept: 'Larangan Berbuat Fasad',
      cognitiveLevel: 'C2 Memahami',
      type: 'fill-blank',
      illustrationKey: 'forest-balance',
      prompt:
        'Dalam QS. Al-A’raf [7]: 56, Allah Swt. melarang manusia berbuat kerusakan di muka bumi setelah Dia memperbaikinya. Istilah Al-Qur’an untuk "kerusakan" adalah ...',
      blankPlaceholder: 'Ketik 1 kata istilah Arabnya...',
      acceptedAnswers: ['fasad', 'al-fasad', 'alfasad'],
      hints: [
        'Kata ini berawalan huruf F dan sering disandingkan dengan kata "tufsidu" dalam ayat.',
        'Terdiri dari 5 huruf: F - A - S - A - D.',
      ],
      explanation:
        'Kata "fasad" bermakna kerusakan, baik kerusakan lingkungan alam maupun kerusakan tatanan moral dan sosial. Lawan dari fasad adalah "islah" (perbaikan).',
      misconceptionAddressed:
        'Mengenalkan kosakata kunci Al-Qur’an yang berkaitan langsung dengan etika kekhalifahan.',
    },
    {
      id: 'L1-Q6',
      levelId: 1,
      concept: 'Hakikat Kepemilikan Bumi',
      cognitiveLevel: 'C2 Memahami',
      type: 'true-false',
      illustrationKey: 'globe-amanah',
      prompt:
        'Benar atau Salah: Status manusia sebagai khalifah berarti manusia hanyalah pemegang amanah sementara, sedangkan pemilik mutlak alam semesta tetap Allah Swt.',
      options: ['Benar', 'Salah'],
      correctIndex: 0,
      hints: [
        'Perhatikan istilah "Khalifatullah" — berarti wakil/penerima amanah dari Allah.',
        'Semua titipan kelak akan dimintai pertanggungjawaban oleh Pemilik aslinya.',
      ],
      explanation:
        'BENAR. Manusia bukan pemilik mutlak bumi. Alam semesta adalah milik Allah Swt. yang dititipkan sementara kepada manusia agar dikelola secara bertanggung jawab.',
      misconceptionAddressed:
        'Menanamkan kesadaran batas wewenang manusia terhadap alam.',
    },

    // ================= LEVEL 2 =================
    {
      id: 'L2-Q1',
      levelId: 2,
      concept: 'Pilar Sifat Khalifah',
      cognitiveLevel: 'C2 Memahami',
      type: 'matching',
      illustrationKey: 'scale-justice',
      prompt:
        'Pasangkan sifat-sifat mulia khalifah di sebelah kiri dengan maknanya yang tepat di sebelah kanan.',
      pairs: [
        {
          id: 'p1',
          left: 'Amanah',
          right: 'Dapat dipercaya menjaga titipan, tugas, dan sumber daya bumi',
        },
        {
          id: 'p2',
          left: 'Adil',
          right: 'Menempatkan sesuatu pada tempatnya tanpa berat sebelah',
        },
        {
          id: 'p3',
          left: 'Islah',
          right: 'Melakukan perbaikan dan pemulihan atas kondisi yang rusak',
        },
        {
          id: 'p4',
          left: 'Tawazun',
          right: 'Menjaga keseimbangan pemanfaatan dan kelestarian alam',
        },
      ],
      hints: [
        'Mulailah dari pasangan yang paling akrab: "Adil" berkaitan dengan tidak berat sebelah.',
        '"Islah" adalah lawan kata dari "fasad" (kerusakan), sedangkan "Tawazun" berarti keseimbangan.',
      ],
      explanation:
        'Empat pilar sifat khalifah: Amanah (terpercaya), Adil (proporsional), Islah (memperbaiki), dan Tawazun (seimbang). Keempatnya menjadi pedoman bersikap bagi seorang muslim.',
      misconceptionAddressed:
        'Memperjelas perbedaan makna istilah akhlak dalam kekhalifahan agar tidak tertukar.',
    },
    {
      id: 'L2-Q2',
      levelId: 2,
      concept: 'Keadilan Khalifah (QS. Shad: 26)',
      cognitiveLevel: 'C2 Memahami',
      type: 'multiple-choice',
      illustrationKey: 'scale-justice',
      prompt:
        'Dalam QS. Shad [38]: 26, Allah Swt. mengingatkan Nabi Dawud a.s. sebagai khalifah di bumi agar menjauhi satu hal saat mengambil keputusan. Hal apakah itu?',
      options: [
        'Bermusyawarah dengan rakyat sebelum menetapkan hukum',
        'Mengikuti hawa nafsu yang dapat menyesatkan dari jalan Allah',
        'Menghukum pelaku pelanggaran secara proporsional',
        'Mendengarkan kesaksian dari dua pihak yang berselisih',
      ],
      correctIndex: 1,
      hints: [
        'Ayat tersebut berbunyi: "...fahkum bainan-nasi bil-haqqi wa la tattabi’il-hawa..."',
        'Lawannya keputusan berdasarkan kebenaran (al-haqq) adalah menuruti ego/keinginan pribadi.',
      ],
      explanation:
        'QS. Shad [38]: 26 berpesan agar pemimpin/khalifah memutuskan perkara dengan kebenaran (bil-haqqi) dan tidak mengikuti hawa nafsu karena nafsu menyesatkan dari jalan keadilan.',
      misconceptionAddressed:
        'Menunjukkan bahwa keadilan khalifah harus bebas dari bias pribadi atau hawa nafsu.',
    },
    {
      id: 'L2-Q3',
      levelId: 2,
      concept: 'Ibadah dan Kepedulian Lingkungan',
      cognitiveLevel: 'C3 Menerapkan',
      type: 'true-false',
      illustrationKey: 'water-conservation',
      prompt:
        'Benar atau Salah: Mematikan keran air wudu setelah selesai dan memilah sampah di sekolah termasuk bagian dari pelaksanaan nilai amanah khalifah.',
      options: ['Benar', 'Salah'],
      correctIndex: 0,
      hints: [
        'Apakah air termasuk nikmat dan sumber daya titipan Allah yang tidak boleh dihamburkan?',
        'Islam melarang perbuatan boros (israf) bahkan saat berwudu di sungai yang mengalir.',
      ],
      explanation:
        'BENAR. Menjaga kelestarian air dan kebersihan lingkungan adalah wujud amanah, sikap tidak berlebih-lebihan (israf), dan kepedulian sosial yang bernilai ibadah.',
      misconceptionAddressed:
        'Meluruskan miskonsepsi bahwa ibadah hanya sebatas ritual tanpa dimensi kepedulian lingkungan.',
    },
    {
      id: 'L2-Q4',
      levelId: 2,
      concept: 'Rahmatan lil Alamin',
      cognitiveLevel: 'C3 Menerapkan',
      type: 'multiple-choice',
      illustrationKey: 'forest-balance',
      prompt:
        'Seorang pelajar yang meneladani sifat khalifah berprinsip "rahmatan lil alamin" (QS. Al-Anbiya [21]: 107). Manakah perilaku yang paling mencerminkan prinsip tersebut?',
      options: [
        'Hanya bersikap ramah kepada teman satu kelompok dan mengabaikan hewan liar di sekitar sekolah',
        'Menebar kebaikan, tidak menyakiti hewan, merawat tanaman, dan ramah kepada seluruh teman',
        'Menebang pohon peneduh halaman tanpa menggantinya agar parkiran lebih luas',
        'Membeli jajanan berlebih lalu membuang sisanya ke selokan sekolah',
      ],
      correctIndex: 1,
      hints: [
        'Kata "lil alamin" mencakup seluruh alam, bukan hanya sesama manusia tertentu.',
        'Pilih tindakan yang memberi manfaat dan kasih sayang bagi manusia sekaligus lingkungan hidup.',
      ],
      explanation:
        'Rahmatan lil alamin berarti menjadi sumber kasih sayang dan kedamaian bagi seluruh penghuni alam—baik sesama manusia, hewan, maupun tumbuhan.',
      misconceptionAddressed:
        'Memperluas pemahaman kasih sayang agar mencakup makhluk hidup dan lingkungan sekitar.',
    },
    {
      id: 'L2-Q5',
      levelId: 2,
      concept: 'Keseimbangan / Tawazun',
      cognitiveLevel: 'C3 Menerapkan',
      type: 'multiple-choice',
      illustrationKey: 'globe-amanah',
      prompt:
        'Mengapa sifat tawazun (keseimbangan) penting bagi seorang khalifah ketika memanfaatkan sumber daya alam seperti kayu hutan atau air tanah?',
      options: [
        'Agar sumber daya alam tidak dimanfaatkan sama sekali oleh manusia',
        'Agar kebutuhan manusia terpenuhi tanpa merusak daya pulih alam bagi generasi mendatang',
        'Agar seluruh keuntungan ekonomi hanya dinikmati dalam waktu singkat',
        'Agar manusia dapat mengganti seluruh hutan alam dengan beton',
      ],
      correctIndex: 1,
      hints: [
        'Tawazun berada di tengah: bukan melarang pemanfaatan total, dan bukan mengeksploitasi habis-habisan.',
        'Pikirkan prinsip keberlanjutan (sustainable) antara hak manusia kini dan hak generasi masa depan.',
      ],
      explanation:
        'Tawazun berarti seimbang: manusia boleh memanfaatkan alam untuk kebutuhan hidup secara wajar, sambil menjaga kelestarian dan kemampuan alam memulihkan diri.',
      misconceptionAddressed:
        'Menjelaskan bahwa Islam mendukung pemanfaatan alam yang berkelanjutan, bukan eksploitasi maupun pengabaian.',
    },
    {
      id: 'L2-Q6',
      levelId: 2,
      concept: 'Berbuat Baik Seperti Allah Berbuat Baik',
      cognitiveLevel: 'C2 Memahami',
      type: 'fill-blank',
      illustrationKey: 'school-action',
      prompt:
        'Sifat khalifah yang berarti senantiasa melakukan perbaikan, pemeliharaan, dan perdamaian sebagai lawan dari sifat fasad disebut ...',
      blankPlaceholder: 'Ketik 1 kata istilah Arabnya...',
      acceptedAnswers: ['islah', 'ishlah', 'al-islah'],
      hints: [
        'Istilah ini muncul dalam QS. Al-A’raf [7]: 56 pada kata "ba’da islahiha".',
        'Dimulai dengan huruf I, berarti perbaikan: I - S - L - A - H.',
      ],
      explanation:
        'Islah berarti memperbaiki, memulihkan, atau mendamaikan. Seorang khalifah tidak cukup hanya "tidak merusak", tetapi aktif melakukan islah.',
      misconceptionAddressed:
        'Menguatkan peran aktif pelajar dalam memperbaiki lingkungan, bukan sekadar pasif.',
    },

    // ================= LEVEL 3 =================
    {
      id: 'L3-Q1',
      levelId: 3,
      concept: 'Simulasi Ekosistem Amanah',
      cognitiveLevel: 'C4 Menganalisis',
      type: 'simulation',
      illustrationKey: 'forest-balance',
      prompt:
        'Uji cobakan pengelolaan lingkungan sekolah pada simulasi di bawah ini hingga Indeks Kelestarian mencapai minimal 80%, lalu jawab pertanyaan analisisnya.',
      simulation: {
        scenario:
          'Bayangkan kamu menjadi Koordinator Lingkungan SMPN 1 Jombang selama 1 semester. Aturlah 3 kebijakan di bawah ini agar tercipta keseimbangan (tawazun).',
        targetDescription: 'Target simulasi: Capai Indeks Kelestarian ≥ 80% (Status: LESTARI)',
        sliders: [
          {
            id: 'plastic',
            label: 'Penggunaan Plastik Sekali Pakai',
            unit: 'kemasan/minggu',
            min: 0,
            max: 20,
            step: 1,
            defaultValue: 14,
            idealMin: 0,
            idealMax: 4,
            positiveDirection: 'lower',
          },
          {
            id: 'greening',
            label: 'Gerakan Tanam & Pilah Sampah',
            unit: '% partisipasi kelas',
            min: 0,
            max: 100,
            step: 5,
            defaultValue: 30,
            idealMin: 75,
            idealMax: 100,
            positiveDirection: 'higher',
          },
          {
            id: 'waterSave',
            label: 'Disiplin Hemat Air & Listrik',
            unit: '% kebiasaan siswa',
            min: 0,
            max: 100,
            step: 5,
            defaultValue: 40,
            idealMin: 75,
            idealMax: 100,
            positiveDirection: 'higher',
          },
        ],
        questionPrompt:
          'Berdasarkan hasil simulasi yang baru kamu uji, kesimpulan mana yang paling tepat mencerminkan pesan QS. Ar-Rum [30]: 41?',
        options: [
          'Kerusakan atau kelestarian lingkungan sangat bergantung pada pilihan perilaku manusia itu sendiri',
          'Lingkungan akan selalu pulih seketika meski penggunaan plastik sekali pakai tetap tinggi',
          'Hemat air dan listrik tidak memengaruhi kelestarian lingkungan sekolah sama sekali',
          'Kerusakan alam semata-mata terjadi tanpa keterlibatan perilaku manusia',
        ],
        correctIndex: 0,
      },
      hints: [
        'Coba turunkan penggunaan plastik sekali pakai dan naikkan partisipasi tanam pohon serta hemat air hingga status menjadi LESTARI.',
        'QS. Ar-Rum [30]: 41 menyebutkan kerusakan terjadi "bima kasabat aidin-nas" (akibat perbuatan tangan manusia).',
      ],
      explanation:
        'QS. Ar-Rum [30]: 41 menegaskan bahwa kerusakan di darat dan laut muncul akibat ulah tangan manusia. Simulasi menunjukkan ketika kebiasaan merusak dikurangi dan kebiasaan islah ditingkatkan, ekosistem kembali seimbang.',
      misconceptionAddressed:
        'Menghubungkan data sebab-akibat simulasi dengan pesan ilmiah dan Qur’ani QS. Ar-Rum [30]: 41.',
    },
    {
      id: 'L3-Q2',
      levelId: 3,
      concept: 'Pesan QS. Ar-Rum [30]: 41',
      cognitiveLevel: 'C3 Menerapkan',
      type: 'multiple-choice',
      illustrationKey: 'water-conservation',
      prompt:
        'Sungai di dekat permukiman warga meluap saat hujan karena tersumbat sampah rumah tangga. Menurut QS. Ar-Rum [30]: 41, mengapa Allah Swt. membiarkan manusia merasakan sebagian akibat dari perbuatan tersebut?',
      options: [
        'Agar manusia segera berpindah ke daerah lain dan membiarkan sungai itu',
        'Agar manusia menyadari kesalahannya dan kembali ke jalan yang benar (memperbaiki diri)',
        'Agar manusia tidak lagi memanfaatkan air sungai untuk kebutuhan sehari-hari',
        'Agar manusia menyalahkan musim hujan sebagai satu-satunya penyebab banjir',
      ],
      correctIndex: 1,
      hints: [
        'Perhatikan akhir QS. Ar-Rum [30]: 41: "...la’allahum yarji’un" (agar mereka kembali).',
        'Musibah akibat ulah manusia menjadi pengingat untuk bertaubat dan memperbaiki tindakan.',
      ],
      explanation:
        'Kalimat "la’allahum yarji’un" dalam QS. Ar-Rum [30]: 41 berarti agar manusia sadar, bertaubat, dan kembali menjaga amanah lingkungan dengan memperbaiki perilakunya.',
      misconceptionAddressed:
        'Mengubah pola pikir menyalahkan alam menjadi refleksi tanggung jawab manusia.',
    },
    {
      id: 'L3-Q3',
      levelId: 3,
      concept: 'Keadilan Sosial dalam Kelompok Belajar',
      cognitiveLevel: 'C3 Menerapkan',
      type: 'multiple-choice',
      illustrationKey: 'school-action',
      prompt:
        'Sebagai ketua kelompok tugas PAI di kelas 9, teman akrabmu tidak ikut bekerja, sedangkan teman yang kurang akrab bekerja paling keras. Bagaimana sikap khalifah yang adil?',
      options: [
        'Memberi nilai sama rata agar tidak menimbulkan perdebatan di dalam kelas',
        'Memberi nilai tinggi hanya untuk teman akrab demi menjaga persahabatan',
        'Menilai dan melaporkan kontribusi secara objektif sesuai kerja nyata masing-masing sambil menasihati teman akrab dengan santun',
        'Menghapus nama teman yang tidak bekerja tanpa berbicara dengannya terlebih dahulu',
      ],
      correctIndex: 2,
      hints: [
        'Sifat adil tidak boleh kalah oleh kedekatan pribadi (pilih kasih).',
        'Selain objektif, seorang pemimpin yang teladan juga menasihati dengan cara yang baik (hikmah).',
      ],
      explanation:
        'Sikap khalifah yang adil menuntut objektivitas tanpa pilih kasih (amanah dan adil) sekaligus tetap menjaga adab menasihati teman secara santun.',
      misconceptionAddressed:
        'Menegaskan bahwa adil tidak selalu berarti "sama rata", melainkan sesuai hak dan kontribusi.',
    },
    {
      id: 'L3-Q4',
      levelId: 3,
      concept: 'Konsistensi Sikap Hemat',
      cognitiveLevel: 'C3 Menerapkan',
      type: 'true-false',
      illustrationKey: 'water-conservation',
      prompt:
        'Benar atau Salah: Membiarkan kipas angin dan lampu kelas tetap menyala saat semua siswa keluar istirahat termasuk perilaku tidak amanah terhadap fasilitas bersama.',
      options: ['Benar', 'Salah'],
      correctIndex: 0,
      hints: [
        'Menjaga fasilitas umum dan menghindari pemborosan energi adalah bentuk amanah.',
        'Energi listrik berasal dari sumber daya alam yang harus dihemat.',
      ],
      explanation:
        'BENAR. Membiarkan listrik terbuang sia-sia adalah pemborosan (tabdzir/israf) sekaligus bentuk kelalaian terhadap amanah menjaga fasilitas bersama dan sumber daya energi.',
      misconceptionAddressed:
        'Menghubungkan kebiasaan kecil di ruang kelas dengan tanggung jawab amanah kekhalifahan.',
    },
    {
      id: 'L3-Q5',
      levelId: 3,
      concept: 'Dampak Kerusakan Manusia',
      cognitiveLevel: 'C2 Memahami',
      type: 'fill-blank',
      illustrationKey: 'quran-baqarah',
      prompt:
        'Ayat Al-Qur’an yang berbunyi "Zhaharal-fasadu fil-barri wal-bahri bima kasabat aidin-nas" (Telah tampak kerusakan di darat dan di laut akibat perbuatan tangan manusia) terdapat dalam Surah Ar-Rum ayat ...',
      blankPlaceholder: 'Ketik angkanya saja (contoh: 41)',
      acceptedAnswers: ['41'],
      hints: [
        'Nomor ayatnya berada di antara 40 dan 45.',
        'Ayat ke-41 dalam Surah Ar-Rum (surah ke-30).',
      ],
      explanation:
        'QS. Ar-Rum [30]: 41 adalah ayat terkenal tentang ekologi dan tanggung jawab manusia atas kerusakan di darat maupun di laut.',
      misconceptionAddressed:
        'Memperkuat literasi dalil Al-Qur’an tentang tanggung jawab ekologis.',
    },
    {
      id: 'L3-Q6',
      levelId: 3,
      concept: 'Mengelola Sampah dengan Bijak',
      cognitiveLevel: 'C3 Menerapkan',
      type: 'multiple-choice',
      illustrationKey: 'forest-balance',
      prompt:
        'Sekolahmu mengadakan kegiatan Jumat Bersih. Strategi mana yang paling mencerminkan sikap cerdas dan bertanggung jawab seorang khalifah?',
      options: [
        'Mengumpulkan semua sampah lalu membakarnya di sudut lapangan sekolah',
        'Memilah sampah organik untuk kompos dan sampah anorganik untuk didaur ulang atau bank sampah',
        'Menyapu sampah daun ke selokan agar halaman terlihat bersih dengan cepat',
        'Menunggu petugas kebersihan sekolah saja karena itu pekerjaan mereka',
      ],
      correctIndex: 1,
      hints: [
        'Membakar plastik menghasilkan asap beracun, sedangkan membuang ke selokan menyumbat air.',
        'Pilih cara yang mengubah masalah sampah menjadi manfaat (prinsip islah).',
      ],
      explanation:
        'Memilah dan mengolah sampah (kompos & daur ulang) menjaga udara tetap bersih, saluran air lancar, dan menghasilkan nilai guna baru—sejalan dengan prinsip islah dan tawazun.',
      misconceptionAddressed:
        'Mengganti kebiasaan membakar atau membuang sampah ke selokan dengan solusi berkelanjutan.',
    },

    // ================= LEVEL 4 =================
    {
      id: 'L4-Q1',
      levelId: 4,
      concept: 'Mencocokkan Situasi & Nilai Khalifah',
      cognitiveLevel: 'C4 Menganalisis',
      type: 'matching',
      illustrationKey: 'school-action',
      prompt:
        'Hubungkan situasi nyata di lingkungan SMPN 1 Jombang berikut dengan prinsip sifat khalifah yang paling tepat diterapkan.',
      pairs: [
        {
          id: 'a1',
          left: 'Menolak menyontek dan menjaga kejujuran saat ujian',
          right: 'Sifat Amanah terhadap diri sendiri dan ilmu',
        },
        {
          id: 'a2',
          left: 'Membawa botol minum isi ulang (tumbler) ke sekolah',
          right: 'Mencegah Fasad (mengurangi sampah plastik)',
        },
        {
          id: 'a3',
          left: 'Melerai dua teman yang berselisih tanpa memihak',
          right: 'Sifat Adil & Islah (mendamaikan)',
        },
        {
          id: 'a4',
          left: 'Merawat tanaman taman kelas dan memberi minum burung',
          right: 'Prinsip Rahmatan lil Alamin',
        },
      ],
      hints: [
        'Membawa tumbler berkaitan langsung dengan pengurangan limbah plastik (mencegah kerusakan/fasad).',
        'Melerai perselisihan secara netral mencerminkan keadilan dan islah.',
      ],
      explanation:
        'Setiap perilaku harian siswa di sekolah dapat bernilai keteladanan khalifah apabila diniatkan untuk menjaga amanah, keadilan, perdamaian, dan kasih sayang kepada alam.',
      misconceptionAddressed:
        'Membuktikan keterkaitan langsung antara konsep PAI dan praktik nyata kehidupan siswa SMP.',
    },
    {
      id: 'L4-Q2',
      levelId: 4,
      concept: 'Evaluasi Argumen (HOTS)',
      cognitiveLevel: 'C5 Mengevaluasi',
      type: 'multiple-choice',
      illustrationKey: 'globe-amanah',
      prompt:
        'Reno berkata: "Tidak masalah membuang bungkus makanan di jalan, nanti juga dibersihkan petugas kebersihan, lagi pula cuma satu bungkus." Manakah tanggapan ilmiah dan Islami yang paling tepat untuk meluruskan argumen Reno?',
      options: [
        'Setuju, karena satu bungkus plastik memang tidak akan merusak kota secara langsung',
        'Perilaku kecil bila dilakukan banyak orang akan menumpuk menjadi fasad; menjaga kebersihan adalah amanah pribadi setiap khalifah, bukan tugas petugas semata',
        'Membuang sampah boleh dilakukan asalkan bukan di dalam ruang kelas atau masjid',
        'Lebih baik membakarnya di pinggir jalan daripada membuangnya begitu saja',
      ],
      correctIndex: 1,
      hints: [
        'Ingat prinsip tanggung jawab individu dan dampak kumulatif (efek bola salju).',
        'Setiap orang memikul amanah atas perbuatannya sendiri, tidak bisa melempar tanggung jawab kepada orang lain.',
      ],
      explanation:
        'Kebiasaan buruk yang dianggap kecil bila ditiru banyak orang menyebabkan kerusakan besar (fasad). Sebagai khalifah, setiap individu bertanggung jawab penuh atas limbah yang dihasilkannya.',
      misconceptionAddressed:
        'Melatih kemampuan membantah alasan pembenaran diri ("cuma satu sampah") secara logis dan agamis.',
    },
    {
      id: 'L4-Q3',
      levelId: 4,
      concept: 'Etika Digital sebagai Khalifah',
      cognitiveLevel: 'C4 Menganalisis',
      type: 'multiple-choice',
      illustrationKey: 'scale-justice',
      prompt:
        'Peran khalifah di era modern juga mencakup ruang digital (media sosial & grup kelas). Sikap mana yang menunjukkan keteladanan sifat khalifah di media sosial?',
      options: [
        'Langsung meneruskan berita menghebohkan ke grup kelas tanpa memeriksa kebenarannya',
        'Melakukan tabayyun (cek fakta), berkata santun, dan menyebarkan informasi yang bermanfaat (islah)',
        'Mengomentari penampilan teman dengan ejekan selama hanya berupa candaan',
        'Membuat akun anonim untuk mengkritik guru dan teman dengan kata-kata kasar',
      ],
      correctIndex: 1,
      hints: [
        'Kerusakan (fasad) tidak hanya terjadi di alam fisik, tetapi juga kerusakan hubungan sosial akibat hoaks dan ujaran kebencian.',
        'Cek fakta dalam Islam dikenal dengan istilah tabayyun.',
      ],
      explanation:
        'Menjaga kedamaian ruang digital melalui tabayyun (verifikasi informasi), tutur kata santun, dan anti-perundungan merupakan perwujudan sifat amanah, adil, dan islah di era digital.',
      misconceptionAddressed:
        'Memperluas konteks keteladanan khalifah ke dunia digital yang dekat dengan keseharian remaja.',
    },
    {
      id: 'L4-Q4',
      levelId: 4,
      concept: 'Keseimbangan Hak & Kewajiban (HOTS)',
      cognitiveLevel: 'C4 Menganalisis',
      type: 'true-false',
      illustrationKey: 'forest-balance',
      prompt:
        'Benar atau Salah: Menurut QS. Al-Qashash [28]: 77, seorang khalifah dituntut mengejar kebahagiaan akhirat saja dengan meninggalkan seluruh urusan dunia dan pembangunan.',
      options: ['Benar', 'Salah'],
      correctIndex: 1,
      hints: [
        'Ingat penggalan ayatnya: "...wa la tansa nashibaka minad-dunya..." (dan janganlah kamu melupakan bagianmu dari kenikmatan dunia).',
        'Islam mengajarkan keseimbangan (tawazun) antara urusan dunia dan akhirat.',
      ],
      explanation:
        'SALAH. QS. Al-Qashash [28]: 77 justru mengajarkan keseimbangan: raihlah negeri akhirat, namun jangan lupakan bagianmu di dunia, berbuat baiklah (ahsin), dan jangan berbuat kerusakan di muka bumi.',
      misconceptionAddressed:
        'Meluruskan pandangan ekstrem bahwa orang saleh tidak perlu memikirkan kemajuan dan pengelolaan dunia.',
    },
    {
      id: 'L4-Q5',
      levelId: 4,
      concept: 'Merancang Solusi Sekolah (HOTS)',
      cognitiveLevel: 'C5 Mengevaluasi',
      type: 'multiple-choice',
      illustrationKey: 'school-action',
      prompt:
        'Kantin sekolah sering menghasilkan ratusan gelas plastik sekali pakai setiap hari. Jika kelasmu ingin membuat program "Kelas 9 Teladan Khalifah", langkah mana yang paling berdampak jangka panjang?',
      options: [
        'Memarahi penjual kantin dan melarang siswa jajan di sekolah selamanya',
        'Menginisiasi gerakan "Bawa Tumbler & Wadah Makan Sendiri" disertai edukasi poster dan tempat cuci wadah yang bersih',
        'Menambah jumlah tempat sampah plastik besar agar sampah plastik lebih mudah menumpuk',
        'Membuat aturan denda uang yang sangat mahal tanpa menyediakan alternatif wadah guna ulang',
      ],
      correctIndex: 1,
      hints: [
        'Solusi terbaik dalam rekayasa sosial adalah mengurangi dari sumbernya (reduce) sekaligus menyediakan kemudahan.',
        'Edukasi + fasilitas pendukung jauh lebih efektif menumbuhkan kesadaran daripada sekadar hukuman.',
      ],
      explanation:
        'Mengurangi sampah dari sumbernya (gerakan membawa tumbler/wadah guna ulang) didukung edukasi dan fasilitas merupakan solusi sistemik (islah) yang mendidik kesadaran jangka panjang.',
      misconceptionAddressed:
        'Mengajarkan pemecahan masalah berbasis akar masalah (source reduction), bukan sekadar memindahkan sampah.',
    },
    {
      id: 'L4-Q6',
      levelId: 4,
      concept: 'Inti Keteladanan Khalifah',
      cognitiveLevel: 'C4 Menganalisis',
      type: 'fill-blank',
      illustrationKey: 'globe-amanah',
      prompt:
        'Satu kata sifat utama yang harus dimiliki khalifah ketika diberi kepercayaan menjaga bumi, waktu, ilmu, dan tugas kelompok adalah ...',
      blankPlaceholder: 'Ketik 1 kata sifat terpuji...',
      acceptedAnswers: ['amanah', 'al-amanah', 'jujur dan amanah'],
      hints: [
        'Sifat wajib rasul yang berarti "dapat dipercaya".',
        'Terdiri dari 6 huruf: A - M - A - N - A - H.',
      ],
      explanation:
        'Amanah adalah fondasi utama kekhalifahan. Tanpa sifat amanah, kekuasaan dan ilmu justru berpotensi menimbulkan kerusakan (fasad).',
      misconceptionAddressed:
        'Mengunci konsep inti pembelajaran bahwa inti peran khalifah adalah menjaga amanah Allah Swt.',
    },
  ],
  qualityChecklist: [
    'Setiap soal memiliki satu kunci jawaban akurat sesuai Al-Qur’an & buku teks PAI Kelas IX Kurikulum Merdeka.',
    'Kesulitan meningkat bertahap dari Level 1 (C1–C2) hingga Level 4 (C4–C5 HOTS) dengan ambang lulus 60%.',
    'Aturan poin (+10 dasar, bonus kecepatan, pengali streak), 3 nyawa, dan petunjuk bertingkat konsisten tanpa celah curang.',
    'Terdapat 5 variasi mekanik tantangan: Pilihan Ganda, Benar/Salah, Cocokkan Pasangan, Isian Singkat, dan Simulasi Interaktif.',
    'Gamifikasi memperkuat pemahaman sifat Khalifatullah Fil ’Ard dan meluruskan miskonsepsi umum siswa SMP.',
    'Laporan PDF berisi identitas siswa, skor, lencana, akurasi per konsep, dan pembahasan soal yang sempat salah.',
  ],
};
