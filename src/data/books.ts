export interface Chapter {
  title: string;
  summary: string;
  takeaway: string;
}

export interface Book {
  id: number;
  title: string;
  author: string;
  year: number;
  category: string;
  cover: string;
  summary: string;
  chapters: Chapter[];
}

export const BOOKS: Book[] = [
  {
    id: 1,
    title: "The Call of Cthulhu",
    author: "H. P. Lovecraft",
    year: 1928,
    category: "Horor Kosmik & Laut Dalam",
    cover: "covers/01.jpg",
    summary: "Catatan peninggalan seorang profesor tua menyingkap jaringan kultus misterius di seluruh dunia dan sebuah kota batu mustahil yang bangkit dari dasar Samudra Pasifik.",
    chapters: [
      { title: "Bab 1: Relief Tanah Liat", summary: "Francis Wayland Thurston menemukan peti catatan pamannya bersama patung tanah liat bersayap bertentakel yang dibuat pematung muda dalam mimpi buruk.", takeaway: "Pengetahuan terlarang sering berawal dari fragmen kecil yang tampak sepele." },
      { title: "Bab 2: Mimpi Serentak", summary: "Para seniman dan pelaut di berbagai benua melaporkan mimpi yang sama tentang kota hijau basah dengan sudut arsitektur yang salah.", takeaway: "Ketakutan terdalam manusia lahir ketika realitas tidak lagi patuh pada akal sehat." },
      { title: "Bab 3: Rawa Louisiana", summary: "Inspektur Legrasse menggerebek ritual tengah malam di rawa gelap dan mendengar mantra kuno tentang R'lyeh yang tertidur di dasar laut.", takeaway: "Kepercayaan purba dapat bertahan jauh melampaui batas peradaban modern." },
      { title: "Bab 4: Pelayaran Kapal Alert", summary: "Kapal kecil yang hilang di Pasifik Selatan menemukan pulau batu baru yang baru terangkat dari palung samudra.", takeaway: "Lautan luas menyimpan rahasia lebih tua dari sejarah umat manusia." },
      { title: "Bab 5: Pintu Monolit R'lyeh", summary: "Para pelaut membuka pintu batu raksasa yang melepaskan sosok kolosal dari kegelapan, memaksa kapten Johansen menabrakkan kapal demi meloloskan diri.", takeaway: "Keberanian terkadang berarti mundur tepat waktu sebelum kewarasan runtuh." },
      { title: "Bab 6: Catatan yang Ditinggalkan", summary: "Thurston menyadari bahwa pulau itu kembali tenggelam, namun ancaman di dasar laut hanya menunggu bintang-bintang kembali sejajar.", takeaway: "Ketidakpastian kosmik membuat manusia menghargai rapuhnya tempat kita di alam semesta." }
    ]
  },
  {
    id: 2,
    title: "At the Mountains of Madness",
    author: "H. P. Lovecraft",
    year: 1936,
    category: "Horor Kosmik & Ekspedisi Kutub",
    cover: "covers/02.jpg",
    summary: "Ekspedisi geologi ke Antarktika menemukan pegunungan hitam lebih tinggi dari Himalaya serta reruntuhan peradaban purba yang jauh mendahului manusia.",
    chapters: [
      { title: "Bab 1: Peringatan dari Selatan", summary: "Dr. William Dyer menulis laporan mendesak untuk menghentikan ekspedisi baru ke pedalaman es Antarktika.", takeaway: "Peringatan para penyintas patut didengar sebelum rasa ingin tahu membawa petaka." },
      { title: "Bab 2: Kamp Danau yang Membisu", summary: "Tim pengeboran menemukan fosil makhluk aneh berbentuk bintang sebelum komunikasi radio mereka terputus total dalam badai.", takeaway: "Isolasi ekstrem mengubah gangguan kecil menjadi ancaman nyawa." },
      { title: "Bab 3: Melintasi Puncak Hitam", summary: "Dyer dan Danforth menerbangkan pesawat melampaui puncak batu gelap dan melihat kota batu geometris raksasa yang beku jutaan tahun.", takeaway: "Skala waktu geologi mengecilkan ambisi manusia." },
      { title: "Bab 4: Mural Sejarah Purba", summary: "Ukiran di dinding lorong menceritakan kedatangan para Elder Things dan perang panjang melawan ciptaan mereka sendiri, Shoggoth.", takeaway: "Setiap peradaban besar menyimpan benih keruntuhannya sendiri." },
      { title: "Bab 5: Lorong Bawah Es", summary: "Di terowongan terdalam, aroma aneh dan jejak lendir menandakan bahwa sesuatu yang tak berbentuk masih hidup di bawah es.", takeaway: "Kegelapan bawah tanah menuntut ketenangan penuh agar tidak panik." },
      { title: "Bab 6: Pelarian Menuju Pesawat", summary: "Dikejar suara tekeli-li yang menggema, keduanya berlari menembus badai salju sementara Danforth melihat bayangan terlarang di balik awan.", takeaway: "Beberapa misteri di ujung dunia lebih baik dibiarkan terkubur." }
    ]
  },
  {
    id: 3,
    title: "The Terror",
    author: "Dan Simmons",
    year: 2007,
    category: "Horor Survival Arktik",
    cover: "covers/03.jpg",
    summary: "Terinspirasi dari tragedi nyata ekspedisi Franklin 1845, dua kapal Inggris terjebak es Arktika selama bertahun-tahun sambil diburu dingin, kelaparan, dan sosok buas di atas es.",
    chapters: [
      { title: "Bab 1: Kapal Terkunci Es", summary: "HMS Erebus dan HMS Terror membeku di tengah hamparan es tak berujung saat mencari Jalur Barat Laut.", takeaway: "Alam ekstrem tidak mengenal kompromi terhadap kesombongan teknologi." },
      { title: "Bab 2: Jejak di Salju Gelap", summary: "Para penjaga dek mendengar langkah berat di luar lambung kapal, diikuti hilangnya awak dalam kabut kutub.", takeaway: "Rasa takut tumbuh paling cepat saat musuh tak terlihat jelas." },
      { title: "Bab 3: Kepemimpinan Crozier", summary: "Kapten Francis Crozier harus memikul tanggung jawab atas ratusan awak ketika persediaan mulai menipis dan kaleng makanan beracun.", takeaway: "Pemimpin sejati diuji justru ketika semua rencana awal gagal." },
      { title: "Bab 4: Musim Dingin Tanpa Matahari", summary: "Kegelapan berbulan-bulan menggerogoti mental awak, memicu desas-desus, penyakit skorbut, dan pemberontakan diam-diam.", takeaway: "Menjaga moral sama pentingnya dengan menjaga api tetap menyala." },
      { title: "Bab 5: Perjalanan Menyeret Sekoci", summary: "Meninggalkan kapal, para pelaut menyeret sekoci berat melintasi es retak sambil tetap dibayangi makhluk kutub yang cerdas.", takeaway: "Ketahanan fisik bertumpu pada solidaritas di saat paling genting." },
      { title: "Bab 6: Api Terakhir di Utara", summary: "Di ujung batas manusia, Crozier menemukan cara baru memahami tanah es dan tradisi para penduduk asli Arktika.", takeaway: "Bertahan hidup sering menuntut kerendahan hati untuk belajar dari alam." }
    ]
  },
  {
    id: 4,
    title: "Moby-Dick",
    author: "Herman Melville",
    year: 1851,
    category: "Klasik Lautan & Obsesi",
    cover: "covers/04.jpg",
    summary: "Ishmael berlayar di atas kapal pemburu paus Pequod yang dipimpin Kapten Ahab—seorang nakhoda dengan obsesi membara memburu paus putih legendaris.",
    chapters: [
      { title: "Bab 1: Panggil Aku Ishmael", summary: "Gelisah oleh hidup di darat, Ishmael menuju Nantucket dan menjalin persahabatan erat dengan Queequeg sebelum naik Pequod.", takeaway: "Persahabatan tulus bisa tumbuh melintasi segala perbedaan latar belakang." },
      { title: "Bab 2: Koin Emas di Tiang Agung", summary: "Kapten Ahab memaku koin emas di tiang kapal dan mengungkap misi sejati pelayaran: membalas dendam pada Moby Dick.", takeaway: "Obsesi pemimpin dapat menyeret seluruh rombongan ke jurang bahaya." },
      { title: "Bab 3: Anatomi Samudra", summary: "Kehidupan keras para pemburu paus di tengah badai memperlihatkan perpaduan disiplin kerja, mitos laut, dan bahaya harian.", takeaway: "Mengenal medannya secara mendalam adalah bekal utama pelaut." },
      { title: "Bab 4: Pertanda Buruk di Tengah Laut", summary: "Kapal-kapal lain yang berpapasan membawa kabar duka tentang paus putih, namun Ahab menolak semua peringatan.", takeaway: "Mengabaikan tanda bahaya karena ego selalu berujung mahal." },
      { title: "Bab 5: Tiga Hari Perburuan", summary: "Pertarungan sengit selama tiga hari melawan raksasa putih mengguncang sekoci demi sekoci hingga kapal utama karam.", takeaway: "Alam liar jauh lebih besar daripada amarah satu manusia." },
      { title: "Bab 6: Satu-Satunya Penyintas", summary: "Peti mati milik Queequeg mengapung dari pusaran air dan menyelamatkan Ishmael untuk menceritakan kisah ini.", takeaway: "Dari tragedi terbesar pun lahir kisah yang memperingatkan generasi berikutnya." }
    ]
  },
  {
    id: 5,
    title: "Twenty Thousand Leagues Under the Seas",
    author: "Jules Verne",
    year: 1870,
    category: "Petualangan Laut Dalam",
    cover: "covers/05.jpg",
    summary: "Profesor Aronnax terdampar di kapal selam futuristik Nautilus milik Kapten Nemo yang misterius, menjelajahi keajaiban sekaligus kengerian palung samudra.",
    chapters: [
      { title: "Bab 1: Monster Laut 1866", summary: "Kapal-kapal dunia melaporkan tabrakan dengan benda raksasa bercahaya yang melaju lebih cepat dari paus mana pun.", takeaway: "Ketidaktahuan sering membuat manusia menyebut teknologi baru sebagai monster." },
      { title: "Bab 2: Tamu di Kapal Nautilus", summary: "Aronnax, Conseil, dan Ned Land diselamatkan ke dalam kapal selam listrik berperpustakaan megah yang dipimpin Kapten Nemo.", takeaway: "Keahlian rekayasa membuka dunia yang sebelumnya mustahil dijangkau." },
      { title: "Bab 3: Hutan Karang dan Atlantis", summary: "Mengenakan pakaian selam, mereka berjalan di dasar samudra, memanen mutiara, dan menatap reruntuhan kota tenggelam.", takeaway: "Keindahan bawah laut menyamai keagungan daratan mana pun." },
      { title: "Bab 4: Terjebak Es Kutub Selatan", summary: "Setelah mencapai Kutub Selatan, dinding es runtuh menjebak Nautilus dan memaksa awak bekerja mati-matian sebelum oksigen habis.", takeaway: "Ketenangan kolektif menyelamatkan tim di ruang sempit." },
      { title: "Bab 5: Serangan Cumi-Cumi Raksasa", summary: "Kawanan cumi-cumi kolosal mencengkeram baling-baling Nautilus, memicu pertarungan kapak yang menegangkan di dek basah.", takeaway: "Bahaya laut dalam bisa muncul seketika di saat paling tak terduga." },
      { title: "Bab 6: Pusaran Maelstrom", summary: "Saat amarah Nemo memuncak, Aronnax dan kawan-kawannya meloloskan diri dengan sekoci tepat ketika Nautilus tersedot pusaran air raksasa.", takeaway: "Kebebasan tetap tak ternilai meski dibandingkan dengan kemewahan ilmu pengetahuan." }
    ]
  },
  {
    id: 6,
    title: "The Old Man and the Sea",
    author: "Ernest Hemingway",
    year: 1952,
    category: "Survival Samudra",
    cover: "covers/06.jpg",
    summary: "Santiago, nelayan tua Kuba yang 84 hari tanpa tangkapan, berlayar jauh ke arus Teluk dan bertarung tiga hari melawan ikan marlin raksasa dan hiu-hiu kelaparan.",
    chapters: [
      { title: "Bab 1: Delapan Puluh Empat Hari", summary: "Meski dianggap sial oleh kampungnya, Santiago tetap mendapat kesetiaan hangat dari bocah bernama Manolin.", takeaway: "Kesetiaan satu sahabat mampu menjaga harga diri tetap tegak." },
      { title: "Bab 2: Berlayar Sebelum Fajar", summary: "Santiago mendayung jauh melampaui batas nelayan lain, membaca burung laut dan arus biru gelap dengan naluri tajam.", takeaway: "Pengalaman puluhan tahun terlihat dari cara membaca tanda-tanda kecil." },
      { title: "Bab 3: Tarikan di Kedalaman", summary: "Seekor marlin raksasa menyambar kail dan menarik perahu kecil itu berhari-hari ke tengah samudra terbuka.", takeaway: "Lawan tangguh menuntut kesabaran, bukan tenaga yang tergesa." },
      { title: "Bab 4: Rasa Hormat pada Lawan", summary: "Dengan tangan terluka tali pancing, Santiago mulai menyebut sang marlin sebagai saudara yang agung di tengah kesunyian laut.", takeaway: "Ketangguhan sejati tidak meniadakan rasa hormat terhadap alam." },
      { title: "Bab 5: Serangan Hiu di Jalan Pulang", summary: "Setelah marlin terikat di sisi perahu, bau darah mengundang hiu demi hiu yang mengoyak hasil perjuangannya.", takeaway: "Kemenangan sering diuji lagi justru di perjalanan pulang." },
      { title: "Bab 6: Kerangka di Pantai", summary: "Santiago tiba membawa kerangka marlin raksasa; tubuhnya remuk namun semangatnya tak pernah patah.", takeaway: "Manusia bisa kalah secara hasil, namun tetap menang dalam martabat." }
    ]
  },
  {
    id: 7,
    title: "Life of Pi",
    author: "Yann Martel",
    year: 2001,
    category: "Survival & Misteri Samudra",
    cover: "covers/07.jpg",
    summary: "Setelah kapal kargo keluarganya tenggelam di Samudra Pasifik, remaja bernama Pi Patel harus bertahan 227 hari di atas sekoci kecil bersama harimau Bengal bernama Richard Parker.",
    chapters: [
      { title: "Bab 1: Kebun Binatang Pondicherry", summary: "Masa kecil Pi di antara satwa mengajarinya tentang teritori, rasa takut, dan disiplin alam liar.", takeaway: "Pelajaran masa kecil sering menjadi penyelamat di krisis dewasa." },
      { title: "Bab 2: Malam Kapal Tsimtsum Karam", summary: "Ledakan di tengah badai menenggelamkan kapal keluarga, menyisakan Pi seorang diri bersama beberapa hewan di sekoci.", takeaway: "Dalam sekejap, rutinitas hidup bisa berubah menjadi ujian bertahan hidup." },
      { title: "Bab 3: Rakit di Sisi Sekoci", summary: "Menyadari harimau Bengal bersembunyi di bawah terpal, Pi merakit pelampung darurat sambil menyusun strategi pembagian wilayah.", takeaway: "Kreativitas dan batas yang jelas mampu menjinakkan bahaya." },
      { title: "Bab 4: Rutinitas di Samudra Luas", summary: "Pi menangkap ikan terbang, menyuling air hujan, dan melatih Richard Parker dengan peluit agar keduanya sama-sama tetap hidup.", takeaway: "Rutinitas harian menjaga kewarasan di tengah kehampaan." },
      { title: "Bab 5: Pulau Ganggang Misterius", summary: "Terombang-ambing hampir mati, mereka mendarat di pulau terapung hijau yang indah di siang hari namun mematikan saat malam.", takeaway: "Kenyamanan semu bisa menyembunyikan jebakan yang lebih berbahaya." },
      { title: "Bab 6: Dua Versi Cerita", summary: "Setelah terdampar di Meksiko, Pi menceritakan dua versi kisah kepada penyelidik dan mengajak mereka memilih makna yang paling jujur.", takeaway: "Cerita membantu manusia menanggung trauma yang terlalu berat bagi fakta mentah." }
    ]
  },
  {
    id: 8,
    title: "The Perfect Storm",
    author: "Sebastian Junger",
    year: 1997,
    category: "Kisah Nyata Badai Laut",
    cover: "covers/08.jpg",
    summary: "Rekonstruksi nyata badai monster Oktober 1991 di Atlantik Utara yang menjebak kapal penangkap ikan pedang Andrea Gail dan enam nelayan Gloucester.",
    chapters: [
      { title: "Bab 1: Pelabuhan Gloucester", summary: "Kehidupan keras para nelayan ikan pedang yang mempertaruhkan nyawa jauh di Grand Banks demi nafkah keluarga.", takeaway: "Di balik hasil laut yang biasa, ada keberanian luar biasa para pelaut." },
      { title: "Bab 2: Pelayaran Terakhir Andrea Gail", summary: "Kapten Billy Tyne memutuskan berlayar lebih jauh ke timur demi tangkapan besar meski musim badai mendekat.", takeaway: "Tekanan ekonomi sering mendorong manusia mengambil risiko tinggi." },
      { title: "Bab 3: Pertemuan Tiga Sistem Cuaca", summary: "Badai Kanada, front dingin, dan sisa Badai Grace bertabrakan membentuk gelombang setinggi 30 meter.", takeaway: "Ketika beberapa faktor kecil menyatu, skalanya bisa melampaui semua perkiraan." },
      { title: "Bab 4: Transmisi Radio Terakhir", summary: "Di tengah angin 120 knot dan antena patah, Billy Tyne mengirim pesan singkat sebelum kapal lenyap dari radar.", takeaway: "Komunikasi yang jernih menjadi tali nyawa terakhir di tengah krisis." },
      { title: "Bab 5: Helikopter Penyelamat", summary: "Kru penyelamat Garda Nasional berjuang melawan bahan bakar tipis dan badai untuk mengevakuasi pelaut kapal lain di sekitar zona badai.", takeaway: "Keberanian tim penyelamat bersinar paling terang saat cuaca paling gelap." },
      { title: "Bab 6: Jejak di Tepi Pantai", summary: "Hanya suar darurat dan beberapa tangki bahan bakar yang terdampar, meninggalkan penghormatan abadi bagi para pelaut yang tak kembali.", takeaway: "Menghormati kekuatan samudra adalah hukum pertama setiap pelayaran." }
    ]
  },
  {
    id: 9,
    title: "Into Thin Air",
    author: "Jon Krakauer",
    year: 1997,
    category: "Survival Ekstrem",
    cover: "covers/09.jpg",
    summary: "Kesaksian langsung jurnalis Jon Krakauer tentang tragedi badai mematikan di puncak Gunung Everest tahun 1996 yang merenggut delapan nyawa dalam satu malam.",
    chapters: [
      { title: "Bab 1: Ambisi di Kaki Everest", summary: "Ekspedisi komersial berkumpul di Base Camp, memadukan pemandu legendaris dengan pendaki amatir berambisi besar.", takeaway: "Persiapan matang tetap tidak bisa menggantikan disiplin di lapangan." },
      { title: "Bab 2: Aklimatisasi di Zona Maut", summary: "Pendakian berulang melintasi Khumbu Icefall memperlihatkan betapa tipis oksigen dan cepatnya kelelahan menggerogoti otak.", takeaway: "Kelelahan mental sering lebih berbahaya daripada rintangan fisik." },
      { title: "Bab 3: Kemacetan di Tangga Hillary", summary: "Antrean panjang di dekat puncak membuat banyak pendaki melampaui batas waktu putar balik pukul dua siang.", takeaway: "Melanggar batas keselamatan demi target hampir selalu berakibat fatal." },
      { title: "Bab 4: Badai Menutup Punggung Gunung", summary: "Awan badai menyelimuti South Col dalam sekejap, memutus jarak pandang dan membekukan tali pengaman.", takeaway: "Alam dapat berubah dari cerah menjadi mematikan dalam hitungan menit." },
      { title: "Bab 5: Malam Terpanjang di South Col", summary: "Para pendaki yang terpisah berjuang menemukan tenda di tengah suhu ekstrem, sementara penyelamatan dramatis terjadi dalam gelap.", takeaway: "Solidaritas kecil di tengah badai menentukan hidup dan mati." },
      { title: "Bab 6: Turun dengan Luka Batin", summary: "Para penyintas kembali ke lembah membawa pertanyaan berat tentang tanggung jawab, risiko, dan batas ambisi manusia.", takeaway: "Kembali pulang dengan selamat selalu lebih utama daripada menaklukkan puncak." }
    ]
  },
  {
    id: 10,
    title: "Endurance",
    author: "Alfred Lansing",
    year: 1959,
    category: "Survival Ekspedisi Antarktika",
    cover: "covers/10.jpg",
    summary: "Kisah nyata paling menakjubkan tentang kepemimpinan: Ernest Shackleton dan 27 awaknya selamat tanpa satu pun korban jiwa setelah kapal Endurance hancur diremukkan es Laut Weddell.",
    chapters: [
      { title: "Bab 1: Terjepit Laut Weddell", summary: "Kapal Endurance membeku seperti kacang almond di dalam cokelat padat, berbulan-bulan hanyut menjauh dari daratan.", takeaway: "Kesabaran dan rutinitas menjaga kru tetap waras saat terjebak." },
      { title: "Bab 2: Hancurnya Lambung Kayu", summary: "Tekanan es meremukkan kapal hingga tenggelam, memaksa 28 orang mendirikan kamp di atas lempeng es terapung.", takeaway: "Ketika rencana utama hancur, fokus segera beralih ke penyelamatan nyawa." },
      { title: "Bab 3: Melayari Tiga Sekoci", summary: "Saat lempeng es mulai pecah, mereka meluncurkan tiga sekoci kecil menerjang badai menuju Pulau Elephant yang tandus.", takeaway: "Keputusan bergerak di saat tepat menyelamatkan seluruh tim." },
      { title: "Bab 4: Pelayaran James Caird", summary: "Shackleton dan lima awak berlayar 1.300 km melintasi laut paling ganas di bumi dengan sekoci sepanjang 7 meter menuju Georgia Selatan.", takeaway: "Navigasi presisi dan keberanian mampu menembus peluang mustahil." },
      { title: "Bab 5: Mendaki Puncak Tak Terpetakan", summary: "Tiba di sisi pulau yang salah, tiga orang mendaki pegunungan es tanpa henti selama 36 jam demi mencapai stasiun pemburu paus.", takeaway: "Langkah terakhir sering menjadi bagian paling berat namun paling menentukan." },
      { title: "Bab 6: Semua Kembali Hidup", summary: "Setelah empat kali percobaan menembus es, Shackleton menjemput seluruh awak di Pulau Elephant—semua 28 orang selamat.", takeaway: "Kepemimpinan sejati diukur dari berapa banyak orang yang berhasil dibawa pulang." }
    ]
  },
  {
    id: 11,
    title: "Annihilation",
    author: "Jeff VanderMeer",
    year: 2014,
    category: "Horor Ekologis & Misteri Pesisir",
    cover: "covers/11.jpg",
    summary: "Empat ilmuwan wanita memasuki Area X—wilayah pesisir terisolasi dengan mercusuar tua dan menara bawah tanah hidup yang mengubah hukum biologi.",
    chapters: [
      { title: "Bab 1: Melintasi Perbatasan", summary: "Ekspedisi kedua belas berjalan menyusuri rawa sunyi tanpa nama pribadi, hanya gelar profesi untuk menjaga objektivitas.", takeaway: "Lingkungan asing segera menguji batas metode ilmiah biasa." },
      { title: "Bab 2: Menara yang Menuju ke Bawah", summary: "Mereka menemukan struktur spiral masuk ke dalam tanah dengan kalimat-kalimat bercahaya yang tumbuh dari jamur hidup di dindingnya.", takeaway: "Ketidaksesuaian antara peta dan kenyataan adalah tanda bahaya pertama." },
      { title: "Bab 3: Retaknya Kepercayaan Tim", summary: "Sang ahli biologi mendapati dirinya kebal terhadap hipnosis pemimpin ekspedisi dan mulai mencurigai misi tersembunyi.", takeaway: "Rahasia di dalam tim sering sama berbahayanya dengan ancaman di luar." },
      { title: "Bab 4: Mercusuar di Ujung Pantai", summary: "Di puncak mercusuar pesisir, tumpukan jurnal ekspedisi terdahulu mengungkap nasib mengerikan para pendahulu mereka.", takeaway: "Jejak masa lalu membuka kebenaran yang sengaja disembunyikan." },
      { title: "Bab 5: Penulis di Dasar Spiral", summary: "Turun kembali ke kedalaman menara, sang ahli biologi berhadapan langsung dengan entitas misterius yang terus menulis di dinding.", takeaway: "Menghadapi ketakutan secara langsung mengungkap hakikat transformasi." },
      { title: "Bab 6: Perubahan yang Tak Terbendung", summary: "Alih-alih melarikan diri kembali ke perbatasan, ia memilih menyusuri garis pantai untuk memahami evolusi baru Area X.", takeaway: "Beberapa pertemuan dengan yang tak dikenal mengubah kita selamanya." }
    ]
  },
  {
    id: 12,
    title: "Solaris",
    author: "Stanisław Lem",
    year: 1961,
    category: "Fiksi Ilmiah Psikologis & Samudra Hidup",
    cover: "covers/12.jpg",
    summary: "Psikolog Kris Kelvin tiba di stasiun riset yang mengorbit planet samudra hidup Solaris, di mana lautan raksasa itu mewujudkan kenangan terpendam para awak menjadi nyata.",
    chapters: [
      { title: "Bab 1: Stasiun yang Sunyi", summary: "Kelvin mendarat di stasiun Solaris yang berantakan, mendapati seorang rekan meninggal dan dua lainnya ketakutan luar biasa.", takeaway: "Kesunyian panjang di pos terpencil memperbesar beban psikologis." },
      { title: "Bab 2: Tamu dari Masa Lalu", summary: "Keesokan pagi, sosok istri Kelvin yang telah lama tiada muncul di kamarnya dengan ingatan yang tidak utuh namun emosi nyata.", takeaway: "Rasa bersalah yang belum selesai selalu mencari jalan untuk kembali." },
      { title: "Bab 3: Ilmu Solaristika", summary: "Kelvin membaca arsip ratusan tahun upaya manusia memetakan gelombang simetris dan struktur raksasa samudra Solaris.", takeaway: "Mengumpulkan data berlimpah belum tentu menghasilkan pemahaman sejati." },
      { title: "Bab 4: Hakikat Sang Pengunjung", summary: "Penelitian mengungkap bahwa para pengunjung tersusun dari partikel neutrino yang distabilkan langsung oleh medan planet.", takeaway: "Realitas bisa melampaui kategori manusia tentang hidup dan mati." },
      { title: "Bab 5: Cermin Kesadaran", summary: "Para ilmuwan menyadari bahwa manusia mungkin bukan mencari dunia baru, melainkan hanya cermin bagi dirinya sendiri.", takeaway: "Memahami yang sungguh berbeda menuntut kita melepas bias pribadi." },
      { title: "Bab 6: Di Tepi Samudra Asing", summary: "Kelvin turun ke permukaan pulau kecil di atas lautan Solaris dan mengulurkan tangan menyentuh gelombang hidup yang lembut.", takeaway: "Keajaiban lahir saat kita menerima misteri tanpa harus menguasainya." }
    ]
  },
  {
    id: 13,
    title: "Sphere",
    author: "Michael Crichton",
    year: 1987,
    category: "Thriller Laut Dalam",
    cover: "covers/13.jpg",
    summary: "Tim ilmuwan diturunkan ke habitat dasar laut sedalam 300 meter di Pasifik untuk menyelidiki pesawat raksasa berusia 300 tahun—dan sebuah bola logam mulus di dalamnya.",
    chapters: [
      { title: "Bab 1: Panggilan Darurat Pasifik", summary: "Psikolog Norman Johnson dipanggil mendadak ke tengah lautan untuk misi rahasia yang ternyata berada di dasar samudra.", takeaway: "Keahlian paling tak terduga sering dibutuhkan dalam krisis ilmiah." },
      { title: "Bab 2: Habitat di Dasar Gelap", summary: "Tim memasuki stasiun bawah air bertekanan tinggi sementara badai topan di permukaan memutus jalur evakuasi selama berhari-hari.", takeaway: "Ruang tertutup di kedalaman menggandakan ketegangan setiap konflik." },
      { title: "Bab 3: Pesawat dari Masa Depan", summary: "Penyelidikan di dalam bangkai raksasa menyingkap bahwa kapal itu bukan milik alien, melainkan kapal manusia dari masa depan.", takeaway: "Asumsi awal yang terlalu cepat dapat menyesatkan penyelidikan." },
      { title: "Bab 4: Bola Logam Sempurna", summary: "Di ruang tengah berdiri bola perak setinggi sepuluh meter tanpa sambungan yang pintunya terbuka bagi Harry.", takeaway: "Rasa ingin tahu tanpa kehati-hatian membuka pintu bahaya tak terukur." },
      { title: "Bab 5: Pesan dari Jerry", summary: "Layar komputer mulai menerima pesan misterius, disusul serangan cumi-cumi raksasa dan ubur-ubur mematikan di sekitar habitat.", takeaway: "Ketakutan bawah sadar adalah musuh paling sulit dilawan." },
      { title: "Bab 6: Kekuatan Melupakan", summary: "Menyadari bola itu mewujudkan pikiran mereka sendiri, para penyintas memilih melepaskan kekuatan tersebut demi menyelamatkan diri.", takeaway: "Kebijaksanaan tertinggi kadang adalah memilih tidak memakai kuasa yang ada." }
    ]
  },
  {
    id: 14,
    title: "Jaws",
    author: "Peter Benchley",
    year: 1974,
    category: "Thriller Samudra",
    cover: "covers/14.jpg",
    summary: "Kota wisata pantai Amity diteror hiu putih raksasa tepat menjelang musim panas, memaksa kepala polisi Martin Brody, ilmuwan Matt Hooper, dan pemburu Quint turun ke laut.",
    chapters: [
      { title: "Bab 1: Malam di Pantai Amity", summary: "Serangan pertama di perairan dangkal langsung mengguncang ketenangan kota resor kecil di tepi Atlantik.", takeaway: "Ancaman tersembunyi di bawah permukaan air menuntut kewaspadaan segera." },
      { title: "Bab 2: Pantai Tetap Dibuka", summary: "Wali kota menekan Brody untuk menyembunyikan bahaya demi pendapatan pariwisata musim panas.", takeaway: "Mengutamakan keuntungan jangka pendek di atas keselamatan berujung tragedi." },
      { title: "Bab 3: Jejak Predator Raksasa", summary: "Serangan beruntun memaksa kota memanggil ahli biologi kelautan Matt Hooper yang memastikan ukuran luar biasa sang predator.", takeaway: "Data ahli penting untuk mematahkan penyangkalan kolektif." },
      { title: "Bab 4: Berlayar dengan Orca", summary: "Brody yang takut air bergabung dengan Hooper dan kapten eksentrik Quint di atas kapal tua Orca.", takeaway: "Keberanian bukan berarti tanpa rasa takut, melainkan tetap melangkah meski gentar." },
      { title: "Bab 5: Duel di Perairan Terbuka", summary: "Hiu putih itu menyeret tong pelampung, merusak lambung kapal, dan mengubah pemburu menjadi pihak yang diburu.", takeaway: "Meremehkan lawan di habitat aslinya adalah kesalahan fatal." },
      { title: "Bab 6: Pertarungan Terakhir", summary: "Saat Orca perlahan tenggelam, Brody berdiri di puncak ketakutannya untuk mengakhiri teror bagi kota Amity.", takeaway: "Tanggung jawab terhadap orang lain mampu melahirkan keteguhan luar biasa." }
    ]
  },
  {
    id: 15,
    title: "Treasure Island",
    author: "Robert Louis Stevenson",
    year: 1883,
    category: "Petualangan Maritim Klasik",
    cover: "covers/15.jpg",
    summary: "Jim Hawkins menemukan peta harta karun Kapten Flint di peti pelaut tua dan berlayar dengan kapal Hispaniola bersama juru masak berkaki satu yang licik, Long John Silver.",
    chapters: [
      { title: "Bab 1: Pelaut di Penginapan Admiral Benbow", summary: "Billy Bones membawa peti misterius dan ketakutan akan tanda hitam yang segera menarik bajak laut ke penginapan.", takeaway: "Petualangan besar sering dimulai tepat di depan pintu rumah." },
      { title: "Bab 2: Peta Pulau Tengkorak", summary: "Jim bersama Dokter Livesey dan Squire Trelawney menyusun ekspedisi rahasia mencari timbunan emas Kapten Flint.", takeaway: "Kerahasiaan yang bocor membuka celah pengkhianatan." },
      { title: "Bab 3: Rahasia di Tong Apel", summary: "Bersembunyi di dalam tong apel di dek Hispaniola, Jim mendengar langsung rencana pemberontakan Long John Silver.", takeaway: "Kewaspadaan dan pengamatan diam-diam bisa menyelamatkan seluruh rombongan." },
      { title: "Bab 4: Benteng Kayu dan Ben Gunn", summary: "Di pulau berkabut, Jim bertemu pelaut terdampar Ben Gunn sementara teman-temannya bertahan di benteng kayu dari kepungan bajak laut.", takeaway: "Sekutu tak terduga dapat membalikkan keadaan sulit." },
      { title: "Bab 5: Merebut Kembali Hispaniola", summary: "Jim menyelinap memotong tali jangkar kapal dan berduel menegangkan di tiang layar untuk mengamankan kapal.", takeaway: "Inisiatif berani sering lahir dari orang yang paling diremehkan." },
      { title: "Bab 6: Harta di Gua Tersembunyi", summary: "Lubang harta ternyata kosong karena Ben Gunn telah memindahkannya; para pahlawan pulang membawa pelajaran tentang keserakahan.", takeaway: "Karakter yang jujur jauh lebih berharga daripada sekotak emas." }
    ]
  },
  {
    id: 16,
    title: "The Rime of the Ancient Mariner",
    author: "Samuel Taylor Coleridge",
    year: 1798,
    category: "Gotik Maritim",
    cover: "covers/16.jpg",
    summary: "Seorang pelaut tua bermata berkilau menahan tamu pernikahan untuk mengisahkan kutukan mengerikan yang menimpa kapalnya setelah ia menembak burung albatros pembawa berkah.",
    chapters: [
      { title: "Bab 1: Albatros di Tengah Kabut Es", summary: "Seekor burung albatros membimbing kapal keluar dari es selatan, namun sang pelaut menembaknya tanpa alasan.", takeaway: "Tindakan ceroboh terhadap alam membawa konsekuensi panjang." },
      { title: "Bab 2: Lautan Tanpa Angin", summary: "Angin berhenti bertiup, air di mana-mana namun tak setetes pun bisa diminum, dan bangkai albatros digantung di lehernya.", takeaway: "Rasa bersalah menjadi beban paling berat di tengah keterasingan." },
      { title: "Bab 3: Kapal Hantu di Matahari Terbenam", summary: "Sebuah kapal kerangka meluncur tanpa angin membawa sosok Kematian dan Kehidupan-dalam-Kematian yang melempar dadu nasib awak.", takeaway: "Ketakutan terdalam muncul ketika nasib terasa berada di luar kendali." },
      { title: "Bab 4: Tujuh Hari Bersama Mayat", summary: "Sendirian di antara dua ratus awak yang gugur, sang pelaut baru terbebas dari beban saat ia diam-diam memberkati makhluk laut di dalam air.", takeaway: "Kasih sayang tulus mematahkan kutukan batin paling kelam." },
      { title: "Bab 5: Hujan dan Roh Pelayaran", summary: "Hujan turun membasahi bibirnya dan para roh menggerakkan layar membawa kapal meluncur pulang menuju pelabuhan asal.", takeaway: "Pemulihan dimulai segera setelah hati membuka diri pada penyesalan." },
      { title: "Bab 6: Pelajaran Sang Pelaut Tua", summary: "Kapalnya tenggelam di depan mercusuar pelabuhan, meninggalkan tugas seumur hidup baginya untuk mengisahkan rasa hormat pada semua makhluk.", takeaway: "Pengalaman kelam menjadi kebijaksanaan saat dibagikan kepada sesama." }
    ]
  },
  {
    id: 17,
    title: "The Fisherman",
    author: "John Langan",
    year: 2016,
    category: "Horor Kosmik & Folklor Air",
    cover: "covers/17.jpg",
    summary: "Dua duda yang mencari ketenangan lewat memancing di sungai terpencil New York terseret ke dalam legenda kelam Dutchman's Creek dan sosok misterius yang memancing di samudra hitam purba.",
    chapters: [
      { title: "Bab 1: Duka di Tepi Sungai", summary: "Abe dan Dan menemukan pelarian dari rasa kehilangan dengan memancing setiap akhir pekan di sungai-sungai pegunungan Catskills.", takeaway: "Kesedihan yang tak terucapkan sering mencari ruang sunyi untuk bernapas." },
      { title: "Bab 2: Peringatan di Kedai Kopi", summary: "Sebelum menuju Dutchman's Creek, pemilik kedai tua menceritakan kisah seram berabad-abad tentang lembah yang kini tenggelam menjadi waduk.", takeaway: "Cerita rakyat setempat sering menyimpan jejak tragedi nyata." },
      { title: "Bab 3: Der Fischer dari Masa Lalu", summary: "Kilas balik mengungkap kisah tukang batu 1910-an dan penyihir air kelam yang menjanjikan kebangkitan orang mati dengan harga mengerikan.", takeaway: "Janji mengembalikan masa lalu selalu menuntut bayaran yang menghancurkan." },
      { title: "Bab 4: Samudra Hitam di Balik Kabut", summary: "Di tepi sungai hujan deras, Abe dan Dan melihat perairan berubah menjadi pantai asing di bawah langit gelap tanpa bintang.", takeaway: "Batas antara kenangan dan mimpi buruk menjadi tipis saat duka menguasai." },
      { title: "Bab 5: Godaan Suara yang Dikenal", summary: "Sosok-sosok tercinta memanggil dari air, menguji apakah Abe mampu menolak ilusi yang paling dirindukannya.", takeaway: "Menerima kehilangan lebih menyakitkan namun jauh lebih menyelamatkan daripada ilusi." },
      { title: "Bab 6: Gelombang yang Masih Mengintai", summary: "Meski selamat kembali ke daratan, Abe menyadari jejak samudra gelap itu kadang masih merembes ke halaman rumahnya saat hujan lebat.", takeaway: "Penyembuhan adalah kewaspadaan seumur hidup untuk tetap memilih kehidupan." }
    ]
  },
  {
    id: 18,
    title: "Dead Wake",
    author: "Erik Larson",
    year: 2015,
    category: "Tragedi Maritim Nyata",
    cover: "covers/18.jpg",
    summary: "Kisah nyata yang menegangkan tentang pelayaran terakhir kapal penumpang mewah RMS Lusitania pada Mei 1915, kapal selam Jerman U-20, dan rahasia intelijen di tengah kabut Atlantik.",
    chapters: [
      { title: "Bab 1: Keberangkatan dari New York", summary: "Ribuan penumpang naik kapal tercepat di dunia dengan keyakinan bahwa kecepatan Lusitania akan melindunginya dari perang.", takeaway: "Rasa aman berlebih sering membuat orang mengabaikan peringatan nyata." },
      { title: "Bab 2: Pemburu di Bawah Ombak", summary: "Kapten Walther Schwieger membawa kapal selam U-20 menyusuri perairan Irlandia dengan persediaan torpedo yang kian menipis.", takeaway: "Di medan penuh ketegangan, satu pertemuan kebetulan bisa mengubah sejarah." },
      { title: "Bab 3: Ruang Rahasia Room 40", summary: "Para pemecah kode Inggris melacak pergerakan U-20 secara akurat, namun pertimbangan kerahasiaan intelijen menahan informasi krusial.", takeaway: "Kegagalan berbagi informasi penting dapat berakibat tragis." },
      { title: "Bab 4: Kabut di Lepas Pantai Irlandia", summary: "Kapten Turner memperlambat kapal di dalam kabut tebal dan membunyikan sirene kabut, tanpa tahu pemburu berada beberapa mil di depan.", takeaway: "Keputusan prosedural biasa bisa berbalik berbahaya dalam situasi luar biasa." },
      { title: "Bab 5: Delapan Belas Menit yang Menentukan", summary: "Satu torpedo menghantam lambung kanan diikuti ledakan kedua, memiringkan kapal raksasa hingga tenggelam hanya dalam 18 menit.", takeaway: "Kesiapan menghadapi keadaan darurat tidak bisa ditunda sampai bencana terjadi." },
      { title: "Bab 6: Gema dari Dasar Atlantik", summary: "Tragedi Lusitania mengguncang opini publik dunia dan mengubah arah sejarah Perang Dunia Pertama selamanya.", takeaway: "Satu peristiwa di tengah samudra dapat menggema ke seluruh peradaban." }
    ]
  }
];

export const PUSTAKA_KEY = "mercusuar-pustaka-v1";

export function loadUnlockedIds(): number[] {
  try {
    const raw = localStorage.getItem(PUSTAKA_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((n): n is number => typeof n === "number" && n >= 1 && n <= BOOKS.length);
  } catch {
    return [];
  }
}

export function saveUnlockedIds(ids: number[]): void {
  const unique = [...new Set(ids)].sort((a, b) => a - b);
  try {
    localStorage.setItem(PUSTAKA_KEY, JSON.stringify(unique));
  } catch {
    // ignore storage errors
  }
}

export function unlockNewBooks(count: number): Book[] {
  const current = loadUnlockedIds();
  const locked = BOOKS.filter((b) => !current.includes(b.id));
  if (locked.length === 0) {
    // All unlocked — pick deterministic highlight books to celebrate
    return BOOKS.slice(0, Math.min(count, BOOKS.length));
  }
  const newly = locked.slice(0, count);
  saveUnlockedIds([...current, ...newly.map((b) => b.id)]);
  return newly;
}

export function unlockAllBooks(): void {
  saveUnlockedIds(BOOKS.map((b) => b.id));
}
