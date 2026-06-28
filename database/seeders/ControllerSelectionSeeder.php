<?php

namespace Database\Seeders;

use App\Models\ControllerSelection;
use Illuminate\Database\Seeder;

class ControllerSelectionSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $selections = [
            [
                'group_name' => 'song_category',
                'key_name' => 'pujian',
                'value' => 'Pujian',
                'label' => 'Pujian Sukacita',
                'sort_order' => 1,
            ],
            [
                'group_name' => 'song_category',
                'key_name' => 'penyembahan',
                'value' => 'Penyembahan',
                'label' => 'Penyembahan Syahdu',
                'sort_order' => 2,
            ],
            [
                'group_name' => 'song_category',
                'key_name' => 'persembahan',
                'value' => 'Persembahan',
                'label' => 'Persembahan',
                'sort_order' => 3,
            ],
            [
                'group_name' => 'blog_category',
                'key_name' => 'renungan',
                'value' => 'Renungan',
                'label' => 'Renungan Harian',
                'sort_order' => 1,
            ],
            [
                'group_name' => 'blog_category',
                'key_name' => 'kegiatan',
                'value' => 'Kegiatan',
                'label' => 'Kegiatan BOLU',
                'sort_order' => 2,
            ],
            [
                'group_name' => 'gender',
                'key_name' => 'L',
                'value' => 'L',
                'label' => 'Laki-laki',
                'sort_order' => 1,
            ],
            [
                'group_name' => 'gender',
                'key_name' => 'P',
                'value' => 'P',
                'label' => 'Perempuan',
                'sort_order' => 2,
            ],
        ];

        foreach ($selections as $selection) {
            ControllerSelection::updateOrCreate(
                [
                    'group_name' => $selection['group_name'],
                    'key_name' => $selection['key_name'],
                ],
                $selection
            );
        }
    }
}
