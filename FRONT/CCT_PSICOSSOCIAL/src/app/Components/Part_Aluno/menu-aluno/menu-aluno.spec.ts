import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { MenuAluno } from './menu-aluno';

describe('MenuAluno', () => {
  let component: MenuAluno;
  let fixture: ComponentFixture<MenuAluno>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MenuAluno],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(MenuAluno);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
