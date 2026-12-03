import { AlunoModule } from "./aluno"
import { ConsultaModule } from "./consulta"

export class ProntuarioModule{
  IdProntuario: number = 0
  IdPsicologo: number = 0
  IdAluno!: AlunoModule
  IdConsulta!: ConsultaModule
  NumeroSessao: number = 0
  RegistroEvolucao: string = ''
  Hipotese: string = ''
  PlanoAcao: string = ''
  CriadoEm: Date = new Date
  AtualizadoEm: Date =  new Date
}
