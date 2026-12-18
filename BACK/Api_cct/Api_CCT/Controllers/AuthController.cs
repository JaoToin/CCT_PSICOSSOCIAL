using Api_CCT.DTO;
using Api_CCT.Models;
using Api_CCT.Service;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Api_CCT.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly BdCctContext _context;
    private readonly SenhaService _senhaService;
    private readonly TokenService _tokenService;

    public AuthController(BdCctContext context, SenhaService senhaService, TokenService tokenService)
    {
        _context = context;
        _senhaService = senhaService;
        _tokenService = tokenService;
    }

    [HttpPost("login")]
    public async Task<ActionResult> Login([FromBody] LoginDTO dto)
    {
        if (string.IsNullOrWhiteSpace(dto.Email) || string.IsNullOrWhiteSpace(dto.Senha))
            return BadRequest(new { mensagem = "E-mail e senha são obrigatórios." });

        var emailNormalizado = dto.Email.Trim();

        var usuario = await _context.Usuarios
            .AsNoTracking()
            .FirstOrDefaultAsync(u => u.Email == emailNormalizado);

        if (usuario == null || string.IsNullOrEmpty(usuario.SenhaUsuario) ||
            !_senhaService.VerificarSenha(dto.Senha, usuario.SenhaUsuario))
        {
            return Unauthorized(new { mensagem = "E-mail ou senha inválidos." });
        }

        if (usuario.Ativo != 1)
            return Unauthorized(new { mensagem = "Usuário inativo." });

        var token = _tokenService.GerarToken(usuario);

        return Ok(new
        {
            token,
            idUsuario = usuario.Idusuario,
            email = usuario.Email,
            perfil = usuario.Perfil
        });
    }
}