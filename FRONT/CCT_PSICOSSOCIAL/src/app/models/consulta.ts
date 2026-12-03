import { AlunoModule } from "./aluno"
import { AgendaModule } from "./agenda"
import { Timestamp } from "../../../node_modules/rxjs/dist/types/index"

export class ConsultaModule{
  IdConsulta: number = 0
  IdAluno!: AlunoModule
  IdAgenda!: AgendaModule
  IdPsicologo: number = 0
  DataHora: Date = new Date
  Status: string = ''
  CheckinEmocional: string = ''
  AutoDescricao: string = ''
  NivelUrgencia: number = 0
}
