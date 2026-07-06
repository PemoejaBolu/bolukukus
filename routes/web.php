<?php

use App\Http\Controllers\ProfileController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

use App\Http\Controllers\PublicController;
use App\Http\Controllers\Admin\OptionsController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\SettingsController;

Route::get('/', [PublicController::class, 'home'])->name('home');
Route::get('/blog', [PublicController::class, 'blogIndex'])->name('blog.index');
Route::get('/blog/{slug}', [PublicController::class, 'blogShow'])->name('blog.show');
Route::get('/song', [PublicController::class, 'songIndex'])->name('song.index');
Route::get('/song/{id}', [PublicController::class, 'songShow'])->name('song.show');

Route::get('/dashboard', function () {
    $user = request()->user();
    if ($user && ($user->hasRole('developer') || $user->hasRole('admin'))) {
        return redirect()->route('admin.dashboard');
    }
    $upcomingJadwal = \App\Models\Jadwal::with(['mc', 'pf'])
        ->where('tanggal', '>=', now()->toDateString())
        ->orderBy('tanggal', 'asc')
        ->first();
    $recentBlogs = \App\Models\Blog::where('is_published', true)
        ->with('author')
        ->orderBy('published_at', 'desc')
        ->limit(3)
        ->get();
    $recentSongs = \App\Models\Song::where('is_published', true)
        ->orderBy('created_at', 'desc')
        ->limit(4)
        ->get();
    return Inertia::render('Dashboard', [
        'upcomingJadwal' => $upcomingJadwal,
        'recentBlogs' => $recentBlogs,
        'recentSongs' => $recentSongs,
    ]);
})->middleware(['auth', 'verified'])->name('dashboard');

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

Route::middleware(['auth', 'verified'])->prefix('/admin')->group(function () {
    Route::get('/', [DashboardController::class, 'index'])->name('admin.dashboard');

    Route::prefix('crud/{model}')->group(function () {
        Route::get('/', [OptionsController::class, 'crudIndex'])->name('crud.index');
        Route::post('/', [OptionsController::class, 'crudStore'])->name('crud.store');
        Route::match(['post', 'patch'], '/{id}', [OptionsController::class, 'crudUpdate'])->name('crud.update');
        Route::delete('/{id}', [OptionsController::class, 'crudDestroy'])->name('crud.destroy');
        Route::post('/{id}/restore', [OptionsController::class, 'crudRestore'])->name('crud.restore');
        Route::delete('/{id}/force-delete', [OptionsController::class, 'crudForceDelete'])->name('crud.force-delete');

        Route::post('/import/parse', [OptionsController::class, 'importParse'])->name('crud.import.parse');
        Route::post('/import/save', [OptionsController::class, 'importSave'])->name('crud.import.save');
        Route::post('/import/ocr', [OptionsController::class, 'processOcr'])->name('crud.import.ocr');
    });

    Route::middleware('role:developer')->group(function () {
        Route::get('/options', [OptionsController::class, 'index'])->name('options.index');
        Route::post('/options', [OptionsController::class, 'store'])->name('options.store');
        Route::patch('/options/{id}', [OptionsController::class, 'update'])->name('options.update');
        Route::delete('/options/{id}', [OptionsController::class, 'destroy'])->name('options.destroy');
        Route::post('/options/ai-settings', [OptionsController::class, 'aiSettings'])->name('options.ai-settings');
        Route::post('/options/ai-extract', [OptionsController::class, 'aiExtract'])->name('options.ai-extract');
    });

    Route::get('/settings', [SettingsController::class, 'index'])->name('settings.index');
    Route::patch('/settings/profile', [SettingsController::class, 'updateProfile'])->name('settings.profile');
    Route::put('/settings/password', [SettingsController::class, 'updatePassword'])->name('settings.password');
    Route::post('/settings/theme', [SettingsController::class, 'updateTheme'])->name('settings.theme');
});

require __DIR__.'/auth.php';
