using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Api_CCT.Models;
using Microsoft.IdentityModel.Tokens;

namespace Api_CCT.Service;

public class TokenService
{
    private readonly IConfiguration _configuration;

    public TokenService(IConfiguration configuration)
    {
        _configuration = configuration;
    }

    public string GerarToken(Usuario usuario)
    {
        var key = Encoding.UTF8.GetBytes(_configuration["Jwt:Key"]!);
        var expireHours = double.TryParse(_configuration["Jwt:ExpireHours"], out var h) ? h : 8;

        var claims = new[]
        {
            new Claim(ClaimTypes.NameIdentifier, usuario.Idusuario.ToString()),
            new Claim(ClaimTypes.Email, usuario.Email ?? string.Empty),
            new Claim(ClaimTypes.Role, usuario.Perfil ?? "Aluno")
        };

        var credentials = new SigningCredentials(
            new SymmetricSecurityKey(key),
            SecurityAlgorithms.HmacSha256);

        var token = new JwtSecurityToken(
            issuer: _configuration["Jwt:Issuer"],
            audience: _configuration["Jwt:Audience"],
            claims: claims,
            expires: DateTime.UtcNow.AddHours(expireHours),
            signingCredentials: credentials);

        return new JwtSecurityTokenHandler().WriteToken(token);
    }
}