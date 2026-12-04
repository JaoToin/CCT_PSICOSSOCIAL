using Api_CCT.Service;
using Microsoft.EntityFrameworkCore;
using Pomelo.EntityFrameworkCore.MySql.Scaffolding.Internal;
using System;
using System.Collections.Generic;

namespace Api_CCT.Models;

public partial class BdCctContext : DbContext
{
    private readonly CriptografiaService _crypto;

    public BdCctContext(DbContextOptions<BdCctContext> options, CriptografiaService crypto)
        : base(options)
    {
        _crypto = crypto;
    }

    public virtual DbSet<Agendum> Agenda { get; set; }

    public virtual DbSet<Aluno> Alunos { get; set; }

    public virtual DbSet<Consultum> Consulta { get; set; }

    public virtual DbSet<Contatosemergencium> Contatosemergencia { get; set; }

    public virtual DbSet<Declaracao> Declaracaos { get; set; }

    public virtual DbSet<Encaminhamento> Encaminhamentos { get; set; }

    public virtual DbSet<Prontuario> Prontuarios { get; set; }

    public virtual DbSet<Psicologo> Psicologos { get; set; }

    public virtual DbSet<Redeapoio> Redeapoios { get; set; }

    public virtual DbSet<Responsavel> Responsavels { get; set; }

    public virtual DbSet<Usuario> Usuarios { get; set; }

    protected override void OnConfiguring(DbContextOptionsBuilder optionsBuilder)
    {
        if (!optionsBuilder.IsConfigured)
        {
            optionsBuilder.UseMySql(
                "server=localhost;port=3306;database=bd_cct;uid=root",
                Microsoft.EntityFrameworkCore.ServerVersion.Parse("10.4.32-mariadb"));
        }
    }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder
            .UseCollation("utf8mb4_general_ci")
            .HasCharSet("utf8mb4");

        modelBuilder.Entity<Agendum>(entity =>
        {
            entity.HasKey(e => e.Idagenda).HasName("PRIMARY");

            entity.ToTable("agenda");

            entity.HasIndex(e => e.Idpsicologos, "fk_agenda_psicologos1_idx");

            entity.Property(e => e.Idagenda)
                .HasColumnType("int(11)")
                .HasColumnName("idagenda");
            entity.Property(e => e.DiaSemana)
                .HasColumnType("int(11)")
                .HasColumnName("dia_semana");
            entity.Property(e => e.Hora)
                .HasColumnType("time")
                .HasColumnName("hora");
            entity.Property(e => e.Idpsicologos)
                .HasColumnType("int(11)")
                .HasColumnName("idpsicologos");
            entity.Property(e => e.LocalUnidade)
                .HasMaxLength(45)
                .HasColumnName("local_unidade");
            entity.Property(e => e.StatusAgenda)
                .HasMaxLength(45)
                .HasColumnName("status_agenda");

            entity.HasOne(d => d.IdpsicologosNavigation).WithMany(p => p.Agenda)
                .HasForeignKey(d => d.Idpsicologos)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("fk_agenda_psicologos1");
        });

        modelBuilder.Entity<Aluno>(entity =>
        {
            entity.HasKey(e => e.Idalunos).HasName("PRIMARY");

            entity.ToTable("alunos");

            entity.HasIndex(e => e.Idusuario, "fk_alunos_usuario1_idx");

            entity.HasIndex(e => e.Matricula, "matricula_UNIQUE").IsUnique();

            entity.Property(e => e.Idalunos)
                .HasColumnType("int(11)")
                .HasColumnName("idalunos");
            entity.Property(e => e.DataNascimento).HasColumnName("data_nascimento");
            entity.Property(e => e.Idusuario)
                .HasColumnType("int(11)")
                .HasColumnName("idusuario");
            entity.Property(e => e.Matricula)
                .HasMaxLength(100)
                .HasColumnName("matricula");
            entity.Property(e => e.Nome)
                .HasMaxLength(100)
                .HasColumnName("nome");
            entity.Property(e => e.NomeSocial)
                .HasMaxLength(100)
                .HasColumnName("nome_social");
            entity.Property(e => e.SerieCurso)
                .HasMaxLength(45)
                .HasColumnName("serie_curso");
            entity.Property(e => e.Telefone)
                .HasMaxLength(255)
                .HasColumnName("telefone");
            entity.Property(e => e.Turno)
                .HasMaxLength(45)
                .HasColumnName("turno");

            entity.HasOne(d => d.IdusuarioNavigation).WithMany(p => p.Alunos)
                .HasForeignKey(d => d.Idusuario)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("fk_alunos_usuario1");
        });

        modelBuilder.Entity<Consultum>(entity =>
        {
            entity.HasKey(e => e.Idagendamento).HasName("PRIMARY");

            entity.ToTable("consulta");

            entity.HasIndex(e => e.Idagenda, "fk_agendamento_agenda1_idx");

            entity.HasIndex(e => e.Idalunos, "fk_agendamento_alunos1_idx");

            entity.HasIndex(e => e.Idpsicologos, "fk_agendamento_psicologos1_idx");

            entity.Property(e => e.Idagendamento)
                .HasColumnType("int(11)")
                .HasColumnName("idagendamento");
            entity.Property(e => e.AutoDescricao)
                .HasColumnType("text")
                .HasColumnName("auto_descricao");
            entity.Property(e => e.CheckinEmocional)
                .HasMaxLength(45)
                .HasColumnName("checkin_emocional");
            entity.Property(e => e.DataHora)
                .HasDefaultValueSql("current_timestamp()")
                .HasColumnType("timestamp")
                .HasColumnName("data_hora");
            entity.Property(e => e.Idagenda)
                .HasColumnType("int(11)")
                .HasColumnName("idagenda");
            entity.Property(e => e.Idalunos)
                .HasColumnType("int(11)")
                .HasColumnName("idalunos");
            entity.Property(e => e.Idpsicologos)
                .HasColumnType("int(11)")
                .HasColumnName("idpsicologos");
            entity.Property(e => e.NivelUrgencia)
                .HasColumnType("int(11)")
                .HasColumnName("nivel_urgencia");
            entity.Property(e => e.Status)
                .HasMaxLength(45)
                .HasColumnName("status");

            entity.HasOne(d => d.IdagendaNavigation).WithMany(p => p.Consulta)
                .HasForeignKey(d => d.Idagenda)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("fk_agendamento_agenda1");

            entity.HasOne(d => d.IdalunosNavigation).WithMany(p => p.Consulta)
                .HasForeignKey(d => d.Idalunos)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("fk_agendamento_alunos1");

            entity.HasOne(d => d.IdpsicologosNavigation).WithMany(p => p.Consulta)
                .HasForeignKey(d => d.Idpsicologos)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("fk_agendamento_psicologos1");
        });

        modelBuilder.Entity<Contatosemergencium>(entity =>
        {
            entity.HasKey(e => e.Idcontatosemergencia).HasName("PRIMARY");

            entity.ToTable("contatosemergencia");

            entity.HasIndex(e => e.Idalunos, "fk_contatosemergencia_alunos1_idx");

            entity.Property(e => e.Idcontatosemergencia)
                .HasColumnType("int(11)")
                .HasColumnName("idcontatosemergencia");
            entity.Property(e => e.Idalunos)
                .HasColumnType("int(11)")
                .HasColumnName("idalunos");
            entity.Property(e => e.NomeEmergencia)
                .HasMaxLength(100)
                .HasColumnName("nome_emergencia");
            entity.Property(e => e.ParentescoEmergencia)
                .HasMaxLength(45)
                .HasColumnName("parentesco_emergencia");
            entity.Property(e => e.TelefoneEmergencia)
                .HasMaxLength(255)
                .HasColumnName("telefone_emergencia");

            entity.HasOne(d => d.IdalunosNavigation).WithMany(p => p.Contatosemergencia)
                .HasForeignKey(d => d.Idalunos)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("fk_contatosemergencia_alunos1");
        });

        modelBuilder.Entity<Declaracao>(entity =>
        {
            entity.HasKey(e => e.Iddeclaracao).HasName("PRIMARY");

            entity.ToTable("declaracao");

            entity.HasIndex(e => e.CodigoValidacao, "codigo_validacao_UNIQUE").IsUnique();

            entity.HasIndex(e => e.Idagendamento, "fk_declaracao_agendamento1_idx");

            entity.Property(e => e.Iddeclaracao)
                .HasColumnType("int(11)")
                .HasColumnName("iddeclaracao");
            entity.Property(e => e.CodigoValidacao)
                .HasMaxLength(45)
                .HasColumnName("codigo_validacao");
            entity.Property(e => e.DataAtendimento)
                .HasColumnType("datetime")
                .HasColumnName("data_atendimento");
            entity.Property(e => e.Emitido)
                .HasDefaultValueSql("current_timestamp()")
                .HasColumnType("datetime")
                .HasColumnName("emitido");
            entity.Property(e => e.Idagendamento)
                .HasColumnType("int(11)")
                .HasColumnName("idagendamento");

            entity.HasOne(d => d.IdagendamentoNavigation).WithMany(p => p.Declaracaos)
                .HasForeignKey(d => d.Idagendamento)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("fk_declaracao_agendamento1");
        });

        modelBuilder.Entity<Encaminhamento>(entity =>
        {
            entity.HasKey(e => e.Idencaminhamento).HasName("PRIMARY");

            entity.ToTable("encaminhamento");

            entity.HasIndex(e => e.Idalunos, "fk_encaminhamento_alunos1_idx");

            entity.HasIndex(e => e.Idpsicologos, "fk_encaminhamento_psicologos1_idx");

            entity.HasIndex(e => e.IdredeApoio, "fk_encaminhamento_redeApoio1_idx");

            entity.Property(e => e.Idencaminhamento)
                .HasColumnType("int(11)")
                .HasColumnName("idencaminhamento");
            entity.Property(e => e.DataEmissao)
                .HasDefaultValueSql("current_timestamp()")
                .HasColumnType("timestamp")
                .HasColumnName("data_emissao");
            entity.Property(e => e.Idalunos)
                .HasColumnType("int(11)")
                .HasColumnName("idalunos");
            entity.Property(e => e.Idpsicologos)
                .HasColumnType("int(11)")
                .HasColumnName("idpsicologos");
            entity.Property(e => e.IdredeApoio)
                .HasColumnType("int(11)")
                .HasColumnName("idredeApoio");
            entity.Property(e => e.MotivoTecnico)
                .HasMaxLength(250)
                .HasColumnName("motivo_tecnico");
            entity.Property(e => e.Prioridade)
                .HasMaxLength(45)
                .HasColumnName("prioridade");
            entity.Property(e => e.TipoProfissional)
                .HasMaxLength(45)
                .HasColumnName("tipo_profissional");

            entity.HasOne(d => d.IdalunosNavigation).WithMany(p => p.Encaminhamentos)
                .HasForeignKey(d => d.Idalunos)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("fk_encaminhamento_alunos1");

            entity.HasOne(d => d.IdpsicologosNavigation).WithMany(p => p.Encaminhamentos)
                .HasForeignKey(d => d.Idpsicologos)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("fk_encaminhamento_psicologos1");

            entity.HasOne(d => d.IdredeApoioNavigation).WithMany(p => p.Encaminhamentos)
                .HasForeignKey(d => d.IdredeApoio)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("fk_encaminhamento_redeApoio1");
        });

        modelBuilder.Entity<Prontuario>(entity =>
        {
            entity.HasKey(e => e.Idprontuario).HasName("PRIMARY");

            entity.ToTable("prontuario");

            entity.HasIndex(e => e.Idagendamento, "fk_prontuario_agendamento1_idx");

            entity.HasIndex(e => e.Idalunos, "fk_prontuario_alunos1_idx");

            entity.HasIndex(e => e.Idpsicologos, "fk_prontuario_psicologos1_idx");

            entity.Property(e => e.Idprontuario)
                .HasColumnType("int(11)")
                .HasColumnName("idprontuario");
            entity.Property(e => e.AtualizadoEm)
                .ValueGeneratedOnAddOrUpdate()
                .HasDefaultValueSql("current_timestamp()")
                .HasColumnType("timestamp")
                .HasColumnName("atualizado_em");
            entity.Property(e => e.CriadoEm)
                .HasDefaultValueSql("current_timestamp()")
                .HasColumnType("timestamp")
                .HasColumnName("criado_em");
            entity.Property(e => e.Hipotese)
                .HasColumnType("text")
                .HasColumnName("hipotese");
            entity.Property(e => e.Idagendamento)
                .HasColumnType("int(11)")
                .HasColumnName("idagendamento");
            entity.Property(e => e.Idalunos)
                .HasColumnType("int(11)")
                .HasColumnName("idalunos");
            entity.Property(e => e.Idpsicologos)
                .HasColumnType("int(11)")
                .HasColumnName("idpsicologos");
            entity.Property(e => e.NumeroSessao)
                .HasColumnType("int(11)")
                .HasColumnName("numero_sessao");
            entity.Property(e => e.PlanoAcao)
                .HasColumnType("text")
                .HasColumnName("plano_acao");
            entity.Property(e => e.RegistroEvolucao)
                .HasColumnType("text")
                .HasColumnName("registro_evolucao");

            entity.HasOne(d => d.IdagendamentoNavigation).WithMany(p => p.Prontuarios)
                .HasForeignKey(d => d.Idagendamento)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("fk_prontuario_agendamento1");

            entity.HasOne(d => d.IdalunosNavigation).WithMany(p => p.Prontuarios)
                .HasForeignKey(d => d.Idalunos)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("fk_prontuario_alunos1");

            entity.HasOne(d => d.IdpsicologosNavigation).WithMany(p => p.Prontuarios)
                .HasForeignKey(d => d.Idpsicologos)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("fk_prontuario_psicologos1");
        });

        modelBuilder.Entity<Psicologo>(entity =>
        {
            entity.HasKey(e => e.Idpsicologos).HasName("PRIMARY");

            entity.ToTable("psicologos");

            entity.HasIndex(e => e.Cpf, "cpf_UNIQUE").IsUnique();

            entity.HasIndex(e => e.CrpNumero, "crp_numero_UNIQUE").IsUnique();

            entity.HasIndex(e => e.Idusuario, "fk_psicologos_usuario1_idx");

            entity.Property(e => e.Idpsicologos)
                .HasColumnType("int(11)")
                .HasColumnName("idpsicologos");
            entity.Property(e => e.Cpf)
                .HasMaxLength(255)
                .HasColumnName("cpf");
            entity.Property(e => e.CrpNumero)
                .HasMaxLength(45)
                .HasColumnName("crp_numero");
            entity.Property(e => e.CrpUf)
                .HasMaxLength(45)
                .HasColumnName("crp_uf");
            entity.Property(e => e.Idusuario)
                .HasColumnType("int(11)")
                .HasColumnName("idusuario");
            entity.Property(e => e.NomePsicologo)
                .HasMaxLength(100)
                .HasColumnName("nome_psicologo");

            entity.HasOne(d => d.IdusuarioNavigation).WithMany(p => p.Psicologos)
                .HasForeignKey(d => d.Idusuario)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("fk_psicologos_usuario1");
        });

        modelBuilder.Entity<Redeapoio>(entity =>
        {
            entity.HasKey(e => e.IdredeApoio).HasName("PRIMARY");

            entity.ToTable("redeapoio");

            entity.Property(e => e.IdredeApoio)
                .HasColumnType("int(11)")
                .HasColumnName("idredeApoio");
            entity.Property(e => e.AtendimentoGratuito)
                .HasColumnType("tinyint(4)")
                .HasColumnName("atendimento_gratuito");
            entity.Property(e => e.Endereco)
                .HasMaxLength(250)
                .HasColumnName("endereco");
            entity.Property(e => e.Especialidade)
                .HasColumnType("json")
                .HasColumnName("especialidade");
            entity.Property(e => e.NomeInstituicao)
                .HasMaxLength(250)
                .HasColumnName("nome_instituicao");
            entity.Property(e => e.Telefone)
                .HasMaxLength(45)
                .HasColumnName("telefone");
            entity.Property(e => e.TipoServico)
                .HasMaxLength(45)
                .HasColumnName("tipo_servico");
        });

        modelBuilder.Entity<Responsavel>(entity =>
        {
            entity.HasKey(e => e.Idresponsavel).HasName("PRIMARY");

            entity.ToTable("responsavel");

            entity.HasIndex(e => e.Idalunos, "fk_responsavel_alunos1_idx");

            entity.HasIndex(e => e.Cpf, "responsavelcol1_UNIQUE").IsUnique();

            entity.Property(e => e.Idresponsavel)
                .HasColumnType("int(11)")
                .HasColumnName("idresponsavel");
            entity.Property(e => e.Cpf)
                .HasMaxLength(255)
                .HasColumnName("cpf");
            entity.Property(e => e.Email)
                .HasMaxLength(100)
                .HasColumnName("email");
            entity.Property(e => e.Idalunos)
                .HasColumnType("int(11)")
                .HasColumnName("idalunos");
            entity.Property(e => e.NomeResponsavel)
                .HasMaxLength(100)
                .HasColumnName("nome_responsavel");
            entity.Property(e => e.Telefone)
                .HasMaxLength(255)
                .HasColumnName("telefone");

            entity.HasOne(d => d.IdalunosNavigation).WithMany(p => p.Responsavels)
                .HasForeignKey(d => d.Idalunos)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("fk_responsavel_alunos1");
        });

        modelBuilder.Entity<Usuario>(entity =>
        {
            entity.HasKey(e => e.Idusuario).HasName("PRIMARY");

            entity.ToTable("usuario");

            entity.HasIndex(e => e.Email, "email_UNIQUE").IsUnique();

            entity.Property(e => e.Idusuario)
                .HasColumnType("int(11)")
                .HasColumnName("idusuario");
            entity.Property(e => e.AceitoLgpd)
                .HasColumnType("datetime")
                .HasColumnName("aceito_lgpd");
            entity.Property(e => e.Ativo)
                .HasDefaultValueSql("'1'")
                .HasColumnType("tinyint(4)")
                .HasColumnName("ativo");
            entity.Property(e => e.Email)
                .HasMaxLength(100)
                .HasColumnName("email");
            entity.Property(e => e.Perfil)
                .HasMaxLength(45)
                .HasColumnName("perfil");
            entity.Property(e => e.SenhaUsuario)
                .HasMaxLength(250)
                .HasColumnName("senha_usuario");
        });

        OnModelCreatingPartial(modelBuilder);
    }

    partial void OnModelCreatingPartial(ModelBuilder modelBuilder);
}