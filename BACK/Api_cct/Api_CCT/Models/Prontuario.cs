using System;
using System.Collections.Generic;

namespace Api_CCT.Models;

public partial class Prontuario
{
    public int Idprontuario { get; set; }

    public int Idpsicologos { get; set; }

    public int Idalunos { get; set; }

    public int Idagendamento { get; set; }

    public int NumeroSessao { get; set; }

    public string RegistroEvolucao { get; set; } = null!;

    public string Hipotese { get; set; } = null!;

    public string PlanoAcao { get; set; } = null!;

    public DateTime CriadoEm { get; set; }

    public DateTime AtualizadoEm { get; set; }

    public virtual Consultum IdagendamentoNavigation { get; set; } = null!;

    public virtual Aluno IdalunosNavigation { get; set; } = null!;

    public virtual Psicologo IdpsicologosNavigation { get; set; } = null!;
}
