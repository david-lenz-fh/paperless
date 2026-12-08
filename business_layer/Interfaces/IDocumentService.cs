using business_layer.Interfaces;
using System;
using System.Collections.Generic;
using System.Text;
using business_layer.Dtos;

namespace business_layer.Interfaces
{
    public interface IDocumentService
    {

        public Task<DocumentDto?> GetDocumentById(int id);
        public Task<IEnumerable<DocumentDto>> GetAllDocuments();
        public Task<FileVersionDto> UploadDocument(DocumentUploadDto uploadedFile);
        public Task<DocumentDownloadDto> DownloadDocument(int id, int? fileVersionId = null);
        public Task<bool> UpdateFileSummaryAndDocumentCategory(FileSummaryAndDocumentCategoryDto summaryCategory);
        public Task<bool> DeleteDocument(int id);

        public Task<IEnumerable<FileVersionDto>> GetFilesByDocumentId(int documentId);

        public Task<int> UpdateDocument(DocumentUpdateDto documentToUpdate);
        //public RawFile DownloadFile(Guid id);
    }
}
