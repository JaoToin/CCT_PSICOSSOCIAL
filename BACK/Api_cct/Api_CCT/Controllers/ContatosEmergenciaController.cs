using Api_CCT.DTO;
using Api_CCT.Models;
using Api_CCT.Service;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Api_CCT.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ContatosEmergenciaController : ControllerBase
{
    private readonly BdCctContext _context;
    private readonly CriptografiaService _crypto;

    public ContatosEmergenciaController(BdCctContext context, CriptografiaService crypto)
    {
        _context = context;
        _crypto = crypto;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<ContatoEmergenciaDTO>>> GetAll()
    {
        var lista = await _context.Contatosemergencia.AsNoTracking().ToListAsync();

        var resultado = lista.Select(c => new ContatoEmergenciaDTO
        {
            IdContatosEmergencia = c.Idcontatosemergencia,
            IdAlunos = c.Idalunos,
            NomeEmergencia = c.NomeEmergencia,
            ParentescoEmergencia = c.ParentescoEmergencia,
            TelefoneEmergencia = c.TelefoneEmergencia != null ? _crypto.Descriptografar(c.TelefoneEmergencia) : null
        }).ToList();

        return Ok(resultado);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<ContatoEmergenciaDTO>> GetById(int id)
    {
        var c = await _context.Contatosemergencia.AsNoTracking().FirstOrDefaultAsync(x => x.Idcontatosemergencia == id);
        if (c == null)
            return NotFound(new { mensagem = "Contato de emergência não localizado." });

        return Ok(new ContatoEmergenciaDTO
        {
            IdContatosEmergencia = c.Idcontatosemergencia,
            IdAlunos = c.Idalunos,
            NomeEmergencia = c.NomeEmergencia,
            ParentescoEmergencia = c.ParentescoEmergencia,
            TelefoneEmergencia = c.TelefoneEmergencia != null ? _crypto.Descriptografar(c.TelefoneEmergencia) : null
        });
    }

    [HttpPost]
    public async Task<ActionResult<ContatoEmergenciaDTO>> Post([FromBody] ContatoEmergenciaDTO dto)
    {
        if (!await _context.Alunos.AnyAsync(a => a.Idalunos == dto.IdAlunos))
            return BadRequest(new { mensagem = "Aluno informado não existe." });

        var contato = new Contatosemergencium
        {
            Idalunos = dto.IdAlunos,
            NomeEmergencia = dto.NomeEmergencia,
            ParentescoEmergencia = dto.ParentescoEmergencia,
            TelefoneEmergencia = !string.IsNullOrEmpty(dto.TelefoneEmergencia) ? _crypto.Criptografar(dto.TelefoneEmergencia) : null
        };

        _context.Contatosemergencia.Add(contato);
        await _context.SaveChangesAsync();

        dto.IdContatosEmergencia = contato.Idcontatosemergencia;
        return CreatedAtAction(nameof(GetById), new { id = contato.Idcontatosemergencia }, dto);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Put(int id, [FromBody] ContatoEmergenciaDTO dto)
    {
        var contato = await _context.Contatosemergencia.FindAsync(id);
        if (contato == null)
            return NotFound(new { mensagem = "Contato de emergência não localizado." });

        contato.NomeEmergencia = dto.NomeEmergencia;
        contato.ParentescoEmergencia = dto.ParentescoEmergencia;
        contato.TelefoneEmergencia = !string.IsNullOrEmpty(dto.TelefoneEmergencia) ? _crypto.Criptografar(dto.TelefoneEmergencia) : null;

        await _context.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var contato = await _context.Contatosemergencia.FindAsync(id);
        if (contato == null)
            return NotFound(new { mensagem = "Contato de emergência não localizado." });

        _context.Contatosemergencia.Remove(contato);
        await _context.SaveChangesAsync();
        return NoContent();
    }
}