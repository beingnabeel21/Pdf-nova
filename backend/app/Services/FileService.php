<?php

namespace App\Services;

use App\Models\File;

class FileService
{
    private File $fileModel;
    private string $uploadDir;

    public function __construct()
    {
        $this->fileModel = new File();
        $this->uploadDir = BASE_PATH . '/storage/uploads/';
    }

    public function handleUpload(int $userId, array $fileData): array|false
    {
        if ($fileData['error'] !== UPLOAD_ERR_OK) {
            return false;
        }

        $extension = pathinfo($fileData['name'], PATHINFO_EXTENSION);
        $storedName = md5(uniqid(rand(), true)) . '.' . $extension;
        $destination = $this->uploadDir . $storedName;

        if (move_uploaded_file($fileData['tmp_name'], $destination)) {
            $data = [
                'user_id' => $userId,
                'original_name' => $fileData['name'],
                'stored_name' => $storedName,
                'mime_type' => $fileData['type'],
                'size' => $fileData['size'],
                'path' => $destination
            ];
            
            if ($this->fileModel->create($data)) {
                return $data;
            }
        }

        return false;
    }
}
