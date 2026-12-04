using Api_CCT.DTO;
using Api_CCT.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Api_CCT.Controllers;

[ApiController]
[Route("api/[controller]")]
public class EncaminhamentosController : ControllerBase
{
    private readonly BdCctContext _context;

    public EncaminhamentosController(BdCctContext context)
    {
        _context = context;
    }

    [HttpGet("aluno/{idAluno}")]
    public async Task<ActionResult<IEnumerable<EncaminhamentoDTO>>> GetPorAluno(int idAluno)
    {
        var lista = await _context.Encaminhamentos
            .Where(e => e.Idalunos == idAluno)
            .Select(e => new EncaminhamentoDTO
            {
                IdEncaminhamento = e.Idencaminhamento,
                IdPsicologo = e.Idpsicologos,
                IdRedeApoio = e.IdredeApoio,
                IdAluno = e.Idalunos,
                Data = e.DataEmissao,
                Profissional = e.TipoProfissional,
                Motivo = e.MotivoTecnico,
                Prioridade = e.Prioridade
            })
            .ToListAsync();

        return Ok(lista);
    }

    [HttpPost]
    public async Task<ActionResult<EncaminhamentoDTO>> PostEncaminhamento([FromBody] EncaminhamentoDTO dto)
    {
        var enc = new Encaminhamento
        {
            Idpsicologos = dto.IdPsicologo,
            IdredeApoio = dto.IdRedeApoio,
            Idalunos = dto.IdAluno,
            TipoProfissional = dto.Profissional,
            MotivoTecnico = dto.Motivo,
            Prioridade = dto.Prioridade
        };

        _context.Encaminhamentos.Add(enc);
        await _context.SaveChangesAsync();

        dto.IdEncaminhamento = enc.Idencaminhamento;
        dto.Data = enc.DataEmissao;
        return Ok(dto);
    }
}