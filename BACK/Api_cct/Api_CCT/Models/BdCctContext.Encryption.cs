using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage.ValueConversion;

namespace Api_CCT.Models;

public partial class BdCctContext
{
    partial void OnModelCreatingPartial(ModelBuilder modelBuilder)
    {
        var conversor = new ValueConverter<string, string>(
            v => _crypto.Criptografar(v),
            v => _crypto.Descriptografar(v)
        );

        modelBuilder.Entity<Prontuario>(entity =>
        {
            entity.Property(e => e.Hipotese).HasConversion(conversor);
            entity.Property(e => e.PlanoAcao).HasConversion(conversor);
            entity.Property(e => e.RegistroEvolucao).HasConversion(conversor);
        });

        modelBuilder.Entity<Consultum>(entity =>
        {
            entity.Property(e => e.AutoDescricao).HasConversion(conversor);
        });

        modelBuilder.Entity<Aluno>(entity =>
        {
            entity.Property(e => e.Telefone).HasConversion(conversor);
        });

        modelBuilder.Entity<Contatosemergencium>(entity =>
        {
            entity.Property(e => e.TelefoneEmergencia).HasConversion(conversor);
        });

        modelBuilder.Entity<Psicologo>(entity =>
        {
            entity.Property(e => e.Cpf).HasConversion(conversor);
        });

        modelBuilder.Entity<Responsavel>(entity =>
        {
            entity.Property(e => e.Cpf).HasConversion(conversor);
            entity.Property(e => e.Telefone).HasConversion(conversor);
        });
    }
}