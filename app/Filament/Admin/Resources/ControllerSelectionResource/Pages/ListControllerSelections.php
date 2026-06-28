<?php

namespace App\Filament\Admin\Resources\ControllerSelectionResource\Pages;

use App\Filament\Admin\Resources\ControllerSelectionResource;
use Filament\Actions;
use Filament\Resources\Pages\ListRecords;

class ListControllerSelections extends ListRecords
{
    protected static string $resource = ControllerSelectionResource::class;

    protected function getHeaderActions(): array
    {
        return [
            Actions\CreateAction::make(),
        ];
    }
}
