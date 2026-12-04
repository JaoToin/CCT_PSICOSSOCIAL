namespace Api_CCT.DTO
{
    public class ProntuarioDTO
    {
        public int IdProntuario { get; set; }
        public int IdPsicologo { get; set; }   // Faltava a FK do psicólogo
        public int IdAluno { get; set; }       // Faltava a FK do aluno
        public int IdAgendamento { get; set; } // Faltava a FK da consulta/agendamento
        public DateTime Criado { get; set; }
        public DateTime Atualizado { get; set; }
        public string Evolucao { get; set; } = string.Empty;
        public int NumeroSessao { get; set; }
        public string Hipotese { get; set; } = string.Empty;
        public string Acao { get; set; } = string.Empty;
    }
}
