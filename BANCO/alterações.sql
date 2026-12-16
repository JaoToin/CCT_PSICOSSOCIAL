SELECT * FROM bd_cct.alunos;

USE `bd_cct`;
DELETE FROM `usuario` WHERE `email` = 'vivian.cruz@aluno.senai.br';

USE `bd_cct`;

-- 1. Amplia as colunas de telefone (e matrícula/cpf) para suportar dados criptografados
ALTER TABLE `bd_cct`.`alunos` 
MODIFY COLUMN `telefone` VARCHAR(255) NOT NULL,
MODIFY COLUMN `matricula` VARCHAR(255) NOT NULL;

ALTER TABLE `bd_cct`.`responsavel` 
MODIFY COLUMN `telefone` VARCHAR(255) NOT NULL,
MODIFY COLUMN `cpf` VARCHAR(255) NOT NULL;

ALTER TABLE `bd_cct`.`contatosemergencia` 
MODIFY COLUMN `telefone_emergencia` VARCHAR(255) NOT NULL;

-- 2. Apaga o usuário de teste que ficou sem perfil de aluno (para evitar o erro 409 Conflict)
DELETE FROM `bd_cct`.`usuario` 
WHERE `id_usuario` NOT IN (SELECT `idusuario` FROM `bd_cct`.`alunos`)
  AND `id_usuario` NOT IN (SELECT `id_usuario` FROM `bd_cct`.`psicologos`);