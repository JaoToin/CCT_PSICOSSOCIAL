using System.Security.Cryptography;
using System.Text;

namespace Api_CCT.Service;

public class CriptografiaService
{
    private readonly byte[] _key;

    public CriptografiaService(IConfiguration configuration)
    {
        var keyString = configuration["Security:AesKey"]
            ?? configuration["Encryption:Key"]
            ?? throw new InvalidOperationException("Security:AesKey não configurada no appsettings.json.");

        try
        {
            var rawBytes = Convert.FromBase64String(keyString);
            _key = rawBytes.Length == 32
                ? rawBytes
                : Encoding.UTF8.GetBytes(keyString.PadRight(32)[..32]);
        }
        catch
        {
            _key = Encoding.UTF8.GetBytes(keyString.PadRight(32)[..32]);
        }
    }

    public string Criptografar(string textoPlano)
    {
        if (string.IsNullOrEmpty(textoPlano))
            return textoPlano;

        using var aes = Aes.Create();
        aes.Key = _key;
        aes.GenerateIV();

        using var encryptor = aes.CreateEncryptor(aes.Key, aes.IV);
        var bytesTexto = Encoding.UTF8.GetBytes(textoPlano);
        var bytesCifrados = encryptor.TransformFinalBlock(bytesTexto, 0, bytesTexto.Length);

        var resultado = new byte[aes.IV.Length + bytesCifrados.Length];
        Buffer.BlockCopy(aes.IV, 0, resultado, 0, aes.IV.Length);
        Buffer.BlockCopy(bytesCifrados, 0, resultado, aes.IV.Length, bytesCifrados.Length);

        return Convert.ToBase64String(resultado);
    }

    public string Descriptografar(string textoCifrado)
    {
        if (string.IsNullOrEmpty(textoCifrado))
            return textoCifrado;

        try
        {
            var dadosCompletos = Convert.FromBase64String(textoCifrado);
            using var aes = Aes.Create();
            aes.Key = _key;

            var iv = new byte[16];
            Buffer.BlockCopy(dadosCompletos, 0, iv, 0, iv.Length);
            aes.IV = iv;

            using var decryptor = aes.CreateDecryptor(aes.Key, aes.IV);
            var bytesCifrados = new byte[dadosCompletos.Length - iv.Length];
            Buffer.BlockCopy(dadosCompletos, iv.Length, bytesCifrados, 0, bytesCifrados.Length);

            var bytesTexto = decryptor.TransformFinalBlock(bytesCifrados, 0, bytesCifrados.Length);
            return Encoding.UTF8.GetString(bytesTexto);
        }
        catch
        {
            return textoCifrado;
        }
    }
}