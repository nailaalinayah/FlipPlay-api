<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class CreatorSeeder extends Seeder
{
    public function run(): void
    {
        User::updateOrCreate(
            ['email' => 'creator@flipplay.test'],
            [
                'name' => 'FlipPlay Creator',
                'password' => Hash::make('creator123'),
                'role' => 'creator',
            ]
        );
    }
}
