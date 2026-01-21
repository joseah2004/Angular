import { Directive, HostListener, Output, EventEmitter } from '@angular/core';

@Directive({
  selector: '[dragDropImagenes]',
  standalone: true
})
export class DragDropImagenesDirective {

  @Output() archivosDrop = new EventEmitter<FileList>();

  @HostListener('dragover', ['$event'])
  onDragOver(event: DragEvent) {
    event.preventDefault();
  }

  @HostListener('drop', ['$event'])
  onDrop(event: DragEvent) {
    event.preventDefault();
    if (event.dataTransfer?.files) {
      this.archivosDrop.emit(event.dataTransfer.files);
    }
  }
}
