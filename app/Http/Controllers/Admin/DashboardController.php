<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Member;
use App\Models\Blog;
use App\Models\Song;
use App\Models\Jadwal;
use Illuminate\Http\Request;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function index()
    {
        $stats = [
            'total_members' => Member::where('is_active', true)->count(),
            'total_members_trash' => Member::onlyTrashed()->count(),
            'total_songs' => Song::where('is_published', true)->count(),
            'total_songs_trash' => Song::onlyTrashed()->count(),
            'total_blogs' => Blog::where('is_published', true)->count(),
            'total_blogs_trash' => Blog::onlyTrashed()->count(),
            'total_jadwals' => Jadwal::count(),
            'total_jadwals_trash' => Jadwal::onlyTrashed()->count(),
        ];

        $upcomingSchedules = Jadwal::where('tanggal', '>=', now()->subDay())
            ->orderBy('tanggal')
            ->limit(5)
            ->get()
            ->map(function ($jadwal) {
                return [
                    'id' => $jadwal->id,
                    'title' => $jadwal->custom_fields['title'] ?? 'Ibadah',
                    'event_date' => $jadwal->tanggal?->format('Y-m-d'),
                    'location' => $jadwal->custom_fields['location'] ?? $jadwal->tempat,
                    'mc' => $jadwal->custom_fields['mc'] ?? '',
                    'pf' => $jadwal->custom_fields['pf'] ?? '',
                    'status' => $jadwal->custom_fields['status'] ?? 'scheduled',
                ];
            });

        $allActiveMembers = Member::whereNotNull('role')
            ->whereNull('deleted_at')
            ->orderBy('role')
            ->orderBy('name')
            ->get(['id', 'name', 'role', 'photo']);

        $orgStructure = [
            'leader' => $allActiveMembers->where('role', 'Ketua')->values(),
            'vice_leader' => $allActiveMembers->where('role', 'Wakil Ketua')->values(),
            'secretary' => $allActiveMembers->filter(fn($m) => str_contains($m->role, 'Sekretaris'))->values(),
            'treasurer' => $allActiveMembers->filter(fn($m) => str_contains($m->role, 'Bendahara'))->values(),
            'departments' => $allActiveMembers->filter(fn($m) => str_contains($m->role, 'Sie'))->values(),
            'others' => $allActiveMembers->filter(fn($m) => !str_contains($m->role, 'Ketua') && !str_contains($m->role, 'Wakil') && !str_contains($m->role, 'Sekretaris') && !str_contains($m->role, 'Bendahara') && !str_contains($m->role, 'Sie'))->values(),
        ];

        return Inertia::render('Admin/Dashboard', [
            'stats' => $stats,
            'upcomingSchedules' => $upcomingSchedules,
            'orgStructure' => $orgStructure,
        ]);
    }
}
