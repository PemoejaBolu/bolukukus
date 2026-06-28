<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Jadwal;
use App\Models\Member;
use App\Models\DynamicField;
use Illuminate\Http\Request;
use Inertia\Inertia;

class JadwalsController extends Controller
{
    public function index(Request $request)
    {
        $query = Jadwal::query();
        $tab = $request->get('tab', 'all');

        if ($tab === 'trash') {
            $query->onlyTrashed();
        }

        if ($search = $request->get('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('tempat', 'like', "%{$search}%")
                  ->orWhere('keterangan', 'like', "%{$search}%");
            });
        }

        $jadwals = $query->orderBy('tanggal', 'desc')->paginate(25)->withQueryString();

        // Filter by status (stored in custom_fields)
        if ($status = $request->get('status')) {
            $jadwals->setCollection($jadwals->getCollection()->filter(function ($j) use ($status) {
                $custom = $j->custom_fields ?? [];
                return ($custom['status'] ?? 'scheduled') === $status;
            }));
        }

        $fieldConfigs = DynamicField::where('model_class', 'Jadwal')
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->get();

        $membersList = Member::where('is_active', true)->get(['id', 'name', 'phone']);

        // Normalize jadwal data: expose dynamic field names from DB columns
        $items = $jadwals->items();
        $memberIds = collect($items)->pluck('mc_id')->merge(collect($items)->pluck('pf_id'))->filter()->unique();
        $members = Member::whereIn('id', $memberIds)->get()->keyBy('id');

        $jadwals->setCollection(collect($items)->map(function ($j) use ($members) {
            $custom = $j->custom_fields ?? [];
            $j->event_date = $j->tanggal;
            $j->location = $j->tempat;
            $j->title = $custom['title'] ?? '';
            $j->location_phone = $custom['location_phone'] ?? '';
            $j->mc_phone = $custom['mc_phone'] ?? '';
            $j->pf_phone = $custom['pf_phone'] ?? '';
            $j->mc = $j->mc_id ? ($members[$j->mc_id]->name ?? '') : ($custom['mc'] ?? '');
            $j->pf = $j->pf_id ? ($members[$j->pf_id]->name ?? '') : ($custom['pf'] ?? '');
            $j->status = $custom['status'] ?? 'scheduled';
            $j->description = $custom['description'] ?? '';
            return $j;
        }));

        return Inertia::render('Admin/Jadwals', [
            'jadwals' => $jadwals->items(),
            'fieldConfigs' => $fieldConfigs,
            'membersList' => $membersList,
            'filters' => $request->only(['search', 'status', 'tab']),
            'only_trash_count' => Jadwal::onlyTrashed()->count(),
        ]);
    }

    public function store(Request $request)
    {
        $fields = DynamicField::where('model_class', 'Jadwal')
            ->where('is_active', true)->orderBy('sort_order')->get();

        $fillable = (new Jadwal)->getFillable();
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

        // Map dynamic field names to actual DB columns
        if (isset($customFields['event_date'])) {
            $data['tanggal'] = $customFields['event_date'];
            unset($customFields['event_date']);
        }
        if (isset($customFields['location'])) {
            $data['tempat'] = $customFields['location'];
            unset($customFields['location']);
        }
        foreach (['mc', 'pf'] as $role) {
            if (!empty($customFields[$role])) {
                $member = Member::where('name', $customFields[$role])->first();
                if ($member) {
                    $data[$role . '_id'] = $member->id;
                }
                unset($customFields[$role]);
            }
        }

        if (!empty($customFields)) {
            $data['custom_fields'] = $customFields;
        }

        Jadwal::create($data);

        return redirect()->route('jadwals.index');
    }

    public function update(Request $request, Jadwal $jadwal)
    {
        $fields = DynamicField::where('model_class', 'Jadwal')
            ->where('is_active', true)->orderBy('sort_order')->get();

        $fillable = (new Jadwal)->getFillable();
        $data = [];
        $customFields = $jadwal->custom_fields ?? [];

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

        // Map dynamic field names to actual DB columns
        if (isset($customFields['event_date'])) {
            $data['tanggal'] = $customFields['event_date'];
            unset($customFields['event_date']);
        }
        if (isset($customFields['location'])) {
            $data['tempat'] = $customFields['location'];
            unset($customFields['location']);
        }
        foreach (['mc', 'pf'] as $role) {
            if (!empty($customFields[$role])) {
                $member = Member::where('name', $customFields[$role])->first();
                if ($member) {
                    $data[$role . '_id'] = $member->id;
                }
                unset($customFields[$role]);
            }
        }

        if (!empty($customFields)) {
            $data['custom_fields'] = $customFields;
        }

        $jadwal->update($data);

        return redirect()->route('jadwals.index');
    }

    public function destroy(Jadwal $jadwal)
    {
        $jadwal->delete();
        return redirect()->route('jadwals.index');
    }

    public function restore($id)
    {
        $jadwal = Jadwal::onlyTrashed()->findOrFail($id);
        $jadwal->restore();
        return redirect()->route('jadwals.index');
    }

    public function forceDelete($id)
    {
        $jadwal = Jadwal::onlyTrashed()->findOrFail($id);
        $jadwal->forceDelete();
        return redirect()->route('jadwals.index');
    }
}
