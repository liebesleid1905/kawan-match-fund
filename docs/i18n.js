/* Kawan in English and Malay (Bahasa Melayu). The English sentence is the key, so the code stays readable and a missing
   translation falls back to English. {0}, {1}... are filled in at run time. Loading this file changes nothing on the page. */
(function (root) {
  const MS = {
    /* Menu and page frame */
    "Kawan match fund": "Kawan, tabung padanan", "Main": "Utama", "Give": "Derma", "Start a campaign": "Mulakan kempen", "Sponsor a pool": "Taja tabung", "Whom to ask": "Siapa dihubungi", "Add to your site": "Pasang di laman anda", "Does it work?": "Berkesankah?",
    "Kawan is a contest entry for the PetFinder.my AI Fur Good challenge, not an official PetFinder.my service. It never contacts the PetFinder.my website.": "Kawan ialah penyertaan pertandingan untuk cabaran PetFinder.my AI Fur Good, bukan perkhidmatan rasmi PetFinder.my. Ia tidak pernah menghubungi laman web PetFinder.my.",
    /* Give */
    "Give RM10 and the pool makes it RM20": "Derma RM10, tabung jadikannya RM20",
    "A sponsor doubles small gifts to rescue animals until the pool runs dry. Animals likely to wait longest for a home come first.": "Penaja menggandakan derma kecil untuk haiwan yang diselamatkan sehingga tabung habis. Haiwan yang dijangka menunggu rumah paling lama didahulukan.",
    "Who needs a friend today": "Siapa perlukan kawan hari ini", "Filter animals": "Tapis haiwan", "All animals": "Semua haiwan", "Dogs": "Anjing", "Cats": "Kucing",
    "Demo: the animals, rescuers and sponsor are made up, and payments are simulated. No money moves.": "Demo: haiwan, penyelamat dan penaja ini rekaan, dan bayaran hanyalah simulasi. Tiada wang bertukar tangan.",
    "Reset the demo": "Set semula demo",
    "<b>{0}</b> left to match, from {1}": "<b>{0}</b> lagi untuk dipadankan, daripada {1}",
    "You have {0} of matching left this month.": "Baki padanan anda bulan ini: {0}.",
    "Drawing of {0}": "Lukisan {0}", "{0} given, {1} matched": "{0} didermakan, {1} dipadankan", "{0} given + {1} matched of {2}": "{0} derma + {1} padanan daripada {2}",
    "Fully funded at {0}": "Dibiayai sepenuhnya pada {0}", "Give to {0}": "Derma kepada {0}", "Goal reached": "Sasaran tercapai", "No animals here yet.": "Belum ada haiwan di sini.",
    "Found under a pasar malam stall in Klang. Loud, orange and sure of himself.": "Ditemui di bawah gerai pasar malam di Klang. Bising, oren dan sangat yakin diri.",
    "Eight years old and still brings you his bowl. Lost his home when his owner moved.": "Sudah lapan tahun, masih membawakan mangkuknya kepada anda. Hilang rumah apabila tuannya berpindah.",
    "White with one dark patch. Hides for a day, then sleeps on your feet.": "Putih dengan satu tompok gelap. Menyorok sehari, kemudian tidur di atas kaki anda.",
    "Golden, shy and very food-driven. Learns a new trick for half a biscuit.": "Berbulu keemasan, pemalu dan kuat makan. Belajar helah baharu demi separuh biskut.",
    "Black dogs wait. This one waits by the gate, in case it is you.": "Anjing hitam selalu menunggu lama. Yang ini menunggu di pagar, manalah tahu anda yang datang.",
    "Wears a tuxedo to breakfast. Good with other cats, rude to brooms.": "Bertuksedo ketika bersarapan. Baik dengan kucing lain, garang dengan penyapu.",
    "Three months old, all ears. Needs his first vaccines before he can travel.": "Berumur tiga bulan, telinga sahaja yang besar. Perlu vaksin pertama sebelum boleh dibawa berjalan.",
    "Grey, quiet and seven. Would like a windowsill and no surprises.": "Kelabu, pendiam dan berumur tujuh tahun. Mahukan tepi tingkap dan hidup tanpa kejutan.",
    /* Gift window */
    "for {0}: {1} from you and {2} from the pool.": "untuk {0}: {1} daripada anda dan {2} daripada tabung.", "for {0}: {1} from you.": "untuk {0}: {1} daripada anda.",
    "About {0} days of care. Payment fee {1} ({2} of your gift).": "Kira-kira {0} hari penjagaan. Caj bayaran {1} ({2} daripada derma anda).",
    "DuitNow QR costs less at this size.": "DuitNow QR lebih murah untuk jumlah ini.", "Enter an amount from RM1 to {0}.": "Masukkan jumlah antara RM1 hingga {0}.",
    "Another amount, RM": "Jumlah lain, RM", "Pay with": "Bayar dengan", "Pay (simulated)": "Bayar (simulasi)", "Cancel": "Batal",
    "Thank you from {0}": "Terima kasih daripada {0}", "Your gift": "Derma anda", "Payment fee": "Caj bayaran", "Match reserved": "Padanan ditempah", "For {0}'s care": "Untuk penjagaan {0}",
    "The match is paid to a vet or feed supplier against an invoice, never in cash. This was a simulated payment.": "Wang padanan dibayar kepada doktor haiwan atau pembekal makanan berdasarkan invois, bukan secara tunai. Bayaran ini hanyalah simulasi.", "Done": "Selesai",
    "The match pool is running out.": "Tabung padanan hampir habis.", "Each person gets up to RM50 matched a month.": "Setiap orang layak mendapat padanan sehingga RM50 sebulan.",
    "The match stops at this animal's care goal.": "Padanan berhenti apabila sasaran penjagaan haiwan ini tercapai.",
    "New rescuers can hold up to RM100 in matches until a first invoice clears.": "Penyelamat baharu boleh menerima padanan sehingga RM100 sebelum invois pertama disahkan.",
    "A listing's own rescuer is not matched.": "Derma penyelamat kepada iklannya sendiri tidak dipadankan.",
    "Several matched gifts came from this device, so the match is held for review.": "Beberapa derma yang dipadankan datang daripada peranti ini, jadi padanan ditahan untuk semakan.",
    /* Campaign */
    "Describe the animal. The page works out how long it may wait for a home and what that wait will cost.": "Ceritakan tentang haiwan itu. Halaman ini menganggarkan berapa lama ia mungkin menunggu rumah dan kos sepanjang tempoh itu.",
    "The animal": "Haiwan", "Name": "Nama", "Type": "Jenis", "Dog": "Anjing", "Cat": "Kucing", "Age in months": "Umur (bulan)", "Sex": "Jantina", "Male": "Jantan", "Female": "Betina", "Mixed group": "Kumpulan campuran",
    "Breed": "Baka", "Mixed breed": "Baka campuran", "Domestic cat": "Kucing domestik", "Named breed": "Baka tertentu", "Adult size": "Saiz dewasa", "Small": "Kecil", "Medium": "Sederhana", "Large": "Besar", "Extra large": "Sangat besar",
    "Fur": "Bulu", "Short": "Pendek", "Long": "Panjang", "Animals in this listing": "Bilangan haiwan dalam iklan", "Health": "Kesihatan", "Vaccinated": "Sudah divaksin", "Yes": "Ya", "No": "Tidak", "Not sure": "Tidak pasti",
    "Dewormed": "Sudah dinyahcacing", "Neutered": "Sudah dimandulkan", "Condition": "Keadaan", "Healthy": "Sihat", "Minor injury": "Cedera ringan", "Serious injury": "Cedera serius",
    "The listing": "Iklan", "Photos": "Bilangan foto", "Adoption fee, RM": "Yuran adopsi, RM", "Has a video": "Ada video", "Story": "Cerita",
    "Kopi was found behind a kopitiam in Ipoh. He is gentle with children and walks well on a lead.": "Kopi ditemui di belakang sebuah kopitiam di Ipoh. Dia lembut dengan kanak-kanak dan pandai berjalan bertali.",
    "Photo (stays on this device)": "Foto (kekal dalam peranti ini)", "Your costs": "Kos anda", "Care per day, RM": "Penjagaan sehari, RM", "Vaccination, RM": "Vaksin, RM", "Neutering, RM": "Pemandulan, RM",
    "Chance {0} is still waiting: {1} after 30 days, {2} after 90 days": "Kebarangkalian {0} masih menunggu: {1} selepas 30 hari, {2} selepas 90 hari",
    "day {0}": "hari {0}", "listed": "disiarkan", "average": "purata", "This animal": "Haiwan ini", "day": "hari", "days": "hari",
    "five or more photos": "lima foto atau lebih", "a story of about 400 characters": "cerita sepanjang kira-kira 400 aksara", "a video": "video", "deworming done": "sudah dinyahcacing",
    "{0} may wait about {1} days": "{0} mungkin menunggu kira-kira {1} hari", "Counted over the first 100 days. The line shows the chance of still waiting.": "Dikira bagi 100 hari pertama. Garisan menunjukkan kebarangkalian masih menunggu.",
    "Care goal: {0}": "Sasaran penjagaan: {0}", "{0} days of care at {1}": "{0} hari penjagaan pada {1} sehari", "Vaccination": "Vaksin", "Neutering": "Pemandulan",
    "What shorter waits had in common": "Persamaan iklan yang menunggu lebih singkat", "{0}: about {1} {2} less": "{0}: kurang kira-kira {1} {2}", "A pattern in past listings, not a promise.": "Ini corak daripada iklan lepas, bukan janji.",
    "Publish to the demo": "Siarkan dalam demo", "Copy a share message": "Salin mesej untuk dikongsi", "New friend": "Kawan baharu", "Waiting for a home.": "Sedang menunggu rumah.",
    "{0} is on the <a href=\"#give\">Give page</a>. Other people's gifts are matched up to RM100 until your first invoice clears. Your own gifts to it are not matched.": "{0} kini ada di <a href=\"#give\">halaman Derma</a>. Derma orang lain dipadankan sehingga RM100 sebelum invois pertama anda disahkan. Derma anda sendiri kepadanya tidak dipadankan.",
    "Copied, in English and Malay.": "Disalin, dalam bahasa Melayu dan Inggeris.", "That file could not be read as an image.": "Fail itu tidak dapat dibaca sebagai imej.",
    /* Sponsor */
    "Sponsor a match pool": "Taja tabung padanan", "Your money doubles public gifts. It pays vets and feed suppliers against invoices, and unused money comes back to the pool.": "Wang anda menggandakan derma orang ramai. Ia dibayar kepada doktor haiwan dan pembekal makanan berdasarkan invois, dan wang yang tidak digunakan kembali ke tabung.",
    "Your pool": "Tabung anda", "Business name": "Nama perniagaan", "Pool:": "Tabung:", "Match offered": "Padanan ditawarkan", "Match ratio": "Nisbah padanan", "Add this pool to the demo": "Tambah tabung ini ke demo",
    "in public gifts your pool can match at {0}:1": "derma orang ramai yang boleh dipadankan oleh tabung anda pada {0}:1", "of past donors gave when offered {0}:1 ({1} with no match)": "penderma lama menderma apabila ditawarkan {0}:1 ({1} tanpa padanan)",
    "We suggest 1:1. In a trial with 50,083 donors, bigger matches did not bring clearly more gifts.": "Kami cadangkan 1:1. Dalam ujian dengan 50,083 penderma, padanan lebih besar tidak terbukti membawa lebih banyak derma.",
    "twice": "dua kali", "three times": "tiga kali", "{0}:1 uses up the pool {1} as fast. In a trial with 50,083 donors it did not bring clearly more gifts than 1:1.": "{0}:1 menghabiskan tabung {1} lebih cepat. Dalam ujian dengan 50,083 penderma, ia tidak terbukti membawa lebih banyak derma berbanding 1:1.",
    "Of the public gifts at 1:1, we estimate the match itself causes about {0}. The range runs from none to {1}.": "Daripada derma orang ramai pada 1:1, kami anggarkan kira-kira {0} benar-benar disebabkan oleh padanan. Julatnya daripada tiada langsung hingga {1}.",
    "Where the pool would go": "Ke mana tabung akan disalurkan", "Longest expected wait first, and never past an animal's care goal.": "Jangkaan menunggu paling lama didahulukan, dan tidak pernah melebihi sasaran penjagaan haiwan.",
    "Animal": "Haiwan", "Expected wait": "Jangkaan menunggu", "From your pool": "Daripada tabung anda", "{0} days": "{0} hari", "With matching public gifts, that covers about {0} animal-days of care.": "Bersama derma orang ramai yang dipadankan, jumlah ini menampung kira-kira {0} hari penjagaan bagi semua haiwan.",
    "Every animal here is funded.": "Semua haiwan di sini sudah dibiayai.", "{0} stays in the pool for the next animals.": "{0} kekal dalam tabung untuk haiwan seterusnya.", "A friend": "Seorang kawan",
    "Added. {0} is now ready to match on the <a href=\"#give\">Give page</a>, at 1:1.": "Ditambah. {0} kini sedia dipadankan di <a href=\"#give\">halaman Derma</a>, pada 1:1.",
    /* Donors */
    "Whom to ask first": "Siapa dihubungi dahulu", "Paste your past supporters. The list is ranked on this device and is never uploaded.": "Tampal senarai penyokong lama anda. Senarai disusun dalam peranti ini dan tidak pernah dimuat naik.",
    "Donor list (CSV, any column order)": "Senarai penderma (CSV, susunan lajur bebas)", "Or choose a CSV file": "Atau pilih fail CSV", "Row": "Baris", "And {0} more rows.": "Dan {0} baris lagi.",
    "Paste a header row and at least one donor.": "Tampal baris tajuk dan sekurang-kurangnya seorang penderma.", "Missing column: {0}.": "Lajur tiada: {0}.", "Row {0} skipped: check {1}.": "Baris {0} dilangkau: semak {1}.",
    "name": "nama", "months since last gift": "bulan sejak derma terakhir", "number of gifts": "bilangan derma", "years giving": "tahun menderma", "largest gift": "derma terbesar",
    "Start with this person": "Mulakan dengan orang ini", "Start with these {0} people": "Mulakan dengan {0} orang ini", "In the trial, the top fifth of the list held {0} of everyone who gave.": "Dalam ujian, satu perlima teratas senarai mengandungi {0} daripada semua yang menderma.",
    "first": "dahulu", "Showing 60 of {0}. The copied list has everyone.": "Memaparkan 60 daripada {0}. Senarai yang disalin mengandungi semua orang.", "Copy the ranked list": "Salin senarai tersusun", "Rank,Name": "Kedudukan,Nama", "Copied.": "Disalin.",
    "Copying is blocked in this browser.": "Salinan disekat dalam pelayar ini.", "Bars compare people within this list. They are not chances of giving, because the model learned from US donors.": "Bar membandingkan orang dalam senarai ini sahaja. Ia bukan kebarangkalian menderma, kerana model belajar daripada penderma di Amerika Syarikat.",
    "Your ranked list appears here": "Senarai tersusun anda dipaparkan di sini",
    /* Add to your site */
    "Add Kawan to a pet listing": "Pasang Kawan pada iklan haiwan", "One script and one tag put matched giving beside any animal. The listing already holds the facts the model needs.": "Satu skrip dan satu tag meletakkan derma berpadanan di sebelah mana-mana haiwan. Iklan sudah ada maklumat yang diperlukan oleh model.",
    "What the listing says": "Maklumat dalam iklan", "Sponsor": "Penaja", "Code to paste": "Kod untuk ditampal", "Copy the code": "Salin kod", "See it on a sample listing page": "Lihat pada contoh halaman iklan", ", which has its own design and only that code added.": ", yang mempunyai reka bentuk sendiri dan hanya ditambah kod itu.",
    "Copying is blocked here. Select the code above.": "Salinan disekat di sini. Pilih kod di atas.", "Version shown": "Versi dipaparkan", "With match": "Dengan padanan", "Without match": "Tanpa padanan",
    "Test the match on your own visitors": "Uji padanan dengan pelawat anda sendiri", "Our evidence comes from US donors, so the widget can run the trial again. Half of visitors see the match and half do not, chosen at random.": "Bukti kami datang daripada penderma di Amerika Syarikat, jadi widget ini boleh mengulangi ujian itu. Separuh pelawat melihat padanan dan separuh lagi tidak, dipilih secara rawak.",
    "Plan the trial": "Rancang ujian", "Visitors who give, %": "Pelawat yang menderma, %", "Smallest rise worth finding, %": "Kenaikan terkecil yang ingin dikesan, %", "Visitors who see the widget each month": "Pelawat yang melihat widget setiap bulan",
    "visitors in total, or about {0} at your traffic.": "pelawat keseluruhannya, atau kira-kira {0} dengan trafik anda.", "one month or less": "sebulan atau kurang", "more than ten years": "lebih sepuluh tahun", "{0} months": "{0} bulan",
    "That is long. Run it across many listings, or look for a larger rise.": "Itu lama. Jalankannya pada banyak iklan, atau cari kenaikan yang lebih besar.",
    "With this many, a real rise of that size is found 80% of the time. When there is no real rise, the test still claims one about {0} of the time. Checking 20 times and stopping early raises that to {1}.": "Dengan bilangan ini, kenaikan sebenar sebesar itu dapat dikesan dalam 80% ujian. Jika tiada kenaikan sebenar, ujian masih melaporkannya dalam kira-kira {0} kes. Menyemak 20 kali dan berhenti awal menaikkannya kepada {1}.",
    "Those two numbers together pass 100%. Lower one of them.": "Gabungan dua nombor itu melebihi 100%. Kurangkan salah satu.",
    "Read the result": "Baca keputusan", "Version": "Versi", "Visitors": "Pelawat", "Gave": "Menderma", "Visitors without match": "Pelawat tanpa padanan", "Gave without match": "Menderma tanpa padanan", "Visitors with match": "Pelawat dengan padanan", "Gave with match": "Menderma dengan padanan",
    "Made-up trial, half done": "Ujian rekaan, separuh jalan", "Made-up trial, finished": "Ujian rekaan, selesai", "Real US trial, 2005": "Ujian sebenar di AS, 2005",
    "Check the four numbers": "Semak empat nombor itu", "Use whole numbers, with no more givers than visitors.": "Gunakan nombor bulat, dan bilangan penderma tidak melebihi pelawat.",
    "The split looks broken": "Pembahagian nampaknya rosak", "One version got far more visitors than planned. Fix the cause before reading anything into the result.": "Satu versi mendapat jauh lebih ramai pelawat daripada yang dirancang. Betulkan puncanya sebelum membuat kesimpulan.",
    "Keep going: {0} of {1} visitors": "Teruskan: {0} daripada {1} pelawat", "No verdict yet. Stopping early because a result looks good is how false wins happen.": "Belum ada kesimpulan. Berhenti awal kerana keputusan nampak baik ialah punca kejayaan palsu.",
    "The match brings more givers": "Padanan membawa lebih ramai penderma", "Keep it at 1:1 for everyone.": "Kekalkan 1:1 untuk semua orang.", "The match brings fewer givers": "Padanan mengurangkan penderma", "Turn the match off and ask why.": "Matikan padanan dan cari sebabnya.",
    "No clear difference": "Tiada perbezaan yang jelas", "The true effect may be small or zero. Do not pay for a bigger match on this evidence.": "Kesan sebenar mungkin kecil atau tiada. Jangan bayar untuk padanan lebih besar berdasarkan bukti ini.",
    "{0}% gave without the match and {1}% with it. The gap is {2} points, and plausibly between {3} and {4} (p = {5}).": "{0}% menderma tanpa padanan dan {1}% dengan padanan. Jurangnya {2} mata peratusan, dan mungkin antara {3} hingga {4} (p = {5}).", "under 0.001": "kurang daripada 0.001",
    /* Does it work? */
    "Every number here comes from the public notebook. Each model was tested on data it had not seen.": "Setiap angka di sini datang daripada notebook awam. Setiap model diuji pada data yang belum pernah dilihatnya.",
    "Money reaches animals that really wait": "Wang sampai kepada haiwan yang benar-benar menunggu", "Random": "Rawak", "Fewest photos": "Paling sedikit foto", "Oldest first": "Paling tua dahulu", "Logistic model": "Model logistik",
    "Share of funded animals that waited over 100 days, when the pool covers one in five. {0} past listings, with whole rescuers held out.": "Peratus haiwan dibiayai yang menunggu lebih 100 hari, apabila tabung menampung satu daripada lima. {0} iklan lepas, diuji pada penyelamat yang tidak digunakan untuk melatih model.",
    "A 1:1 match is enough": "Padanan 1:1 sudah memadai", "No match": "Tiada padanan", "Share of donors who gave, in a randomised trial. Any match beat none (p = {0}). The gap between 3:1 and 1:1 could be chance (p = {1}).": "Peratus penderma yang menderma dalam ujian rawak. Sebarang padanan lebih baik daripada tiada (p = {0}). Jurang antara 3:1 dan 1:1 mungkin kebetulan (p = {1}).",
    "Ask a fifth, reach most givers": "Hubungi satu perlima, capai kebanyakan penderma", "RFM score": "Skor RFM", "Most recent": "Paling terkini", "Share of all gifts found in the top fifth of the list. {0} donors, five-fold cross-validation.": "Peratus semua derma yang ditemui dalam satu perlima teratas senarai. {0} penderma, pengesahan silang lima lipatan.",
    "Try to cheat the pool": "Cuba tipu tabung ini", "Fake rescuers donate to their own fake animals to collect the match. This attack is synthetic. Switch rules off to see what each one does.": "Penyelamat palsu menderma kepada haiwan palsu mereka sendiri untuk mendapatkan padanan. Serangan ini hanya simulasi. Matikan peraturan untuk melihat kesan setiap satu.",
    "Fake rescuers:": "Penyelamat palsu:", "Bank accounts each:": "Akaun bank setiap seorang:", "RM50 matched per person a month": "Padanan RM50 seorang sebulan", "Match stops at the care goal": "Padanan berhenti pada sasaran penjagaan", "Block own listings, hold repeat devices": "Sekat iklan sendiri, tahan peranti berulang", "RM100 limit until a first invoice clears": "Had RM100 sehingga invois pertama disahkan",
    "of a RM5,000 pool gets reserved for fake animals.": "daripada tabung RM5,000 ditempah untuk haiwan palsu.", "Fake animals": "Haiwan palsu", "Real animals": "Haiwan sebenar", "Unused": "Tidak digunakan",
    "Reserved is not paid. A match is released only to a vet or supplier with an invoice. Without one, it goes back to the pool.": "Ditempah tidak bermakna dibayar. Padanan hanya dilepaskan kepada doktor haiwan atau pembekal yang ada invois. Tanpa invois, wang kembali ke tabung.",
    "What it costs to run": "Kos pengendalian", "Per 1,000 monthly users": "Setiap 1,000 pengguna sebulan", "Low": "Rendah", "Middle": "Tengah", "High": "Tinggi", "Gifts made": "Bilangan derma", "Public gifts": "Derma orang ramai", "Sponsor match": "Padanan penaja", "Payment fees": "Caj bayaran", "Hosting and domain": "Pengehosan dan domain", "Left for animals": "Baki untuk haiwan",
    "Planning ranges per 1,000 monthly users, not forecasts. All models run on the visitor's device, so there is no inference bill.": "Julat perancangan bagi setiap 1,000 pengguna sebulan, bukan ramalan. Semua model berjalan pada peranti pelawat, jadi tiada bil AI.",
    "Check the models yourself": "Semak sendiri model ini", "This runs 80 made-up cases through the browser models and compares them with the notebook's answers.": "Ini menjalankan 80 kes rekaan melalui model dalam pelayar dan membandingkannya dengan jawapan notebook.", "Run the self-test": "Jalankan ujian kendiri",
    "{0} of {1} cases differ.": "{0} daripada {1} kes berbeza.", "All {0} cases match the notebook, in {1} ms.": "Kesemua {0} kes sepadan dengan notebook, dalam {1} ms.",
    "What we do not claim": "Apa yang kami tidak dakwa", "The wait model does not know about medical urgency. It sets an order and a cap, and the rescuer decides.": "Model ini tidak tahu tentang kecemasan perubatan. Ia menetapkan susunan dan had, dan penyelamat yang membuat keputusan.",
    "The match and donor evidence comes from US donors answering paper mail in 2005. So the widget can": "Bukti padanan dan penderma datang daripada penderma di Amerika Syarikat yang menjawab surat pada 2005. Jadi widget ini boleh", "repeat the experiment": "mengulangi eksperimen itu", "on Malaysian visitors.": "dengan pelawat di Malaysia.",
    "Most matched gifts would probably have come without a match. The sponsor's own money is the main new money.": "Kebanyakan derma yang dipadankan mungkin tetap diterima tanpa padanan. Wang penaja sendiri ialah sumber baharu yang utama.",
    /* Team, bills, countries */
    "On past listings, plans sized by the model covered {0} of care days. One length for every animal covered {1}.": "Pada iklan lalu, rancangan yang ditentukan oleh model menampung {0} hari penjagaan. Tempoh yang sama untuk semua haiwan menampung {1}.",
    "Add RM1 to help run the site": "Tambah RM1 untuk membantu operasi laman",
    "The extra RM1 goes to the site, not the animal, and is not matched.": "RM1 tambahan itu untuk laman, bukan haiwan, dan tidak dipadankan.",
    "To run the site": "Untuk operasi laman",
    "Team up": "Pasukan",
    "Where matched money went": "Ke mana wang padanan disalurkan",
    "Every bill the pool has paid, newest first.": "Setiap bil yang dibayar oleh tabung, yang terkini di atas.",
    "Team up for one animal": "Bentuk pasukan untuk seekor haiwan",
    "Friends, a class or an office keep one animal fed until it finds a home. Weekly gifts build its wall, and the pool doubles them.": "Rakan, kelas atau pejabat menjaga seekor haiwan sehingga ia mendapat rumah. Derma mingguan membina temboknya, dan tabung menggandakannya.",
    "Your team": "Pasukan anda",
    "Team name": "Nama pasukan",
    "Friends in the team:": "Ahli pasukan:",
    "Copy an invitation": "Salin jemputan",
    "Demo: your friends' gifts are simulated, and about one friend in five misses a week.": "Demo: derma rakan anda hanyalah simulasi, dan kira-kira seorang daripada lima terlepas setiap minggu.",
    "a week from each friend": "seminggu daripada setiap ahli",
    "weeks, because {0} may wait about {1} days": "minggu, kerana {0} mungkin menunggu kira-kira {1} hari",
    "The plan still works if one friend in four stops.": "Rancangan ini masih berjaya jika seorang daripada empat ahli berhenti.",
    "Pick the next animal": "Pilih haiwan seterusnya",
    "Give this week's {0}": "Derma {0} minggu ini",
    "Start the team": "Mulakan pasukan",
    "{0} finds a home": "{0} mendapat rumah",
    "{0} found a home": "{0} sudah mendapat rumah",
    "Found a home": "Sudah mendapat rumah",
    "{0} is covered": "Kos {0} sudah ditampung",
    "{0}'s wall": "Tembok {0}",
    "{0} of {1} bricks laid": "{0} daripada {1} bata disusun",
    "care covered": "kos ditampung",
    "{0} {1} in a row": "{0} {1} berturut-turut",
    "week": "minggu",
    "weeks": "minggu",
    "you": "anda",
    "friends": "rakan",
    "Orange bricks came from earlier givers.": "Bata oren datang daripada penderma terdahulu.",
    "Our team": "Pasukan kami",
    "Week {0}: {1} of {2} gave {3}, and the pool added {4}.": "Minggu {0}: {1} daripada {2} ahli menderma {3}, dan tabung menambah {4}.",
    "Good news. {0} of unused match went back to the pool, and your team can pick the next animal.": "Berita baik. {0} padanan yang tidak digunakan kembali ke tabung, dan pasukan anda boleh memilih haiwan seterusnya.",
    "{0} is looking after {1} until it finds a home. Join with {2} a week, and a sponsor doubles it: {3}": "{0} sedang menjaga {1} sehingga ia mendapat rumah. Sertai dengan {2} seminggu, dan penaja menggandakannya: {3}",
    "Get a bill paid": "Bayar bil",
    "Matched money goes straight to the vet or supplier. Clean bills are paid at once, and only unusual ones wait for a person.": "Wang padanan dibayar terus kepada doktor haiwan atau pembekal. Bil yang jelas dibayar serta-merta, dan hanya bil luar biasa menunggu semakan petugas.",
    "The bill": "Bil",
    "For": "Untuk",
    "Food": "Makanan",
    "Vet treatment": "Rawatan doktor haiwan",
    "Paid to": "Dibayar kepada",
    "Someone not on the list": "Pihak yang tiada dalam senarai",
    "Amount, RM": "Jumlah, RM",
    "Invoice number": "Nombor invois",
    "Invoice date": "Tarikh invois",
    "Invoice": "Invois",
    "From the pool": "Daripada tabung",
    "Send the bill": "Hantar bil",
    "{0} is reserved for {1}": "{0} ditempah untuk {1}",
    "The page checks the payee, the date, the amount and whether the invoice was used before.": "Halaman ini menyemak penerima, tarikh, jumlah dan sama ada invois pernah digunakan.",
    "No matched money is waiting": "Tiada wang padanan yang menunggu",
    "Paid: {0} to {1}": "Dibayar: {0} kepada {1}",
    "The other {0} comes from {1}'s public gifts.": "Baki {0} datang daripada derma orang ramai untuk {1}.",
    "The pool covered the whole bill.": "Tabung menampung keseluruhan bil.",
    "It is now on the public list on the <a href=\"#give\">Give page</a>.": "Ia kini ada dalam senarai awam di <a href=\"#give\">halaman Derma</a>.",
    "The first invoice cleared, so the RM100 limit is lifted.": "Invois pertama telah disahkan, jadi had RM100 ditarik balik.",
    "Waiting for a person": "Menunggu semakan petugas",
    "Not paid": "Tidak dibayar",
    "Fill in the amount, the invoice number and the date.": "Isikan jumlah, nombor invois dan tarikh.",
    "This invoice number from this payee was already used.": "Nombor invois daripada penerima ini sudah digunakan.",
    "The invoice date is in the future.": "Tarikh invois ialah tarikh akan datang.",
    "No matched money is reserved for this animal yet.": "Belum ada wang padanan ditempah untuk haiwan ini.",
    "This payee is not verified yet, so a person checks it first.": "Penerima ini belum disahkan, jadi petugas menyemaknya dahulu.",
    "The invoice is more than 90 days old, so a person checks it first.": "Invois ini melebihi 90 hari, jadi petugas menyemaknya dahulu.",
    "The amount is above the usual range for this kind of care, so a person checks it first.": "Jumlah ini melebihi julat biasa untuk penjagaan jenis ini, jadi petugas menyemaknya dahulu.",
    "Your country": "Negara anda",
    "Currency": "Mata wang",
    "Care per day": "Penjagaan sehari",
    "Gift buttons": "Butang derma",
    "Changing the currency fills in example costs. Replace them with your own. The wait model learned from Malaysian listings, so retrain it on local ones when you can.": "Menukar mata wang mengisi kos contoh. Gantikannya dengan kos anda. Model belajar daripada iklan di Malaysia, jadi latih semula dengan iklan tempatan apabila boleh.",
    "Where the data comes from": "Sumber data",
    "Pet listings: PetFinder.my Adoption Prediction, credited to PetFinder.my. No listing or photo is shown or offered here, only the trained model.": "Iklan haiwan: PetFinder.my Adoption Prediction, kredit kepada PetFinder.my. Tiada iklan atau foto dipaparkan atau ditawarkan di sini, hanya model yang telah dilatih.",
    "Matching experiment: Karlan and List (2007), Harvard Dataverse, doi:10.7910/DVN/27853, public domain (CC0).": "Eksperimen padanan: Karlan dan List (2007), Harvard Dataverse, doi:10.7910/DVN/27853, domain awam (CC0).",
    "DuitNow QR or e-wallet": "DuitNow QR atau e-dompet",
    "Credit or debit card": "Kad kredit atau debit",
    "FPX online banking": "Perbankan dalam talian FPX",
    "Each person gets up to {0} matched a month.": "Setiap orang layak mendapat padanan sehingga {0} sebulan.",
    "Give {0} and {1} gets {2}": "Derma {0}, {1} terima {2}",
    /* Widget */
    "this animal": "haiwan ini", "Help care for {0}": "Bantu jaga {0}", "A sponsor": "Penaja", "{0} doubles small gifts while the pool lasts.": "{0} menggandakan derma kecil selagi tabung masih ada.",
    "Your gift pays for food and vet care while waiting for a home.": "Derma anda membayar makanan dan rawatan sementara menunggu rumah.", "{0} of {1} for care": "{0} daripada {1} untuk penjagaan", "Amount": "Jumlah", "Give {0}, {1} gets {2}": "Derma {0}, {1} terima {2}", "Give {0}": "Derma {0}",
    "About {0} {1} of care.": "Kira-kira {0} {1} penjagaan.", "Goal reached. Thank you!": "Sasaran tercapai. Terima kasih!", "Demo: payments are simulated.": "Demo: bayaran hanyalah simulasi.", "Thank you. {0} given and {1} matched.": "Terima kasih. {0} didermakan dan {1} dipadankan.", "Thank you. {0} given.": "Terima kasih. {0} didermakan.",
    /* Sample listing page */
    "Sample pet listing": "Contoh iklan haiwan", "Sample adoption site": "Contoh laman adopsi", "Mixed breed dog, 8 years, Petaling Jaya": "Anjing baka campuran, 8 tahun, Petaling Jaya",
    "Bruno still brings you his bowl. He lost his home when his owner moved, and he would like a quiet one with a garden.": "Bruno masih membawakan mangkuknya kepada anda. Dia hilang rumah apabila tuannya berpindah, dan dia mahukan rumah yang tenang dengan halaman.",
    "Size": "Saiz", "Adoption fee": "Yuran adopsi", "Free": "Percuma", "This page is made up. It shows how an adoption site could add Kawan with one script and one tag.": "Halaman ini rekaan. Ia menunjukkan cara laman adopsi boleh memasang Kawan dengan satu skrip dan satu tag.", "Back to Kawan": "Kembali ke Kawan"
  };
  const missing = new Set(), KEY = "kawan-lang";

  /* make(() => "ms") returns L. Use L`Give to ${name}` for templates and L(text) for ready-made sentences. */
  function make(lang) {
    const find = key => { if (lang() !== "ms") return key; if (!(key in MS)) missing.add(key); return MS[key] ?? key; };
    const L = (s, ...args) => find(typeof s === "string" ? s : s.reduce((a, part, i) => a + `{${i - 1}}` + part)).replace(/\{(\d+)\}/g, (_, i) => args[i]);
    /* A finished sentence from the engine, such as "Row 3 skipped: check name.", matched back to its pattern. */
    L.from = text => {
      if (lang() !== "ms" || text in MS) return L(text);
      for (const k in MS) if (/^[A-Z].*\{0\}.*\.$/.test(k)) {
        const m = text.match(new RegExp("^" + k.replace(/[.*+?^$()|[\]\\]/g, "\\$&").replace(/\{\d\}/g, "(.+)") + "$"));
        if (m) return MS[k].replace(/\{(\d)\}/g, (_, i) => m[+i + 1].split(", ").map(w => MS[w] ?? w).join(", "));
      }
      return L(text);
    };
    /* Collects the fixed text under el once. The function it returns rewrites that text in the current language. */
    L.page = el => {
      const jobs = [], words = s => s.trim().replace(/\s+/g, " "), real = s => /[a-z]{2}/i.test(s) && s !== "Kawan";
      const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      while (walk.nextNode()) { const n = walk.currentNode, v = n.data, k = words(v); if (real(k) && !n.parentNode.closest("script,style,[translate=no],[lang]:not(html)")) jobs.push(() => { n.data = v.match(/^\s*/)[0] + L(k) + v.match(/\s*$/)[0]; }); }
      el.querySelectorAll("[aria-label]").forEach(e => { const k = e.getAttribute("aria-label"); jobs.push(() => e.setAttribute("aria-label", L(k))); });
      return () => jobs.forEach(j => j());
    };
    return L;
  }
  /* The link decides first (?lang=ms), then the last choice, then the browser. */
  function choose() {
    let v = new URLSearchParams(location.search).get("lang");
    if (v !== "ms" && v !== "en") try { v = localStorage.getItem(KEY); } catch (e) {}
    return v === "ms" || v === "en" ? v : /^ms\b/i.test(navigator.language) ? "ms" : "en";
  }
  function remember(l) {
    try { localStorage.setItem(KEY, l); } catch (e) {}
    try { const u = new URL(location.href); if (u.searchParams.has("lang")) { u.searchParams.set("lang", l); history.replaceState(null, "", u); } } catch (e) {}
  }
  const api = { MS, make, choose, remember, missing };
  if (typeof module !== "undefined") module.exports = api; else root.KawanText = api;
})(typeof window !== "undefined" ? window : globalThis);
