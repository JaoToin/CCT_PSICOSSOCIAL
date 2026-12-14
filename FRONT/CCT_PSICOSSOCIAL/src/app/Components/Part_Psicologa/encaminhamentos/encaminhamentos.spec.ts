import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Encaminhamentos } from './encaminhamentos';

describe('Encaminhamentos', () => {
  let component: Encaminhamentos;
  let fixture: ComponentFixture<Encaminhamentos>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Encaminhamentos],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(Encaminhamentos);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
