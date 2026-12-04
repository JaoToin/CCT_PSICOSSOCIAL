using System;
using System.Collections.Generic;

namespace Api_CCT.Models;

public partial class Contatosemergencium
{
    public int Idcontatosemergencia { get; set; }

    public int Idalunos { get; set; }

    public string TelefoneEmergencia { get; set; } = null!;

    public string ParentescoEmergencia { get; set; } = null!;

    public string NomeEmergencia { get; set; } = null!;

    public virtual Aluno IdalunosNavigation { get; set; } = null!;
}
