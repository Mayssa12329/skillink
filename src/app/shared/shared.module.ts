import { NgModule } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { NgChartsModule } from 'ng2-charts';
import { NavbarComponent } from './navbar/navbar.component';
import { FooterComponent } from './footer/footer.component';

/**
 * MODULE PARTAGÉ (SHARED MODULE)
 * Ce module regroupe les composants et modules qui sont utilisés à plusieurs endroits 
 * dans l'application (ex: Navbar, Footer). Il permet d'éviter les répétitions de code.
 */
@NgModule({
  declarations: [
    NavbarComponent, // Barre de navigation supérieure
    FooterComponent  // Pied de page
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule,
    NgChartsModule
  ],
  exports: [
    // On exporte ces éléments pour qu'ils soient utilisables dans les autres modules (AppModule, AdminModule)
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule,
    NgChartsModule,
    NavbarComponent,
    FooterComponent
  ],
  providers: [DatePipe]
})
export class SharedModule { }