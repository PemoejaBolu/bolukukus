<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Prunable;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Facades\Storage;

class Member extends Model
{
    use SoftDeletes, Prunable;

    protected $fillable = [
        'name',
        'email',
        'phone',
        'address',
        'gender',
        'role',
        'birthdate',
        'joined_at',
        'is_active',
        'photo',
        'custom_fields',
    ];

    protected $casts = [
        'birthdate' => 'date',
        'joined_at' => 'date',
        'is_active' => 'boolean',
        'custom_fields' => 'array',
    ];

    /**
     * Get the prunable model query.
     */
    public function prunable(): Builder
    {
        return static::where('deleted_at', '<=', now()->subWeek());
    }

    /**
     * Delete files related to the model.
     */
    protected static function booted()
    {
        static::deleting(function ($member) {
            if ($member->isForceDeleting() && $member->photo) {
                Storage::disk('public')->delete($member->photo);
            }
        });
    }

    public function user()
    {
        return $this->hasOne(User::class);
    }
}
