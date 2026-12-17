ALTER TABLE agenda
MODIFY COLUMN dia_semana varchar(25);

ALTER TABLE agenda
MODIFY COLUMN hora varchar(10);

ALTER TABLE declaracao
RENAME COLUMN idagendamento TO idconsulta;


USE `bd_cct`;

ALTER TABLE `bd_cct`.`psicologos` 
MODIFY COLUMN `cpf` VARCHAR(255) NOT NULL;

ALTER TABLE `bd_cct`.`responsavel` 
MODIFY COLUMN `cpf` VARCHAR(255) NOT NULL;