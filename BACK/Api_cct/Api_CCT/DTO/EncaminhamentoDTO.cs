namespace Api_CCT.DTO
{
    public class EncaminhamentoDTO
    {
        public int IdEncaminhamento { get; set; }
        public int IdPsicologo { get; set; } // Faltava a FK do psicólogo
        public int IdRedeApoio { get; set; } // Faltava a FK da rede de apoio
        public int IdAluno { get; set; }     // Faltava a FK do aluno
        public DateTime Data { get; set; }
        public string Profissional { get; set; } = string.Empty;
        public string Motivo { get; set; } = string.Empty;
        public string Prioridade { get; set; } = string.Empty;
    }
}
