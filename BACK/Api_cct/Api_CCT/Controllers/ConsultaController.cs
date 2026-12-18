using Api_CCT.DTO;
using Api_CCT.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Api_CCT.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ConsultaController : ControllerBase
{
    private readonly BdCctContext _context;

    public ConsultaController(BdCctContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<ConsultaDTO>>> GetAll()
    {
        var lista = await _context.Consulta
            .AsNoTracking()
            .Select(c => new ConsultaDTO
            {
                IdAgendamento = c.Idagendamento,
                IdAgenda = c.Idagenda,
                IdAlunos = c.Idalunos,
                IdPsicologos = c.Idpsicologos,
                DataHora = c.DataHora,
                Status = c.Status,
                CheckinEmocional = c.CheckinEmocional,
                AutoDescricao = c.AutoDescricao,
                NivelUrgencia = c.NivelUrgencia
            })
            .ToListAsync();

        return Ok(lista);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<ConsultaDTO>> GetById(int id)
    {
        var c = await _context.Consulta
            .AsNoTracking()
            .Where(x => x.Idagendamento == id)
            .Select(x => new ConsultaDTO
            {
                IdAgendamento = x.Idagendamento,
                IdAgenda = x.Idagenda,
                IdAlunos = x.Idalunos,
                IdPsicologos = x.Idpsicologos,
                DataHora = x.DataHora,
                Status = x.Status,
                CheckinEmocional = x.CheckinEmocional,
                AutoDescricao = x.AutoDescricao,
                NivelUrgencia = x.NivelUrgencia
            })
            .FirstOrDefaultAsync();

        if (c == null)
            return NotFound(new { mensagem = "Consulta não localizada." });

        return Ok(c);
    }

    [HttpPost]
    public async Task<ActionResult<ConsultaDTO>> Post([FromBody] ConsultaDTO dto)
    {
        if (!await _context.Agenda.AnyAsync(a => a.Idagenda == dto.IdAgenda))
            return BadRequest(new { mensagem = "Agenda informada não existe." });

        if (!await _context.Alunos.AnyAsync(a => a.Idalunos == dto.IdAlunos))
            return BadRequest(new { mensagem = "Aluno informado não existe." });

        if (!await _context.Psicologos.AnyAsync(p => p.Idpsicologos == dto.IdPsicologos))
            return BadRequest(new { mensagem = "Psicólogo informado não existe." });

        var consulta = new Consultum
        {
            Idagenda = dto.IdAgenda,
            Idalunos = dto.IdAlunos,
            Idpsicologos = dto.IdPsicologos,
            DataHora = dto.DataHora ?? DateTime.Now,
            Status = dto.Status ?? "Agendada",
            CheckinEmocional = dto.CheckinEmocional,
            AutoDescricao = dto.AutoDescricao,
            NivelUrgencia = dto.NivelUrgencia
        };

        _context.Consulta.Add(consulta);
        await _context.SaveChangesAsync();

        dto.IdAgendamento = consulta.Idagendamento;
        dto.DataHora = consulta.DataHora;
        return CreatedAtAction(nameof(GetById), new { id = consulta.Idagendamento }, dto);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Put(int id, [FromBody] ConsultaDTO dto)
    {
        var consulta = await _context.Consulta.FindAsync(id);
        if (consulta == null)
            return NotFound(new { mensagem = "Consulta não localizada." });

        consulta.Status = dto.Status;
        consulta.CheckinEmocional = dto.CheckinEmocional;
        consulta.AutoDescricao = dto.AutoDescricao;
        consulta.NivelUrgencia = dto.NivelUrgencia;

        await _context.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var consulta = await _context.Consulta.FindAsync(id);
        if (consulta == null)
            return NotFound(new { mensagem = "Consulta não localizada." });

        _context.Consulta.Remove(consulta);
        await _context.SaveChangesAsync();
        return NoContent();
    }
}