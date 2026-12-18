namespace Api_CCT.DTO;

public class ProntuarioDTO
{
    public int IdProntuario { get; set; }
    public int IdAgendamento { get; set; }
    public int IdAlunos { get; set; }
    public int IdPsicologos { get; set; }
    public int NumeroSessao { get; set; }
    public string? Hipotese { get; set; }
    public string? PlanoAcao { get; set; }
    public string? RegistroEvolucao { get; set; }
    public DateTime? CriadoEm { get; set; }
    public DateTime? AtualizadoEm { get; set; }
}