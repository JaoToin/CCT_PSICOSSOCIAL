using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Api_CCT.Models;
using Api_CCT.Service;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;

namespace Api_CCT.Controllers;

public class LoginRequestDTO
{
    public string Email { get; set; } = string.Empty;
    public string Senha { get; set; } = string.Empty;
}

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly BdCctContext _context;
    private readonly SenhaService _senhaService;
    private readonly IConfiguration _config;

    public AuthController(BdCctContext context, SenhaService senhaService, IConfiguration config)
    {
        _context = context;
        _senhaService = senhaService;
        _config = config;
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginRequestDTO request)
    {
        var usuario = await _context.Usuarios
            .FirstOrDefaultAsync(u => u.Email == request.Email && u.Ativo == 1);

        if (usuario == null || !_senhaService.ValidarSenha(request.Senha, usuario.SenhaUsuario))
            return Unauthorized(new { mensagem = "E-mail ou senha inválidos." });

        // Descobre o ID específico do perfil (Aluno ou Psicólogo) para facilitar no Angular
        int? idPerfilVinculado = null;
        string nomeExibicao = usuario.Email;

        if (usuario.Perfil.Equals("Aluno", StringComparison.OrdinalIgnoreCase))
        {
            var aluno = await _context.Alunos.FirstOrDefaultAsync(a => a.Idusuario == usuario.Idusuario);
            if (aluno != null)
            {
                idPerfilVinculado = aluno.Idalunos;
                nomeExibicao = string.IsNullOrWhiteSpace(aluno.NomeSocial) ? aluno.Nome : aluno.NomeSocial;
            }
        }
        else if (usuario.Perfil.Equals("Psicologo", StringComparison.OrdinalIgnoreCase))
        {
            var psi = await _context.Psicologos.FirstOrDefaultAsync(p => p.Idusuario == usuario.Idusuario);
            if (psi != null)
            {
                idPerfilVinculado = psi.Idpsicologos;
                nomeExibicao = psi.NomePsicologo;
            }
        }

        var token = GerarTokenJwt(usuario, idPerfilVinculado);

        return Ok(new
        {
            token,
            idUsuario = usuario.Idusuario,
            idPerfil = idPerfilVinculado,
            nome = nomeExibicao,
            perfil = usuario.Perfil
        });
    }

    private string GerarTokenJwt(Usuario usuario, int? idPerfil)
    {
        var claims = new List<Claim>
        {
            new Claim(ClaimTypes.NameIdentifier, usuario.Idusuario.ToString()),
            new Claim(ClaimTypes.Email, usuario.Email),
            new Claim(ClaimTypes.Role, usuario.Perfil)
        };

        if (idPerfil.HasValue)
            claims.Add(new Claim("IdPerfil", idPerfil.Value.ToString()));

        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_config["Jwt:Key"]!));
        var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        var token = new JwtSecurityToken(
            issuer: _config["Jwt:Issuer"],
            audience: _config["Jwt:Audience"],
            claims: claims,
            expires: DateTime.UtcNow.AddHours(4),
            signingCredentials: creds
        );

        return new JwtSecurityTokenHandler().WriteToken(token);
    }
}