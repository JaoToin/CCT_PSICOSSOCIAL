using System;
using System.Collections.Generic;

namespace Api_CCT.Models;

public partial class Agendum
{
    public int Idagenda { get; set; }

    public int Idpsicologos { get; set; }

    public int DiaSemana { get; set; }

    public TimeOnly Hora { get; set; }

    public string LocalUnidade { get; set; } = null!;

    public string StatusAgenda { get; set; } = null!;

    public virtual ICollection<Consultum> Consulta { get; set; } = new List<Consultum>();

    public virtual Psicologo IdpsicologosNavigation { get; set; } = null!;
}
