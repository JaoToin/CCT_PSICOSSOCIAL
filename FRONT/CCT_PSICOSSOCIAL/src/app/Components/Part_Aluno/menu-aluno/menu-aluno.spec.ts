import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MenuAluno } from './menu-aluno';

describe('MenuAluno', () => {
  let component: MenuAluno;
  let fixture: ComponentFixture<MenuAluno>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MenuAluno],
    }).compileComponents();

    fixture = TestBed.createComponent(MenuAluno);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
