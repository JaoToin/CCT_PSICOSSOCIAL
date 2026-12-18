using Api_CCT.DTO;
using Api_CCT.Models;
using Api_CCT.Service;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Api_CCT.Controllers;

[ApiController]
[Route("api/[controller]")]
public class UsuariosController : ControllerBase
{
    private readonly BdCctContext _context;
    private readonly SenhaService _senhaService;

    public UsuariosController(BdCctContext context, SenhaService senhaService)
    {
        _context = context;
        _senhaService = senhaService;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<UsuarioDTO>>> GetUsuarios()
    {
        var usuarios = await _context.Usuarios
            .AsNoTracking()
            .Select(u => new UsuarioDTO
            {
                IdUsuario = u.Idusuario,
                Email = u.Email ?? string.Empty,
                Perfil = u.Perfil,
                Ativo = u.Ativo == 1,
                AceitoLGPD = u.AceitoLgpd
            })
            .ToListAsync();

        return Ok(usuarios);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<UsuarioDTO>> GetUsuario(int id)
    {
        var usuario = await _context.Usuarios
            .AsNoTracking()
            .Where(u => u.Idusuario == id)
            .Select(u => new UsuarioDTO
            {
                IdUsuario = u.Idusuario,
                Email = u.Email ?? string.Empty,
                Perfil = u.Perfil,
                Ativo = u.Ativo == 1,
                AceitoLGPD = u.AceitoLgpd
            })
            .FirstOrDefaultAsync();

        if (usuario == null)
            return NotFound(new { mensagem = "Usuário não localizado." });

        return Ok(usuario);
    }

    [HttpPost]
    public async Task<ActionResult<UsuarioDTO>> PostUsuario([FromBody] UsuarioDTO dto)
    {
        if (string.IsNullOrWhiteSpace(dto.Email) || string.IsNullOrWhiteSpace(dto.Senha))
            return BadRequest(new { mensagem = "E-mail e senha são obrigatórios." });

        var emailNormalizado = dto.Email.Trim();

        if (await _context.Usuarios.AnyAsync(u => u.Email == emailNormalizado))
            return Conflict(new { mensagem = "E-mail já cadastrado." });

        var usuario = new Usuario
        {
            Email = emailNormalizado,
            SenhaUsuario = _senhaService.GerarHash(dto.Senha),
            Perfil = string.IsNullOrWhiteSpace(dto.Perfil) ? "Aluno" : dto.Perfil,
            Ativo = 1,
            AceitoLgpd = DateTime.Now
        };

        _context.Usuarios.Add(usuario);
        await _context.SaveChangesAsync();

        dto.IdUsuario = usuario.Idusuario;
        dto.Senha = null;
        dto.Ativo = true;
        dto.AceitoLGPD = usuario.AceitoLgpd;

        return CreatedAtAction(nameof(GetUsuario), new { id = usuario.Idusuario }, dto);
    }

    [HttpDelete("{id}")]
    public async Task<ActionResult> DeleteUsuario(int id)
    {
        var usuario = await _context.Usuarios.FindAsync(id);
        if (usuario == null)
            return NotFound(new { mensagem = "Usuário não localizado." });

        _context.Usuarios.Remove(usuario);
        await _context.SaveChangesAsync();
        return NoContent();
    }
}