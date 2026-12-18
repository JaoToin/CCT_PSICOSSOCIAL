using Api_CCT.DTO;
using Api_CCT.Models;
using Api_CCT.Service;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Api_CCT.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ResponsavelController : ControllerBase
{
    private readonly BdCctContext _context;
    private readonly CriptografiaService _crypto;

    public ResponsavelController(BdCctContext context, CriptografiaService crypto)
    {
        _context = context;
        _crypto = crypto;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<ResponsavelDTO>>> GetAll()
    {
        var lista = await _context.Responsavels.AsNoTracking().ToListAsync();

        var resultado = lista.Select(r => new ResponsavelDTO
        {
            IdResponsavel = r.Idresponsavel,
            IdAlunos = r.Idalunos,
            NomeResponsavel = r.NomeResponsavel,
            Cpf = r.Cpf != null ? _crypto.Descriptografar(r.Cpf) : null,
            Email = r.Email,
            Telefone = r.Telefone != null ? _crypto.Descriptografar(r.Telefone) : null
        }).ToList();

        return Ok(resultado);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<ResponsavelDTO>> GetById(int id)
    {
        var r = await _context.Responsavels.AsNoTracking().FirstOrDefaultAsync(x => x.Idresponsavel == id);
        if (r == null)
            return NotFound(new { mensagem = "Responsável não localizado." });

        return Ok(new ResponsavelDTO
        {
            IdResponsavel = r.Idresponsavel,
            IdAlunos = r.Idalunos,
            NomeResponsavel = r.NomeResponsavel,
            Cpf = r.Cpf != null ? _crypto.Descriptografar(r.Cpf) : null,
            Email = r.Email,
            Telefone = r.Telefone != null ? _crypto.Descriptografar(r.Telefone) : null
        });
    }

    [HttpPost]
    public async Task<ActionResult<ResponsavelDTO>> Post([FromBody] ResponsavelDTO dto)
    {
        if (!await _context.Alunos.AnyAsync(a => a.Idalunos == dto.IdAlunos))
            return BadRequest(new { mensagem = "Aluno informado não existe." });

        var responsavel = new Responsavel
        {
            Idalunos = dto.IdAlunos,
            NomeResponsavel = dto.NomeResponsavel,
            Cpf = !string.IsNullOrEmpty(dto.Cpf) ? _crypto.Criptografar(dto.Cpf) : null,
            Email = dto.Email,
            Telefone = !string.IsNullOrEmpty(dto.Telefone) ? _crypto.Criptografar(dto.Telefone) : null
        };

        _context.Responsavels.Add(responsavel);
        await _context.SaveChangesAsync();

        dto.IdResponsavel = responsavel.Idresponsavel;
        return CreatedAtAction(nameof(GetById), new { id = responsavel.Idresponsavel }, dto);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Put(int id, [FromBody] ResponsavelDTO dto)
    {
        var responsavel = await _context.Responsavels.FindAsync(id);
        if (responsavel == null)
            return NotFound(new { mensagem = "Responsável não localizado." });

        responsavel.NomeResponsavel = dto.NomeResponsavel;
        responsavel.Cpf = !string.IsNullOrEmpty(dto.Cpf) ? _crypto.Criptografar(dto.Cpf) : null;
        responsavel.Email = dto.Email;
        responsavel.Telefone = !string.IsNullOrEmpty(dto.Telefone) ? _crypto.Criptografar(dto.Telefone) : null;

        await _context.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var responsavel = await _context.Responsavels.FindAsync(id);
        if (responsavel == null)
            return NotFound(new { mensagem = "Responsável não localizado." });

        _context.Responsavels.Remove(responsavel);
        await _context.SaveChangesAsync();
        return NoContent();
    }
}