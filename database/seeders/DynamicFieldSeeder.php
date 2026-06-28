<?php

namespace Database\Seeders;

use App\Models\DynamicField;
use Illuminate\Database\Seeder;

class DynamicFieldSeeder extends Seeder
{
    public function run(): void
    {
        $defaults = [
            'Member' => [
                ['field_name' => 'name', 'field_type' => 'short_text', 'label' => 'Nama Lengkap', 'placeholder' => 'Masukkan nama lengkap', 'is_required' => true, 'sort_order' => 1],
                ['field_name' => 'email', 'field_type' => 'email', 'label' => 'Email', 'placeholder' => 'anggota@example.com', 'is_required' => false, 'sort_order' => 2],
                ['field_name' => 'phone', 'field_type' => 'short_text', 'label' => 'No. Telepon', 'placeholder' => '0812-3456-7890', 'is_required' => false, 'sort_order' => 3],
                ['field_name' => 'address', 'field_type' => 'long_text', 'label' => 'Alamat', 'placeholder' => 'Alamat lengkap', 'is_required' => false, 'sort_order' => 4],
                ['field_name' => 'gender', 'field_type' => 'select', 'label' => 'Jenis Kelamin', 'is_required' => true, 'select_options' => ['L', 'P'], 'sort_order' => 5],
                ['field_name' => 'role', 'field_type' => 'select', 'label' => 'Role Pelayanan', 'is_required' => false, 'select_options' => ['Pemusik', 'Penyanyi', 'Multimedia', 'Soundman', 'Jemaat'], 'sort_order' => 6, 'default_value' => 'Jemaat'],
                ['field_name' => 'birthdate', 'field_type' => 'date', 'label' => 'Tanggal Lahir', 'is_required' => false, 'sort_order' => 7],
                ['field_name' => 'joined_at', 'field_type' => 'date', 'label' => 'Tanggal Bergabung', 'is_required' => true, 'sort_order' => 8, 'default_value' => date('Y-m-d')],
                ['field_name' => 'is_active', 'field_type' => 'boolean', 'label' => 'Anggota Aktif', 'is_required' => false, 'sort_order' => 9, 'default_value' => '1'],
                ['field_name' => 'photo', 'field_type' => 'image', 'label' => 'Foto Profil', 'is_required' => false, 'sort_order' => 10],
            ],
            'Blog' => [
                ['field_name' => 'title', 'field_type' => 'short_text', 'label' => 'Judul Artikel', 'placeholder' => 'Masukkan judul artikel', 'is_required' => true, 'sort_order' => 1],
                ['field_name' => 'slug', 'field_type' => 'short_text', 'label' => 'URL Slug', 'placeholder' => 'judul-artikel', 'is_required' => false, 'sort_order' => 2],
                ['field_name' => 'content', 'field_type' => 'long_text', 'label' => 'Konten Artikel', 'placeholder' => 'Tulis konten artikel di sini...', 'is_required' => true, 'sort_order' => 3],
                ['field_name' => 'thumbnail', 'field_type' => 'image', 'label' => 'Gambar Thumbnail', 'is_required' => false, 'sort_order' => 4],
                ['field_name' => 'category', 'field_type' => 'select', 'label' => 'Kategori', 'is_required' => false, 'select_options' => ['Renungan', 'Kegiatan', 'Pengumuman', 'Kesaksian'], 'sort_order' => 5],
                ['field_name' => 'is_published', 'field_type' => 'boolean', 'label' => 'Terbitkan Sekarang', 'is_required' => false, 'sort_order' => 6, 'default_value' => '0'],
                ['field_name' => 'published_at', 'field_type' => 'datetime', 'label' => 'Waktu Publikasi', 'is_required' => false, 'sort_order' => 7],
            ],
            'Song' => [
                ['field_name' => 'number', 'field_type' => 'short_text', 'label' => 'Nomor Lagu', 'placeholder' => 'KJ 001', 'is_required' => false, 'sort_order' => 1],
                ['field_name' => 'title', 'field_type' => 'short_text', 'label' => 'Judul Lagu', 'placeholder' => 'Masukkan judul lagu', 'is_required' => true, 'sort_order' => 2],
                ['field_name' => 'lyrics', 'field_type' => 'long_text', 'label' => 'Lirik + Chord', 'placeholder' => '[G] Sungguh ku [C] bangga...', 'is_required' => true, 'sort_order' => 3],
                ['field_name' => 'base_key', 'field_type' => 'select', 'label' => 'Nada Dasar', 'is_required' => true, 'select_options' => ['A#', 'B', 'C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A'], 'sort_order' => 4],
                ['field_name' => 'category', 'field_type' => 'select', 'label' => 'Kategori', 'is_required' => false, 'select_options' => ['Pujian', 'Penyembahan', 'Persembahan', 'Saat Teduh'], 'sort_order' => 5],
                ['field_name' => 'is_published', 'field_type' => 'boolean', 'label' => 'Tampilkan di Publik', 'is_required' => false, 'sort_order' => 6, 'default_value' => '0'],
            ],
            'Jadwal' => [
                ['field_name' => 'event_date', 'field_type' => 'datetime', 'label' => 'Tanggal & Waktu', 'placeholder' => '', 'is_required' => true, 'sort_order' => 1],
                ['field_name' => 'title', 'field_type' => 'short_text', 'label' => 'Nama Acara', 'placeholder' => 'Ibadah Minggu Pagi', 'is_required' => true, 'sort_order' => 2],
                ['field_name' => 'description', 'field_type' => 'long_text', 'label' => 'Deskripsi', 'placeholder' => 'Deskripsi acara...', 'is_required' => false, 'sort_order' => 3],
                ['field_name' => 'location', 'field_type' => 'short_text', 'label' => 'Lokasi', 'placeholder' => 'Nama tempat / alamat', 'is_required' => true, 'sort_order' => 4],
                ['field_name' => 'location_phone', 'field_type' => 'short_text', 'label' => 'Kontak Lokasi', 'placeholder' => 'No. telepon tempat', 'is_required' => false, 'sort_order' => 5],
                ['field_name' => 'mc', 'field_type' => 'short_text', 'label' => 'MC (Pemandu)', 'placeholder' => 'Nama MC', 'is_required' => false, 'sort_order' => 6],
                ['field_name' => 'mc_phone', 'field_type' => 'short_text', 'label' => 'Kontak MC', 'placeholder' => 'No. telepon MC', 'is_required' => false, 'sort_order' => 7],
                ['field_name' => 'pf', 'field_type' => 'short_text', 'label' => 'PF (Pemimpin Firman)', 'placeholder' => 'Nama PF', 'is_required' => false, 'sort_order' => 8],
                ['field_name' => 'pf_phone', 'field_type' => 'short_text', 'label' => 'Kontak PF', 'placeholder' => 'No. telepon PF', 'is_required' => false, 'sort_order' => 9],
                ['field_name' => 'status', 'field_type' => 'select', 'label' => 'Status', 'is_required' => false, 'select_options' => ['scheduled', 'completed', 'cancelled'], 'sort_order' => 10, 'default_value' => 'scheduled'],
            ],
        ];

        foreach ($defaults as $modelClass => $fields) {
            foreach ($fields as $field) {
                DynamicField::firstOrCreate(
                    [
                        'model_class' => $modelClass,
                        'field_name' => $field['field_name'],
                    ],
                    $field
                );
            }
        }
    }
}
