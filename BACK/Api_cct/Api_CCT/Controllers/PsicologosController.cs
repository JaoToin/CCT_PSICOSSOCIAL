using Api_CCT.DTO;
using Api_CCT.Models;
using Api_CCT.Service;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Api_CCT.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PsicologosController : ControllerBase
{
    private readonly BdCctContext _context;
    private readonly CriptografiaService _crypto;

    public PsicologosController(BdCctContext context, CriptografiaService crypto)
    {
        _context = context;
        _crypto = crypto;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<PsicologoDTO>>> GetAll()
    {
        var lista = await _context.Psicologos.AsNoTracking().ToListAsync();

        var resultado = lista.Select(p => new PsicologoDTO
        {
            IdPsicologos = p.Idpsicologos,
            IdUsuario = p.Idusuario,
            NomePsicologo = p.NomePsicologo,
            Cpf = p.Cpf != null ? _crypto.Descriptografar(p.Cpf) : null,
            CrpNumero = p.CrpNumero,
            CrpUf = p.CrpUf
        }).ToList();

        return Ok(resultado);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<PsicologoDTO>> GetById(int id)
    {
        var p = await _context.Psicologos.AsNoTracking().FirstOrDefaultAsync(x => x.Idpsicologos == id);
        if (p == null)
            return NotFound(new { mensagem = "Psicólogo não localizado." });

        return Ok(new PsicologoDTO
        {
            IdPsicologos = p.Idpsicologos,
            IdUsuario = p.Idusuario,
            NomePsicologo = p.NomePsicologo,
            Cpf = p.Cpf != null ? _crypto.Descriptografar(p.Cpf) : null,
            CrpNumero = p.CrpNumero,
            CrpUf = p.CrpUf
        });
    }

    [HttpPost]
    public async Task<ActionResult<PsicologoDTO>> Post([FromBody] PsicologoDTO dto)
    {
        if (!await _context.Usuarios.AnyAsync(u => u.Idusuario == dto.IdUsuario))
            return BadRequest(new { mensagem = "Usuário informado não existe." });

        var psicologo = new Psicologo
        {
            Idusuario = dto.IdUsuario,
            NomePsicologo = dto.NomePsicologo,
            Cpf = !string.IsNullOrEmpty(dto.Cpf) ? _crypto.Criptografar(dto.Cpf) : null,
            CrpNumero = dto.CrpNumero,
            CrpUf = dto.CrpUf
        };

        _context.Psicologos.Add(psicologo);
        await _context.SaveChangesAsync();

        dto.IdPsicologos = psicologo.Idpsicologos;
        return CreatedAtAction(nameof(GetById), new { id = psicologo.Idpsicologos }, dto);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Put(int id, [FromBody] PsicologoDTO dto)
    {
        var psicologo = await _context.Psicologos.FindAsync(id);
        if (psicologo == null)
            return NotFound(new { mensagem = "Psicólogo não localizado." });

        psicologo.NomePsicologo = dto.NomePsicologo;
        psicologo.Cpf = !string.IsNullOrEmpty(dto.Cpf) ? _crypto.Criptografar(dto.Cpf) : null;
        psicologo.CrpNumero = dto.CrpNumero;
        psicologo.CrpUf = dto.CrpUf;

        await _context.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var psicologo = await _context.Psicologos.FindAsync(id);
        if (psicologo == null)
            return NotFound(new { mensagem = "Psicólogo não localizado." });

        _context.Psicologos.Remove(psicologo);
        await _context.SaveChangesAsync();
        return NoContent();
    }
}