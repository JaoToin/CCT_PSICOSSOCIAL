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
    public async Task<ActionResult<IEnumerable<RedeApoioDTO>>> GetAll()
    {
        var lista = await _context.Redeapoios
            .AsNoTracking()
            .Select(r => new RedeApoioDTO
            {
                IdRedeApoio = r.IdredeApoio,
                Nome = r.NomeInstituicao ?? string.Empty,
                Servico = r.TipoServico ?? string.Empty,
                Especialidade = r.Especialidade ?? string.Empty,
                Endereco = r.Endereco ?? string.Empty,
                Telefone = r.Telefone ?? string.Empty,
                AtendimentoGratuito = r.AtendimentoGratuito == 1
            })
            .ToListAsync();

        return Ok(lista);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<RedeApoioDTO>> GetById(int id)
    {
        var r = await _context.Redeapoios
            .AsNoTracking()
            .Where(x => x.IdredeApoio == id)
            .Select(x => new RedeApoioDTO
            {
                IdRedeApoio = x.IdredeApoio,
                Nome = x.NomeInstituicao ?? string.Empty,
                Servico = x.TipoServico ?? string.Empty,
                Especialidade = x.Especialidade ?? string.Empty,
                Endereco = x.Endereco ?? string.Empty,
                Telefone = x.Telefone ?? string.Empty,
                AtendimentoGratuito = x.AtendimentoGratuito == 1
            })
            .FirstOrDefaultAsync();

        if (r == null)
            return NotFound(new { mensagem = "Rede de apoio não localizada." });

        return Ok(r);
    }

    [HttpPost]
    public async Task<ActionResult<RedeApoioDTO>> Post([FromBody] RedeApoioDTO dto)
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
        return CreatedAtAction(nameof(GetById), new { id = rede.IdredeApoio }, dto);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Put(int id, [FromBody] RedeApoioDTO dto)
    {
        var rede = await _context.Redeapoios.FindAsync(id);
        if (rede == null)
            return NotFound(new { mensagem = "Rede de apoio não localizada." });

        rede.NomeInstituicao = dto.Nome;
        rede.TipoServico = dto.Servico;
        rede.Especialidade = dto.Especialidade;
        rede.Endereco = dto.Endereco;
        rede.Telefone = dto.Telefone;
        rede.AtendimentoGratuito = (sbyte)(dto.AtendimentoGratuito ? 1 : 0);

        await _context.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var rede = await _context.Redeapoios.FindAsync(id);
        if (rede == null)
            return NotFound(new { mensagem = "Rede de apoio não localizada." });

        _context.Redeapoios.Remove(rede);
        await _context.SaveChangesAsync();
        return NoContent();
    }
}