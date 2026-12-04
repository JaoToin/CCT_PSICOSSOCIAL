using System;
using System.Collections.Generic;

namespace Api_CCT.Models;

public partial class Redeapoio
{
    public int IdredeApoio { get; set; }

    public string NomeInstituicao { get; set; } = null!;

    public string TipoServico { get; set; } = null!;

    public string Especialidade { get; set; } = null!;

    public string Endereco { get; set; } = null!;

    public string Telefone { get; set; } = null!;

    public sbyte AtendimentoGratuito { get; set; }

    public virtual ICollection<Encaminhamento> Encaminhamentos { get; set; } = new List<Encaminhamento>();
}
