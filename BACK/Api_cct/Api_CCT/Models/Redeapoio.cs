using System;
using System.Collections.Generic;

namespace Api_CCT.Models;

public partial class Redeapoio
{
    public int IdredeApoio { get; set; }

    public string? NomeInstituicao { get; set; }

    public string? TipoServico { get; set; }

    public string? Especialidade { get; set; }

    public string? Endereco { get; set; }

    public string? Telefone { get; set; }

    public sbyte? AtendimentoGratuito { get; set; }

    public virtual ICollection<Encaminhamento> Encaminhamentos { get; set; } = new List<Encaminhamento>();
}