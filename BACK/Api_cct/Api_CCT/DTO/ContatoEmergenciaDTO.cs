namespace Api_CCT.DTO
{
    public class ContatoEmergenciaDTO
    {
        public int IdContatoEmergencia { get; set; }
        public int IdAluno { get; set; } // Faltava a FK do aluno
        public string Nome { get; set; } = string.Empty;
        public string Telefone { get; set; } = string.Empty;
        public string Relacao { get; set; } = string.Empty;
    }
}
