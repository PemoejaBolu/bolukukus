<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DynamicField extends Model
{
    protected $fillable = [
        'model_class',
        'field_name',
        'field_type',
        'label',
        'placeholder',
        'is_required',
        'validation_rules',
        'select_options',
        'default_value',
        'sort_order',
        'is_active',
    ];

    protected $casts = [
        'is_required' => 'boolean',
        'is_active' => 'boolean',
        'sort_order' => 'integer',
        'select_options' => 'array',
    ];
}
