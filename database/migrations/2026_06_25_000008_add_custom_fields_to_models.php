<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('members', function (Blueprint $table) {
            $table->json('custom_fields')->nullable()->after('photo');
        });

        Schema::table('blogs', function (Blueprint $table) {
            $table->json('custom_fields')->nullable()->after('published_at');
        });

        Schema::table('songs', function (Blueprint $table) {
            $table->json('custom_fields')->nullable()->after('is_published');
        });

        Schema::table('jadwals', function (Blueprint $table) {
            $table->json('custom_fields')->nullable()->after('keterangan');
        });
    }

    public function down(): void
    {
        Schema::table('members', function (Blueprint $table) {
            $table->dropColumn('custom_fields');
        });

        Schema::table('blogs', function (Blueprint $table) {
            $table->dropColumn('custom_fields');
        });

        Schema::table('songs', function (Blueprint $table) {
            $table->dropColumn('custom_fields');
        });

        Schema::table('jadwals', function (Blueprint $table) {
            $table->dropColumn('custom_fields');
        });
    }
};
