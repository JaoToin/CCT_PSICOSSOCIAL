namespace Api_CCT.Service;

public class SenhaService
{
    public string GerarHash(string senha)
    {
        return BCrypt.Net.BCrypt.HashPassword(senha);
    }

    public bool VerificarSenha(string senha, string hashSalvo)
    {
        return BCrypt.Net.BCrypt.Verify(senha, hashSalvo);
    }
}