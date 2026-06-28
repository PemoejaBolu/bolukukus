<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Prunable;
use Illuminate\Database\Eloquent\SoftDeletes;

class Jadwal extends Model
{
    use SoftDeletes, Prunable;

    protected $fillable = [
        'tanggal',
        'mc_id',
        'pf_id',
        'tempat',
        'keterangan',
        'custom_fields',
    ];

    protected $casts = [
        'tanggal' => 'date',
        'custom_fields' => 'array',
    ];

    /**
     * Get the prunable model query.
     */
    public function prunable(): Builder
    {
        return static::where('deleted_at', '<=', now()->subWeek());
    }

    public function mc()
    {
        return $this->belongsTo(Member::class, 'mc_id');
    }

    public function pf()
    {
        return $this->belongsTo(Member::class, 'pf_id');
    }
}
