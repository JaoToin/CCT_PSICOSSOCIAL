DELIMITER $$

CREATE TRIGGER trg_atualiza_status_agenda_insert
AFTER INSERT ON consulta
FOR EACH ROW
BEGIN
    UPDATE agenda 
    SET status_agenda = 'OCUPADO' 
    WHERE idagenda = NEW.idagenda;
END$$

CREATE TRIGGER trg_calcula_numero_sessao
BEFORE INSERT ON prontuario
FOR EACH ROW
BEGIN
    DECLARE qtd_sessoes INT;
    SELECT COUNT(*) INTO qtd_sessoes 
    FROM prontuario 
    WHERE idalunos = NEW.idalunos;
    
    SET NEW.numero_sessao = qtd_sessoes + 1;
END$$

DELIMITER ;