import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Psicologa } from './psicologa';

describe('Psicologa', () => {
  let component: Psicologa;
  let fixture: ComponentFixture<Psicologa>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Psicologa],
    }).compileComponents();

    fixture = TestBed.createComponent(Psicologa);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
