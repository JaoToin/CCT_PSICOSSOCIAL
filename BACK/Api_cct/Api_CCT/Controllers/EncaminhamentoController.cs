using Api_CCT.DTO;
using Api_CCT.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Api_CCT.Controllers;

[ApiController]
[Route("api/[controller]")]
public class EncaminhamentoController : ControllerBase
{
    private readonly BdCctContext _context;

    public EncaminhamentoController(BdCctContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<EncaminhamentoDTO>>> GetAll()
    {
        var lista = await _context.Encaminhamentos
            .AsNoTracking()
            .Select(e => new EncaminhamentoDTO
            {
                IdEncaminhamento = e.Idencaminhamento,
                IdAlunos = e.Idalunos,
                IdPsicologos = e.Idpsicologos,
                IdRedeApoio = e.IdredeApoio,
                TipoProfissional = e.TipoProfissional,
                MotivoTecnico = e.MotivoTecnico,
                Prioridade = e.Prioridade,
                DataEmissao = e.DataEmissao
            })
            .ToListAsync();

        return Ok(lista);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<EncaminhamentoDTO>> GetById(int id)
    {
        var e = await _context.Encaminhamentos
            .AsNoTracking()
            .Where(x => x.Idencaminhamento == id)
            .Select(x => new EncaminhamentoDTO
            {
                IdEncaminhamento = x.Idencaminhamento,
                IdAlunos = x.Idalunos,
                IdPsicologos = x.Idpsicologos,
                IdRedeApoio = x.IdredeApoio,
                TipoProfissional = x.TipoProfissional,
                MotivoTecnico = x.MotivoTecnico,
                Prioridade = x.Prioridade,
                DataEmissao = x.DataEmissao
            })
            .FirstOrDefaultAsync();

        if (e == null)
            return NotFound(new { mensagem = "Encaminhamento não localizado." });

        return Ok(e);
    }

    [HttpPost]
    public async Task<ActionResult<EncaminhamentoDTO>> Post([FromBody] EncaminhamentoDTO dto)
    {
        if (!await _context.Alunos.AnyAsync(a => a.Idalunos == dto.IdAlunos))
            return BadRequest(new { mensagem = "Aluno informado não existe." });

        if (!await _context.Psicologos.AnyAsync(p => p.Idpsicologos == dto.IdPsicologos))
            return BadRequest(new { mensagem = "Psicólogo informado não existe." });

        if (!await _context.Redeapoios.AnyAsync(r => r.IdredeApoio == dto.IdRedeApoio))
            return BadRequest(new { mensagem = "Rede de apoio informada não existe." });

        var encaminhamento = new Encaminhamento
        {
            Idalunos = dto.IdAlunos,
            Idpsicologos = dto.IdPsicologos,
            IdredeApoio = dto.IdRedeApoio,
            TipoProfissional = dto.TipoProfissional,
            MotivoTecnico = dto.MotivoTecnico,
            Prioridade = dto.Prioridade,
            DataEmissao = DateTime.Now
        };

        _context.Encaminhamentos.Add(encaminhamento);
        await _context.SaveChangesAsync();

        dto.IdEncaminhamento = encaminhamento.Idencaminhamento;
        dto.DataEmissao = encaminhamento.DataEmissao;
        return CreatedAtAction(nameof(GetById), new { id = encaminhamento.Idencaminhamento }, dto);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Put(int id, [FromBody] EncaminhamentoDTO dto)
    {
        var encaminhamento = await _context.Encaminhamentos.FindAsync(id);
        if (encaminhamento == null)
            return NotFound(new { mensagem = "Encaminhamento não localizado." });

        encaminhamento.TipoProfissional = dto.TipoProfissional;
        encaminhamento.MotivoTecnico = dto.MotivoTecnico;
        encaminhamento.Prioridade = dto.Prioridade;

        await _context.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var encaminhamento = await _context.Encaminhamentos.FindAsync(id);
        if (encaminhamento == null)
            return NotFound(new { mensagem = "Encaminhamento não localizado." });

        _context.Encaminhamentos.Remove(encaminhamento);
        await _context.SaveChangesAsync();
        return NoContent();
    }
}