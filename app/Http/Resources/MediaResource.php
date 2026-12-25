<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class MediaResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'jenis' => $this->jenis,
            'genre' => $this->genre,
            'tahun' => $this->tahun,
            'description' => $this->description,

            // Informasi gambar
            'image' => $this->image,
            'image_url' => $this->image
                ? asset('storage/' . $this->image)
                : null,

            'users' => $this->whenLoaded('users', function () {
                return $this->users->map(function ($user) {
                    return [
                        'id' => $user->id,
                        'name' => $user->name,
                        'email' => $user->email,
                    ];
                });
            }),
        ];
    }
}
