using BCrypt.Net;

namespace Api_CCT.Service;

public class SenhaService
{
    public string GerarHash(string senhaPura)
    {
        return BCrypt.Net.BCrypt.EnhancedHashPassword(senhaPura, workFactor: 12);
    }

    public bool ValidarSenha(string senhaDigitada, string hashDoBanco)
    {
        return BCrypt.Net.BCrypt.EnhancedVerify(senhaDigitada, hashDoBanco);
    }
}