using Api_CCT.DTO;
using Api_CCT.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Api_CCT.Controllers;

[ApiController]
[Route("api/[controller]")]
public class DeclaracoesController : ControllerBase
{
    private readonly BdCctContext _context;

    public DeclaracoesController(BdCctContext context)
    {
        _context = context;
    }

    [HttpGet("validar/{codigo}")]
    public async Task<ActionResult<DeclaracaoDTO>> ValidarDeclaracao(string codigo)
    {
        var dec = await _context.Declaracaos
            .FirstOrDefaultAsync(d => d.CodigoValidacao == codigo);

        if (dec == null) return NotFound(new { mensagem = "Código de validação inválido." });

        return Ok(new DeclaracaoDTO
        {
            IdDeclaracao = dec.Iddeclaracao,
            IdAgendamento = dec.Idagendamento,
            Data = dec.DataAtendimento,
            Emitido = dec.Emitido,
            Codigo = dec.CodigoValidacao
        });
    }

    [HttpPost]
    public async Task<ActionResult<DeclaracaoDTO>> PostDeclaracao([FromBody] DeclaracaoDTO dto)
    {
        var declaracao = new Declaracao
        {
            Idagendamento = dto.IdAgendamento,
            DataAtendimento = dto.Data,
            Emitido = DateTime.Now,
            CodigoValidacao = Guid.NewGuid().ToString("N")[..12].ToUpper()
        };

        _context.Declaracaos.Add(declaracao);
        await _context.SaveChangesAsync();

        dto.IdDeclaracao = declaracao.Iddeclaracao;
        dto.Emitido = declaracao.Emitido;
        dto.Codigo = declaracao.CodigoValidacao;
        return Ok(dto);
    }
}