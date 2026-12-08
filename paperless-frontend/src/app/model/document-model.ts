// document.model.ts

export interface DocumentDto {
  id: number;
  filename: string;
  category: string;
}

export interface DocumentUploadDto {
  title: string;
}

export interface FileDto {
  id: number;
  documentId: number;
  mimeType: string;
  fileSizeInBytes: number;
  uploadDate: string;
  version: number;
}

export interface DocumentUpdateDto {
  id: number;
  title: string;
}
