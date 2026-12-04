namespace Api_CCT.DTO
{
    public class UsuarioDTO
    {
        public int IdUsuario { get; set; }
        public string Email { get; set; } = string.Empty;
        public string? Senha { get; set; } // Anulável para não precisar devolver no GET
        public string Perfil { get; set; } = string.Empty;
        public bool Ativo { get; set; } = true;
        public DateTime AceitoLGPD { get; set; }
    }
}
