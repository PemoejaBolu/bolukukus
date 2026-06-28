<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;

class SettingsController extends Controller
{
    public function index()
    {
        $user = request()->user();

        return Inertia::render('Admin/Settings', [
            'theme' => $user->theme_preference ?? 'system',
        ]);
    }

    public function updateProfile(Request $request)
    {
        $user = $request->user();

        $rules = [
            'name' => 'required|string|max:255',
            'theme_preference' => 'nullable|in:light,dark,system',
        ];

        if ($user->hasRole('developer')) {
            $rules['email'] = 'required|email|max:255|unique:users,email,' . $user->id;
        }

        $validated = $request->validate($rules);

        if ($user->hasRole('developer') && isset($validated['email'])) {
            if ($user->email !== $validated['email']) {
                $user->email_verified_at = null;
            }
            $user->email = $validated['email'];
        }

        $user->name = $validated['name'];
        $user->theme_preference = $validated['theme_preference'] ?? $user->theme_preference;
        $user->save();

        return redirect()->route('settings.index');
    }

    public function updatePassword(Request $request)
    {
        $user = $request->user();

        if (!$user->hasRole('developer')) {
            abort(403, 'Hanya developer yang dapat mengubah kata sandi.');
        }

        $validated = $request->validate([
            'current_password' => ['required', 'current_password'],
            'password' => ['required', 'confirmed', Password::defaults()],
        ]);

        $user->update([
            'password' => Hash::make($validated['password']),
        ]);

        return redirect()->route('settings.index');
    }

    public function updateTheme(Request $request)
    {
        $validated = $request->validate([
            'theme_preference' => 'required|in:light,dark,system',
        ]);

        $request->user()->update($validated);

        return response()->json(['success' => true]);
    }
}
