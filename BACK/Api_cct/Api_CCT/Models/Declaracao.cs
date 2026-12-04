using System;
using System.Collections.Generic;

namespace Api_CCT.Models;

public partial class Declaracao
{
    public int Iddeclaracao { get; set; }

    public int Idagendamento { get; set; }

    public DateTime DataAtendimento { get; set; }

    public DateTime Emitido { get; set; }

    public string CodigoValidacao { get; set; } = null!;

    public virtual Consultum IdagendamentoNavigation { get; set; } = null!;
}
