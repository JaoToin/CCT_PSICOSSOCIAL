namespace Api_CCT.DTO;

public class AgendaDTO
{
    public int IdAgenda { get; set; }
    public int IdPsicologos { get; set; }
    public int DiaSemana { get; set; }
    public string Hora { get; set; } = string.Empty;
    public string? LocalUnidade { get; set; }
    public string? StatusAgenda { get; set; }
}