import { Component } from '@angular/core';
import { Breadcrumb } from './../../components/breadcrumb/breadcrumb';

@Component({
  selector: 'app-header',
  imports: [Breadcrumb],
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class Header {

}
