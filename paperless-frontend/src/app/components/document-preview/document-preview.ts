import { Component, OnDestroy, effect, inject, input, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { DocumentDto, FileDto } from '../../model/document-model';
import { DocumentApiService } from '../../services/document-api-service';

@Component({
  selector: 'app-document-preview',
  standalone: true,
  imports: [DatePipe],
  templateUrl: './document-preview.html',
  styleUrl: './document-preview.css',
})
export class DocumentPreview implements OnDestroy {
  readonly document = input<DocumentDto | null>(null);
  private readonly documentService = inject(DocumentApiService);
  private readonly sanitizer = inject(DomSanitizer);
  private objectUrl?: string;

  readonly versions = signal<FileDto[]>([]);
  readonly selectedVersion = signal<FileDto | null>(null);
  readonly previewUrl = signal<SafeResourceUrl | null>(null);
  readonly loading = signal(false);
  readonly error = signal('');

  constructor() {
    effect(() => {
      const document = this.document();
      this.versions.set([]);
      this.selectedVersion.set(null);
      this.setPreviewUrl(null);
      this.error.set('');
      if (!document) return;

      this.documentService.getFilesByDocumentId(document.id).subscribe({
        next: files => {
          const ordered = [...files].sort((a, b) => b.version - a.version);
          this.versions.set(ordered);
          if (ordered.length) this.selectVersion(ordered[0]);
        },
        error: () => this.error.set('Versionen konnten nicht geladen werden.')
      });
    });
  }

  selectVersion(version: FileDto): void {
    this.selectedVersion.set(version);
    const document = this.document();
    if (!document) return;

    this.loading.set(true);
    this.error.set('');
    this.documentService.downloadFile(document.id, version.id).subscribe({
      next: blob => {
        this.setPreviewUrl(URL.createObjectURL(blob));
        this.loading.set(false);
      },
      error: () => {
        this.setPreviewUrl(null);
        this.loading.set(false);
        this.error.set('Dateiversion konnte nicht geladen werden.');
      }
    });
  }

  downloadSelected(): void {
    const version = this.selectedVersion();
    const document = this.document();
    if (!version || !document) return;

    this.documentService.downloadFile(document.id, version.id).subscribe(blob => {
      const url = URL.createObjectURL(blob);
      const link = window.document.createElement('a');
      link.href = url;
      link.download = `${document.filename}_v${version.version}`;
      link.click();
      URL.revokeObjectURL(url);
    });
  }

  isPdf(): boolean {
    return this.selectedVersion()?.mimeType === 'application/pdf';
  }

  private setPreviewUrl(url: string | null): void {
    if (this.objectUrl) URL.revokeObjectURL(this.objectUrl);
    this.objectUrl = url ?? undefined;
    this.previewUrl.set(url ? this.sanitizer.bypassSecurityTrustResourceUrl(url) : null);
  }

  ngOnDestroy(): void {
    if (this.objectUrl) URL.revokeObjectURL(this.objectUrl);
  }
}
