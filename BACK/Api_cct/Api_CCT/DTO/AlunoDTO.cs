namespace Api_CCT.DTO
{
    public class AlunoDTO
    {
        public int Idalunos { get; set; }
        public int Idusuario { get; set; }
        public string Nome { get; set; } = string.Empty;
        public string? NomeSocial { get; set; }
        public DateOnly DataNascimento { get; set; }
        public string Matricula { get; set; } = string.Empty;
        public string SerieCurso { get; set; } = string.Empty;
        public string Turno { get; set; } = string.Empty;
        public string Telefone { get; set; } = string.Empty;

        public UsuarioDTO? IdusuarioNavigation { get; set; }
    }
}
