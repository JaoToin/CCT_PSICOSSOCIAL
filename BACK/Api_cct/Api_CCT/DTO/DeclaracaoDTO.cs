namespace Api_CCT.DTO;

public class DeclaracaoDTO
{
    public int IdDeclaracao { get; set; }
    public int IdAgendamento { get; set; }
    public string? CodigoValidacao { get; set; }
    public DateTime DataAtendimento { get; set; }
    public DateTime? Emitido { get; set; }
}