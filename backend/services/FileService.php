<?php

namespace Backend\Services;

class FileService
{
    public static function validate(array $file): bool {
        return $file['error'] === UPLOAD_ERR_OK && $file['size'] < 10485760;
    }
}
