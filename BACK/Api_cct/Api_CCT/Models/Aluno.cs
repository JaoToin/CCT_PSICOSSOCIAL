using System;
using System.Collections.Generic;

namespace Api_CCT.Models;

public partial class Aluno
{
    public int Idalunos { get; set; }

    public int Idusuario { get; set; }

    public string Nome { get; set; } = null!;

    public string? NomeSocial { get; set; }

    public DateOnly DataNascimento { get; set; }

    public string Matricula { get; set; } = null!;

    public string SerieCurso { get; set; } = null!;

    public string Turno { get; set; } = null!;

    public string Telefone { get; set; } = null!;

    public virtual ICollection<Consultum> Consulta { get; set; } = new List<Consultum>();

    public virtual ICollection<Contatosemergencium> Contatosemergencia { get; set; } = new List<Contatosemergencium>();

    public virtual ICollection<Encaminhamento> Encaminhamentos { get; set; } = new List<Encaminhamento>();

    public virtual Usuario IdusuarioNavigation { get; set; } = null!;

    public virtual ICollection<Prontuario> Prontuarios { get; set; } = new List<Prontuario>();

    public virtual ICollection<Responsavel> Responsavels { get; set; } = new List<Responsavel>();
}
