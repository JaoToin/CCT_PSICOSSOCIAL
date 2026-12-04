using Api_CCT.DTO;
using Api_CCT.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Api_CCT.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ContatosEmergenciaController : ControllerBase
{
    private readonly BdCctContext _context;

    public ContatosEmergenciaController(BdCctContext context)
    {
        _context = context;
    }

    [HttpGet("aluno/{idAluno}")]
    public async Task<ActionResult<IEnumerable<ContatoEmergenciaDTO>>> GetPorAluno(int idAluno)
    {
        var contatos = await _context.Contatosemergencia
            .Where(c => c.Idalunos == idAluno)
            .Select(c => new ContatoEmergenciaDTO
            {
                IdContatoEmergencia = c.Idcontatosemergencia,
                IdAluno = c.Idalunos,
                Nome = c.NomeEmergencia,
                Telefone = c.TelefoneEmergencia,
                Relacao = c.ParentescoEmergencia
            })
            .ToListAsync();

        return Ok(contatos);
    }

    [HttpPost]
    public async Task<ActionResult<ContatoEmergenciaDTO>> PostContato([FromBody] ContatoEmergenciaDTO dto)
    {
        var contato = new Contatosemergencium
        {
            Idalunos = dto.IdAluno,
            NomeEmergencia = dto.Nome,
            TelefoneEmergencia = dto.Telefone,
            ParentescoEmergencia = dto.Relacao
        };

        _context.Contatosemergencia.Add(contato);
        await _context.SaveChangesAsync();

        dto.IdContatoEmergencia = contato.Idcontatosemergencia;
        return Ok(dto);
    }
}