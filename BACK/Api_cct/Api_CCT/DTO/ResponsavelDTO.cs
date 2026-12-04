namespace Api_CCT.DTO
{
    public class ResponsavelDTO
    {
        public int IdResponsavel { get; set; }
        public int IdAluno { get; set; } // Faltava a FK do aluno
        public string Nome { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Telefone { get; set; } = string.Empty;
        public string Cpf { get; set; } = string.Empty;
    }
}
