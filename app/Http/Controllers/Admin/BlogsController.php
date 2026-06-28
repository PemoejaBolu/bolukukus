<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Blog;
use App\Models\DynamicField;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;

class BlogsController extends Controller
{
    public function index(Request $request)
    {
        $query = Blog::query();
        $tab = $request->get('tab', 'all');

        if ($tab === 'trash') {
            $query->onlyTrashed();
        }

        if ($search = $request->get('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                  ->orWhere('content', 'like', "%{$search}%");
            });
        }

        if ($status = $request->get('status')) {
            if ($status === 'published') {
                $query->where('is_published', true);
            } elseif ($status === 'draft') {
                $query->where('is_published', false);
            }
        }

        $blogs = $query->orderBy('created_at', 'desc')->paginate(25)->withQueryString();

        $fieldConfigs = DynamicField::where('model_class', 'Blog')
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->get();

        return Inertia::render('Admin/Blogs', [
            'blogs' => $blogs->items(),
            'fieldConfigs' => $fieldConfigs,
            'filters' => $request->only(['search', 'status', 'tab']),
            'only_trash_count' => Blog::onlyTrashed()->count(),
        ]);
    }

    public function store(Request $request)
    {
        $fields = DynamicField::where('model_class', 'Blog')
            ->where('is_active', true)->orderBy('sort_order')->get();

        $fillable = (new Blog)->getFillable();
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

        if (!isset($data['slug']) || empty($data['slug'])) {
            $data['slug'] = Str::slug($data['title'] ?? 'untitled') . '-' . Str::random(4);
        }
        $data['author_id'] = $request->user()->id;

        if (!empty($customFields)) {
            $data['custom_fields'] = $customFields;
        }

        Blog::create($data);

        return redirect()->route('blogs.index');
    }

    public function update(Request $request, Blog $blog)
    {
        $fields = DynamicField::where('model_class', 'Blog')
            ->where('is_active', true)->orderBy('sort_order')->get();

        $fillable = (new Blog)->getFillable();
        $data = [];
        $customFields = $blog->custom_fields ?? [];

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

        $blog->update($data);

        return redirect()->route('blogs.index');
    }

    public function destroy(Blog $blog)
    {
        $blog->delete();
        return redirect()->route('blogs.index');
    }

    public function restore($id)
    {
        $blog = Blog::onlyTrashed()->findOrFail($id);
        $blog->restore();
        return redirect()->route('blogs.index');
    }

    public function forceDelete($id)
    {
        $blog = Blog::onlyTrashed()->findOrFail($id);
        $blog->forceDelete();
        return redirect()->route('blogs.index');
    }
}
