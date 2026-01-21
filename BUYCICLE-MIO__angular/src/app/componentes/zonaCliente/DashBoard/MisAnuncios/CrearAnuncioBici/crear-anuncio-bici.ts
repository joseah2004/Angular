import { Component, effect, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';

import validators from '../../../../../validadores/ValidatorsPersonal';
import { StorageGlobal } from '../../../../../servicios/storage-global';
import { FetchNode } from '../../../../../servicios/fetch-node';

import { DragDropImagenesDirective } from '../../../../../directivas/drag-drop-images';


@Component({
  selector: 'app-crear-anuncio-bici',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, DragDropImagenesDirective],
  templateUrl: './crear-anuncio-bici.html',
  styleUrl: './crear-anuncio-bici.css',
})
export class CrearAnuncioBici {

  tallas: string[] = Array.from({length:20}, (_,pos)=>(pos + 42).toString())
    .concat(['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL','XXXL']);

  imagenesBase64 = signal<string[]>([]);

  form: any;

  constructor(
    private fb: FormBuilder,
    private storage: StorageGlobal,
    private fetchNode: FetchNode
  ) {

    // FORMULARIO CREADO AQUÍ → evita el error "storage used before initialization"
    this.form = this.fb.group({
      marca: ['', [Validators.required, Validators.maxLength(30)]],
      modelo: ['', {
        validators: [Validators.required, Validators.maxLength(40)],
        asyncValidators: [validators.modeloUnicoValidator(this.storage)],
        updateOn: 'blur'
      }],
      talla: ['', Validators.required],
      descripcion: ['', [Validators.required, Validators.maxLength(500)]],
      precio: [null, [Validators.required, Validators.min(1)]]
    });
  }

  // DRAG & DROP
  procesarArchivos(files: FileList) {
    const actuales = this.imagenesBase64().length;
    if (actuales + files.length > 10) {
      alert("Máximo 10 imágenes");
      return;
    }

    Array.from(files).forEach(file => {
      const reader = new FileReader();
      reader.onload = () => {
        const base64 = (reader.result as string).split(',')[1];
        this.imagenesBase64.update(arr => [...arr, base64]);
      };
      reader.readAsDataURL(file);
    });
  }

  guardar(estado: 'En revisión' | 'Borrador') {
    if (this.form.invalid) {
      alert("Formulario incompleto");
      return;
    }

    if (this.imagenesBase64().length < 3) {
      alert("Debes subir al menos 3 imágenes");
      return;
    }

    const cliente = this.storage.GetDatosCliente()();
    if (!cliente) {
      alert("No hay cliente logueado");
      return;
    }

    const anuncio = {
      ...this.form.value,
      imagenes: this.imagenesBase64(),
      estadoAnuncio: estado
    };

    const respSignal = this.fetchNode.CrearAnuncio(cliente._id, anuncio);

    effect(() => {
      const r = respSignal();
      if (r.codigo === 0) {
        this.storage.SetDatosCliente(r.datos);
        alert("Anuncio guardado correctamente");
      }
    });
  }
}
