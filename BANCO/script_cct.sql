-- MySQL Script - CCT Psicossocial (Versão Revisada)

SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0;
SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0;
SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION';

-- -----------------------------------------------------
-- Schema bd_cct
-- -----------------------------------------------------
CREATE SCHEMA IF NOT EXISTS `bd_cct` DEFAULT CHARACTER SET utf8mb4 ;
USE `bd_cct` ;

-- -----------------------------------------------------
-- Table `bd_cct`.`usuario`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `bd_cct`.`usuario` (
  `idusuario` INT NOT NULL AUTO_INCREMENT,
  `email` VARCHAR(100) NOT NULL,
  `senha_usuario` VARCHAR(250) NOT NULL,
  `perfil` VARCHAR(45) NOT NULL,
  `ativo` TINYINT NOT NULL DEFAULT 1,
  `aceito_lgpd` DATETIME NOT NULL,
  PRIMARY KEY (`idusuario`),
  UNIQUE INDEX `email_UNIQUE` (`email` ASC) )
ENGINE = InnoDB;


-- -----------------------------------------------------
-- Table `bd_cct`.`alunos`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `bd_cct`.`alunos` (
  `idalunos` INT NOT NULL AUTO_INCREMENT,
  `idusuario` INT NOT NULL,
  `nome` VARCHAR(100) NOT NULL,
  `nome_social` VARCHAR(100) NULL,
  `data_nascimento` DATE NOT NULL,
  `matricula` VARCHAR(100) NOT NULL,
  `serie_curso` VARCHAR(45) NOT NULL,
  `turno` VARCHAR(45) NOT NULL,
  `telefone` VARCHAR(45) NOT NULL,
  PRIMARY KEY (`idalunos`),
  UNIQUE INDEX `matricula_UNIQUE` (`matricula` ASC) ,
  INDEX `fk_alunos_usuario1_idx` (`idusuario` ASC) ,
  CONSTRAINT `fk_alunos_usuario1`
    FOREIGN KEY (`idusuario`)
    REFERENCES `bd_cct`.`usuario` (`idusuario`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION)
ENGINE = InnoDB;


-- -----------------------------------------------------
-- Table `bd_cct`.`responsavel`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `bd_cct`.`responsavel` (
  `idresponsavel` INT NOT NULL AUTO_INCREMENT,
  `idalunos` INT NOT NULL,
  `nome_responsavel` VARCHAR(100) NOT NULL,
  `cpf` VARCHAR(45) NOT NULL,
  `email` VARCHAR(100) NOT NULL,
  `telefone` VARCHAR(45) NOT NULL,
  PRIMARY KEY (`idresponsavel`),
  UNIQUE INDEX `responsavelcol1_UNIQUE` (`cpf` ASC) ,
  INDEX `fk_responsavel_alunos1_idx` (`idalunos` ASC) ,
  CONSTRAINT `fk_responsavel_alunos1`
    FOREIGN KEY (`idalunos`)
    REFERENCES `bd_cct`.`alunos` (`idalunos`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION)
ENGINE = InnoDB;


-- -----------------------------------------------------
-- Table `bd_cct`.`psicologos`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `bd_cct`.`psicologos` (
  `idpsicologos` INT NOT NULL AUTO_INCREMENT,
  `idusuario` INT NOT NULL,
  `nome_psicologo` VARCHAR(100) NOT NULL,
  `cpf` VARCHAR(45) NOT NULL,
  `crp_numero` VARCHAR(45) NOT NULL,
  `crp_uf` VARCHAR(45) NOT NULL,
  PRIMARY KEY (`idpsicologos`),
  UNIQUE INDEX `cpf_UNIQUE` (`cpf` ASC) ,
  UNIQUE INDEX `crp_numero_UNIQUE` (`crp_numero` ASC) ,
  INDEX `fk_psicologos_usuario1_idx` (`idusuario` ASC) ,
  CONSTRAINT `fk_psicologos_usuario1`
    FOREIGN KEY (`idusuario`)
    REFERENCES `bd_cct`.`usuario` (`idusuario`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION)
ENGINE = InnoDB;


-- -----------------------------------------------------
-- Table `bd_cct`.`agenda`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `bd_cct`.`agenda` (
  `idagenda` INT NOT NULL AUTO_INCREMENT,
  `idpsicologos` INT NOT NULL,
  `dia_semana` INT NOT NULL,
  `hora` TIME NOT NULL,
  `local_unidade` VARCHAR(45) NOT NULL,
  `status_agenda` VARCHAR(45) NOT NULL,
  PRIMARY KEY (`idagenda`),
  INDEX `fk_agenda_psicologos1_idx` (`idpsicologos` ASC) ,
  CONSTRAINT `fk_agenda_psicologos1`
    FOREIGN KEY (`idpsicologos`)
    REFERENCES `bd_cct`.`psicologos` (`idpsicologos`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION)
ENGINE = InnoDB;


-- -----------------------------------------------------
-- Table `bd_cct`.`consulta`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `bd_cct`.`consulta` (
  `idagendamento` INT NOT NULL AUTO_INCREMENT,
  `idalunos` INT NOT NULL,
  `idagenda` INT NOT NULL,
  `idpsicologos` INT NOT NULL,
  `data_hora` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `status` VARCHAR(45) NOT NULL,
  `checkin_emocional` VARCHAR(45) NULL,
  `auto_descricao` VARCHAR(500) NULL,
  `nivel_urgencia` INT NOT NULL,
  PRIMARY KEY (`idagendamento`),
  INDEX `fk_agendamento_alunos1_idx` (`idalunos` ASC) ,
  INDEX `fk_agendamento_psicologos1_idx` (`idpsicologos` ASC) ,
  INDEX `fk_agendamento_agenda1_idx` (`idagenda` ASC) ,
  CONSTRAINT `fk_agendamento_alunos1`
    FOREIGN KEY (`idalunos`)
    REFERENCES `bd_cct`.`alunos` (`idalunos`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION,
  CONSTRAINT `fk_agendamento_psicologos1`
    FOREIGN KEY (`idpsicologos`)
    REFERENCES `bd_cct`.`psicologos` (`idpsicologos`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION,
  CONSTRAINT `fk_agendamento_agenda1`
    FOREIGN KEY (`idagenda`)
    REFERENCES `bd_cct`.`agenda` (`idagenda`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION)
ENGINE = InnoDB;


-- -----------------------------------------------------
-- Table `bd_cct`.`prontuario`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `bd_cct`.`prontuario` (
  `idprontuario` INT NOT NULL AUTO_INCREMENT,
  `idpsicologos` INT NOT NULL,
  `idalunos` INT NOT NULL,
  `idagendamento` INT NOT NULL,
  `numero_sessao` INT NOT NULL,
  `registro_evolucao` VARCHAR(1000) NOT NULL,
  `hipotese` VARCHAR(1000) NULL,
  `plano_acao` VARCHAR(1000) NULL,
  `criado_em` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `atualizado_em` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`idprontuario`),
  INDEX `fk_prontuario_psicologos1_idx` (`idpsicologos` ASC) ,
  INDEX `fk_prontuario_alunos1_idx` (`idalunos` ASC) ,
  INDEX `fk_prontuario_agendamento1_idx` (`idagendamento` ASC) ,
  CONSTRAINT `fk_prontuario_psicologos1`
    FOREIGN KEY (`idpsicologos`)
    REFERENCES `bd_cct`.`psicologos` (`idpsicologos`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION,
  CONSTRAINT `fk_prontuario_alunos1`
    FOREIGN KEY (`idalunos`)
    REFERENCES `bd_cct`.`alunos` (`idalunos`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION,
  CONSTRAINT `fk_prontuario_agendamento1`
    FOREIGN KEY (`idagendamento`)
    REFERENCES `bd_cct`.`consulta` (`idagendamento`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION)
ENGINE = InnoDB;


-- -----------------------------------------------------
-- Table `bd_cct`.`redeApoio`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `bd_cct`.`redeApoio` (
  `idredeApoio` INT NOT NULL AUTO_INCREMENT,
  `nome_instituicao` VARCHAR(250) NOT NULL,
  `tipo_servico` VARCHAR(45) NOT NULL,
  `especialidade` VARCHAR(500) NOT NULL,
  `endereco` VARCHAR(250) NOT NULL,
  `telefone` VARCHAR(45) NOT NULL,
  `atendimento_gratuito` TINYINT NOT NULL,
  PRIMARY KEY (`idredeApoio`))
ENGINE = InnoDB;


-- -----------------------------------------------------
-- Table `bd_cct`.`encaminhamento`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `bd_cct`.`encaminhamento` (
  `idencaminhamento` INT NOT NULL AUTO_INCREMENT,
  `idpsicologos` INT NOT NULL,
  `idredeApoio` INT NOT NULL,
  `idalunos` INT NOT NULL,
  `tipo_profissional` VARCHAR(45) NOT NULL,
  `motivo_tecnico` VARCHAR(250) NOT NULL,
  `prioridade` VARCHAR(45) NOT NULL,
  `data_emissao` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`idencaminhamento`),
  INDEX `fk_encaminhamento_psicologos1_idx` (`idpsicologos` ASC) ,
  INDEX `fk_encaminhamento_redeApoio1_idx` (`idredeApoio` ASC) ,
  INDEX `fk_encaminhamento_alunos1_idx` (`idalunos` ASC) ,
  CONSTRAINT `fk_encaminhamento_psicologos1`
    FOREIGN KEY (`idpsicologos`)
    REFERENCES `bd_cct`.`psicologos` (`idpsicologos`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION,
  CONSTRAINT `fk_encaminhamento_redeApoio1`
    FOREIGN KEY (`idredeApoio`)
    REFERENCES `bd_cct`.`redeApoio` (`idredeApoio`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION,
  CONSTRAINT `fk_encaminhamento_alunos1`
    FOREIGN KEY (`idalunos`)
    REFERENCES `bd_cct`.`alunos` (`idalunos`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION)
ENGINE = InnoDB;


-- -----------------------------------------------------
-- Table `bd_cct`.`declaracao`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `bd_cct`.`declaracao` (
  `iddeclaracao` INT NOT NULL AUTO_INCREMENT,
  `idagendamento` INT NOT NULL,
  `data_atendimento` DATETIME NOT NULL,
  `emitido` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `codigo_validacao` VARCHAR(45) NOT NULL,
  PRIMARY KEY (`iddeclaracao`),
  UNIQUE INDEX `codigo_validacao_UNIQUE` (`codigo_validacao` ASC) ,
  INDEX `fk_declaracao_agendamento1_idx` (`idagendamento` ASC) ,
  CONSTRAINT `fk_declaracao_agendamento1`
    FOREIGN KEY (`idagendamento`)
    REFERENCES `bd_cct`.`consulta` (`idagendamento`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION)
ENGINE = InnoDB;


-- -----------------------------------------------------
-- Table `bd_cct`.`contatosemergencia`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `bd_cct`.`contatosemergencia` (
  `idcontatosemergencia` INT NOT NULL AUTO_INCREMENT,
  `idalunos` INT NOT NULL,
  `telefone_emergencia` VARCHAR(45) NOT NULL,
  `parentesco_emergencia` VARCHAR(45) NOT NULL,
  `nome_emergencia` VARCHAR(100) NOT NULL,
  PRIMARY KEY (`idcontatosemergencia`),
  INDEX `fk_contatosemergencia_alunos1_idx` (`idalunos` ASC) ,
  CONSTRAINT `fk_contatosemergencia_alunos1`
    FOREIGN KEY (`idalunos`)
    REFERENCES `bd_cct`.`alunos` (`idalunos`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION)
ENGINE = InnoDB;


SET SQL_MODE=@OLD_SQL_MODE;
SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS;
SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS;
```[cite: 14]