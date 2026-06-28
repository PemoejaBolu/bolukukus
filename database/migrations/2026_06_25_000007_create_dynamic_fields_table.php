<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('dynamic_fields', function (Blueprint $table) {
            $table->id();
            $table->string('model_class', 100)->index();
            $table->string('field_name', 100);
            $table->string('field_type', 50);
            $table->string('label');
            $table->string('placeholder')->default('');
            $table->boolean('is_required')->default(false);
            $table->text('validation_rules')->nullable();
            $table->json('select_options')->nullable();
            $table->string('default_value')->default('');
            $table->integer('sort_order')->default(0)->index();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('dynamic_fields');
    }
};
