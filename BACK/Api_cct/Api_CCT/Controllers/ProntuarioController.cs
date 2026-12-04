using Api_CCT.DTO;
using Api_CCT.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Api_CCT.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ProntuariosController : ControllerBase
{
    private readonly BdCctContext _context;

    public ProntuariosController(BdCctContext context)
    {
        _context = context;
    }

    [HttpGet("aluno/{idAluno}/psicologo/{idPsicologo}")]
    public async Task<ActionResult<IEnumerable<ProntuarioDTO>>> GetHistoricoAluno(int idAluno, int idPsicologo)
    {
        var prontuarios = await _context.Prontuarios
            .Where(p => p.Idalunos == idAluno && p.Idpsicologos == idPsicologo)
            .OrderBy(p => p.NumeroSessao)
            .Select(p => new ProntuarioDTO
            {
                IdProntuario = p.Idprontuario,
                IdPsicologo = p.Idpsicologos,
                IdAluno = p.Idalunos,
                IdAgendamento = p.Idagendamento,
                NumeroSessao = p.NumeroSessao,
                Evolucao = p.RegistroEvolucao,
                Hipotese = p.Hipotese,
                Acao = p.PlanoAcao,
                Criado = p.CriadoEm,
                Atualizado = p.AtualizadoEm
            })
            .ToListAsync();

        return Ok(prontuarios);
    }

    [HttpPost]
    public async Task<ActionResult<ProntuarioDTO>> PostProntuario([FromBody] ProntuarioDTO dto)
    {
        var prontuario = new Prontuario
        {
            Idpsicologos = dto.IdPsicologo,
            Idalunos = dto.IdAluno,
            Idagendamento = dto.IdAgendamento,
            RegistroEvolucao = dto.Evolucao,
            Hipotese = dto.Hipotese,
            PlanoAcao = dto.Acao
        };

        _context.Prontuarios.Add(prontuario);
        await _context.SaveChangesAsync();

        dto.IdProntuario = prontuario.Idprontuario;
        dto.NumeroSessao = prontuario.NumeroSessao;
        dto.Criado = prontuario.CriadoEm;
        dto.Atualizado = prontuario.AtualizadoEm;
        return Ok(dto);
    }
}