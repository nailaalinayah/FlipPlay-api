<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\MediaRequest;
use App\Http\Resources\MediaResource;
use App\Models\Media;
use Illuminate\Support\Facades\Storage;

class MediaController extends Controller
{
    public function index()
    {
        $media = Media::query()->latest()->get();

        return MediaResource::collection($media);
    }

    public function show($id)
    {
        $media = Media::findOrFail($id);

        return new MediaResource($media);
    }

    public function store(MediaRequest $request)
    {
        $data = $request->validated();

        if ($request->hasFile('image')) {
            $data['image'] = $request->file('image')->store('media', 'public');
        }

        $media = Media::create($data);

        $media->users()->syncWithoutDetaching([
            auth('api')->id()
        ]);

        return response()->json([
            'message' => 'Media berhasil ditambahkan',
            'data' => new MediaResource($media->load('users')),
        ], 201);
    }

    public function update(MediaRequest $request, $id)
    {
        $media = Media::findOrFail($id);
        $data = $request->validated();

        if ($request->hasFile('image')) {
            if ($media->image) {
                Storage::disk('public')->delete($media->image);
            }

            $data['image'] = $request->file('image')->store('media', 'public');
        }

        $media->update($data);

        return response()->json([
            'message' => 'Media berhasil diperbarui',
            'data' => new MediaResource($media->load('users')),
        ]);
    }

    public function destroy($id)
    {
        $media = Media::findOrFail($id);

        if ($media->image) {
            Storage::disk('public')->delete($media->image);
        }

        $media->delete();

        return response()->json([
            'message' => 'Media berhasil dihapus',
        ]);
    }
}
