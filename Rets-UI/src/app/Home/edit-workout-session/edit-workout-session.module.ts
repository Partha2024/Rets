import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { EditWorkoutSessionPageRoutingModule } from './edit-workout-session-routing.module';

import { EditWorkoutSessionPage } from './edit-workout-session.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    EditWorkoutSessionPageRoutingModule
  ],
  declarations: [EditWorkoutSessionPage]
})
export class EditWorkoutSessionPageModule {}
