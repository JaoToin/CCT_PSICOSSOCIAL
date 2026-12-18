using Api_CCT.DTO;
using Api_CCT.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Api_CCT.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AgendaController : ControllerBase
{
    private readonly BdCctContext _context;

    public AgendaController(BdCctContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<AgendaDTO>>> GetAll()
    {
        var lista = await _context.Agenda
            .AsNoTracking()
            .Select(a => new AgendaDTO
            {
                IdAgenda = a.Idagenda,
                IdPsicologos = a.Idpsicologos,
                DiaSemana = a.DiaSemana,
                Hora = a.Hora,
                LocalUnidade = a.LocalUnidade,
                StatusAgenda = a.StatusAgenda
            })
            .ToListAsync();

        return Ok(lista);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<AgendaDTO>> GetById(int id)
    {
        var a = await _context.Agenda
            .AsNoTracking()
            .Where(x => x.Idagenda == id)
            .Select(x => new AgendaDTO
            {
                IdAgenda = x.Idagenda,
                IdPsicologos = x.Idpsicologos,
                DiaSemana = x.DiaSemana,
                Hora = x.Hora,
                LocalUnidade = x.LocalUnidade,
                StatusAgenda = x.StatusAgenda
            })
            .FirstOrDefaultAsync();

        if (a == null)
            return NotFound(new { mensagem = "Horário de agenda não localizado." });

        return Ok(a);
    }

    [HttpPost]
    public async Task<ActionResult<AgendaDTO>> Post([FromBody] AgendaDTO dto)
    {
        if (!await _context.Psicologos.AnyAsync(p => p.Idpsicologos == dto.IdPsicologos))
            return BadRequest(new { mensagem = "Psicólogo informado não existe." });

        var agenda = new Agendum
        {
            Idpsicologos = dto.IdPsicologos,
            DiaSemana = dto.DiaSemana,
            Hora = dto.Hora,
            LocalUnidade = dto.LocalUnidade,
            StatusAgenda = dto.StatusAgenda ?? "Disponível"
        };

        _context.Agenda.Add(agenda);
        await _context.SaveChangesAsync();

        dto.IdAgenda = agenda.Idagenda;
        return CreatedAtAction(nameof(GetById), new { id = agenda.Idagenda }, dto);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Put(int id, [FromBody] AgendaDTO dto)
    {
        var agenda = await _context.Agenda.FindAsync(id);
        if (agenda == null)
            return NotFound(new { mensagem = "Horário de agenda não localizado." });

        agenda.DiaSemana = dto.DiaSemana;
        agenda.Hora = dto.Hora;
        agenda.LocalUnidade = dto.LocalUnidade;
        agenda.StatusAgenda = dto.StatusAgenda;

        await _context.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var agenda = await _context.Agenda.FindAsync(id);
        if (agenda == null)
            return NotFound(new { mensagem = "Horário de agenda não localizado." });

        _context.Agenda.Remove(agenda);
        await _context.SaveChangesAsync();
        return NoContent();
    }
}