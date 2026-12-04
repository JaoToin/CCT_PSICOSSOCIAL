using System;
using System.Collections.Generic;

namespace Api_CCT.Models;

public partial class Consultum
{
    public int Idagendamento { get; set; }

    public int Idalunos { get; set; }

    public int Idagenda { get; set; }

    public int Idpsicologos { get; set; }

    public DateTime DataHora { get; set; }

    public string Status { get; set; } = null!;

    public string CheckinEmocional { get; set; } = null!;

    public string? AutoDescricao { get; set; }

    public int NivelUrgencia { get; set; }

    public virtual ICollection<Declaracao> Declaracaos { get; set; } = new List<Declaracao>();

    public virtual Agendum IdagendaNavigation { get; set; } = null!;

    public virtual Aluno IdalunosNavigation { get; set; } = null!;

    public virtual Psicologo IdpsicologosNavigation { get; set; } = null!;

    public virtual ICollection<Prontuario> Prontuarios { get; set; } = new List<Prontuario>();
}
