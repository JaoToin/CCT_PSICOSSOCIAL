import { ConsultaModule } from "./consulta"

export class DeclaracaoModule{
  IdDeclaracao: number = 0
  IdConsulta!: ConsultaModule
  DataAtendimento: Date  = new Date    //modificar para dateTime
  Emitido: Date = new Date         // Tambem modificar para dateTime
  CodigoValidacao: string = ''
}
