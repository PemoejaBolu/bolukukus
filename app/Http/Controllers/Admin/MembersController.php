<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Member;
use App\Models\DynamicField;
use Illuminate\Http\Request;
use Inertia\Inertia;

class MembersController extends Controller
{
    public function index(Request $request)
    {
        $query = Member::query();
        $tab = $request->get('tab', 'all');

        if ($tab === 'trash') {
            $query->onlyTrashed();
        }

        if ($search = $request->get('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%")
                  ->orWhere('phone', 'like', "%{$search}%");
            });
        }

        if ($role = $request->get('role')) {
            $query->where('role', $role);
        }

        if ($status = $request->get('status')) {
            if ($status === 'active') {
                $query->where('is_active', true);
            } elseif ($status === 'inactive') {
                $query->where('is_active', false);
            }
        }

        $members = $query->orderBy('name')->paginate(25)->withQueryString();

        $fieldConfigs = DynamicField::where('model_class', 'Member')
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->get();

        return Inertia::render('Admin/Members', [
            'members' => $members->items(),
            'fieldConfigs' => $fieldConfigs,
            'filters' => $request->only(['search', 'role', 'status', 'tab']),
            'only_trash_count' => Member::onlyTrashed()->count(),
        ]);
    }

    public function store(Request $request)
    {
        $fields = DynamicField::where('model_class', 'Member')
            ->where('is_active', true)->orderBy('sort_order')->get();

        $fillable = (new Member)->getFillable();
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

        if (!isset($data['joined_at'])) {
            $data['joined_at'] = now()->toDateString();
        }
        if (!isset($data['is_active'])) {
            $data['is_active'] = true;
        }

        if (!empty($customFields)) {
            $data['custom_fields'] = $customFields;
        }

        Member::create($data);

        return redirect()->route('members.index');
    }

    public function update(Request $request, Member $member)
    {
        $fields = DynamicField::where('model_class', 'Member')
            ->where('is_active', true)->orderBy('sort_order')->get();

        $fillable = (new Member)->getFillable();
        $data = [];
        $customFields = $member->custom_fields ?? [];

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

        $member->update($data);

        return redirect()->route('members.index');
    }

    public function destroy(Member $member)
    {
        $member->delete();
        return redirect()->route('members.index');
    }

    public function restore($id)
    {
        $member = Member::onlyTrashed()->findOrFail($id);
        $member->restore();
        return redirect()->route('members.index');
    }

    public function forceDelete($id)
    {
        $member = Member::onlyTrashed()->findOrFail($id);
        $member->forceDelete();
        return redirect()->route('members.index');
    }
}
