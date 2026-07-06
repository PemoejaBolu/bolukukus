<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Song;
use App\Models\DynamicField;
use Illuminate\Http\Request;
use Inertia\Inertia;

class SongsController extends Controller
{
    public function index(Request $request)
    {
        $query = Song::query();
        $tab = $request->get('tab', 'all');

        if ($tab === 'trash') {
            $query->onlyTrashed();
        }

        if ($search = $request->get('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                  ->orWhere('lyrics', 'like', "%{$search}%");
            });
        }

        if ($key = $request->get('key')) {
            $query->where('base_key', $key);
        }

        $songs = $query->orderBy('created_at', 'asc')->paginate(25)->withQueryString();

        $fieldConfigs = DynamicField::where('model_class', 'Song')
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->get();

        $keysList = ['A#', 'B', 'C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A'];

        return Inertia::render('Admin/Songs', [
            'songs' => $songs->items(),
            'startIndex' => $songs->firstItem() ?? 1,
            'fieldConfigs' => $fieldConfigs,
            'filters' => $request->only(['search', 'key', 'tab']),
            'keysList' => $keysList,
            'only_trash_count' => Song::onlyTrashed()->count(),
        ]);
    }

    public function store(Request $request)
    {
        $fields = DynamicField::where('model_class', 'Song')
            ->where('is_active', true)->orderBy('sort_order')->get();

        $fillable = (new Song)->getFillable();
        $data = [];
        $customFields = [];

        foreach ($fields as $field) {
            $value = $request->input($field->field_name);

            if ($field->field_type === 'boolean') {
                $value = filter_var($value, FILTER_VALIDATE_BOOLEAN);
            } elseif ($value === null || $value === '') {
                continue;
            }

            if (in_array($field->field_name, $fillable)) {
                $data[$field->field_name] = $value;
            } else {
                $customFields[$field->field_name] = $value;
            }
        }

        if (!empty($customFields)) {
            $data['custom_fields'] = $customFields;
        }

        Song::create($data);

        return redirect()->route('songs.index');
    }

    public function update(Request $request, Song $song)
    {
        $fields = DynamicField::where('model_class', 'Song')
            ->where('is_active', true)->orderBy('sort_order')->get();

        $fillable = (new Song)->getFillable();
        $data = [];
        $customFields = $song->custom_fields ?? [];

        foreach ($fields as $field) {
            if ($field->field_type === 'boolean') {
                $data[$field->field_name] = filter_var($request->input($field->field_name), FILTER_VALIDATE_BOOLEAN);
                unset($customFields[$field->field_name]);
            } elseif ($request->has($field->field_name)) {
                $value = $request->input($field->field_name);
                if (in_array($field->field_name, $fillable)) {
                    $data[$field->field_name] = $value;
                    unset($customFields[$field->field_name]);
                } else {
                    $customFields[$field->field_name] = $value;
                }
            }
        }

        if (!empty($customFields)) {
            $data['custom_fields'] = $customFields;
        }

        $song->update($data);

        return redirect()->route('songs.index');
    }

    public function destroy(Song $song)
    {
        $song->delete();
        return redirect()->route('songs.index');
    }

    public function restore($id)
    {
        $song = Song::onlyTrashed()->findOrFail($id);
        $song->restore();
        return redirect()->route('songs.index');
    }

    public function forceDelete($id)
    {
        $song = Song::onlyTrashed()->findOrFail($id);
        $song->forceDelete();
        return redirect()->route('songs.index');
    }
}
