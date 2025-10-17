<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class TasksSeeder extends Seeder
{
    public function run(): void
    {
        $tasks = [
            [
                'title' => 'Daily Login',
                'description' => 'Login to your account daily to earn rewards',
                'type' => 'daily',
                'reward_amount' => 1.00,
                'target_value' => 1,
                'action_type' => 'login',
                'is_active' => true,
                'created_at' => now(),
                'updated_at' => now()
            ],
            [
                'title' => 'Complete Profile',
                'description' => 'Update your profile information',
                'type' => 'one_time',
                'reward_amount' => 5.00,
                'target_value' => 1,
                'action_type' => 'profile',
                'is_active' => true,
                'created_at' => now(),
                'updated_at' => now()
            ],
            [
                'title' => 'First Payment',
                'description' => 'Make your first payment transaction',
                'type' => 'one_time',
                'reward_amount' => 10.00,
                'target_value' => 1,
                'action_type' => 'payment',
                'is_active' => true,
                'created_at' => now(),
                'updated_at' => now()
            ],
            [
                'title' => 'Spin the Wheel',
                'description' => 'Try your luck with the spin wheel',
                'type' => 'daily',
                'reward_amount' => 2.00,
                'target_value' => 1,
                'action_type' => 'spin',
                'is_active' => true,
                'created_at' => now(),
                'updated_at' => now()
            ],
            [
                'title' => 'Recharge Account',
                'description' => 'Add funds to your account',
                'type' => 'weekly',
                'reward_amount' => 15.00,
                'target_value' => 1,
                'action_type' => 'recharge',
                'is_active' => true,
                'created_at' => now(),
                'updated_at' => now()
            ],
            [
                'title' => 'Invite Friends',
                'description' => 'Refer 3 friends to join the platform',
                'type' => 'weekly',
                'reward_amount' => 25.00,
                'target_value' => 3,
                'action_type' => 'referral',
                'is_active' => true,
                'created_at' => now(),
                'updated_at' => now()
            ]
        ];

        DB::table('tasks')->insert($tasks);
    }
}