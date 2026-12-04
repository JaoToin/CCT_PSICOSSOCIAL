using System;
using System.Collections.Generic;

namespace Api_CCT.Models;

public partial class Psicologo
{
    public int Idpsicologos { get; set; }

    public int Idusuario { get; set; }

    public string NomePsicologo { get; set; } = null!;

    public string Cpf { get; set; } = null!;

    public string CrpNumero { get; set; } = null!;

    public string CrpUf { get; set; } = null!;

    public virtual ICollection<Agendum> Agenda { get; set; } = new List<Agendum>();

    public virtual ICollection<Consultum> Consulta { get; set; } = new List<Consultum>();

    public virtual ICollection<Encaminhamento> Encaminhamentos { get; set; } = new List<Encaminhamento>();

    public virtual Usuario IdusuarioNavigation { get; set; } = null!;

    public virtual ICollection<Prontuario> Prontuarios { get; set; } = new List<Prontuario>();
}
