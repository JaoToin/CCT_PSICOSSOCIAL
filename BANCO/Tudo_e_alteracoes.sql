USE `bd_cct`;

-- ============================================================================
-- 1. AJUSTE DE TAMANHO DAS COLUNAS CRIPTOGRAFADAS (AES-256-GCM em Base64)
-- ============================================================================
ALTER TABLE `alunos` 
    MODIFY COLUMN `telefone` VARCHAR(255) NOT NULL;

ALTER TABLE `responsavel` 
    MODIFY COLUMN `cpf` VARCHAR(255) NOT NULL,
    MODIFY COLUMN `telefone` VARCHAR(255) NOT NULL;

ALTER TABLE `psicologos` 
    MODIFY COLUMN `cpf` VARCHAR(255) NOT NULL;

ALTER TABLE `contatosemergencia` 
    MODIFY COLUMN `telefone_emergencia` VARCHAR(255) NOT NULL;

ALTER TABLE `consulta` 
    MODIFY COLUMN `auto_descricao` TEXT NULL;

ALTER TABLE `prontuario` 
    MODIFY COLUMN `registro_evolucao` TEXT NOT NULL,
    MODIFY COLUMN `hipotese` TEXT NOT NULL,
    MODIFY COLUMN `plano_acao` TEXT NOT NULL;

-- ============================================================================
-- 2. TRIGGERS DE INTEGRIDADE (Agenda e Numeração de Sessões)
-- ============================================================================
DELIMITER $$

-- Ocupa o horário na agenda automaticamente ao criar uma consulta
DROP TRIGGER IF EXISTS `trg_atualiza_status_agenda_insert`$$
CREATE TRIGGER `trg_atualiza_status_agenda_insert`
AFTER INSERT ON `consulta`
FOR EACH ROW
BEGIN
    UPDATE `agenda` 
    SET `status_agenda` = 'OCUPADO' 
    WHERE `idagenda` = NEW.idagenda;
END$$

-- Libera o horário na agenda automaticamente se a consulta for cancelada
DROP TRIGGER IF EXISTS `trg_atualiza_status_agenda_update`$$
CREATE TRIGGER `trg_atualiza_status_agenda_update`
AFTER UPDATE ON `consulta`
FOR EACH ROW
BEGIN
    IF NEW.status = 'CANCELADO' AND OLD.status <> 'CANCELADO' THEN
        UPDATE `agenda` 
        SET `status_agenda` = 'DISPONIVEL' 
        WHERE `idagenda` = NEW.idagenda;
    END IF;
END$$

-- Calcula automaticamente o número sequencial da sessão do aluno no prontuário
DROP TRIGGER IF EXISTS `trg_calcula_numero_sessao`$$
CREATE TRIGGER `trg_calcula_numero_sessao`
BEFORE INSERT ON `prontuario`
FOR EACH ROW
BEGIN
    DECLARE qtd_sessoes INT;
    SELECT COUNT(*) INTO qtd_sessoes 
    FROM `prontuario` 
    WHERE `idalunos` = NEW.idalunos;
    
    SET NEW.numero_sessao = qtd_sessoes + 1;
END$$

DELIMITER ;

-- ============================================================================
-- 3. FUNCTION DE AUDITORIA DE MENORIDADE (LGPD)
-- ============================================================================
DELIMITER $$

DROP FUNCTION IF EXISTS `fn_eh_menor_idade`$$
CREATE FUNCTION `fn_eh_menor_idade`(data_nasc DATE) 
RETURNS TINYINT
DETERMINISTIC
BEGIN
    RETURN IF(TIMESTAMPDIFF(YEAR, data_nasc, CURDATE()) < 18, 1, 0);
END$$

DELIMITER ;

-- ============================================================================
-- 4. VIEWS PARA LISTAGEM DO PSICÓLOGO E DASHBOARD ANONIMIZADO
-- ============================================================================

-- Visão rápida da agenda de atendimentos para o psicólogo (priorizando urgência)
CREATE OR REPLACE VIEW `vw_agenda_atendimentos_psicologo` AS
SELECT 
    c.idagendamento,
    c.idpsicologos,
    p.nome_psicologo,
    c.idalunos,
    COALESCE(NULLIF(a.nome_social, ''), a.nome) AS nome_exibicao_aluno,
    a.matricula,
    a.serie_curso,
    a.turno,
    fn_eh_menor_idade(a.data_nascimento) AS menor_idade,
    ag.dia_semana,
    ag.hora,
    ag.local_unidade,
    c.data_hora AS data_agendamento,
    c.status,
    c.checkin_emocional,
    c.nivel_urgencia
FROM `consulta` c
INNER JOIN `alunos` a ON c.idalunos = a.idalunos
INNER JOIN `psicologos` p ON c.idpsicologos = p.idpsicologos
INNER JOIN `agenda` ag ON c.idagenda = ag.idagenda;

drop view if exists `vw_indicadores_gestao_anonimizada`;
-- Visão 100% anonimizada para indicadores epidemiológicos da gestão escolar
CREATE OR REPLACE VIEW `vw_indicadores_gestao_anonimizada` AS
SELECT 
    a.serie_curso,
    a.turno,
    c.status,
    COUNT(c.idagendamento) AS total_atendimentos,
    ROUND(AVG(c.nivel_urgencia), 2) AS media_urgencia
FROM `consulta` c
INNER JOIN `alunos` a ON c.idalunos = a.idalunos
GROUP BY a.serie_curso, a.turno, c.status;