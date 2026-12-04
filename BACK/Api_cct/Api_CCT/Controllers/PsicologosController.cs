using Api_CCT.DTO;
using Api_CCT.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Api_CCT.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PsicologosController : ControllerBase
{
    private readonly BdCctContext _context;

    public PsicologosController(BdCctContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<PsicologoDTO>>> GetPsicologos()
    {
        var lista = await _context.Psicologos
            .AsNoTracking()
            .Select(p => new PsicologoDTO
            {
                Id = p.Idpsicologos,
                IdUsuario = p.Idusuario,
                Nome = p.NomePsicologo,
                Cpf = p.Cpf,
                CrpNumero = p.CrpNumero,
                CrpEstado = p.CrpUf
            })
            .ToListAsync();

        return Ok(lista);
    }

    [HttpPost]
    public async Task<ActionResult<PsicologoDTO>> PostPsicologo([FromBody] PsicologoDTO dto)
    {
        var psicologo = new Psicologo
        {
            Idusuario = dto.IdUsuario,
            NomePsicologo = dto.Nome,
            Cpf = dto.Cpf,
            CrpNumero = dto.CrpNumero,
            CrpUf = dto.CrpEstado
        };

        _context.Psicologos.Add(psicologo);
        await _context.SaveChangesAsync();

        dto.Id = psicologo.Idpsicologos;
        return CreatedAtAction(nameof(GetPsicologos), new { id = psicologo.Idpsicologos }, dto);
    }
}