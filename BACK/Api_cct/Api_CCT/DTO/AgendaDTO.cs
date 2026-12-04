namespace Api_CCT.DTO
{
    public class AgendaDTO
    {
        public int IdAgenda { get; set; }
        public int IdPsicologo { get; set; } // Faltava a FK do psicólogo
        public int Dia { get; set; }
        public TimeOnly Hora { get; set; }
        public string Local { get; set; } = string.Empty;
        public string Status { get; set; } = "DISPONIVEL";
    }
}
