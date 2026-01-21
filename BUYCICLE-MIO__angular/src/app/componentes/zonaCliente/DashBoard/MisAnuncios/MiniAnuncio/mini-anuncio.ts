import { Component, Input } from '@angular/core';
import { IAnuncio } from '../../../../../modelos/interfaces_ORM/ICliente';

@Component({
  selector: 'app-mini-anuncio',
  standalone: true,
  templateUrl: './mini-anuncio.html',
  styleUrls: ['./mini-anuncio.css'],
})
export class MiniAnuncio {

  @Input() anuncio!: IAnuncio;

}
