using System;
using System.Collections.Generic;

namespace Api_CCT.Models;

public partial class Encaminhamento
{
    public int Idencaminhamento { get; set; }

    public int Idpsicologos { get; set; }

    public int IdredeApoio { get; set; }

    public int Idalunos { get; set; }

    public string TipoProfissional { get; set; } = null!;

    public string MotivoTecnico { get; set; } = null!;

    public string Prioridade { get; set; } = null!;

    public DateTime DataEmissao { get; set; }

    public virtual Aluno IdalunosNavigation { get; set; } = null!;

    public virtual Psicologo IdpsicologosNavigation { get; set; } = null!;

    public virtual Redeapoio IdredeApoioNavigation { get; set; } = null!;
}
