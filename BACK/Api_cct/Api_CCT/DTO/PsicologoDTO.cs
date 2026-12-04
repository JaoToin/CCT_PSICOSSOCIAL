namespace Api_CCT.DTO
{
    public class PsicologoDTO
    {
        public int Id { get; set; }
        public int IdUsuario { get; set; } // Faltava a FK do usuário
        public string Nome { get; set; } = string.Empty;
        public string Cpf { get; set; } = string.Empty; // Corrigido de int para string
        public string CrpNumero { get; set; } = string.Empty;
        public string CrpEstado { get; set; } = string.Empty;
    }
}
