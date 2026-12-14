import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { HomeAluno } from './home';

describe('HomeAluno', () => {
  let component: HomeAluno;
  let fixture: ComponentFixture<HomeAluno>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HomeAluno],
      providers: [provideRouter([])],
    })
      .compileComponents();

    fixture = TestBed.createComponent(HomeAluno);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
