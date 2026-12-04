namespace Api_CCT.DTO
{
    public class RedeApoioDTO
    {
        public int IdRedeApoio { get; set; }
        public string Nome { get; set; } = string.Empty;
        public string Servico { get; set; } = string.Empty;
        public string Especialidade { get; set; } = string.Empty;
        public string Endereco { get; set; } = string.Empty;
        public string Telefone { get; set; } = string.Empty;
        public bool AtendimentoGratuito { get; set; } // Estava faltando este campo do banco
    }
}
