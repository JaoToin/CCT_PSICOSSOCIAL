using System;
using System.Collections.Generic;

namespace Api_CCT.Models;

public partial class Responsavel
{
    public int Idresponsavel { get; set; }

    public int Idalunos { get; set; }

    public string NomeResponsavel { get; set; } = null!;

    public string Cpf { get; set; } = null!;

    public string Email { get; set; } = null!;

    public string Telefone { get; set; } = null!;

    public virtual Aluno IdalunosNavigation { get; set; } = null!;
}
