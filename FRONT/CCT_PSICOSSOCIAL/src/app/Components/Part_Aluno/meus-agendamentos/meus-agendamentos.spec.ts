import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { vi } from 'vitest';
import { ConsultaService } from '../../../services/consulta';
import { DeclaracaoService } from '../../../services/declaracao';
import { ConsultaModule } from '../../../models/consulta';
import { MeusAgendamentos } from './meus-agendamentos';

describe('MeusAgendamentos', () => {
  let component: MeusAgendamentos;
  let fixture: ComponentFixture<MeusAgendamentos>;
  const consulta = new ConsultaModule();
  consulta.IdConsulta = 42;
  consulta.Status = 'AGENDADO';
  consulta.DataHora = new Date(Date.now() + 60_000);
  const consultaService = {
    listarConsultas: vi.fn(() => of([consulta])),
    atualizarStatus: vi.fn(() => of(undefined)),
  };
  const declaracaoService = {
    adicionarDeclaracao: vi.fn(() => of(undefined)),
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    consulta.Status = 'AGENDADO';
    localStorage.setItem('cct_idPerfil', '7');
    await TestBed.configureTestingModule({
      imports: [MeusAgendamentos],
      providers: [
        provideRouter([]),
        { provide: ConsultaService, useValue: consultaService },
        { provide: DeclaracaoService, useValue: declaracaoService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(MeusAgendamentos);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  afterEach(() => {
    localStorage.removeItem('cct_idPerfil');
    vi.restoreAllMocks();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('loads the logged-in student appointments and calculates the summary', () => {
    expect(consultaService.listarConsultas).toHaveBeenCalledWith(7);
    expect(component.consultas()).toHaveLength(1);
    expect(component.agendadas()).toBe(1);
    expect(component.proximoAtendimento()?.IdConsulta).toBe(42);
  });

  it('cancels a scheduled appointment and updates its displayed status', () => {
    vi.spyOn(globalThis, 'confirm').mockReturnValue(true);

    component.cancelarConsulta(consulta);

    expect(consultaService.atualizarStatus).toHaveBeenCalledWith(42, 'CANCELADO');
    expect(component.canceladas()).toBe(1);
  });
});
