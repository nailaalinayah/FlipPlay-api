<?php

namespace Tests\Feature;

use App\Models\Media;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class FlipPlayApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_registration_creates_a_regular_user(): void
    {
        $response = $this->postJson('/api/auth/register', [
            'name' => 'FlipPlay Reader',
            'email' => 'reader@example.test',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ]);

        $response->assertCreated()
            ->assertJsonPath('user.role', 'user');

        $this->assertDatabaseHas('users', [
            'email' => 'reader@example.test',
            'role' => 'user',
        ]);
    }

    public function test_login_issues_a_token_that_authenticates_the_user(): void
    {
        config(['jwt.secret' => 'flipplay-test-secret-with-enough-entropy']);
        $user = $this->createUser('reader@example.test');

        $response = $this->postJson('/api/auth/login', [
            'email' => 'reader@example.test',
            'password' => 'password123',
        ]);

        $response->assertOk()->assertJsonStructure(['token']);
        $token = $response->json('token');

        $this->withToken($token)
            ->getJson('/api/auth/me')
            ->assertOk()
            ->assertJsonPath('user.id', $user->id);
    }

    public function test_collection_is_private_to_the_authenticated_user(): void
    {
        $media = Media::create([
            'title' => 'Private Collection Test',
            'jenis' => 'Anime',
            'genre' => 'Adventure',
            'tahun' => 2025,
            'description' => 'Collection ownership test.',
        ]);
        $firstUser = $this->createUser('first@example.test');
        $secondUser = $this->createUser('second@example.test');

        $this->actingAs($firstUser, 'api')
            ->postJson('/api/collection', ['media_id' => $media->id])
            ->assertCreated();

        $this->actingAs($secondUser, 'api')
            ->getJson('/api/collection')
            ->assertOk()
            ->assertJsonCount(0, 'data');

        $this->actingAs($secondUser, 'api')
            ->deleteJson("/api/collection/{$media->id}")
            ->assertNotFound();

        $this->assertDatabaseHas('media_user', [
            'user_id' => $firstUser->id,
            'media_id' => $media->id,
        ]);
    }

    public function test_creator_routes_require_creator_role(): void
    {
        $user = $this->createUser('reader@example.test');

        $this->actingAs($user, 'api')
            ->getJson('/api/creator/media')
            ->assertForbidden();

        $creator = $this->createUser('creator@example.test', 'creator');

        $this->actingAs($creator, 'api')
            ->getJson('/api/creator/media')
            ->assertOk();
    }

    public function test_collection_requires_authentication(): void
    {
        $this->getJson('/api/collection')->assertUnauthorized();
        $this->postJson('/api/collection', ['media_id' => 1])->assertUnauthorized();
    }

    private function createUser(string $email, string $role = 'user'): User
    {
        return User::create([
            'name' => 'Test User',
            'email' => $email,
            'password' => 'password123',
            'role' => $role,
        ]);
    }
}
