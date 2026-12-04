using NuGet.Packaging.Signing;

namespace Api_CCT.DTO
{
    public class ConsultaDTO
    {
        public int IdConsulta { get; set; }
        public int IdAluno { get; set; }     // Faltava a FK do aluno
        public int IdAgenda { get; set; }    // Faltava a FK da agenda
        public int IdPsicologo { get; set; } // Faltava a FK do psicólogo
        public DateTime DataHora { get; set; } // Corrigido de NuGet Timestamp para DateTime
        public string Status { get; set; } = string.Empty;
        public string CheckIn { get; set; } = string.Empty;
        public string? AutoDescricao { get; set; }
        public int NivelUrgencia { get; set; }
    }

}
