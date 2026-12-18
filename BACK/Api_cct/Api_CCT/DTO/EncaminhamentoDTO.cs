namespace Api_CCT.DTO;

public class EncaminhamentoDTO
{
    public int IdEncaminhamento { get; set; }
    public int IdAlunos { get; set; }
    public int IdPsicologos { get; set; }
    public int IdRedeApoio { get; set; }
    public string? TipoProfissional { get; set; }
    public string? MotivoTecnico { get; set; }
    public string? Prioridade { get; set; }
    public DateTime? DataEmissao { get; set; }
}