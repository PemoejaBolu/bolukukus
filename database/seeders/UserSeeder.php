<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $developer = User::firstOrCreate(
            ['email' => 'developer@bolu.org'],
            [
                'name' => 'Developer BOLU',
                'password' => Hash::make('password'),
            ]
        );
        $developer->assignRole('developer');

        $admin = User::firstOrCreate(
            ['email' => 'admin@bolu.org'],
            [
                'name' => 'Admin BOLU',
                'password' => Hash::make('password'),
            ]
        );
        $admin->assignRole('admin');

        $devpemoeja = User::firstOrCreate(
            ['email' => 'devpemoeja@bolu.org'],
            [
                'name' => 'Apriano Adi Putra(Dev)',
                'password' => Hash::make('developer'),
            ]
        );
        $devpemoeja->assignRole('developer');

        $pemoeja = User::firstOrCreate(
            ['email' => 'pemoeja@bolu.org'],
            [
                'name' => 'Admin',
                'password' => Hash::make('password'),
            ]
        );
        $pemoeja->assignRole('admin');
    }
}
