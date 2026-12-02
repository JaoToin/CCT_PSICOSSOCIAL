import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AgendarConsulta } from './agendar-consulta';

describe('AgendarConsulta', () => {
  let component: AgendarConsulta;
  let fixture: ComponentFixture<AgendarConsulta>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AgendarConsulta],
    }).compileComponents();

    fixture = TestBed.createComponent(AgendarConsulta);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
