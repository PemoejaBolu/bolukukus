<?php

namespace App\Filament\Admin\Resources\ControllerSelectionResource\Pages;

use App\Filament\Admin\Resources\ControllerSelectionResource;
use Filament\Actions;
use Filament\Resources\Pages\EditRecord;

class EditControllerSelection extends EditRecord
{
    protected static string $resource = ControllerSelectionResource::class;

    protected function getHeaderActions(): array
    {
        return [
            Actions\DeleteAction::make(),
        ];
    }
}
