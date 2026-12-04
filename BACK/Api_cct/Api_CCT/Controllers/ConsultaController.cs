using Api_CCT.DTO;
using Api_CCT.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Api_CCT.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ConsultasController : ControllerBase
{
    private readonly BdCctContext _context;

    public ConsultasController(BdCctContext context)
    {
        _context = context;
    }

    [HttpGet("aluno/{idAluno}")]
    public async Task<ActionResult<IEnumerable<ConsultaDTO>>> GetPorAluno(int idAluno)
    {
        var consultas = await _context.Consulta
            .Where(c => c.Idalunos == idAluno)
            .OrderByDescending(c => c.DataHora)
            .Select(c => new ConsultaDTO
            {
                IdConsulta = c.Idagendamento,
                IdAluno = c.Idalunos,
                IdAgenda = c.Idagenda,
                IdPsicologo = c.Idpsicologos,
                DataHora = c.DataHora,
                Status = c.Status,
                CheckIn = c.CheckinEmocional,
                AutoDescricao = c.AutoDescricao,
                NivelUrgencia = c.NivelUrgencia
            })
            .ToListAsync();

        return Ok(consultas);
    }

    [HttpPost]
    public async Task<ActionResult<ConsultaDTO>> PostConsulta([FromBody] ConsultaDTO dto)
    {
        var agenda = await _context.Agenda.FindAsync(dto.IdAgenda);
        if (agenda == null || agenda.StatusAgenda != "DISPONIVEL")
            return Conflict(new { mensagem = "Este horário já foi ocupado ou não existe." });

        var consulta = new Consultum
        {
            Idalunos = dto.IdAluno,
            Idagenda = dto.IdAgenda,
            Idpsicologos = dto.IdPsicologo,
            DataHora = DateTime.Now,
            Status = "AGENDADO",
            CheckinEmocional = dto.CheckIn,
            AutoDescricao = dto.AutoDescricao,
            NivelUrgencia = dto.NivelUrgencia
        };

        _context.Consulta.Add(consulta);
        await _context.SaveChangesAsync();

        dto.IdConsulta = consulta.Idagendamento;
        dto.DataHora = consulta.DataHora;
        dto.Status = consulta.Status;
        return Ok(dto);
    }

    [HttpPatch("{id}/status")]
    public async Task<IActionResult> AtualizarStatus(int id, [FromBody] string novoStatus)
    {
        var consulta = await _context.Consulta.FindAsync(id);
        if (consulta == null) return NotFound();

        consulta.Status = novoStatus.ToUpper();
        await _context.SaveChangesAsync();
        return NoContent();
    }
}