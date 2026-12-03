import { AlunoModule } from "./aluno"

export class EncaminhamentosModule{
  IdEncaminhamento: number = 0
  IdPsicologo: number = 0
  IdRedeDeApoio: number = 0
  IdAluno!: AlunoModule
  TipoProfissional: string = ''
  MotivoTecnico: string = ''
  Prioridade: string = ''
  DataEmissao: Date = new Date
}
