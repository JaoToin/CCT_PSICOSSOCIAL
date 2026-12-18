namespace Api_CCT.DTO;

public class ConsultaDTO
{
    public int IdAgendamento { get; set; }
    public int IdAgenda { get; set; }
    public int IdAlunos { get; set; }
    public int IdPsicologos { get; set; }
    public DateTime? DataHora { get; set; }
    public string? Status { get; set; }
    public string? CheckinEmocional { get; set; }
    public string? AutoDescricao { get; set; }
    public int NivelUrgencia { get; set; }
}