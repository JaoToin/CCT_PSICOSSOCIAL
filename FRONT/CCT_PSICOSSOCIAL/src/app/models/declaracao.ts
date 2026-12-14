import { ConsultaModule } from "./consulta"

export class DeclaracaoModule{
  IdDeclaracao: number = 0
  IdConsulta!: ConsultaModule
  DataAtendimento: Date = new Date()
  Emitido: Date = new Date()
  CodigoValidacao: string = ''
}
