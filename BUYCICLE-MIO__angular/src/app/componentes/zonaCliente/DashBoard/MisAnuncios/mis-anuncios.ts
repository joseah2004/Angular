import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import { StorageGlobal } from '../../../../servicios/storage-global';
import { MiniAnuncio } from './MiniAnuncio/mini-anuncio';
import ICliente from '../../../../modelos/interfaces_ORM/ICliente';

@Component({
  selector: 'app-mis-anuncios',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    MiniAnuncio
  ],
  templateUrl: './mis-anuncios.html',
  styleUrls: ['./mis-anuncios.css'],
})
export class MisAnuncios implements OnInit {

  private storage = inject(StorageGlobal);

  cliente: ICliente | null = null;

  estadoSeleccionado: string = 'TODOS';

  todosAnuncios: ICliente['misAnuncios'] = [];
  anunciosFiltrados: ICliente['misAnuncios'] = [];

  ngOnInit(): void {
    const clienteSignal = this.storage.GetDatosCliente();
    this.cliente = clienteSignal(); 

    if (this.cliente && this.cliente.misAnuncios) {
      this.todosAnuncios = this.cliente.misAnuncios;
      this.filtrarAnuncios('TODOS');
    }
  }

  filtrarAnuncios(estado: string): void {
    this.estadoSeleccionado = estado;

    if (estado === 'TODOS') {
      this.anunciosFiltrados = this.todosAnuncios;
    } else {
      this.anunciosFiltrados = this.todosAnuncios.filter(
        anuncio => anuncio.estadoAnuncio === estado
      );
    }
  }
}
