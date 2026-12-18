using Api_CCT.DTO;
using Api_CCT.Models;
using Api_CCT.Service;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Api_CCT.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AlunosController : ControllerBase
{
    private readonly BdCctContext _context;
    private readonly CriptografiaService _crypto;

    public AlunosController(BdCctContext context, CriptografiaService crypto)
    {
        _context = context;
        _crypto = crypto;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<AlunoDTO>>> GetAll()
    {
        var lista = await _context.Alunos.AsNoTracking().ToListAsync();

        var resultado = lista.Select(a => new AlunoDTO
        {
            IdAlunos = a.Idalunos,
            IdUsuario = a.Idusuario,
            Matricula = a.Matricula != null ? _crypto.Descriptografar(a.Matricula) : null,
            Nome = a.Nome,
            NomeSocial = a.NomeSocial,
            DataNascimento = a.DataNascimento,
            SerieCurso = a.SerieCurso,
            Turno = a.Turno,
            Telefone = a.Telefone != null ? _crypto.Descriptografar(a.Telefone) : null
        }).ToList();

        return Ok(resultado);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<AlunoDTO>> GetById(int id)
    {
        var a = await _context.Alunos.AsNoTracking().FirstOrDefaultAsync(x => x.Idalunos == id);
        if (a == null)
            return NotFound(new { mensagem = "Aluno não localizado." });

        return Ok(new AlunoDTO
        {
            IdAlunos = a.Idalunos,
            IdUsuario = a.Idusuario,
            Matricula = a.Matricula != null ? _crypto.Descriptografar(a.Matricula) : null,
            Nome = a.Nome,
            NomeSocial = a.NomeSocial,
            DataNascimento = a.DataNascimento,
            SerieCurso = a.SerieCurso,
            Turno = a.Turno,
            Telefone = a.Telefone != null ? _crypto.Descriptografar(a.Telefone) : null
        });
    }

    [HttpPost]
    public async Task<ActionResult<AlunoDTO>> Post([FromBody] AlunoDTO dto)
    {
        if (!await _context.Usuarios.AnyAsync(u => u.Idusuario == dto.IdUsuario))
            return BadRequest(new { mensagem = "Usuário informado não existe." });

        var aluno = new Aluno
        {
            Idusuario = dto.IdUsuario,
            Matricula = !string.IsNullOrEmpty(dto.Matricula) ? _crypto.Criptografar(dto.Matricula) : null,
            Nome = dto.Nome,
            NomeSocial = dto.NomeSocial,
            DataNascimento = dto.DataNascimento,
            SerieCurso = dto.SerieCurso,
            Turno = dto.Turno,
            Telefone = !string.IsNullOrEmpty(dto.Telefone) ? _crypto.Criptografar(dto.Telefone) : null
        };

        _context.Alunos.Add(aluno);
        await _context.SaveChangesAsync();

        dto.IdAlunos = aluno.Idalunos;
        return CreatedAtAction(nameof(GetById), new { id = aluno.Idalunos }, dto);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Put(int id, [FromBody] AlunoDTO dto)
    {
        var aluno = await _context.Alunos.FindAsync(id);
        if (aluno == null)
            return NotFound(new { mensagem = "Aluno não localizado." });

        aluno.Matricula = !string.IsNullOrEmpty(dto.Matricula) ? _crypto.Criptografar(dto.Matricula) : null;
        aluno.Nome = dto.Nome;
        aluno.NomeSocial = dto.NomeSocial;
        aluno.DataNascimento = dto.DataNascimento;
        aluno.SerieCurso = dto.SerieCurso;
        aluno.Turno = dto.Turno;
        aluno.Telefone = !string.IsNullOrEmpty(dto.Telefone) ? _crypto.Criptografar(dto.Telefone) : null;

        await _context.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var aluno = await _context.Alunos.FindAsync(id);
        if (aluno == null)
            return NotFound(new { mensagem = "Aluno não localizado." });

        _context.Alunos.Remove(aluno);
        await _context.SaveChangesAsync();
        return NoContent();
    }
}