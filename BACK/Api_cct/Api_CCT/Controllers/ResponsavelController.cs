using Api_CCT.DTO;
using Api_CCT.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Api_CCT.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ResponsaveisController : ControllerBase
{
    private readonly BdCctContext _context;

    public ResponsaveisController(BdCctContext context)
    {
        _context = context;
    }

    [HttpGet("aluno/{idAluno}")]
    public async Task<ActionResult<IEnumerable<ResponsavelDTO>>> GetPorAluno(int idAluno)
    {
        var lista = await _context.Responsavels
            .Where(r => r.Idalunos == idAluno)
            .Select(r => new ResponsavelDTO
            {
                IdResponsavel = r.Idresponsavel,
                IdAluno = r.Idalunos,
                Nome = r.NomeResponsavel,
                Email = r.Email,
                Telefone = r.Telefone,
                Cpf = r.Cpf
            })
            .ToListAsync();

        return Ok(lista);
    }

    [HttpPost]
    public async Task<ActionResult<ResponsavelDTO>> PostResponsavel([FromBody] ResponsavelDTO dto)
    {
        var responsavel = new Responsavel
        {
            Idalunos = dto.IdAluno,
            NomeResponsavel = dto.Nome,
            Email = dto.Email,
            Telefone = dto.Telefone,
            Cpf = dto.Cpf
        };

        _context.Responsavels.Add(responsavel);
        await _context.SaveChangesAsync();

        dto.IdResponsavel = responsavel.Idresponsavel;
        return Ok(dto);
    }
}