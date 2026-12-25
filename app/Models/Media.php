<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Media extends Model
{
    protected $fillable = [
    'title',
    'jenis',
    'genre',
    'tahun',
    'description',
    'image',
];

    // Relasi many-to-many dengan User
    public function users(): BelongsToMany
    {
        return $this->belongsToMany(User::class);
    }
}
