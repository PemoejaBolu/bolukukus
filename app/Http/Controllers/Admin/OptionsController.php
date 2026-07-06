<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\DynamicField;
use App\Models\ControllerSelection;
use App\Models\Member;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use PhpOffice\PhpSpreadsheet\IOFactory;
use League\Csv\Reader as CsvReader;

class OptionsController extends Controller
{
    public function index(Request $request)
    {
        $modelClass = $request->get('model', '');
        $search = $request->get('search', '');

        $fieldsQuery = DynamicField::query();
        if ($modelClass) {
            $fieldsQuery->where('model_class', $modelClass);
        }
        if ($search) {
            $fieldsQuery->where(function ($q) use ($search) {
                $q->where('field_name', 'like', "%{$search}%")
                  ->orWhere('label', 'like', "%{$search}%");
            });
        }
        $fields = $fieldsQuery->orderBy('model_class')->orderBy('sort_order')->get();

        $availableModels = ['Member', 'Blog', 'Song', 'Jadwal'];
        $fieldTypes = [
            'short_text' => 'Short Text',
            'long_text' => 'Long Text',
            'number' => 'Number',
            'email' => 'Email',
            'select' => 'Select Dropdown',
            'boolean' => 'Yes/No',
            'date' => 'Date',
            'datetime' => 'Date & Time',
            'image' => 'Image Upload',
        ];

        $modelFieldCounts = [];
        foreach ($availableModels as $m) {
            $modelFieldCounts[$m] = DynamicField::where('model_class', $m)->count();
        }

        $selections = ControllerSelection::orderBy('group_name')->orderBy('sort_order')->get();
        $selectionGroups = ControllerSelection::select('group_name')->distinct()->pluck('group_name');

        return Inertia::render('Admin/Options', [
            'fields' => $fields,
            'availableModels' => $availableModels,
            'fieldTypes' => $fieldTypes,
            'modelFieldCounts' => $modelFieldCounts,
            'filters' => $request->only(['search', 'model']),
            'selections' => $selections,
            'selectionGroups' => $selectionGroups,
        ]);
    }

    public function store(Request $request)
    {
        if ($request->input('_section') === 'selection') {
            $validated = $request->validate([
                'group_name' => 'required|string|max:100',
                'key_name' => 'required|string|max:100',
                'value' => 'required|string|max:255',
                'label' => 'required|string|max:255',
                'sort_order' => 'integer|min:0',
                'is_active' => 'boolean',
            ]);

            ControllerSelection::create($validated);
        } else {
            $modelClass = $request->input('model_class');
            $fields = $request->input('fields', []);

            DynamicField::where('model_class', $modelClass)->delete();

            foreach ($fields as $field) {
                DynamicField::create([
                    'model_class' => $modelClass,
                    'field_name' => $field['field_name'],
                    'field_type' => $field['field_type'],
                    'label' => $field['label'],
                    'placeholder' => $field['placeholder'] ?? '',
                    'is_required' => $field['is_required'] ?? false,
                    'validation_rules' => $field['validation_rules'] ?? null,
                    'select_options' => isset($field['select_options']) ? $field['select_options'] : [],
                    'default_value' => $field['default_value'] ?? '',
                    'sort_order' => $field['sort_order'] ?? 0,
                    'is_active' => $field['is_active'] ?? true,
                ]);
            }
        }

        return redirect()->route('options.index');
    }

    public function update(Request $request, $id)
    {
        $selection = ControllerSelection::findOrFail($id);

        $validated = $request->validate([
            'group_name' => 'required|string|max:100',
            'key_name' => 'required|string|max:100',
            'value' => 'required|string|max:255',
            'label' => 'required|string|max:255',
            'sort_order' => 'integer|min:0',
            'is_active' => 'boolean',
        ]);

        $selection->update($validated);

        return redirect()->route('options.index');
    }

    public function destroy($id)
    {
        $field = DynamicField::find($id);
        if ($field) {
            $field->delete();
            return redirect()->route('options.index');
        }

        $selection = ControllerSelection::findOrFail($id);
        $selection->delete();

        return redirect()->route('options.index');
    }

    public function aiExtract(Request $request)
    {
        $modelClass = $request->input('model_class');
        $files = $request->file('files', []);

        if (empty($files)) {
            return response()->json(['message' => 'Tidak ada file yang diupload.'], 400);
        }

        $fields = DynamicField::where('model_class', $modelClass)
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->get();

        $fieldDescriptions = $fields->map(fn($f) => [
            'field_name' => $f->field_name,
            'label' => $f->label,
            'type' => $f->field_type,
            'options' => $f->select_options,
        ]);

        $extractedData = [];

        foreach ($files as $file) {
            $mimeType = $file->getMimeType();
            $isImage = str_starts_with($mimeType, 'image/');

            if ($isImage) {
                // Use Tesseract OCR for images
                $ocrText = $this->processWithTesseract($file);

                if (isset($ocrText['error'])) {
                    return response()->json(['message' => 'Gagal memproses gambar: ' . $ocrText['error']], 500);
                }

                $text = $ocrText['text'] ?? '';

                // Try to match extracted text to available fields
                $firstTextField = $fields->first(fn($f) => $f->field_type === 'long_text');
                if ($firstTextField) {
                    $extractedData[$firstTextField->field_name] = $text;
                } else {
                    $extractedData['text'] = $text;
                }
            } else {
                // Use Gemini for spreadsheets/documents
                $geminiResult = $this->processWithGemini($file, $modelClass, $fieldDescriptions);

                if (isset($geminiResult['error'])) {
                    return response()->json(['message' => $geminiResult['error']], 500);
                }

                if (is_array($geminiResult['data'])) {
                    $extractedData = $geminiResult['data'];
                }
            }
        }

        return response()->json(['data' => $extractedData]);
    }

    private function processWithTesseract($file)
    {
        $pythonScript = storage_path('app/ocr/tesseract_ocr.py');
        $imagePath = $file->getRealPath();

        $descriptorspec = [
            0 => ['pipe', 'r'],
            1 => ['pipe', 'w'],
            2 => ['pipe', 'w'],
        ];

        $cmd = sprintf(
            'python "%s" "%s"',
            $pythonScript,
            $imagePath
        );

        $process = proc_open($cmd, $descriptorspec, $pipes);

        if (!is_resource($process)) {
            return ['error' => 'Gagal menjalankan proses OCR'];
        }

        fclose($pipes[0]);
        $output = stream_get_contents($pipes[1]);
        $errorOutput = stream_get_contents($pipes[2]);
        fclose($pipes[1]);
        fclose($pipes[2]);

        $returnCode = proc_close($process);

        if ($returnCode !== 0) {
            return ['error' => $errorOutput ?: 'Proses OCR gagal (kode: ' . $returnCode . ')'];
        }

        $result = json_decode($output, true);

        if (!$result || isset($result['error'])) {
            return ['error' => $result['error'] ?? 'Gagal memproses hasil OCR'];
        }

        return $result;
    }

    private function processWithGemini($file, $modelClass, $fieldDescriptions)
    {
        $apiKey = ControllerSelection::where('group_name', 'ai_settings')
            ->where('key_name', 'gemini_api_key')
            ->value('value');

        if (!$apiKey) {
            return ['error' => 'API Key Gemini belum dikonfigurasi. Silakan atur di menu Options > AI Settings.'];
        }

        $geminiModel = ControllerSelection::where('group_name', 'ai_settings')
            ->where('key_name', 'gemini_model')
            ->value('value') ?? 'gemini-2.0-flash';

        $content = file_get_contents($file->getRealPath());
        $mimeType = $file->getMimeType();
        $base64 = base64_encode($content);

        $prompt = "Ekstrak data dari file ini untuk model $modelClass. " .
            "Field yang tersedia: " . json_encode($fieldDescriptions) . ". " .
            "Kembalikan hanya JSON object dengan key berupa field_name dan value yang sesuai. " .
            "Jika ada banyak record, kembalikan array. Jika hanya satu, kembalikan object saja. " .
            "Gunakan bahasa Indonesia untuk nilai teks.";

        $response = Http::withHeaders([
            'Content-Type' => 'application/json',
        ])->timeout(60)->post("https://generativelanguage.googleapis.com/v1/models/{$geminiModel}:generateContent?key={$apiKey}", [
            'contents' => [
                [
                    'parts' => [
                        ['text' => $prompt],
                        ['inline_data' => [
                            'mime_type' => $mimeType,
                            'data' => $base64,
                        ]],
                    ],
                ],
            ],
            'generationConfig' => [
                'temperature' => 0.1,
                'maxOutputTokens' => 4096,
            ],
        ]);

        if (!$response->successful()) {
            $errorMsg = $response->json()['error']['message'] ?? 'Unknown error';
            return ['error' => 'Gagal memproses file dengan AI: ' . $errorMsg];
        }

        $result = $response->json();
        $text = $result['candidates'][0]['content']['parts'][0]['text'] ?? '';
        $text = preg_replace('/^```(?:json)?\s*|\s*```$/i', '', trim($text));
        $parsed = json_decode($text, true);

        if (!is_array($parsed)) {
            return ['error' => 'Gagal mengurai respons AI ke dalam format yang diharapkan.'];
        }

        return ['data' => $parsed];
    }

    public function aiSettings(Request $request)
    {
        $validated = $request->validate([
            'gemini_api_key' => 'nullable|string',
            'gemini_model' => 'nullable|string',
        ]);

        foreach ($validated as $key => $value) {
            ControllerSelection::updateOrCreate(
                ['group_name' => 'ai_settings', 'key_name' => $key],
                ['value' => $value, 'label' => $key, 'sort_order' => 0, 'is_active' => true]
            );
        }

        return redirect()->route('options.index');
    }

    // ──────────────────────────────────────────────
    //  Unified CRUD — proxy for all models
    // ──────────────────────────────────────────────

    private function resolveModel($name)
    {
        $map = [
            'member' => \App\Models\Member::class,
            'blog'   => \App\Models\Blog::class,
            'song'   => \App\Models\Song::class,
            'jadwal' => \App\Models\Jadwal::class,
        ];
        if (!isset($map[$name])) abort(404);
        return $map[$name];
    }

    private function modelName($class)
    {
        return class_basename($class);
    }

    private function propName($class)
    {
        return match ($this->modelName($class)) {
            'Member' => 'members',
            'Blog'   => 'blogs',
            'Song'   => 'songs',
            'Jadwal' => 'jadwals',
            default  => 'items',
        };
    }

    private function pageComponent($class)
    {
        return 'Admin/' . match ($this->modelName($class)) {
            'Member' => 'Members',
            'Blog'   => 'Blogs',
            'Song'   => 'Songs',
            'Jadwal' => 'Jadwals',
            default  => abort(404),
        };
    }

    public function crudIndex(Request $request, $model)
    {
        $modelClass = $this->resolveModel($model);
        $prop       = $this->propName($modelClass);
        $tab        = $request->get('tab', 'all');

        $query = $modelClass::query();
        if ($tab === 'trash') $query->onlyTrashed();

        // ── search ──
        if ($search = $request->get('search')) {
            $searchable = match ($modelClass) {
                \App\Models\Member::class => ['name', 'email', 'phone'],
                \App\Models\Blog::class   => ['title', 'content'],
                \App\Models\Song::class   => ['title', 'lyrics'],
                \App\Models\Jadwal::class => ['tempat', 'keterangan'],
                default                   => [],
            };
            $query->where(function ($q) use ($search, $searchable) {
                foreach ($searchable as $f) $q->orWhere($f, 'like', "%{$search}%");
            });
        }

        // ── model-specific filters ──
        if ($modelClass === \App\Models\Member::class) {
            if ($role = $request->get('role')) $query->where('role', $role);
            if ($s = $request->get('status')) {
                $s === 'active'   && $query->where('is_active', true);
                $s === 'inactive' && $query->where('is_active', false);
            }
        }
        if ($modelClass === \App\Models\Blog::class && $s = $request->get('status')) {
            $s === 'published' && $query->where('is_published', true);
            $s === 'draft'     && $query->where('is_published', false);
        }
        if ($modelClass === \App\Models\Song::class && $key = $request->get('key')) {
            $query->where('base_key', $key);
        }

        // ── ordering / paginate ──
        [$orderField, $orderDir] = match ($modelClass) {
            \App\Models\Member::class => ['name', 'asc'],
            \App\Models\Blog::class   => ['created_at', 'desc'],
            \App\Models\Song::class   => ['title', 'asc'],
            \App\Models\Jadwal::class => ['tanggal', 'desc'],
            default                   => ['created_at', 'desc'],
        };
        $results = $query->orderBy($orderField, $orderDir)->paginate(25)->withQueryString();

        $fieldConfigs = DynamicField::where('model_class', $this->modelName($modelClass))
            ->where('is_active', true)->orderBy('sort_order')->get();

        $extra = match ($modelClass) {
            \App\Models\Song::class => [
                'keysList' => ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'],
            ],
            \App\Models\Jadwal::class => [
                'membersList' => Member::where('is_active', true)->get(['id', 'name', 'phone']),
            ],
            default => [],
        };

        // ── post-process Jadwal items ──
        if ($modelClass === \App\Models\Jadwal::class) {
            $items = $results->items();
            $memberIds = collect($items)->pluck('mc_id')->merge(collect($items)->pluck('pf_id'))->filter()->unique();
            $members = Member::whereIn('id', $memberIds)->get()->keyBy('id');

            $results->setCollection(collect($items)->map(function ($j) use ($members) {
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
        }

        return Inertia::render($this->pageComponent($modelClass), array_merge([
            $prop          => $results->items(),
            'fieldConfigs' => $fieldConfigs,
            'filters'      => $request->only(['search', 'role', 'status', 'key', 'tab']),
            'only_trash_count' => $modelClass::onlyTrashed()->count(),
        ], $extra));
    }

    public function crudStore(Request $request, $model)
    {
        $modelClass = $this->resolveModel($model);
        $modelName  = $this->modelName($modelClass);

        $fields = DynamicField::where('model_class', $modelName)
            ->where('is_active', true)->orderBy('sort_order')->get();

        $fillable     = (new $modelClass)->getFillable();
        $data         = [];
        $customFields = [];

        foreach ($fields as $field) {
            if ($field->field_type === 'image') {
                if ($request->hasFile($field->field_name)) {
                    $data[$field->field_name] = $request->file($field->field_name)->store($modelName . '/' . $field->field_name, 'public');
                }
                continue;
            }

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

        // ── model-specific defaults & mappings ──
        if ($modelClass === \App\Models\Member::class) {
            if (!isset($data['joined_at'])) $data['joined_at'] = now()->toDateString();
            if (!isset($data['is_active'])) $data['is_active'] = true;
            if (!isset($data['gender'])) $data['gender'] = 'L';
        }

        if ($modelClass === \App\Models\Blog::class) {
            if (!isset($data['slug']) || empty($data['slug'])) {
                $data['slug'] = Str::slug($data['title'] ?? 'untitled') . '-' . Str::random(4);
            }
            $data['author_id'] = $request->user()->id;
            if (!empty($data['is_published']) && empty($data['published_at'])) {
                $data['published_at'] = now();
            }
        }

        if ($modelClass === \App\Models\Jadwal::class) {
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
                    if ($member) $data[$role . '_id'] = $member->id;
                    unset($customFields[$role]);
                }
            }
        }

        if (!empty($customFields)) $data['custom_fields'] = $customFields;

        $modelClass::create($data);

        return redirect()->route('crud.index', $model);
    }

    public function crudUpdate(Request $request, $model, $id)
    {
        $modelClass = $this->resolveModel($model);
        $modelName  = $this->modelName($modelClass);
        $record     = $modelClass::findOrFail($id);

        $fields = DynamicField::where('model_class', $modelName)
            ->where('is_active', true)->orderBy('sort_order')->get();

        $fillable     = (new $modelClass)->getFillable();
        $data         = [];
        $customFields = $record->custom_fields ?? [];

        foreach ($fields as $field) {
            if ($field->field_type === 'image') {
                if ($request->hasFile($field->field_name)) {
                    if ($record->{$field->field_name}) {
                        Storage::disk('public')->delete($record->{$field->field_name});
                    }
                    $data[$field->field_name] = $request->file($field->field_name)->store($modelName . '/' . $field->field_name, 'public');
                }
                unset($customFields[$field->field_name]);
                continue;
            }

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

        // ── model-specific mappings & defaults ──
        if ($modelClass === \App\Models\Member::class) {
            if (!isset($data['gender']) || $data['gender'] === '') {
                unset($data['gender']);
            }
        }

        if ($modelClass === \App\Models\Jadwal::class) {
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
                    if ($member) $data[$role . '_id'] = $member->id;
                    unset($customFields[$role]);
                }
            }
        }

        if (!empty($customFields)) $data['custom_fields'] = $customFields;

        $record->update($data);

        return redirect()->route('crud.index', $model);
    }

    public function crudDestroy($model, $id)
    {
        $modelClass = $this->resolveModel($model);
        $record     = $modelClass::findOrFail($id);
        $record->delete();
        return redirect()->route('crud.index', $model);
    }

    public function crudRestore($model, $id)
    {
        $modelClass = $this->resolveModel($model);
        $record     = $modelClass::onlyTrashed()->findOrFail($id);
        $record->restore();
        return redirect()->route('crud.index', $model);
    }

    public function crudForceDelete($model, $id)
    {
        $modelClass = $this->resolveModel($model);
        $record     = $modelClass::onlyTrashed()->findOrFail($id);
        $record->forceDelete();
        return redirect()->route('crud.index', $model);
    }

    // ──────────────────────────────────────────────
    //  CSV / Excel Import
    // ──────────────────────────────────────────────

    public function importParse(Request $request, $model)
    {
        $modelClass = $this->resolveModel($model);
        $modelName  = $this->modelName($modelClass);

        $request->validate(['file' => 'required|file|mimes:csv,xlsx,xls,txt']);

        $file = $request->file('file');
        $path = $file->getRealPath();
        $ext  = strtolower($file->getClientOriginalExtension());

        $headers = [];
        $rows    = [];

        try {
            if ($ext === 'csv' || $ext === 'txt') {
                $csv = CsvReader::createFromPath($path, 'r');
                $csv->setDelimiter($csv->detectDelimiter());
                $headers = $csv->fetchOne();
                $data    = $csv->fetchAll();
                foreach ($data as $i => $row) {
                    if ($i === 0) continue;
                    if (count($row) === count($headers)) {
                        $rows[] = array_combine($headers, $row);
                    }
                }
            } else {
                $spreadsheet = IOFactory::load($path);
                $worksheet   = $spreadsheet->getActiveSheet();
                $data        = $worksheet->toArray();
                if (count($data) < 1) {
                    return response()->json(['message' => 'File kosong.'], 400);
                }
                $headers = $data[0];
                foreach ($data as $i => $row) {
                    if ($i === 0) continue;
                    $assoc = [];
                    foreach ($headers as $ci => $col) {
                        $assoc[$col] = $row[$ci] ?? '';
                    }
                    $rows[] = $assoc;
                }
            }
        } catch (\Exception $e) {
            return response()->json(['message' => 'Gagal membaca file: ' . $e->getMessage()], 500);
        }

        $headers = array_values(array_filter($headers, fn($h) => !empty(trim((string)$h))));

        // store parsed rows in session for the save step
        $sessionKey = 'import_data_' . $model;
        session([$sessionKey => $rows]);

        $fieldConfigs = DynamicField::where('model_class', $modelName)
            ->where('is_active', true)->orderBy('sort_order')->get();

        $sample = array_slice($rows, 0, 5);

        return response()->json([
            'headers'       => $headers,
            'sample'        => $sample,
            'total_rows'    => count($rows),
            'field_configs' => $fieldConfigs->map(fn($f) => [
                'field_name' => $f->field_name,
                'label'      => $f->label,
                'field_type' => $f->field_type,
            ]),
        ]);
    }

    public function importSave(Request $request, $model)
    {
        $modelClass = $this->resolveModel($model);
        $modelName  = $this->modelName($modelClass);

        $validated = $request->validate([
            'mapping' => 'required|array',
        ]);

        $mapping = $validated['mapping'];

        $sessionKey = 'import_data_' . $model;
        $rows = session($sessionKey, []);

        if (empty($rows)) {
            return response()->json(['message' => 'Sesi data import habis. Silakan upload ulang file.'], 400);
        }

        $fields = DynamicField::where('model_class', $modelName)
            ->where('is_active', true)->orderBy('sort_order')->get();

        $fillable = (new $modelClass)->getFillable();
        $imported = 0;
        $errors   = [];

        foreach ($rows as $ri => $row) {
            try {
                $data         = [];
                $customFields = [];

                foreach ($fields as $field) {
                    $col = $mapping[$field->field_name] ?? null;
                    if (!$col || !isset($row[$col])) continue;

                    $value = $row[$col];

                    if ($field->field_type === 'boolean') {
                        $value = in_array(strtolower(trim($value)), ['1', 'true', 'yes', 'ya', 'y', 'x'])
                            ? true : false;
                    } elseif ($field->field_type === 'number') {
                        $value = is_numeric($value) ? $value : null;
                    } elseif ($field->field_type === 'date' || $field->field_type === 'datetime') {
                        if (!empty($value)) {
                            try {
                                $value = date('Y-m-d' . ($field->field_type === 'datetime' ? ' H:i:s' : ''), strtotime($value));
                            } catch (\Exception) {
                                $value = null;
                            }
                        }
                    }

                    if ($value === null || $value === '') continue;

                    if (in_array($field->field_name, $fillable)) {
                        $data[$field->field_name] = $value;
                    } else {
                        $customFields[$field->field_name] = $value;
                    }
                }

                // model-specific defaults
                if ($modelClass === \App\Models\Member::class) {
                    if (!isset($data['joined_at'])) $data['joined_at'] = now()->toDateString();
                    if (!isset($data['is_active'])) $data['is_active'] = true;
                    if (!isset($data['gender'])) $data['gender'] = 'L';
                }

                if (!empty($customFields)) $data['custom_fields'] = $customFields;

                $modelClass::create($data);
                $imported++;
            } catch (\Exception $e) {
                $errors[] = ['row' => $ri + 1, 'message' => $e->getMessage()];
            }
        }

        // clear session
        session()->forget($sessionKey);

        return response()->json([
            'imported' => $imported,
            'errors'   => $errors,
            'total'    => count($rows),
        ]);
    }

    public function processOcr(Request $request, $model)
    {
        $request->validate(['file' => 'required|image|max:10240']); // max 10MB
        $file = $request->file('file');

        $result = $this->processWithTesseract($file);

        if (isset($result['error'])) {
            return response()->json(['message' => $result['error']], 500);
        }

        return response()->json([
            'text' => $result['text'] ?? ''
        ]);
    }
}
