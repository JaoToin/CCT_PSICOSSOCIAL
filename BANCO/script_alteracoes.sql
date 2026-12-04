ALTER TABLE agenda
MODIFY COLUMN dia_semana varchar(25);

ALTER TABLE agenda
MODIFY COLUMN hora varchar(10);

ALTER TABLE declaracao
RENAME COLUMN idagendamento TO idconsulta;


ALTER TABLE prontuario
RENAME COLUMN idagendamento TO idconsulta;



