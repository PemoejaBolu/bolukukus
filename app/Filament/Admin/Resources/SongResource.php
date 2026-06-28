<?php

namespace App\Filament\Admin\Resources;

use App\Filament\Admin\Resources\SongResource\Pages;
use App\Models\Song;
use Filament\Schemas\Schema;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Table;
use Filament\Tables\Actions\RestoreAction;
use Filament\Tables\Actions\ForceDeleteAction;
use Filament\Tables\Actions\RestoreBulkAction;
use Filament\Tables\Actions\ForceDeleteBulkAction;
use Illuminate\Database\Eloquent\SoftDeletingScope;

class SongResource extends Resource
{
    protected static ?string $model = Song::class;

    protected static string|\BackedEnum|null $navigationIcon = 'heroicon-o-musical-note';

    protected static string|\UnitEnum|null $navigationGroup = 'Konten';

    protected static ?int $navigationSort = 1;

    public static function form(Schema $form): Schema
    {
        return $form
            ->schema([
                Forms\Components\Section::make('Informasi Lagu')
                    ->schema([
                        Forms\Components\TextInput::make('number')
                            ->label('Nomor')
                            ->numeric(),

                        Forms\Components\TextInput::make('title')
                            ->label('Judul')
                            ->required()
                            ->maxLength(255),

                        Forms\Components\Select::make('base_key')
                            ->label('Kunci Dasar')
                            ->options([
                                'A' => 'A',
                                'A#' => 'A#',
                                'B' => 'B',
                                'C' => 'C',
                                'C#' => 'C#',
                                'D' => 'D',
                                'D#' => 'D#',
                                'E' => 'E',
                                'F' => 'F',
                                'F#' => 'F#',
                                'G' => 'G',
                                'G#' => 'G#',
                            ])
                            ->required(),

                        Forms\Components\TextInput::make('category')
                            ->label('Kategori')
                            ->maxLength(255),

                        Forms\Components\Toggle::make('is_published')
                            ->label('Dipublikasikan')
                            ->default(false),

                        Forms\Components\Textarea::make('lyrics')
                            ->label('Lirik')
                            ->required()
                            ->rows(15)
                            ->columnSpanFull(),
                    ])->columns(2),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                Tables\Columns\TextColumn::make('number')
                    ->label('No.')
                    ->sortable(),

                Tables\Columns\TextColumn::make('title')
                    ->label('Judul')
                    ->searchable()
                    ->sortable(),

                Tables\Columns\TextColumn::make('base_key')
                    ->label('Kunci')
                    ->badge()
                    ->color('primary'),

                Tables\Columns\TextColumn::make('category')
                    ->label('Kategori')
                    ->searchable(),

                Tables\Columns\IconColumn::make('is_published')
                    ->label('Publik')
                    ->boolean(),

                Tables\Columns\TextColumn::make('created_at')
                    ->label('Dibuat')
                    ->dateTime('d M Y H:i')
                    ->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),
            ])
            ->filters([
                Tables\Filters\TrashedFilter::make(),
                Tables\Filters\SelectFilter::make('base_key')
                    ->label('Kunci Dasar')
                    ->options([
                        'A' => 'A',
                        'A#' => 'A#',
                        'B' => 'B',
                        'C' => 'C',
                        'C#' => 'C#',
                        'D' => 'D',
                        'D#' => 'D#',
                        'E' => 'E',
                        'F' => 'F',
                        'F#' => 'F#',
                        'G' => 'G',
                        'G#' => 'G#',
                    ]),
                Tables\Filters\TernaryFilter::make('is_published')
                    ->label('Status Publikasi'),
            ])
            ->actions([
                Tables\Actions\EditAction::make(),
                Tables\Actions\DeleteAction::make(),
                RestoreAction::make(),
                ForceDeleteAction::make(),
            ])
            ->bulkActions([
                Tables\Actions\BulkActionGroup::make([
                    Tables\Actions\DeleteBulkAction::make(),
                    RestoreBulkAction::make(),
                    ForceDeleteBulkAction::make(),
                ]),
            ]);
    }

    public static function getEloquentQuery(): \Illuminate\Database\Eloquent\Builder
    {
        return parent::getEloquentQuery()
            ->withoutGlobalScopes([
                SoftDeletingScope::class,
            ]);
    }

    public static function getRelations(): array
    {
        return [
            //
        ];
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListSongs::route('/'),
            'create' => Pages\CreateSong::route('/create'),
            'edit' => Pages\EditSong::route('/{record}/edit'),
        ];
    }
}
