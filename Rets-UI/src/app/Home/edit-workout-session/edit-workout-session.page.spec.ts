import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EditWorkoutSessionPage } from './edit-workout-session.page';

describe('EditWorkoutSessionPage', () => {
  let component: EditWorkoutSessionPage;
  let fixture: ComponentFixture<EditWorkoutSessionPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(EditWorkoutSessionPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
