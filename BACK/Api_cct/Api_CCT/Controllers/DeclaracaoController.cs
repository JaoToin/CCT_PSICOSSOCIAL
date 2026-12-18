using Api_CCT.DTO;
using Api_CCT.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Api_CCT.Controllers;

[ApiController]
[Route("api/[controller]")]
public class DeclaracaoController : ControllerBase
{
    private readonly BdCctContext _context;

    public DeclaracaoController(BdCctContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<DeclaracaoDTO>>> GetAll()
    {
        var lista = await _context.Declaracaos
            .AsNoTracking()
            .Select(d => new DeclaracaoDTO
            {
                IdDeclaracao = d.Iddeclaracao,
                IdAgendamento = d.Idagendamento,
                CodigoValidacao = d.CodigoValidacao,
                DataAtendimento = d.DataAtendimento,
                Emitido = d.Emitido
            })
            .ToListAsync();

        return Ok(lista);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<DeclaracaoDTO>> GetById(int id)
    {
        var d = await _context.Declaracaos
            .AsNoTracking()
            .Where(x => x.Iddeclaracao == id)
            .Select(x => new DeclaracaoDTO
            {
                IdDeclaracao = x.Iddeclaracao,
                IdAgendamento = x.Idagendamento,
                CodigoValidacao = x.CodigoValidacao,
                DataAtendimento = x.DataAtendimento,
                Emitido = x.Emitido
            })
            .FirstOrDefaultAsync();

        if (d == null)
            return NotFound(new { mensagem = "Declaração não localizada." });

        return Ok(d);
    }

    [HttpPost]
    public async Task<ActionResult<DeclaracaoDTO>> Post([FromBody] DeclaracaoDTO dto)
    {
        if (!await _context.Consulta.AnyAsync(c => c.Idagendamento == dto.IdAgendamento))
            return BadRequest(new { mensagem = "Consulta/Agendamento informado não existe." });

        var codigo = string.IsNullOrWhiteSpace(dto.CodigoValidacao)
            ? Guid.NewGuid().ToString("N")[..12].ToUpper()
            : dto.CodigoValidacao;

        var declaracao = new Declaracao
        {
            Idagendamento = dto.IdAgendamento,
            CodigoValidacao = codigo,
            DataAtendimento = dto.DataAtendimento,
            Emitido = DateTime.Now
        };

        _context.Declaracaos.Add(declaracao);
        await _context.SaveChangesAsync();

        dto.IdDeclaracao = declaracao.Iddeclaracao;
        dto.CodigoValidacao = declaracao.CodigoValidacao;
        dto.Emitido = declaracao.Emitido;
        return CreatedAtAction(nameof(GetById), new { id = declaracao.Iddeclaracao }, dto);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var declaracao = await _context.Declaracaos.FindAsync(id);
        if (declaracao == null)
            return NotFound(new { mensagem = "Declaração não localizada." });

        _context.Declaracaos.Remove(declaracao);
        await _context.SaveChangesAsync();
        return NoContent();
    }
}