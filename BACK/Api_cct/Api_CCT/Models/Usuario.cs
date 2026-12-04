using System;
using System.Collections.Generic;

namespace Api_CCT.Models;

public partial class Usuario
{
    public int Idusuario { get; set; }

    public string Email { get; set; } = null!;

    public string SenhaUsuario { get; set; } = null!;

    public string Perfil { get; set; } = null!;

    public sbyte Ativo { get; set; }

    public DateTime AceitoLgpd { get; set; }

    public virtual ICollection<Aluno> Alunos { get; set; } = new List<Aluno>();

    public virtual ICollection<Psicologo> Psicologos { get; set; } = new List<Psicologo>();
}
