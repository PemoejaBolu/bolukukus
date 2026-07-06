<?php

namespace App\Http\Controllers;

use App\Models\Blog;
use App\Models\Member;
use App\Models\Song;
use App\Models\Jadwal;
use Illuminate\Http\Request;
use Inertia\Inertia;

class PublicController extends Controller
{
    public function home()
    {
        $latestBlogs = Blog::where('is_published', true)
            ->with('author')
            ->orderByRaw('COALESCE(published_at, created_at) desc')
            ->limit(3)
            ->get();

        $latestSongs = Song::select('songs.*')
            ->selectSub(function($q) {
                $q->from('songs as s')
                  ->whereNull('s.deleted_at')
                  ->whereColumn('s.id', '<=', 'songs.id')
                  ->selectRaw('count(*)');
            }, 'chrono_number')
            ->orderBy('created_at', 'desc')
            ->limit(5)
            ->get();

        $upcomingJadwal = Jadwal::with(['mc', 'pf'])
            ->where('tanggal', '>=', now()->toDateString())
            ->orderBy('tanggal', 'asc')
            ->first();

        $members = Member::whereNotNull('role')
            ->whereNull('deleted_at')
            ->orderBy('role')
            ->orderBy('name')
            ->get(['id', 'name', 'role', 'photo']);

        $orgStructure = [
            'leader' => $members->where('role', 'Ketua')->values(),
            'vice_leader' => $members->where('role', 'Wakil Ketua')->values(),
            'secretary' => $members->filter(fn($m) => str_contains($m->role, 'Sekretaris'))->values(),
            'treasurer' => $members->filter(fn($m) => str_contains($m->role, 'Bendahara'))->values(),
            'departments' => $members->filter(fn($m) => str_contains($m->role, 'Sie'))->values(),
            'others' => $members->filter(fn($m) => !str_contains($m->role, 'Ketua') && !str_contains($m->role, 'Wakil') && !str_contains($m->role, 'Sekretaris') && !str_contains($m->role, 'Bendahara') && !str_contains($m->role, 'Sie'))->values(),
        ];

        return Inertia::render('Welcome', [
            'latestBlogs' => $latestBlogs,
            'latestSongs' => $latestSongs,
            'upcomingJadwal' => $upcomingJadwal,
            'orgStructure' => $orgStructure,
        ]);
    }

    public function blogIndex(Request $request)
    {
        $query = Blog::where('is_published', true)->with('author');

        if ($request->filled('search')) {
            $search = $request->input('search');
            $query->where(function($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                  ->orWhere('content', 'like', "%{$search}%");
            });
        }

        if ($request->filled('category')) {
            $query->where('category', $request->input('category'));
        }

        $blogs = $query->orderBy('published_at', 'desc')->paginate(6)->withQueryString();

        // Get unique categories for filter
        $categories = Blog::where('is_published', true)
            ->whereNotNull('category')
            ->distinct()
            ->pluck('category');

        return Inertia::render('Blog/Index', [
            'blogs' => $blogs,
            'categories' => $categories,
            'filters' => $request->only(['search', 'category']),
        ]);
    }

    public function blogShow($slug)
    {
        $blog = Blog::where('slug', $slug)
            ->where('is_published', true)
            ->with('author')
            ->firstOrFail();

        return Inertia::render('Blog/Show', [
            'blog' => $blog,
        ]);
    }

    public function songIndex(Request $request)
    {
        $query = Song::select('songs.*')
            ->selectSub(function($q) {
                $q->from('songs as s')
                  ->whereNull('s.deleted_at')
                  ->whereColumn('s.id', '<=', 'songs.id')
                  ->selectRaw('count(*)');
            }, 'chrono_number');

        if ($request->filled('search')) {
            $search = $request->input('search');
            $query->where(function($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                  ->orWhere('number', 'like', "%{$search}%")
                  ->orWhere('lyrics', 'like', "%{$search}%");
            });
        }

        if ($request->filled('base_key')) {
            $query->where('base_key', $request->input('base_key'));
        }

        if ($request->filled('category')) {
            $query->where('category', $request->input('category'));
        }

        $songs = $query->orderBy('id', 'asc')->paginate(15)->withQueryString();

        $categories = Song::whereNotNull('category')
            ->distinct()
            ->pluck('category');

        return Inertia::render('Song/Index', [
            'songs' => $songs,
            'categories' => $categories,
            'filters' => $request->only(['search', 'base_key', 'category']),
        ]);
    }

    public function songShow($id)
    {
        $song = Song::select('songs.*')
            ->selectSub(function($q) {
                $q->from('songs as s')
                  ->whereNull('s.deleted_at')
                  ->whereColumn('s.id', '<=', 'songs.id')
                  ->selectRaw('count(*)');
            }, 'chrono_number')
            ->where('id', $id)
            ->firstOrFail();

        return Inertia::render('Song/Show', [
            'song' => $song,
        ]);
    }
}
