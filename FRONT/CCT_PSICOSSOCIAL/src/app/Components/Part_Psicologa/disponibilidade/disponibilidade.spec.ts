import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Disponibilidade } from './disponibilidade';

describe('Disponibilidade', () => {
  let component: Disponibilidade;
  let fixture: ComponentFixture<Disponibilidade>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Disponibilidade],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(Disponibilidade);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
