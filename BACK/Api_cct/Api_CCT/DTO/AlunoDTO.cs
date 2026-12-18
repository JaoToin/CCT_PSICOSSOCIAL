namespace Api_CCT.DTO;

public class AlunoDTO
{
    public int IdAlunos { get; set; }
    public int IdUsuario { get; set; }
    public string? Matricula { get; set; }
    public string? Nome { get; set; }
    public string? NomeSocial { get; set; }
    public DateOnly DataNascimento { get; set; }
    public string? SerieCurso { get; set; }
    public string? Turno { get; set; }
    public string? Telefone { get; set; }
}