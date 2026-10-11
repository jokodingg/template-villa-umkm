import type { SiteConfig } from "./schema";

/**
 * Satu-satunya file yang diedit per klien.
 * Ganti foto di `public/images/`, lalu jalankan `npm run validate-config`.
 */
export const siteConfig = {
  brand: { name: "Arunika Villa" },

  theme: {
    primary: "#151515",
    accent: "#8c7a5b",
    background: "#ffffff",
    foreground: "#151515",
    fontHeading: "plus-jakarta-sans",
    fontBody: "inter",
    radius: "lg",
  },

  locale: "id-ID",
  currency: "IDR",

  nav: [
    { label: "Tentang", href: "#about" },
    { label: "Villa", href: "#rooms" },
    { label: "Galeri", href: "#gallery" },
    { label: "Lokasi", href: "#location" },
    { label: "Booking", href: "#booking" },
  ],

  hero: {
    title: ["Villa Tenang di", "Tepi Hutan Ubud"],
    subtitle:
      "Empat villa privat dengan kolam renang, sarapan setiap pagi, dan staf yang bisa dihubungi 24 jam lewat WhatsApp.",
    image: "/images/hero.jpg",
    ctaPrimary: { label: "Cek Tanggal & Booking", href: "#booking" },
    ctaSecondary: { label: "Lihat Pilihan Villa", href: "#rooms" },
    footnote: "Check-in 14.00 · Check-out 12.00",
  },

  stats: [
    { value: "12+", label: "Tahun menerima tamu" },
    { value: "3.200+", label: "Malam menginap tercatat" },
    { value: "4,9", label: "Rating rata-rata tamu" },
    { value: "15 mnt", label: "Ke pusat Ubud" },
  ],

  about: {
    heading: "Tentang Arunika",
    body: "Kami keluarga Bali yang membangun Arunika di lahan warisan seluas 40 are. Setiap villa menghadap lembah, jauh dari jalan raya, sehingga pagi hari yang terdengar hanya suara sungai dan burung.",
    partners: ["Traveloka", "Tiket.com", "Booking.com", "Airbnb"],
  },

  rooms: [
    {
      id: "deluxe-suite",
      name: "Deluxe Suite",
      description: "Kamar king bed dengan balkon menghadap kebun dan bathtub.",
      pricePerNight: 1250000,
      capacity: 2,
      images: ["/images/room-deluxe.jpg"],
      amenities: ["King bed", "Bathtub", "Balkon"],
    },
    {
      id: "garden-villa",
      name: "Garden Villa",
      description: "Villa satu lantai dengan teras taman dan daybed outdoor.",
      pricePerNight: 1650000,
      capacity: 3,
      images: ["/images/room-garden.jpg"],
      amenities: ["Teras taman", "Daybed", "Pantry"],
    },
    {
      id: "panorama-pool-villa",
      name: "Panorama Pool Villa",
      description: "Kolam renang pribadi dan jendela kaca penuh ke arah lembah.",
      pricePerNight: 2400000,
      capacity: 4,
      images: ["/images/room-ocean.jpg"],
      amenities: ["Kolam pribadi", "2 kamar", "Ruang tamu"],
    },
    {
      id: "family-loft",
      name: "Family Loft",
      description: "Dua lantai untuk keluarga, kamar anak terpisah di loft atas.",
      pricePerNight: 2100000,
      capacity: 5,
      images: ["/images/room-family.jpg"],
      amenities: ["2 lantai", "Extra bed", "Dapur kecil"],
    },
  ],

  amenities: [
    { icon: "WavesLadder", label: "Kolam renang" },
    { icon: "Coffee", label: "Sarapan setiap pagi" },
    { icon: "Wifi", label: "Wi-Fi 50 Mbps" },
    { icon: "Car", label: "Antar-jemput bandara" },
    { icon: "Flower2", label: "Pijat di villa" },
    { icon: "Sparkles", label: "Housekeeping harian" },
  ],

  gallery: {
    heading: "Sudut Favorit Para Tamu",
    body: "Foto asli dari villa kami. Tidak ada yang diedit selain pencahayaan.",
    items: [
      { src: "/images/gallery-1.jpg", alt: "Kolam renang utama dikelilingi pohon kelapa", caption: "Kolam Utama" },
      { src: "/images/gallery-2.jpg", alt: "Ruang keluarga dengan sofa putih dan dinding kayu", caption: "Ruang Keluarga" },
      { src: "/images/gallery-3.jpg", alt: "Dek kayu menghadap air saat pagi", caption: "Dek Pagi" },
      { src: "/images/gallery-4.jpg", alt: "Villa dengan kolam renang di depan ruang tamu kaca", caption: "Pool Villa" },
      { src: "/images/gallery-5.jpg", alt: "Kolam renang dengan lampu di malam hari", caption: "Kolam Malam" },
      { src: "/images/gallery-6.jpg", alt: "Ruang santai dengan tanaman dan dinding foto", caption: "Lounge" },
    ],
    moreHref: "https://instagram.com/",
  },

  testimonials: [
    {
      quote: "Kolamnya benar-benar privat dan sarapan diantar ke teras jam berapa pun kami minta.",
      author: "Rina & Adit",
      source: "Google Review",
    },
    {
      quote: "Anak-anak betah di Family Loft. Staf membantu pesan mobil ke Tegallalang tanpa markup.",
      author: "Keluarga Hartono",
      source: "Traveloka",
    },
    {
      quote: "Sunyi, bersih, dan admin WhatsApp membalas dalam beberapa menit, bahkan tengah malam.",
      author: "Daniel M.",
      source: "Booking.com",
    },
  ],

  location: {
    address: "Jl. Raya Sayan No. 18, Ubud, Gianyar, Bali 80571",
    mapsEmbedUrl: "https://www.google.com/maps?q=Sayan,+Ubud,+Bali&output=embed",
    nearby: [
      { place: "Pasar Seni Ubud", distance: "15 menit" },
      { place: "Campuhan Ridge Walk", distance: "10 menit" },
      { place: "Sawah Tegallalang", distance: "30 menit" },
      { place: "Bandara Ngurah Rai", distance: "75 menit" },
    ],
  },

  contact: {
    ownerEmail: "owner@example.com",
    whatsapp: "6281234567890",
    instagram: "https://instagram.com/",
    email: "halo@example.com",
  },

  booking: {
    fromEmail: "Arunika Villa <onboarding@resend.dev>",
    minNights: 1,
    timeZone: "Asia/Jakarta",
    maxGuestsNote: "Anak di bawah 5 tahun tidak dihitung.",
  },

  sections: ["hero", "about", "rooms", "amenities", "gallery", "testimonials", "location", "booking"],

  seo: {
    title: "Arunika Villa — Villa Privat di Ubud, Bali",
    description:
      "Villa privat dengan kolam renang di tepi hutan Ubud. Sarapan harian, antar-jemput bandara, booking langsung tanpa biaya platform.",
    ogImage: "/images/og.jpg",
  },

  copy: {
    nav: { menu: "Menu", close: "Tutup menu" },
    about: { partnersLabel: "Juga tersedia di" },
    rooms: {
      heading: "Pilihan Villa",
      perNight: "/ malam",
      guests: "tamu",
      bookCta: "Booking",
      prev: "Villa sebelumnya",
      next: "Villa berikutnya",
    },
    amenities: { heading: "Sudah Termasuk" },
    booking: {
      heading: "Request Booking",
      intro: "Isi form ini. Kami cek ketersediaan dan membalas lewat WhatsApp dalam 1 jam.",
      name: "Nama lengkap",
      email: "Email",
      phone: "Nomor WhatsApp",
      room: "Villa",
      roomPlaceholder: "Pilih villa",
      checkIn: "Check-in",
      checkOut: "Check-out",
      guests: "Jumlah tamu",
      notes: "Catatan (opsional)",
      estimate: "Estimasi total",
      estimateNote: "Harga final dikonfirmasi pemilik.",
      nights: "malam",
      submit: "Kirim Request",
      submitting: "Mengirim…",
      success: "Request terkirim",
      successNote: "Kode booking kamu ada di bawah. Ringkasan juga kami kirim ke email.",
      errorGeneric: "Request gagal dikirim. Coba lagi beberapa saat, atau hubungi kami langsung.",
      whatsappFallback: "Chat via WhatsApp",
    },
    validation: {
      name: "Isi nama lengkap (2–100 karakter).",
      email: "Format email tidak valid.",
      phone: "Nomor WhatsApp tidak valid. Contoh: 0812-3456-7890.",
      room: "Pilih villa.",
      date: "Pilih tanggal.",
      checkInPast: "Tanggal check-in sudah lewat.",
      minNights: "Check-out minimal {minNights} malam setelah check-in.",
      guests: "Jumlah tamu 1–{capacity} untuk villa ini.",
      notes: "Catatan maksimal 1000 karakter.",
    },
    email: {
      ownerSubject: "Request booking baru {code}: {room}",
      ownerIntro: "Ada request booking baru dari website. Cek ketersediaan lalu hubungi tamu.",
      guestSubject: "Request booking {code} sudah kami terima",
      guestIntro:
        "Halo {name}, terima kasih. Kami sedang cek ketersediaan dan akan menghubungi kamu lewat WhatsApp dalam 1 jam.",
      codeLabel: "Kode booking",
      chatGuest: "Chat tamu via WhatsApp",
      guestFooter: "Ada pertanyaan? Balas email ini atau chat kami di WhatsApp.",
    },
    gallery: { close: "Tutup", next: "Foto berikutnya", prev: "Foto sebelumnya", more: "Lihat Foto Lain" },
    testimonials: { heading: "Kata Tamu" },
    location: { heading: "Lokasi" },
    footer: { rights: "Hak cipta dilindungi.", contact: "Kontak", whatsapp: "Chat WhatsApp" },
  },
} satisfies SiteConfig;
