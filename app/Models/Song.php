<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Prunable;
use Illuminate\Database\Eloquent\SoftDeletes;

class Song extends Model
{
    use SoftDeletes, Prunable;

    protected $fillable = [
        'number',
        'title',
        'lyrics',
        'base_key',
        'category',
        'is_published',
        'custom_fields',
    ];

    protected $casts = [
        'is_published' => 'boolean',
        'custom_fields' => 'array',
    ];

    /**
     * Get the prunable model query.
     */
    public function prunable(): Builder
    {
        return static::where('deleted_at', '<=', now()->subWeek());
    }
}
