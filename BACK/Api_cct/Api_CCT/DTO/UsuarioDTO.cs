namespace Api_CCT.DTO;

public class UsuarioDTO
{
    public int IdUsuario { get; set; }
    public string Email { get; set; } = string.Empty;
    public string? Senha { get; set; }
    public string? Perfil { get; set; }
    public bool Ativo { get; set; }
    public DateTime? AceitoLGPD { get; set; }
}