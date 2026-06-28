# Product Requirements Document (PRD)

# Bolu-Organisation Web Application

---

## 1. Ringkasan Proyek

**Nama Aplikasi:** Bolu-Organisation  
**Versi:** 1.1.0  
**Tanggal Dibuat:** Juni 2026  
**Status:** Approved Draft

### 1.1 Latar Belakang

**BOLU** adalah singkatan dari **Blok Tiga**, sebuah organisasi persekutuan yang berasal dari Gereja Gumulan. Organisasi ini merupakan wadah persekutuan bagi anggota-anggota dari blok tiga yang ingin saling berbagi, bertumbuh bersama dalam iman, dan mengelola kegiatan gereja.

Aplikasi web ini dibangun untuk mendukung kegiatan organisasi BOLU secara digital — mulai dari menampilkan konten publik (beranda, blog, dan lagu pujian) hingga mengelola data internal (anggota, jadwal, blog, lagu, dan role pengguna) bagi admin dan developer.

---

## 2. Tujuan Proyek

- Menyediakan platform digital untuk organisasi BOLU yang dapat diakses oleh semua orang (publik) tanpa perlu login.
- Memberikan panel manajemen khusus bagi **Developer** dan **Admin** untuk mengelola seluruh konten dan data organisasi.
- Developer email : developer@bolu.org ; password : password -> akses halaman tanpa batas.
- Admin email : admin@bolu.org ; password : password -> tidak bisa akses halaman controller options dan settings ubah email dan password, dan api AI.
- Memudahkan pengelolaan jadwal pelayanan (MC, PF, Tempat) secara terpusat.
- Menyediakan fitur database lagu pujian interaktif dengan chord yang dapat ditransposisi oleh jemaat secara dinamis.
- Mengurangi risiko kehilangan data secara tidak sengaja melalui fitur **Trash (Keranjang Sampah)** dengan retensi 1 minggu.
- Mendukung tampilan adaptif dengan mode terang dan gelap yang premium.

---

### 2.5 Kerangka Berpikir Aplikasi (Conceptual Framework)

Kerangka berpikir aplikasi Bolu-Organisation disusun berdasarkan empat pilar utama yang saling terintegrasi untuk mendukung kebutuhan publik (jemaat) dan pengelola (admin/developer):

```mermaid
graph TD
    %% Pilar Utama
    subgraph Identity ["Pondasi Identitas"]
        M[Members / Anggota]
    end

    subgraph Operations ["Pilar Operasional & Konten"]
        S[Songs / Lagu Pujian]
        B[Blogs / Renungan]
        J[Jadwal / Pelayanan]
    end

    subgraph AdminLayer ["Panel Admin (Filament v3)"]
        CS[Controller Selections]
        TR[Trash / Soft Deletes]
        RL[Roles & Permissions]
    end

    subgraph PublicLayer ["Halaman Publik (React + Inertia + shadcn)"]
        H[Beranda & Organisasi]
        SP[Daftar & Detail Lagu / Transpose]
        BP[Daftar & Detail Blog]
    end

    %% Hubungan Identitas & Operasional
    M -->|Melayani Sebagai MC/PF| J
    M -->|Kontributor/Penulis| B

    %% Hubungan Admin ke Publik
    AdminLayer -->|Mengonfigurasi & Mengelola| Operations
    Operations -->|Menyediakan Data Real-time| PublicLayer
    CS -->|Mengatur Pilihan Dropdown Dinamis| Operations
    TR -->|Mengamankan Data Terhapus 7 Hari| Operations
```

#### Deskripsi Alur Berpikir:

1. **Input & Konfigurasi (Admin Panel):** Developer dan Admin menginput data dasar (Members, Songs, Blogs, Jadwal). Struktur input seperti pilihan kategori, status, dan opsi dropdown diatur secara dinamis melalui **Controller Selections** agar fleksibel tanpa mengubah kode.
2. **Pengamanan Data (Trash/Soft Deletes):** Setiap data operasional yang dihapus tidak langsung hilang dari database, melainkan masuk ke **Trash (Soft Deletes)** selama 7 hari sebelum dihapus permanen oleh sistem scheduler Laravel secara otomatis.
3. **Pilar Operasional & Pelayanan:** Data yang dikelola mendukung aktivitas persekutuan: lagu untuk pujian, blog untuk renungan bersama, dan jadwal untuk penugasan ibadah mingguan.
4. **Output & Aksesibilitas (Public Layer):** Jemaat mengakses informasi persekutuan secara instan, membaca blog, melihat jadwal pelayanan, serta menggunakan utilitas interaktif seperti transposisi chord pada lagu pujian.

---

## 3. Tech Stack

| Layer                   | Teknologi                                         | Deskripsi                                                 |
| ----------------------- | ------------------------------------------------- | --------------------------------------------------------- |
| **Backend Framework**   | Laravel 12                                        | Engine utama dan penyedia API/Routing                     |
| **Frontend Framework**  | React (via Laravel + Inertia.js)                  | SPA (Single Page Application) responsif                   |
| **UI Library (Public)** | shadcn/ui (React)                                 | Komponen UI premium berbasis Tailwind CSS                 |
| **UI Admin Panel**      | Filament v3                                       | Panel admin CRUD instan & elegan                          |
| **Database**            | MySQL 8.0+                                        | Penyimpanan relasional terstruktur                        |
| **Auth**                | Laravel Breeze (Inertia + React starter kit)      | Sistem login & registrasi bawaan                          |
| **Role & Permission**   | Spatie Laravel Permission (terintegrasi Filament) | Otorisasi berbasis role (`developer`, `admin`, `default`) |
| **Styling (Public)**    | Tailwind CSS v4                                   | Framework utility-first untuk desain premium              |
| **Styling (Admin)**     | Filament UI (built-in)                            | Tema standar panel admin                                  |
| **Icons**               | Heroicons / Lucide React                          | Library icon vector modern                                |
| **Dark Mode**           | Filament built-in + Tailwind/shadcn dark mode     | Dukungan dark/light mode harmonis                         |
| **Build Tool**          | Vite                                              | Module bundler super cepat                                |

### 3.1 Laravel Starter Kits & Packages yang Digunakan

```bash
# Starter kit & packages utama
composer require laravel/breeze --dev         # Auth starter kit (React/Inertia)
composer require filament/filament            # Admin panel
composer require spatie/laravel-permission   # Role & permission management
composer require laravel/sanctum             # API token auth (opsional)
composer require maatwebsite/excel            # Auto imput file Excel

# Breeze install dengan stack Inertia + React
php artisan breeze:install react
```

---

### 3.2 Desain Sistem & Estetika Premium (Public UI/UX Guidelines)

Untuk menjamin kualitas visual yang memukau (_wow effect_) dan terasa premium, pengembangan frontend wajib mengikuti panduan estetika berikut:

1. **Skema Warna (Harmoni Mode Terang & Gelap):**
    - **Mode Terang (Light Mode):** Latar belakang menggunakan warna netral ultra-bersih seperti `zinc-50` / `slate-50`. Elemen card menggunakan putih murni (`#ffffff`) dengan border tipis 1px (`border-slate-100`). Aksen warna primer menggunakan **Indigo Premium** (`indigo-600`) atau **Violet** (`violet-600`).
    - **Mode Gelap (Dark Mode):** Latar belakang menggunakan warna abu-gelap solid seperti `zinc-950` / `slate-950` (hindari hitam pekat murni). Aksen card menggunakan `zinc-900` dengan border `zinc-800`.
2. **Tipografi Modern:**
    - Menggunakan Google Fonts **Outfit** untuk Heading utama (`h1`, `h2`, `h3`) untuk kesan modern dan elegan.
    - Menggunakan Google Fonts **Inter** untuk body text guna menjamin keterbacaan tinggi di berbagai resolusi layar.
3. **Komponen & Layout (shadcn/ui):**
    - Semua elemen interaktif seperti tombol, input field, modal dialog, dropdown, dan sheet menu menggunakan pustaka komponen **shadcn/ui** untuk tampilan konsisten dan aksesibilitas tinggi.
    - Layout beranda menggunakan efek _glassmorphism_ (`backdrop-blur`) pada Navbar yang melayang (_floating navbar_).
4. **Animasi & Transisi Mikro (Micro-interactions):**
    - Efek transisi halus (`transition-all duration-300 ease-in-out`) diterapkan pada semua state hover (misal: tombol membesar 1-2%, card bergeser ke atas sedikit dengan bayangan lembut).
    - Penggunaan animasi fade-in saat halaman atau konten pertama kali dimuat menggunakan Framer Motion atau utility class Tailwind.
5. **Kebijakan Tanpa Placeholder Kasar:**
    - Jika gambar tidak tersedia atau sedang dimuat, gunakan skeleton loading beranimasi pulsa (`animate-pulse`) atau visual grafis SVG bertema rohani/komunitas yang indah.

---

## 4. Arsitektur Aplikasi

```
Bolu-Organisation/
├── Public Layer (Tanpa Login — React + shadcn/ui)
│   ├── /                  → Halaman Home (Beranda & Struktur Organisasi)
│   ├── /blog              → Daftar Blog
│   ├── /blog/{slug}       → Detail Blog
│   └── /song              → Daftar & Detail Lagu (Fitur Transpose Chord)
├── Admin Layer (Wajib Login — Developer / Admin — Filament Panel)
|    └── /admin             → Filament Admin Panel
|        ├── Dashboard
|        ├── Members
|        ├── Songs
|        ├── Blogs
|        ├── Jadwals (MC, PF, Tempat)
|        ├── Trash (Manajemen Soft Deletes)
└── Developer Layer (Wajib Login — Developer / Developer — Filament Panel)
    └── /developer             → Filament Developer Panel
        ├── Dashboard
        ├── Members
        ├── Songs
        ├── Blogs
        ├── Jadwals (MC, PF, Tempat)
        ├── Roles & Permissions (Developer Only)
        ├── Controller Selections (Opsi Dinamis Dashboard, Member, Blog, dll.)
        ├── Trash (Manajemen Soft Deletes)
        └── Settings (Profile, Mode, Logout)
```

---

## 5. Role & Permission

### 5.1 Daftar Role

| Role        | Deskripsi                                                                                                  |
| ----------- | ---------------------------------------------------------------------------------------------------------- |
| `developer` | Akses penuh ke seluruh sistem, termasuk manajemen role, settings, dan database DDL/DML                     |
| `admin`     | Akses operasional untuk mengelola konten (members, songs, blogs, jadwal, controller selections, dan trash) |
| `default`   | Role dasar jemaat terdaftar (pengguna terdaftar biasa, belum punya akses admin panel)                      |

### 5.2 Matriks Permission

| Fitur / Halaman                      | Developer | Admin | Default | Publik |
| ------------------------------------ | --------- | ----- | ------- | ------ |
| Lihat Home / Blog / Song / Transpose | ✅        | ✅    | ✅      | ✅     |
| Filament Dashboard                   | ✅        | ✅    | ❌      | ❌     |
| CRUD Members (Soft Delete)           | ✅        | ✅    | ❌      | ❌     |
| CRUD Songs (Soft Delete)             | ✅        | ✅    | ❌      | ❌     |
| CRUD Blogs (Soft Delete)             | ✅        | ✅    | ❌      | ❌     |
| CRUD Jadwals (Soft Delete)           | ✅        | ✅    | ❌      | ❌     |
| Manage Roles & Permissions           | ✅        | ❌    | ❌      | ❌     |
| Controller Selections                | ✅        | ✅    | ❌      | ❌     |
| Trash (Restore / Force Delete)       | ✅        | ✅    | ❌      | ❌     |
| Settings (Profile & Mode)            | ✅        | ✅    | ❌      | ❌     |

---

## 6. Halaman Publik (Tanpa Login)

### 6.1 Halaman Home (`/`)

**Tujuan:** Menyambut pengunjung, memperkenalkan organisasi BOLU (Blok Tiga), dan menampilkan bagan kepengurusan organisasi.

**Komponen:**

- **Navbar** — Floating glassmorphic navbar dengan Logo "BOLU", navigasi (Home, Blog, Song), tombol Login/Dashboard.
- **Hero Section** — Judul besar dengan gradien teks premium, deskripsi singkat BOLU Gereja Gumulan, tombol CTA utama ("Lihat Jadwal Pelayanan").
- **About Section** — Penjelasan singkat nilai-nilai persekutuan Blok Tiga.
- **Struktur Organisasi (Bagan Kepengurusan)** — Tepat di bawah About Section, menampilkan diagram visual kepengurusan BOLU yang responsif menggunakan Mermaid Diagram / komponen visual card berjenjang:

```mermaid
graph TD
    %% Styling Node
    classDef leader fill:#4f46e5,stroke:#312e81,stroke-width:2px,color:#fff,font-weight:bold;
    classDef coleader fill:#7c3aed,stroke:#4c1d95,stroke-width:2px,color:#fff,font-weight:bold;
    classDef staff fill:#0d9488,stroke:#115e59,stroke-width:2px,color:#fff;
    classDef dept fill:#0284c7,stroke:#075985,stroke-width:2px,color:#fff;

    %% Struktur Organisasi
    Ketua["Ketua BOLU"]:::leader
    Wakil["Wakil Ketua"]:::coleader

    Sek1["Sekretaris 1"]:::staff
    Sek2["Sekretaris 2"]:::staff

    Bend1["Bendahara 1"]:::staff
    Bend2["Bendahara 2"]:::staff

    Sie1["Sie Persekutuan 1<br>(Ibadah & Liturgi)"]:::dept
    Sie2["Sie Persekutuan 2<br>(Humas, Sosial & Diakonia)"]:::dept
    Sie3["Sie Persekutuan 3<br>(Peralatan, Sound System & Dok)"]:::dept
    Sie4["Sie Persekutuan 4<br>(Minat, Bakat & Pemuda)"]:::dept

    %% Relasi Alur
    Ketua --> Wakil
    Wakil --> Sek1
    Wakil --> Sek2
    Wakil --> Bend1
    Wakil --> Bend2
    Wakil --> Sie1
    Wakil --> Sie2
    Wakil --> Sie3
    Wakil --> Sie4
```

- **Latest Blog Section** — Grid 3 artikel/renungan terbaru.
- **Latest Songs Section** — 3-5 lagu pujian yang baru saja ditambahkan.
- **Footer** — Informasi kontak Gereja Gumulan Blok Tiga, copyright, dan link sosial media.

---

### 6.2 Halaman Blog (`/blog` & `/blog/{slug}`)

**Tujuan:** Menyediakan wadah renungan rohani dan dokumentasi kegiatan BOLU.

**Daftar Blog (`/blog`):**

- Tampilan kartu (card) grid modern dengan thumbnail gambar yang di-load dengan efek blur-up/shimmer.
- Search bar instan dan filter berdasarkan kategori artikel.
- Pagination interaktif.

**Detail Blog (`/blog/{slug}`):**

- Heading besar dengan metadata lengkap (tanggal rilis, estimasi waktu baca, penulis/admin).
- Layout konten dengan tipografi pro (menggunakan Tailwind Typography plugin / `.prose` class) agar konten HTML dari rich text editor Filament tampil rapi dan nyaman dibaca.

---

### 6.3 Halaman Song (`/song`)

**Tujuan:** Menyediakan lirik lagu pujian beserta chord musik interaktif untuk latihan dan ibadah.

**Daftar Lagu (`/song`):**

- Daftar tabel/list lagu dengan nomor seri lagu (misal: "KJ 10", "PKJ 20", atau "Pop 01") dan judul lagu.
- Search bar untuk pencarian cepat berdasarkan judul, nomor lagu, atau penggalan lirik.
- Opsi filter berdasarkan nada dasar asli (`base_key`).

**Detail Lagu (`/song/{id}`):**

- **Fitur Dinamis Transpose Chord:**
    - Menampilkan lirik lagu dengan tag chord (misalnya `[C]`, `[G]`, `[Am]` di atas teks lirik).
    - Menyediakan kontrol UI berupa tombol **"-" (Transpose Down)** dan **"+" (Transpose Up)** serta penunjuk nada dasar aktif.
    - Saat ditekan, sistem frontend (React) akan melakukan kalkulasi semitone transposisi secara real-time pada string lirik tanpa reload halaman, mengubah semua chord berdasarkan skala kromatik: **A#, B, C, C#, D, D#, E, F, F#, G, G#, A**.
    - Opsi reset untuk kembali ke nada dasar asli (`base_key`) lagu.

---

## 7. Halaman Admin — Filament Panel (`/admin`)

### 7.1 Akses & Autentikasi

- Login terpadu menggunakan alamat email ber-role `developer` atau `admin`.
- Divalidasi melalui middleware autentikasi Filament.

```php
// app/Providers/Filament/AdminPanelProvider.php
->authMiddleware([
    Authenticate::class,
])
```

---

### 7.2 Dashboard

- Widget statistik ringkas: jumlah anggota aktif, total lagu, jumlah artikel terbit, jadwal terdekat.
- Agenda kalender atau list jadwal pelayanan mingguan mendatang (petugas MC, Pemimpin Firman, dan Lokasi).
- Pintasan cepat (Quick Actions) untuk menambahkan jadwal atau menulis blog baru.

---

### 7.3 Resource: Members

**Model:** `Member` (Mendukung Soft Deletes)

| Field        | Tipe                 | Keterangan                   |
| ------------ | -------------------- | ---------------------------- |
| `id`         | BIGINT UNSIGNED      | Primary key (Auto Increment) |
| `name`       | string               | Nama lengkap anggota         |
| `email`      | string (nullable)    | Email anggota                |
| `phone`      | string (nullable)    | No. telepon                  |
| `address`    | text (nullable)      | Alamat tinggal               |
| `gender`     | enum (L/P)           | Jenis kelamin                |
| `birthdate`  | date (nullable)      | Tanggal lahir                |
| `joined_at`  | date                 | Tanggal bergabung            |
| `is_active`  | boolean              | Status keaktifan anggota     |
| `photo`      | string (nullable)    | Path file foto anggota       |
| `deleted_at` | timestamp (nullable) | Kolom Trash (Soft Deletes)   |
| `timestamps` | —                    | created_at, updated_at       |

---

### 7.4 Resource: Songs

**Model:** `Song` (Mendukung Soft Deletes)

> [!NOTE]
> Sesuai kebutuhan pembaruan, kolom **author** dan **source** telah dihapus dari tabel lagu. Sebagai gantinya, nada dasar lagu disimpan dalam kolom **base_key** untuk keperluan pengoperasian transposisi chord.

| Field          | Tipe                 | Keterangan                                                                        |
| -------------- | -------------------- | --------------------------------------------------------------------------------- |
| `id`           | BIGINT UNSIGNED      | Primary key (Auto Increment)                                                      |
| `number`       | string (nullable)    | Nomor katalog lagu (e.g. "KJ 001", "NKB 010")                                     |
| `title`        | string               | Judul lagu pujian                                                                 |
| `lyrics`       | longText             | Lirik lengkap beserta tag chord (Format markup: e.g. `[G] Sungguh ku [C] bangga`) |
| `base_key`     | enum                 | Nada dasar awal: `A#`, `B`, `C`, `C#`, `D`, `D#`, `E`, `F`, `F#`, `G`, `G#`, `A`  |
| `category`     | string (nullable)    | Kategori/tema ibadah (e.g. "Pujian", "Penyembahan", "Persembahan")                |
| `is_published` | boolean              | Status publikasi lirik                                                            |
| `deleted_at`   | timestamp (nullable) | Kolom Trash (Soft Deletes)                                                        |
| `timestamps`   | —                    | created_at, updated_at                                                            |

---

### 7.5 Resource: Blogs

**Model:** `Blog` (Mendukung Soft Deletes)

| Field          | Tipe                 | Keterangan                                |
| -------------- | -------------------- | ----------------------------------------- |
| `id`           | BIGINT UNSIGNED      | Primary key                               |
| `title`        | string               | Judul artikel / renungan                  |
| `slug`         | string (unique)      | URL slug unik                             |
| `content`      | longText             | Konten artikel (format HTML / rich text)  |
| `thumbnail`    | string (nullable)    | Gambar cover utama                        |
| `author_id`    | FK → users.id        | ID penulis (admin/developer yang menulis) |
| `category`     | string (nullable)    | Kategori blog                             |
| `is_published` | boolean              | Status tayang artikel                     |
| `published_at` | datetime (nullable)  | Tanggal artikel ditayangkan               |
| `deleted_at`   | timestamp (nullable) | Kolom Trash (Soft Deletes)                |
| `timestamps`   | —                    | created_at, updated_at                    |

---

### 7.6 Resource: Jadwals

**Model:** `Jadwal` (Mendukung Soft Deletes)

| Field        | Tipe                       | Keterangan                                                    |
| ------------ | -------------------------- | ------------------------------------------------------------- |
| `id`         | BIGINT UNSIGNED            | Primary key                                                   |
| `tanggal`    | date                       | Tanggal pelaksanaan ibadah                                    |
| `mc_id`      | FK → members.id (nullable) | Anggota bertugas sebagai MC                                   |
| `pf_id`      | FK → members.id (nullable) | Anggota bertugas sebagai Pemimpin Firman (PF)                 |
| `tempat`     | string                     | Tempat ibadah (Nama rumah anggota / Gedung Gereja)            |
| `keterangan` | text (nullable)            | Catatan tambahan (misal: "Ibadah Padang" / "Dresscode Batik") |
| `deleted_at` | timestamp (nullable)       | Kolom Trash (Soft Deletes)                                    |
| `timestamps` | —                          | created_at, updated_at                                        |

---

### 7.7 Resource: Roles (Developer Only)

- Otorisasi Filament menggunakan Spatie Permission.
- Layar khusus bagi Developer untuk mendefinisikan permission dan mengelompokkannya ke dalam role (developer, admin, default).

---

### 7.8 Controller Selections

**Model:** `ControllerSelection`

> [!NOTE]
> **Fungsi Utama:** Bagian ini berfungsi untuk mengatur seluruh opsi pilihan dinamis yang muncul di berbagai halaman panel admin (Dashboard, Member, Blog, Lagu, dll.) dan halaman publik.
> Contoh: Opsi dropdown kategori blog, opsi jenis buku lagu, opsi pembagian wilayah, dll. diatur di sini tanpa perlu mengubah kode program Laravel.

| Field        | Tipe            | Keterangan                                                      |
| ------------ | --------------- | --------------------------------------------------------------- |
| `id`         | BIGINT UNSIGNED | Primary key                                                     |
| `group_name` | string          | Kategori opsi (e.g. "blog_category", "song_category", "gender") |
| `key_name`   | string          | Kode kunci sistem (e.g. "ibadah_mingguan", "L", "P")            |
| `value`      | string          | Nilai teknis yang disimpan di database                          |
| `label`      | string          | Label teks yang ditampilkan di UI user                          |
| `sort_order` | int             | Urutan kemunculan di dropdown                                   |
| `is_active`  | boolean         | Status aktif/tidaknya opsi pilihan                              |
| `timestamps` | —               | created_at, updated_at                                          |

---

### 7.10 Resource: Trash & Mekanisme Retensi 1 Minggu (Baru)

Untuk melindungi data penting dari ketidaksengajaan terhapus, aplikasi mengadopsi mekanisme **Trash (Keranjang Sampah)** berbasis **Soft Deletes**:

1. **Prinsip Kerja:**
    - Ketika Admin menekan tombol "Hapus" pada Resource Members, Songs, Blogs, atau Jadwals, data tidak akan dihapus permanen dari MySQL. Laravel hanya akan mengisi kolom `deleted_at` dengan timestamp saat ini.
    - Data yang memiliki nilai `deleted_at` tidak akan muncul dalam query normal di halaman publik maupun panel utama Filament.
2. **Filament Trash Filter / Tab:**
    - Admin panel menyediakan filter/tab khusus "Trash" di setiap resource, di mana Admin/Developer dapat melihat berkas yang terhapus sementara.
    - Admin dapat melakukan **Restore** (mengembalikan data menjadi aktif) atau **Force Delete** (menghapus permanen saat itu juga).
3. **Mekanisme Otomatisasi Hapus Permanen (Auto-Pruning 1 Minggu):**
    - Laravel Model dilengkapi dengan trait `Pruning` untuk mengidentifikasi baris data yang telah berada di tempat sampah selama lebih dari 7 hari.
    - Scheduler Laravel akan dikonfigurasi untuk menjalankan perintah `model:prune` setiap hari pada pukul 00:00 WIB guna membersihkan data kedaluwarsa secara permanen.

```php
// Representasi logic pruning pada Eloquent Model (e.g. Member.php)
use Illuminate\Database\Eloquent\Pruning;
use Illuminate\Database\Eloquent\SoftDeletes;

class Member extends Model {
    use SoftDeletes, Pruning;

    public function prunable(): Builder
    {
        // Data di tempat sampah yang sudah lebih dari 1 minggu (7 hari)
        return static::where('deleted_at', '<=', now()->subWeek());
    }
}
```

---

## 8. Konfigurasi Database MySQL

### 8.1 Versi & Konfigurasi yang Direkomendasikan

| Setting            | Nilai                   |
| ------------------ | ----------------------- |
| **Engine**         | MySQL 8.0+              |
| **Character Set**  | `utf8mb4`               |
| **Collation**      | `utf8mb4_unicode_ci`    |
| **Storage Engine** | InnoDB                  |
| **Timezone**       | `Asia/Jakarta` (+07:00) |

### 8.2 Konfigurasi `.env`

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=bolu_
DB_USERNAME=root
DB_PASSWORD=
DB_CHARSET=utf8mb4
DB_COLLATION=utf8mb4_unicode_ci
```

---

## 9. Struktur Database — Skema MySQL Lengkap

### 9.1 ERD (Entity Relationship Diagram)

```
┌──────────────────┐        ┌────────────────────────────┐
│      users       │        │   model_has_roles (spatie) │
│──────────────────│        │────────────────────────────│
│ id (PK)          │◄───────│ model_id (FK → users.id)   │
│ member_id (FK)───┼──┐     │ model_type                  │
│ name             │  │     │ role_id (FK → roles.id)     │
│ email (UNIQUE)   │  │     └─────────────┬──────────────┘
│ password         │  │                   │
│ remember_token   │  │           ┌───────▼──────────┐
│ timestamps       │  │           │      roles       │
└──────────────────┘  │           │──────────────────│
                      │           │ id (PK)          │
         ┌────────────┘           │ name             │
         ▼                        │ guard_name       │
┌──────────────────┐              │ timestamps       │
│     members      │              └──────────────────┘
│──────────────────│
│ id (PK)          │◄──────────┐
│ name             │           │
│ email            │           │ mc_id / pf_id (FK)
│ phone            │           │
│ address (TEXT)   │           │
│ gender (ENUM)    │           │
│ birthdate        │           │
│ joined_at        │           │
│ is_active        │           │
│ photo            │           │
│ deleted_at       │           │
│ timestamps       │           │
└──────────────────┘           │
                               │
┌──────────────────┐           │
│     jadwals      │           │
│──────────────────│           │
│ id (PK)          │           │
│ tanggal (DATE)   │           │
│ mc_id (FK)  ─────┼───────────┤
│ pf_id (FK)  ─────┼───────────┘
│ tempat           │
│ keterangan (TEXT)│
│ deleted_at       │
│ timestamps       │
└──────────────────┘

┌──────────────────┐        ┌────────────────────────────────────┐
│      blogs       │        │       controller_selections         │
│──────────────────│        │────────────────────────────────────│
│ id (PK)          │        │ id (PK)                            │
│ title            │        │ group_name                         │
│ slug (UNIQUE)    │        │ key_name                           │
│ content (LONGTEXT│        │ value                              │
│ thumbnail        │        │ label                              │
│ author_id (FK)   │        │ sort_order (INT)                   │
│ category         │        │ is_active (TINYINT)                │
│ is_published     │        │ timestamps                         │
│ deleted_at       │        └────────────────────────────────────┘
│ published_at     │
│ timestamps       │
└──────────────────┘

┌──────────────────────┐
│        songs         │
│──────────────────────│
│ id (PK)              │
│ number               │
│ title                │
│ lyrics (LONGTEXT)    │
│ base_key (ENUM)      │
│ category             │
│ is_published         │
│ deleted_at           │
│ timestamps           │
└──────────────────────┘
```

---

### 9.2 DDL MySQL — Skema Lengkap

```sql
-- ============================================================
-- DATABASE: bolu_organisation
-- ENGINE: InnoDB | CHARSET: utf8mb4 | COLLATION: utf8mb4_unicode_ci
-- ============================================================

CREATE DATABASE IF NOT EXISTS bolu_organisation
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE bolu_organisation;

-- ------------------------------------------------------------
-- Tabel: members
-- Anggota organisasi BOLU
-- ------------------------------------------------------------
CREATE TABLE members (
  id          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  name        VARCHAR(255)    NOT NULL                COMMENT 'Nama lengkap anggota',
  email       VARCHAR(255)    NULL DEFAULT NULL       COMMENT 'Email anggota (opsional)',
  phone       VARCHAR(20)     NULL DEFAULT NULL       COMMENT 'Nomor telepon',
  address     TEXT            NULL DEFAULT NULL       COMMENT 'Alamat lengkap',
  gender      ENUM('L','P')   NOT NULL                COMMENT 'L = Laki-laki, P = Perempuan',
  birthdate   DATE            NULL DEFAULT NULL       COMMENT 'Tanggal lahir',
  joined_at   DATE            NOT NULL                COMMENT 'Tanggal bergabung',
  is_active   TINYINT(1)      NOT NULL DEFAULT 1      COMMENT '1 = Aktif, 0 = Non-aktif',
  photo       VARCHAR(255)    NULL DEFAULT NULL       COMMENT 'Path foto profil',
  deleted_at  TIMESTAMP       NULL DEFAULT NULL       COMMENT 'Kolom Soft Delete (Trash)',
  created_at  TIMESTAMP       NULL DEFAULT NULL,
  updated_at  TIMESTAMP       NULL DEFAULT NULL,
  PRIMARY KEY (id),
  KEY members_name_index (name),
  KEY members_is_active_index (is_active),
  KEY members_deleted_at_index (deleted_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Daftar anggota organisasi BOLU';

-- ------------------------------------------------------------
-- Tabel: users
-- Pengguna dengan akses login panel admin
-- ------------------------------------------------------------
CREATE TABLE users (
  id                 BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  member_id          BIGINT UNSIGNED NULL DEFAULT NULL       COMMENT 'Relasi opsional ke profil anggota fisik',
  name               VARCHAR(255)    NOT NULL,
  email              VARCHAR(255)    NOT NULL,
  email_verified_at  TIMESTAMP       NULL DEFAULT NULL,
  password           VARCHAR(255)    NOT NULL,
  theme_preference   ENUM('light','dark','system') NOT NULL DEFAULT 'system',
  avatar             VARCHAR(255)    NULL DEFAULT NULL,
  remember_token     VARCHAR(100)    NULL DEFAULT NULL,
  created_at         TIMESTAMP       NULL DEFAULT NULL,
  updated_at         TIMESTAMP       NULL DEFAULT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY users_email_unique (email),
  CONSTRAINT fk_users_member_id
    FOREIGN KEY (member_id) REFERENCES members (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- Tabel: password_reset_tokens (Laravel default)
-- ------------------------------------------------------------
CREATE TABLE password_reset_tokens (
  email       VARCHAR(255) NOT NULL,
  token       VARCHAR(255) NOT NULL,
  created_at  TIMESTAMP    NULL DEFAULT NULL,
  PRIMARY KEY (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- Tabel: sessions (Laravel session driver = database)
-- ------------------------------------------------------------
CREATE TABLE sessions (
  id             VARCHAR(255)    NOT NULL,
  user_id        BIGINT UNSIGNED NULL DEFAULT NULL,
  ip_address     VARCHAR(45)     NULL DEFAULT NULL,
  user_agent     TEXT            NULL,
  payload        LONGTEXT        NOT NULL,
  last_activity  INT             NOT NULL,
  PRIMARY KEY (id),
  KEY sessions_user_id_index (user_id),
  KEY sessions_last_activity_index (last_activity)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- Tabel: roles (Spatie Laravel Permission)
-- ------------------------------------------------------------
CREATE TABLE roles (
  id          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  name        VARCHAR(255)    NOT NULL,
  guard_name  VARCHAR(255)    NOT NULL,
  created_at  TIMESTAMP       NULL DEFAULT NULL,
  updated_at  TIMESTAMP       NULL DEFAULT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY roles_name_guard_name_unique (name, guard_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- Tabel: permissions (Spatie Laravel Permission)
-- ------------------------------------------------------------
CREATE TABLE permissions (
  id          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  name        VARCHAR(255)    NOT NULL,
  guard_name  VARCHAR(255)    NOT NULL,
  created_at  TIMESTAMP       NULL DEFAULT NULL,
  updated_at  TIMESTAMP       NULL DEFAULT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY permissions_name_guard_name_unique (name, guard_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- Tabel: model_has_roles (Spatie — assign role ke user)
-- ------------------------------------------------------------
CREATE TABLE model_has_roles (
  role_id     BIGINT UNSIGNED NOT NULL,
  model_type  VARCHAR(255)    NOT NULL,
  model_id    BIGINT UNSIGNED NOT NULL,
  PRIMARY KEY (role_id, model_id, model_type),
  KEY model_has_roles_model_id_model_type_index (model_id, model_type),
  CONSTRAINT fk_model_has_roles_role_id
    FOREIGN KEY (role_id) REFERENCES roles (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- Tabel: role_has_permissions (Spatie)
-- ------------------------------------------------------------
CREATE TABLE role_has_permissions (
  permission_id  BIGINT UNSIGNED NOT NULL,
  role_id        BIGINT UNSIGNED NOT NULL,
  PRIMARY KEY (permission_id, role_id),
  CONSTRAINT fk_rhp_permission_id
    FOREIGN KEY (permission_id) REFERENCES permissions (id) ON DELETE CASCADE,
  CONSTRAINT fk_rhp_role_id
    FOREIGN KEY (role_id) REFERENCES roles (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- Tabel: songs
-- Kumpulan lagu pujian (author & source telah dihilangkan)
-- ------------------------------------------------------------
CREATE TABLE songs (
  id            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  number        VARCHAR(20)     NULL DEFAULT NULL   COMMENT 'Nomor lagu (e.g. KJ 123)',
  title         VARCHAR(255)    NOT NULL            COMMENT 'Judul lagu',
  lyrics        LONGTEXT        NOT NULL            COMMENT 'Lirik lagu lengkap + Tag Chord',
  base_key      ENUM('A#','B','C','C#','D','D#','E','F','F#','G','G#','A') NOT NULL COMMENT 'Kunci nada dasar',
  category      VARCHAR(100)    NULL DEFAULT NULL   COMMENT 'Kategori / tema lagu',
  is_published  TINYINT(1)      NOT NULL DEFAULT 0  COMMENT '1 = Tampil publik, 0 = Draft',
  deleted_at    TIMESTAMP       NULL DEFAULT NULL   COMMENT 'Kolom Soft Delete (Trash)',
  created_at    TIMESTAMP       NULL DEFAULT NULL,
  updated_at    TIMESTAMP       NULL DEFAULT NULL,
  PRIMARY KEY (id),
  KEY songs_title_index (title),
  KEY songs_is_published_index (is_published),
  KEY songs_category_index (category),
  KEY songs_deleted_at_index (deleted_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Koleksi lagu pujian BOLU';

-- ------------------------------------------------------------
-- Tabel: blogs
-- Artikel dan renungan
-- ------------------------------------------------------------
CREATE TABLE blogs (
  id            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  title         VARCHAR(255)    NOT NULL                  COMMENT 'Judul artikel',
  slug          VARCHAR(255)    NOT NULL                  COMMENT 'URL slug unik',
  content       LONGTEXT        NOT NULL                  COMMENT 'Isi artikel (HTML/rich text)',
  thumbnail     VARCHAR(255)    NULL DEFAULT NULL         COMMENT 'Path gambar thumbnail',
  author_id     BIGINT UNSIGNED NOT NULL                  COMMENT 'FK ke tabel users',
  category      VARCHAR(100)    NULL DEFAULT NULL         COMMENT 'Kategori artikel',
  is_published  TINYINT(1)      NOT NULL DEFAULT 0        COMMENT '1 = Published, 0 = Draft',
  published_at  TIMESTAMP       NULL DEFAULT NULL         COMMENT 'Waktu dipublikasikan',
  deleted_at    TIMESTAMP       NULL DEFAULT NULL         COMMENT 'Kolom Soft Delete (Trash)',
  created_at    TIMESTAMP       NULL DEFAULT NULL,
  updated_at    TIMESTAMP       NULL DEFAULT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY blogs_slug_unique (slug),
  KEY blogs_author_id_index (author_id),
  KEY blogs_is_published_index (is_published),
  KEY blogs_published_at_index (published_at),
  KEY blogs_deleted_at_index (deleted_at),
  CONSTRAINT fk_blogs_author_id
    FOREIGN KEY (author_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Artikel dan renungan dari organisasi BOLU';

-- ------------------------------------------------------------
-- Tabel: jadwals
-- Jadwal pelayanan mingguan (MC, PF, Tempat)
-- ------------------------------------------------------------
CREATE TABLE jadwals (
  id           BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  tanggal      DATE            NOT NULL             COMMENT 'Tanggal pelayanan',
  mc_id        BIGINT UNSIGNED NULL DEFAULT NULL    COMMENT 'FK anggota sebagai MC',
  pf_id        BIGINT UNSIGNED NULL DEFAULT NULL    COMMENT 'FK anggota sebagai Pemimpin Firman',
  tempat       VARCHAR(255)    NOT NULL             COMMENT 'Lokasi / tempat pelayanan',
  keterangan   TEXT            NULL DEFAULT NULL    COMMENT 'Catatan tambahan',
  deleted_at   TIMESTAMP       NULL DEFAULT NULL    COMMENT 'Kolom Soft Delete (Trash)',
  created_at   TIMESTAMP       NULL DEFAULT NULL,
  updated_at   TIMESTAMP       NULL DEFAULT NULL,
  PRIMARY KEY (id),
  KEY jadwals_tanggal_index (tanggal),
  KEY jadwals_mc_id_index (mc_id),
  KEY jadwals_pf_id_index (pf_id),
  KEY jadwals_deleted_at_index (deleted_at),
  CONSTRAINT fk_jadwals_mc_id
    FOREIGN KEY (mc_id) REFERENCES members (id) ON DELETE SET NULL,
  CONSTRAINT fk_jadwals_pf_id
    FOREIGN KEY (pf_id) REFERENCES members (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Jadwal pelayanan mingguan BOLU';

-- ------------------------------------------------------------
-- Tabel: controller_selections
-- Konfigurasi pilihan dinamis sistem
-- ------------------------------------------------------------
CREATE TABLE controller_selections (
  id          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  group_name  VARCHAR(100)    NOT NULL             COMMENT 'Kelompok (e.g. blog_category)',
  key_name    VARCHAR(100)    NOT NULL             COMMENT 'Kunci pilihan',
  value       VARCHAR(255)    NOT NULL             COMMENT 'Nilai tersimpan',
  label       VARCHAR(255)    NOT NULL             COMMENT 'Label tampilan UI',
  sort_order  INT             NOT NULL DEFAULT 0   COMMENT 'Urutan tampil',
  is_active   TINYINT(1)      NOT NULL DEFAULT 1   COMMENT '1 = Aktif, 0 = Nonaktif',
  created_at  TIMESTAMP       NULL DEFAULT NULL,
  updated_at  TIMESTAMP       NULL DEFAULT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY cs_group_key_unique (group_name, key_name),
  KEY cs_group_name_index (group_name),
  KEY cs_sort_order_index (sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Konfigurasi pilihan dinamis untuk controller';

-- ------------------------------------------------------------
-- Tabel: cache & cache_locks (Laravel default)
-- ------------------------------------------------------------
CREATE TABLE cache (
  `key`        VARCHAR(255) NOT NULL,
  value        MEDIUMTEXT   NOT NULL,
  expiration   INT          NOT NULL,
  PRIMARY KEY (`key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE cache_locks (
  `key`        VARCHAR(255) NOT NULL,
  owner        VARCHAR(255) NOT NULL,
  expiration   INT          NOT NULL,
  PRIMARY KEY (`key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- Tabel: jobs (Laravel Queue)
-- ------------------------------------------------------------
CREATE TABLE jobs (
  id            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  queue         VARCHAR(255)    NOT NULL,
  payload       LONGTEXT        NOT NULL,
  attempts      TINYINT UNSIGNED NOT NULL,
  reserved_at   INT UNSIGNED    NULL DEFAULT NULL,
  available_at  INT UNSIGNED    NOT NULL,
  created_at    INT UNSIGNED    NOT NULL,
  PRIMARY KEY (id),
  KEY jobs_queue_index (queue)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

---

## 10. Struktur Folder Laravel (Ringkas)

```
app/
├── Filament/
│   ├── Resources/
│   │   ├── MemberResource.php            → Mengaktifkan Soft Deletes
│   │   ├── BlogResource.php              → Mengaktifkan Soft Deletes
│   │   ├── SongResource.php              → Mengaktifkan Soft Deletes & Dropdown Chord
│   │   ├── JadwalResource.php            → Mengaktifkan Soft Deletes
│   │   └── ControllerSelectionResource.php
│   └── Pages/
│       ├── Dashboard.php
│       └── Settings.php
├── Http/
│   └── Controllers/
│       ├── HomeController.php            → Mengambil data kepengurusan & blog
│       ├── BlogController.php
│       └── SongController.php
├── Models/
│   ├── User.php                          → Relasi ke Member
│   ├── Member.php                        → Trait SoftDeletes & Pruning (1 Minggu)
│   ├── Blog.php                          → Trait SoftDeletes & Pruning (1 Minggu)
│   ├── Song.php                          → Trait SoftDeletes & Pruning (1 Minggu)
│   ├── Jadwal.php                        → Trait SoftDeletes & Pruning (1 Minggu)
│   └── ControllerSelection.php
resources/
├── js/
│   ├── Pages/
│   │   ├── Home.jsx                      → Menampilkan diagram visual kepengurusan
│   │   ├── Blog/
│   │   │   ├── Index.jsx
│   │   │   └── Show.jsx
│   │   └── Song/
│   │       ├── Index.jsx
│   │       └── Show.jsx                  → Komponen Interaktif Transpose Chord
│   ├── Components/
│   │   ├── Navbar.jsx
│   │   ├── Footer.jsx
│   │   ├── ui/                           → Komponen shadcn/ui
│   │   │   ├── button.jsx
│   │   │   ├── select.jsx
│   │   │   ├── dialog.jsx
│   │   │   └── ...
│   │   ├── HeroSection.jsx
│   │   ├── BlogCard.jsx
│   │   └── SongCard.jsx
│   └── Layouts/
│       └── PublicLayout.jsx
routes/
├── web.php         → Public & Auth routes, task scheduling registration
└── console.php     → Konfigurasi schedule model:prune harian
```

---

## 11. Alur Autentikasi & State Transitions

### 11.1 Alur Log Masuk (Login Flow)

```
[Pengunjung] → akses /        → Halaman Publik (tanpa login)
[Pengunjung] → akses /blog    → Halaman Blog (tanpa login)
[Pengunjung] → akses /song    → Halaman Lagu (tanpa login)

[Pengunjung] → klik Login     → /login (Laravel Breeze)
                                    ↓
                               Cek role user
                                    ↓
                    ┌─────────────────────────────┐
                    │  developer / admin role?     │
                    └─────────────────────────────┘
                          ✅ Ya → redirect ke /admin
                          ❌ Tidak → redirect ke / (publik)
```

### 11.2 State Transition: Siklus Data & Pembersihan Trash

```
[Data Dibuat (Draft)] ──► [Diterbitkan (Published)]
                                │
                        (Tombol Hapus Ditekan)
                                │
                                ▼
                       [Masuk Trash (Soft Delete)]
                                │
             ┌──────────────────┴──────────────────┐
             │ (Dalam 7 Hari)                      │ (Setelah 7 Hari)
             ▼                                     ▼
      [Klik Restore]                     [Scheduler Model:Prune]
             │                                     │
             ▼                                     ▼
[Kembali ke Status Awal]                  [Hapus Permanen]
```

---

## 12. Instalasi & Setup (Dev Guide)

```bash
# 1. Clone & Install dependencies
composer install
npm install

# 2. Copy .env dan generate key
cp .env.example .env
php artisan key:generate

# 3. Buat database MySQL
mysql -u root -p -e "
  CREATE DATABASE IF NOT EXISTS bolu_organisation
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
"

# 4. Konfigurasi .env — isi variabel DB_* sesuai lokal Anda

# 5. Install Breeze (React/Inertia stack)
composer require laravel/breeze --dev
php artisan breeze:install react

# 6. Install & Setup shadcn/ui di React project
npx shadcn-ui@latest init
# (Pilih opsi React, Default style, Slate/Zinc neutral, Tailwind v4 kompatibilitas)

# Tambahkan komponen dasar shadcn yang diperlukan:
npx shadcn-ui@latest add button select dialog dropdown-menu

# 7. Install Filament
composer require filament/filament:"^3.0" -W
php artisan filament:install --panels

# 8. Install Spatie Permission
composer require spatie/laravel-permission
php artisan vendor:publish --provider="Spatie\Permission\PermissionServiceProvider"

# 9. Jalankan semua migrasi (buat tabel di MySQL)
php artisan migrate

# 10. Seed default roles, user awal, dan opsi Controller Selections
php artisan db:seed --class=RoleSeeder
php artisan db:seed --class=UserSeeder
php artisan db:seed --class=ControllerSelectionSeeder

# 11. Jalankan dev server
npm run dev
php artisan serve
```

---

## 13. Seeder Default

```php
// RoleSeeder — buat 3 role utama
Role::create(['name' => 'developer']);
Role::create(['name' => 'admin']);
Role::create(['name' => 'default']);

// UserSeeder — buat user developer default
$user = User::create([
    'name'     => 'Developer BOLU',
    'email'    => 'developer@bolu.org',
    'password' => bcrypt('password'),
]);
$user->assignRole('developer');

// ControllerSelectionSeeder - Kategori Dropdown Default
ControllerSelection::create([
    'group_name' => 'song_category',
    'key_name' => 'pujian',
    'value' => 'Pujian',
    'label' => 'Pujian Sukacita',
    'sort_order' => 1
]);
```

---

## 14. Checklist Pengembangan

### Phase 1 — Setup, Auth & Shadcn

- [ ] Install Laravel 12 & Setup Database MySQL
- [ ] Install & konfigurasi Laravel Breeze (React/Inertia)
- [ ] Inisialisasi **shadcn/ui** di frontend React (`npx shadcn-ui init`)
- [ ] Install & konfigurasi Filament v3
- [ ] Install Spatie Laravel Permission & setup middleware otorisasi admin
- [ ] Setup role: developer, admin, default

### Phase 2 — Database & Soft Deletes (Trash)

- [ ] Buat file migrasi database lengkap dengan relasi `member_id` pada `users`
- [ ] Tambahkan kolom `deleted_at` ke tabel `members`, `songs`, `blogs`, `jadwals`
- [ ] Daftarkan trait `SoftDeletes` dan `Pruning` di model-model terkait
- [ ] Definisikan fungsi `prunable()` dengan retensi `now()->subWeek()`
- [ ] Konfigurasi scheduling `model:prune` harian di `routes/console.php`

### Phase 3 — Halaman Publik (React + shadcn/ui)

- [ ] PublicLayout premium (glassmorphic Navbar, Footer)
- [ ] Halaman Home (dengan diagram kepengurusan organisasi BOLU berbasis Mermaid)
- [ ] Halaman Blog (Grid, Search, Kategori, Detail Artikel)
- [ ] Halaman Song (Index) & Detail Song dengan **Fitur Dinamis Transpose Chord**
- [ ] Dukungan responsive & dark mode untuk semua halaman publik

### Phase 4 — Filament Admin Resources & Trash Panel

- [ ] Member Resource (CRUD + opsi aktifkan/nonaktifkan + integrasi Soft Deletes)
- [ ] Blog Resource (CRUD + Rich Text Editor + Soft Deletes)
- [ ] Song Resource (CRUD + Dropdown Kunci Nada dasar A# s/d A + Soft Deletes)
- [ ] Jadwal Resource (CRUD + Soft Deletes)
- [ ] Controller Selection Resource (Manajer opsi dropdown dinamis)
- [ ] Aktivasi menu/filter Trash di Filament untuk melakukan restore/force delete data

### Phase 5 — Testing & Polish

- [ ] Feature tests (Autentikasi, Transposisi Chord, Auto-Pruning Trash)
- [ ] Verifikasi performa query database (Indeks pada `deleted_at`, `is_published`)
- [ ] Deploy ke environment hosting / staging

---

## 15. Catatan Tambahan

- **Bahasa Antarmuka:** Bahasa Indonesia
- **Zona Waktu:** Asia/Jakarta (WIB)
- **Lokasi Layanan:** Gereja Gumulan, Blok Tiga
- **Pembersihan File Fisik (Foto/Thumbnail):** Ketika data di-force delete secara permanen dari database, sistem hook Eloquent (`deleting` event) harus menghapus file foto profil atau thumbnail terkait dari `storage/app/public` untuk menghemat disk space.

---

_Dokumen ini diperbarui pada Juni 2026 untuk mencakup seluruh revisi kepengurusan, fitur transpose chord lagu, dan sistem Trash (Soft Deletes 1 minggu)._
