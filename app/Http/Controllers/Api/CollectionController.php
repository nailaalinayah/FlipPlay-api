<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\MediaResource;
use Illuminate\Http\Request;

class CollectionController extends Controller
{
    public function index(Request $request)
    {
        return MediaResource::collection(
            $request->user()->media()->latest('media.created_at')->get()
        );
    }

    // Menambahkan media ke koleksi user
    public function attach(Request $request)
    {
        $request->validate([
            'media_id' => 'required|exists:media,id',
        ]);

        $user = $request->user();

        if ($user->media()->whereKey($request->media_id)->exists()) {
            return response()->json([
                'message' => 'Media sudah ada di koleksi user',
            ], 409);
        }

        $user->media()->attach($request->media_id);

        return response()->json([
            'message' => 'Media berhasil ditambahkan ke koleksi',
        ], 201);
    }

    // Menghapus media dari koleksi user
    public function detach(Request $request, int $mediaId)
    {
        $user = $request->user();

        if (!$user->media()->whereKey($mediaId)->exists()) {
            return response()->json([
                'message' => 'Media tidak ditemukan dalam koleksi user',
            ], 404);
        }

        $user->media()->detach($mediaId);

        return response()->json([
            'message' => 'Media berhasil dihapus dari koleksi',
        ]);
    }
}
