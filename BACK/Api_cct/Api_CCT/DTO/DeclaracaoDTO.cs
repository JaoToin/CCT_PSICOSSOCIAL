namespace Api_CCT.DTO
{
    public class DeclaracaoDTO
    {
        public int IdDeclaracao { get; set; }
        public int IdAgendamento { get; set; } // Faltava a FK da consulta/agendamento
        public DateTime Data { get; set; }
        public DateTime Emitido { get; set; }
        public string Codigo { get; set; } = string.Empty;
    }
}
