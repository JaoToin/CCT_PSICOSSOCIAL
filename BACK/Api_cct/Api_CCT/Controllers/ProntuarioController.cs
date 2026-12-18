using Api_CCT.DTO;
using Api_CCT.Models;
using Api_CCT.Service;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Api_CCT.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ProntuarioController : ControllerBase
{
    private readonly BdCctContext _context;
    private readonly CriptografiaService _crypto;

    public ProntuarioController(BdCctContext context, CriptografiaService crypto)
    {
        _context = context;
        _crypto = crypto;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<ProntuarioDTO>>> GetAll()
    {
        var lista = await _context.Prontuarios.AsNoTracking().ToListAsync();

        var resultado = lista.Select(p => new ProntuarioDTO
        {
            IdProntuario = p.Idprontuario,
            IdAgendamento = p.Idagendamento,
            IdAlunos = p.Idalunos,
            IdPsicologos = p.Idpsicologos,
            NumeroSessao = p.NumeroSessao,
            Hipotese = p.Hipotese != null ? _crypto.Descriptografar(p.Hipotese) : null,
            PlanoAcao = p.PlanoAcao != null ? _crypto.Descriptografar(p.PlanoAcao) : null,
            RegistroEvolucao = p.RegistroEvolucao != null ? _crypto.Descriptografar(p.RegistroEvolucao) : null,
            CriadoEm = p.CriadoEm,
            AtualizadoEm = p.AtualizadoEm
        }).ToList();

        return Ok(resultado);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<ProntuarioDTO>> GetById(int id)
    {
        var p = await _context.Prontuarios.AsNoTracking().FirstOrDefaultAsync(x => x.Idprontuario == id);
        if (p == null)
            return NotFound(new { mensagem = "Prontuário não localizado." });

        return Ok(new ProntuarioDTO
        {
            IdProntuario = p.Idprontuario,
            IdAgendamento = p.Idagendamento,
            IdAlunos = p.Idalunos,
            IdPsicologos = p.Idpsicologos,
            NumeroSessao = p.NumeroSessao,
            Hipotese = p.Hipotese != null ? _crypto.Descriptografar(p.Hipotese) : null,
            PlanoAcao = p.PlanoAcao != null ? _crypto.Descriptografar(p.PlanoAcao) : null,
            RegistroEvolucao = p.RegistroEvolucao != null ? _crypto.Descriptografar(p.RegistroEvolucao) : null,
            CriadoEm = p.CriadoEm,
            AtualizadoEm = p.AtualizadoEm
        });
    }

    [HttpPost]
    public async Task<ActionResult<ProntuarioDTO>> Post([FromBody] ProntuarioDTO dto)
    {
        if (!await _context.Consulta.AnyAsync(c => c.Idagendamento == dto.IdAgendamento))
            return BadRequest(new { mensagem = "Consulta/Agendamento informado não existe." });

        var prontuario = new Prontuario
        {
            Idagendamento = dto.IdAgendamento,
            Idalunos = dto.IdAlunos,
            Idpsicologos = dto.IdPsicologos,
            NumeroSessao = dto.NumeroSessao,
            Hipotese = !string.IsNullOrEmpty(dto.Hipotese) ? _crypto.Criptografar(dto.Hipotese) : null,
            PlanoAcao = !string.IsNullOrEmpty(dto.PlanoAcao) ? _crypto.Criptografar(dto.PlanoAcao) : null,
            RegistroEvolucao = !string.IsNullOrEmpty(dto.RegistroEvolucao) ? _crypto.Criptografar(dto.RegistroEvolucao) : null,
            CriadoEm = DateTime.Now,
            AtualizadoEm = DateTime.Now
        };

        _context.Prontuarios.Add(prontuario);
        await _context.SaveChangesAsync();

        dto.IdProntuario = prontuario.Idprontuario;
        dto.CriadoEm = prontuario.CriadoEm;
        dto.AtualizadoEm = prontuario.AtualizadoEm;
        return CreatedAtAction(nameof(GetById), new { id = prontuario.Idprontuario }, dto);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Put(int id, [FromBody] ProntuarioDTO dto)
    {
        var prontuario = await _context.Prontuarios.FindAsync(id);
        if (prontuario == null)
            return NotFound(new { mensagem = "Prontuário não localizado." });

        prontuario.NumeroSessao = dto.NumeroSessao;
        prontuario.Hipotese = !string.IsNullOrEmpty(dto.Hipotese) ? _crypto.Criptografar(dto.Hipotese) : null;
        prontuario.PlanoAcao = !string.IsNullOrEmpty(dto.PlanoAcao) ? _crypto.Criptografar(dto.PlanoAcao) : null;
        prontuario.RegistroEvolucao = !string.IsNullOrEmpty(dto.RegistroEvolucao) ? _crypto.Criptografar(dto.RegistroEvolucao) : null;
        prontuario.AtualizadoEm = DateTime.Now;

        await _context.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var prontuario = await _context.Prontuarios.FindAsync(id);
        if (prontuario == null)
            return NotFound(new { mensagem = "Prontuário não localizado." });

        _context.Prontuarios.Remove(prontuario);
        await _context.SaveChangesAsync();
        return NoContent();
    }
}