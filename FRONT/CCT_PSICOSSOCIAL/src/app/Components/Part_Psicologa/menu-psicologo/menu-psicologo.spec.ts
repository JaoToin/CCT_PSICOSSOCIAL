import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MenuPsicologo } from './menu-psicologo';

describe('MenuPsicologo', () => {
  let component: MenuPsicologo;
  let fixture: ComponentFixture<MenuPsicologo>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MenuPsicologo],
    }).compileComponents();

    fixture = TestBed.createComponent(MenuPsicologo);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
