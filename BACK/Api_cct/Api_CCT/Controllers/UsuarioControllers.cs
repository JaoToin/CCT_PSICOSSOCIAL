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
                Email = u.Email,
                Perfil = u.Perfil,
                Ativo = u.Ativo == 1,
                AceitoLGPD = u.AceitoLgpd
            })
            .ToListAsync();

        return Ok(usuarios);
    }

    [HttpPost]
    public async Task<ActionResult<UsuarioDTO>> PostUsuario([FromBody] UsuarioDTO dto)
    {
        if (string.IsNullOrWhiteSpace(dto.Senha))
            return BadRequest(new { mensagem = "A senha é obrigatória." });

        if (await _context.Usuarios.AnyAsync(u => u.Email == dto.Email))
            return Conflict(new { mensagem = "E-mail já cadastrado." });

        var usuario = new Usuario
        {
            Email = dto.Email,
            SenhaUsuario = _senhaService.GerarHash(dto.Senha),
            Perfil = dto.Perfil,
            Ativo = 1,
            AceitoLgpd = DateTime.Now
        };

        _context.Usuarios.Add(usuario);
        await _context.SaveChangesAsync();

        dto.IdUsuario = usuario.Idusuario;
        dto.Senha = null;
        dto.Ativo = true;
        dto.AceitoLGPD = usuario.AceitoLgpd;

        return CreatedAtAction(nameof(GetUsuarios), new { id = usuario.Idusuario }, dto);
    }
}