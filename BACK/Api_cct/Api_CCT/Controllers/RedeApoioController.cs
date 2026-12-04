using Api_CCT.DTO;
using Api_CCT.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Api_CCT.Controllers;

[ApiController]
[Route("api/[controller]")]
public class RedeApoioController : ControllerBase
{
    private readonly BdCctContext _context;

    public RedeApoioController(BdCctContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<RedeApoioDTO>>> GetRedeApoio()
    {
        var lista = await _context.Redeapoios
            .AsNoTracking()
            .Select(r => new RedeApoioDTO
            {
                IdRedeApoio = r.IdredeApoio,
                Nome = r.NomeInstituicao,
                Servico = r.TipoServico,
                Especialidade = r.Especialidade,
                Endereco = r.Endereco,
                Telefone = r.Telefone,
                AtendimentoGratuito = r.AtendimentoGratuito == 1
            })
            .ToListAsync();

        return Ok(lista);
    }

    [HttpPost]
    public async Task<ActionResult<RedeApoioDTO>> PostRedeApoio([FromBody] RedeApoioDTO dto)
    {
        var rede = new Redeapoio
        {
            NomeInstituicao = dto.Nome,
            TipoServico = dto.Servico,
            Especialidade = dto.Especialidade,
            Endereco = dto.Endereco,
            Telefone = dto.Telefone,
            AtendimentoGratuito = (sbyte)(dto.AtendimentoGratuito ? 1 : 0)
        };

        _context.Redeapoios.Add(rede);
        await _context.SaveChangesAsync();

        dto.IdRedeApoio = rede.IdredeApoio;
        return Ok(dto);
    }
}