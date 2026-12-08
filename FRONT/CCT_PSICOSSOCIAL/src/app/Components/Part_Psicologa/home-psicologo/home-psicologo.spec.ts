import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HomePsicologo } from './home-psicologo';

describe('HomePsicologo', () => {
  let component: HomePsicologo;
  let fixture: ComponentFixture<HomePsicologo>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HomePsicologo],
    }).compileComponents();

    fixture = TestBed.createComponent(HomePsicologo);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
