<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ControllerSelection extends Model
{
    protected $fillable = [
        'group_name',
        'key_name',
        'value',
        'label',
        'sort_order',
        'is_active',
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'sort_order' => 'integer',
    ];
}
