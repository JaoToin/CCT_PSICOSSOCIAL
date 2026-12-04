using System;
using System.Security.Cryptography;
using System.Text;
using Microsoft.Extensions.Configuration;

namespace Api_CCT.Service;

public class CriptografiaService
{
    private readonly byte[] _chaveAes;
    private readonly byte[] _chaveHmac;

    public CriptografiaService(IConfiguration config)
    {
        var aesKeyBase64 = config["Security:AesKey"]
            ?? throw new InvalidOperationException("Chave 'Security:AesKey' não encontrada no appsettings.");
        var hmacKeyBase64 = config["Security:HmacKey"]
            ?? throw new InvalidOperationException("Chave 'Security:HmacKey' não encontrada no appsettings.");

        _chaveAes = Convert.FromBase64String(aesKeyBase64);
        _chaveHmac = Convert.FromBase64String(hmacKeyBase64);

        if (_chaveAes.Length != 32)
            throw new ArgumentException("A chave Security:AesKey deve ter exatamente 32 bytes em Base64.");
    }

    public string Criptografar(string textoPuro)
    {
        if (string.IsNullOrEmpty(textoPuro)) return textoPuro;

        byte[] dados = Encoding.UTF8.GetBytes(textoPuro);
        byte[] nonce = new byte[12];
        byte[] tag = new byte[16];
        byte[] cifrado = new byte[dados.Length];

        RandomNumberGenerator.Fill(nonce);

        using var aes = new AesGcm(_chaveAes, 16);
        aes.Encrypt(nonce, dados, cifrado, tag);

        byte[] pacote = new byte[28 + cifrado.Length];
        Buffer.BlockCopy(nonce, 0, pacote, 0, 12);
        Buffer.BlockCopy(tag, 0, pacote, 12, 16);
        Buffer.BlockCopy(cifrado, 0, pacote, 28, cifrado.Length);

        return Convert.ToBase64String(pacote);
    }

    public string Descriptografar(string textoBase64)
    {
        if (string.IsNullOrEmpty(textoBase64)) return textoBase64;

        byte[] pacote = Convert.FromBase64String(textoBase64);
        byte[] nonce = pacote[..12];
        byte[] tag = pacote[12..28];
        byte[] cifrado = pacote[28..];
        byte[] textoPuro = new byte[cifrado.Length];

        using var aes = new AesGcm(_chaveAes, 16);
        aes.Decrypt(nonce, cifrado, tag, textoPuro);

        return Encoding.UTF8.GetString(textoPuro);
    }

    public string GerarIndiceBusca(string valor)
    {
        if (string.IsNullOrEmpty(valor)) return valor;

        string limpo = valor.Trim().ToLowerInvariant();
        using var hmac = new HMACSHA256(_chaveHmac);
        return Convert.ToHexString(hmac.ComputeHash(Encoding.UTF8.GetBytes(limpo)));
    }
}