CREATE OR REPLACE VIEW vw_indicadores_gestao_anonimizada AS
SELECT 
    a.serie_curso,
    a.turno,
    c.status,
    COUNT(c.idagendamento) AS total_atendimentos,
    AVG(c.nivel_urgencia) AS media_urgencia
FROM consulta c
INNER JOIN alunos a ON c.idalunos = a.idalunos
GROUP BY a.serie_curso, a.turno, c.status;