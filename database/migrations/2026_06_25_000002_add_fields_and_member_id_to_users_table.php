<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->foreignId('member_id')->after('id')->nullable()->constrained('members')->onDelete('set null');
            $table->enum('theme_preference', ['light', 'dark', 'system'])->default('system')->after('password');
            $table->string('avatar')->nullable()->after('theme_preference');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropForeign(['member_id']);
            $table->dropColumn(['member_id', 'theme_preference', 'avatar']);
        });
    }
};
