-- VitaEquus — script de criação do banco (MySQL 8)
-- Gerado a partir das entidades JPA da vitaequus-api (commit 0023211).
-- Uso: mysql -u root -p -P 3307 < vitaequus_mysql.sql

CREATE DATABASE IF NOT EXISTS DB11REPROEQUUS
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE DB11REPROEQUUS;

SET FOREIGN_KEY_CHECKS = 0;

-- tb01Propriedade: Propriedade rural ou haras atendido pelo veterinário
CREATE TABLE `tb01Propriedade` (
  `idPropriedade` BIGINT NOT NULL AUTO_INCREMENT,
  `nome` VARCHAR(80) NOT NULL,
  `tipo_propriedade` ENUM('HARAS','CENTRO_DE_REPRODUCAO','FAZENDA') NOT NULL,
  `endereco` VARCHAR(255) NULL,
  `cidade` VARCHAR(255) NULL,
  `estado` VARCHAR(2) NULL,
  `celular` VARCHAR(20) NULL,
  `email` VARCHAR(100) NULL,
  `ativo` BIT(1) DEFAULT b'1' NOT NULL,
  `fkidVeterinario` BIGINT NOT NULL,
  PRIMARY KEY (`idPropriedade`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE INDEX `idx_propriedade_veterinario_ativo` ON `tb01Propriedade` (`fkidVeterinario`, `ativo`);

-- tb02Proprietario: Dono dos animais
CREATE TABLE `tb02Proprietario` (
  `idProprietario` BIGINT NOT NULL AUTO_INCREMENT,
  `nome` VARCHAR(100) NOT NULL,
  `tipo_documento` ENUM('CPF','CNPJ') NOT NULL,
  `nrdocumento` VARCHAR(20) NOT NULL,
  `telefone` VARCHAR(20) NULL,
  `email` VARCHAR(100) NULL,
  `fkidVeterinario` BIGINT NOT NULL,
  PRIMARY KEY (`idProprietario`),
  CONSTRAINT `uk_proprietario_documento` UNIQUE (`nrdocumento`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE INDEX `idx_proprietario_veterinario` ON `tb02Proprietario` (`fkidVeterinario`);

-- tb03Proprietario_Propriedade: Vínculo entre proprietário e propriedade
CREATE TABLE `tb03Proprietario_Propriedade` (
  `idProprietario_Propriedade` BIGINT NOT NULL AUTO_INCREMENT,
  `fkidProprietario` BIGINT NOT NULL,
  `fkidPropriedade` BIGINT NOT NULL,
  `tipo_vinculo` ENUM('DONO','ARRENDATARIO','RESPONSAVEL','SOCIO') NOT NULL,
  PRIMARY KEY (`idProprietario_Propriedade`),
  CONSTRAINT `uk_proprietario_propriedade` UNIQUE (`fkidProprietario`, `fkidPropriedade`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE INDEX `idx_pp_proprietario_propriedade` ON `tb03Proprietario_Propriedade` (`fkidProprietario`, `fkidPropriedade`);

-- tb04Animal: Equino cadastrado
CREATE TABLE `tb04Animal` (
  `idAnimal` BIGINT NOT NULL AUTO_INCREMENT,
  `identificacao` VARCHAR(100) NULL,
  `nome` VARCHAR(100) NULL,
  `categoria` ENUM('GARANHAO','EGUA','POTRO','RECEPTORA') NOT NULL,
  `sexo` ENUM('M','F') NULL,
  `data_nascimento` DATE NULL,
  `fktb23idRaca` BIGINT NULL,
  `pelagem` VARCHAR(80) NULL,
  `fktb01idPropriedade` BIGINT NOT NULL,
  `fktb02idProprietario` BIGINT NULL,
  `fktb22idCuidadorPropriedade` BIGINT NULL,
  `fktb08idDoadora` BIGINT NULL,
  `fktb09idProdutor` BIGINT NULL,
  `status` ENUM('ATIVO','VENDIDO','OBITO') DEFAULT 'ATIVO' NOT NULL,
  `biografia` TEXT NULL,
  `url_foto` VARCHAR(255) NULL,
  PRIMARY KEY (`idAnimal`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE INDEX `idx_animal_propriedade_status` ON `tb04Animal` (`fktb01idPropriedade`, `status`);
CREATE INDEX `idx_animal_propriedade_categoria` ON `tb04Animal` (`fktb01idPropriedade`, `categoria`);

-- tb05Movimentacao_Animal: Histórico de mudança de propriedade do animal
CREATE TABLE `tb05Movimentacao_Animal` (
  `idMovimentacao` BIGINT NOT NULL AUTO_INCREMENT,
  `fkidAnimal` BIGINT NOT NULL,
  `fkidPropriedade` BIGINT NOT NULL,
  `data_movimentacao` DATETIME(6) NOT NULL,
  `motivo` TEXT NULL,
  PRIMARY KEY (`idMovimentacao`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE INDEX `idx_movimentacao_animal_data` ON `tb05Movimentacao_Animal` (`fkidAnimal`, `data_movimentacao`);

-- tb06Veterinario: Usuário do sistema (login)
CREATE TABLE `tb06Veterinario` (
  `idVeterinario` BIGINT NOT NULL AUTO_INCREMENT,
  `nome` VARCHAR(100) NOT NULL,
  `registro_profissional` VARCHAR(30) NOT NULL,
  `telefone` VARCHAR(20) NULL,
  `email` VARCHAR(100) NOT NULL,
  `base_cidade` VARCHAR(80) NULL,
  `senha` VARCHAR(255) NOT NULL,
  `role` VARCHAR(30) DEFAULT 'VETERINARIO' NOT NULL,
  PRIMARY KEY (`idVeterinario`),
  CONSTRAINT `uk_veterinario_email` UNIQUE (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE INDEX `idx_veterinario_email` ON `tb06Veterinario` (`email`);

-- tb07ExameReprodutivo: Exame ginecológico da égua
CREATE TABLE `tb07ExameReprodutivo` (
  `idExame` BIGINT NOT NULL AUTO_INCREMENT,
  `fktb04idAnimal` BIGINT NOT NULL,
  `fktb06idVeterinario` BIGINT NOT NULL,
  `fktb01idPropriedade` BIGINT NOT NULL,
  `data_hora` DATETIME(6) NOT NULL,
  `diametro_folicular` DECIMAL(10,2) NULL,
  `edema_uterino` ENUM('AUSENTE','GRAU_1','GRAU_2','GRAU_3','GRAU_4','GRAU_5') NULL,
  `corpo_luteo` ENUM('AUSENTE','OVARIO_ESQUERDO','OVARIO_DIREITO','AMBOS') NULL,
  `fktb18idInsumo` BIGINT NULL,
  `observacoes` TEXT NULL,
  PRIMARY KEY (`idExame`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- tb08Doadora: Égua doadora (1 por animal)
CREATE TABLE `tb08Doadora` (
  `idDoadora` BIGINT NOT NULL AUTO_INCREMENT,
  `fktb04idAnimal` BIGINT NOT NULL,
  PRIMARY KEY (`idDoadora`),
  CONSTRAINT `uk_doadora_animal` UNIQUE (`fktb04idAnimal`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- tb09Produtor: Garanhão produtor (1 por animal)
CREATE TABLE `tb09Produtor` (
  `idProdutor` BIGINT NOT NULL AUTO_INCREMENT,
  `fktb04idAnimal` BIGINT NOT NULL,
  PRIMARY KEY (`idProdutor`),
  CONSTRAINT `uk_produtor_animal` UNIQUE (`fktb04idAnimal`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- tb10Cobertura: Cobertura / inseminação
CREATE TABLE `tb10Cobertura` (
  `idCobertura` BIGINT NOT NULL AUTO_INCREMENT,
  `fktb08idDoadora` BIGINT NOT NULL,
  `fktb09idProdutor` BIGINT NOT NULL,
  `fktb06idVeterinario` BIGINT NOT NULL,
  `fktb01idPropriedade` BIGINT NOT NULL,
  `tipo_procedimento` ENUM('MONTA_NATURAL','IA','TE','ICSI') NOT NULL,
  `tipo_semen` ENUM('FRESCO','RESFRIADO','CONGELADO') NULL,
  `data_hora` DATETIME(6) NOT NULL,
  `observacoes` TEXT NULL,
  PRIMARY KEY (`idCobertura`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- tb11Gestacao: Gestação gerada por uma cobertura
CREATE TABLE `tb11Gestacao` (
  `idGestacao` BIGINT NOT NULL AUTO_INCREMENT,
  `fktb08idDoadora` BIGINT NOT NULL,
  `fktb10idCobertura` BIGINT NOT NULL,
  `data_diagnostico_inicial` DATE NULL,
  `resultado` ENUM('PRENHE','VAZIA','REABSORCAO','ABORTO') NOT NULL,
  `status` ENUM('EM_ANDAMENTO','FINALIZADA') DEFAULT 'EM_ANDAMENTO' NOT NULL,
  `data_previsao_parto` DATE NULL,
  `observacoes` TEXT NULL,
  PRIMARY KEY (`idGestacao`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- tb12CheckupGestacional: Acompanhamento da gestação
CREATE TABLE `tb12CheckupGestacional` (
  `idCheckup` BIGINT NOT NULL AUTO_INCREMENT,
  `fktb11idGestacao` BIGINT NOT NULL,
  `fktb06idVeterinario` BIGINT NOT NULL,
  `data_hora` DATETIME(6) NOT NULL,
  `resultado` VARCHAR(100) NULL,
  `observacoes` TEXT NULL,
  PRIMARY KEY (`idCheckup`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- tb13Parto: Parto da gestação
CREATE TABLE `tb13Parto` (
  `idParto` BIGINT NOT NULL AUTO_INCREMENT,
  `fktb11idGestacao` BIGINT NOT NULL,
  `fktb08idDoadora` BIGINT NOT NULL,
  `fktb06idVeterinario` BIGINT NOT NULL,
  `fktb01idPropriedade` BIGINT NOT NULL,
  `data_hora` DATETIME(6) NOT NULL,
  `tipo_parto` ENUM('NORMAL','DISTOCICO','CESARIANA') NOT NULL,
  `intercorrencias` TEXT NULL,
  `resultado` ENUM('VIVO','MORTO') NOT NULL,
  `observacoes` TEXT NULL,
  PRIMARY KEY (`idParto`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- tb14PotroNascido: Potro nascido no parto
CREATE TABLE `tb14PotroNascido` (
  `idPotro` BIGINT NOT NULL AUTO_INCREMENT,
  `fktb13idParto` BIGINT NOT NULL,
  `fktb04idAnimal` BIGINT NULL,
  `sexo` ENUM('M','F') NOT NULL,
  `pelagem_inicial` VARCHAR(80) NULL,
  `peso_nascimento` DECIMAL(10,2) NULL,
  `resultado` ENUM('VIVO','MORTO','NATIMORTO') NOT NULL,
  `condicao_neonato` ENUM('NORMAL','FRACO','EM_OBSERVACAO','CRITICO') NULL,
  `observacoes` TEXT NULL,
  PRIMARY KEY (`idPotro`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE INDEX `idx_potro_nascido_animal` ON `tb14PotroNascido` (`fktb04idAnimal`);

-- tb15AtendimentoClinico: Atendimento clínico
CREATE TABLE `tb15AtendimentoClinico` (
  `idAtendimento` BIGINT NOT NULL AUTO_INCREMENT,
  `fktb04idAnimal` BIGINT NOT NULL,
  `fktb06idVeterinario` BIGINT NOT NULL,
  `fktb01idPropriedade` BIGINT NOT NULL,
  `data_hora` DATETIME(6) NOT NULL,
  `tipo_atendimento` ENUM('CLINICO_GERAL','VACINACAO','VERMIFUGACAO','EXAME_LABORATORIO') NOT NULL,
  `queixa_principal` TEXT NULL,
  `diagnostico_presuntivo` TEXT NULL,
  `conduta` TEXT NULL,
  PRIMARY KEY (`idAtendimento`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- tb16MedicacaoAplicada: Medicação aplicada no atendimento
CREATE TABLE `tb16MedicacaoAplicada` (
  `idMedicacao` BIGINT NOT NULL AUTO_INCREMENT,
  `fktb15idAtendimento` BIGINT NOT NULL,
  `fktb18idInsumo` BIGINT NOT NULL,
  `dose` VARCHAR(50) NULL,
  `quantidade_aplicada` DECIMAL(10,2) NULL,
  `via_administracao` ENUM('INTRAVENOSA','INTRAMUSCULAR','ORAL','SUBCUTANEA') NULL,
  `observacoes` TEXT NULL,
  PRIMARY KEY (`idMedicacao`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- tb17Fornecedor: Fornecedor de insumos
CREATE TABLE `tb17Fornecedor` (
  `idFornecedor` BIGINT NOT NULL AUTO_INCREMENT,
  `nome` VARCHAR(120) NOT NULL,
  `contato` VARCHAR(120) NULL,
  `telefone` VARCHAR(20) NULL,
  `email` VARCHAR(120) NULL,
  `fkidVeterinario` BIGINT NOT NULL,
  PRIMARY KEY (`idFornecedor`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE INDEX `idx_fornecedor_veterinario` ON `tb17Fornecedor` (`fkidVeterinario`);

-- tb18Insumo: Medicamentos, hormônios, vacinas (estoque)
CREATE TABLE `tb18Insumo` (
  `idInsumo` BIGINT NOT NULL AUTO_INCREMENT,
  `nome_comercial` VARCHAR(120) NOT NULL,
  `tipo` ENUM('MEDICAMENTO','HORMONIO','VACINA','VERMIFUGO') NOT NULL,
  `principio_ativo` VARCHAR(120) NULL,
  `unidade_medida` ENUM('FRASCO','ML','CAIXA','UNIDADE','DOSE') NOT NULL,
  `estoque_atual` INT NULL,
  `estoque_minimo` INT NULL,
  `data_validade` DATE NULL,
  `observacoes` VARCHAR(500) NULL,
  `fkidFornecedor` BIGINT NOT NULL,
  `fkidVeterinario` BIGINT NOT NULL,
  PRIMARY KEY (`idInsumo`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE INDEX `idx_insumo_veterinario` ON `tb18Insumo` (`fkidVeterinario`);
CREATE INDEX `idx_insumo_fornecedor_veterinario` ON `tb18Insumo` (`fkidFornecedor`, `fkidVeterinario`);

-- tb19RotaVeterinario: Rota de visitas do veterinário
CREATE TABLE `tb19RotaVeterinario` (
  `idRota` BIGINT NOT NULL AUTO_INCREMENT,
  `fkidVeterinario` BIGINT NOT NULL,
  `data_inicio` DATE NULL,
  `data_fim` DATE NULL,
  `observacoes` TEXT NULL,
  PRIMARY KEY (`idRota`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- tb20RotaPropriedade: Propriedades de cada rota, em ordem
CREATE TABLE `tb20RotaPropriedade` (
  `idRotaPropriedade` BIGINT NOT NULL AUTO_INCREMENT,
  `fktb19idRota` BIGINT NOT NULL,
  `fktb01idPropriedade` BIGINT NOT NULL,
  `ordem_visita` INT NULL,
  PRIMARY KEY (`idRotaPropriedade`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- tb21Cuidador: Cuidador / tratador
CREATE TABLE `tb21Cuidador` (
  `idCuidador` BIGINT NOT NULL AUTO_INCREMENT,
  `nome` VARCHAR(100) NOT NULL,
  `tipo_documento` ENUM('CPF','CNPJ') NOT NULL,
  `nrdocumento` VARCHAR(20) NOT NULL,
  `telefone` VARCHAR(20) NULL,
  `email` VARCHAR(100) NULL,
  `fkidVeterinario` BIGINT NOT NULL,
  PRIMARY KEY (`idCuidador`),
  CONSTRAINT `uk_cuidador_documento` UNIQUE (`nrdocumento`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE INDEX `idx_cuidador_veterinario` ON `tb21Cuidador` (`fkidVeterinario`);

-- tb22CuidadorPropriedade: Vínculo entre cuidador e propriedade
CREATE TABLE `tb22CuidadorPropriedade` (
  `idCuidadorPropriedade` BIGINT NOT NULL AUTO_INCREMENT,
  `fktb21idCuidador` BIGINT NOT NULL,
  `fktb01idPropriedade` BIGINT NOT NULL,
  `status` INT DEFAULT 0 NOT NULL,
  PRIMARY KEY (`idCuidadorPropriedade`),
  CONSTRAINT `uk_cuidador_propriedade` UNIQUE (`fktb21idCuidador`, `fktb01idPropriedade`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE INDEX `idx_cp_cuidador_propriedade` ON `tb22CuidadorPropriedade` (`fktb21idCuidador`, `fktb01idPropriedade`);

-- tb23Raca: Raças (status 0 = ativa, 1 = inativa)
CREATE TABLE `tb23Raca` (
  `idRaca` BIGINT NOT NULL AUTO_INCREMENT,
  `nome` VARCHAR(80) NOT NULL,
  `status` INT DEFAULT 0 NOT NULL,
  PRIMARY KEY (`idRaca`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Chaves estrangeiras (no fim, porque Animal <-> Doadora/Produtor se referenciam)
ALTER TABLE `tb01Propriedade` ADD CONSTRAINT `fk_tb01propriedade_fkidveterinario` FOREIGN KEY (`fkidVeterinario`) REFERENCES `tb06Veterinario` (`idVeterinario`);
ALTER TABLE `tb02Proprietario` ADD CONSTRAINT `fk_tb02proprietario_fkidveterinario` FOREIGN KEY (`fkidVeterinario`) REFERENCES `tb06Veterinario` (`idVeterinario`);
ALTER TABLE `tb03Proprietario_Propriedade` ADD CONSTRAINT `fk_tb03proprietario_propriedade_fkidproprietario` FOREIGN KEY (`fkidProprietario`) REFERENCES `tb02Proprietario` (`idProprietario`);
ALTER TABLE `tb03Proprietario_Propriedade` ADD CONSTRAINT `fk_tb03proprietario_propriedade_fkidpropriedade` FOREIGN KEY (`fkidPropriedade`) REFERENCES `tb01Propriedade` (`idPropriedade`);
ALTER TABLE `tb04Animal` ADD CONSTRAINT `fk_tb04animal_fktb23idraca` FOREIGN KEY (`fktb23idRaca`) REFERENCES `tb23Raca` (`idRaca`);
ALTER TABLE `tb04Animal` ADD CONSTRAINT `fk_tb04animal_fktb01idpropriedade` FOREIGN KEY (`fktb01idPropriedade`) REFERENCES `tb01Propriedade` (`idPropriedade`);
ALTER TABLE `tb04Animal` ADD CONSTRAINT `fk_tb04animal_fktb02idproprietario` FOREIGN KEY (`fktb02idProprietario`) REFERENCES `tb02Proprietario` (`idProprietario`);
ALTER TABLE `tb04Animal` ADD CONSTRAINT `fk_tb04animal_fktb22idcuidadorpropriedade` FOREIGN KEY (`fktb22idCuidadorPropriedade`) REFERENCES `tb22CuidadorPropriedade` (`idCuidadorPropriedade`);
ALTER TABLE `tb04Animal` ADD CONSTRAINT `fk_tb04animal_fktb08iddoadora` FOREIGN KEY (`fktb08idDoadora`) REFERENCES `tb08Doadora` (`idDoadora`);
ALTER TABLE `tb04Animal` ADD CONSTRAINT `fk_tb04animal_fktb09idprodutor` FOREIGN KEY (`fktb09idProdutor`) REFERENCES `tb09Produtor` (`idProdutor`);
ALTER TABLE `tb05Movimentacao_Animal` ADD CONSTRAINT `fk_tb05movimentacao_animal_fkidanimal` FOREIGN KEY (`fkidAnimal`) REFERENCES `tb04Animal` (`idAnimal`);
ALTER TABLE `tb05Movimentacao_Animal` ADD CONSTRAINT `fk_tb05movimentacao_animal_fkidpropriedade` FOREIGN KEY (`fkidPropriedade`) REFERENCES `tb01Propriedade` (`idPropriedade`);
ALTER TABLE `tb07ExameReprodutivo` ADD CONSTRAINT `fk_tb07examereprodutivo_fktb04idanimal` FOREIGN KEY (`fktb04idAnimal`) REFERENCES `tb04Animal` (`idAnimal`);
ALTER TABLE `tb07ExameReprodutivo` ADD CONSTRAINT `fk_tb07examereprodutivo_fktb06idveterinario` FOREIGN KEY (`fktb06idVeterinario`) REFERENCES `tb06Veterinario` (`idVeterinario`);
ALTER TABLE `tb07ExameReprodutivo` ADD CONSTRAINT `fk_tb07examereprodutivo_fktb01idpropriedade` FOREIGN KEY (`fktb01idPropriedade`) REFERENCES `tb01Propriedade` (`idPropriedade`);
ALTER TABLE `tb07ExameReprodutivo` ADD CONSTRAINT `fk_tb07examereprodutivo_fktb18idinsumo` FOREIGN KEY (`fktb18idInsumo`) REFERENCES `tb18Insumo` (`idInsumo`);
ALTER TABLE `tb08Doadora` ADD CONSTRAINT `fk_tb08doadora_fktb04idanimal` FOREIGN KEY (`fktb04idAnimal`) REFERENCES `tb04Animal` (`idAnimal`);
ALTER TABLE `tb09Produtor` ADD CONSTRAINT `fk_tb09produtor_fktb04idanimal` FOREIGN KEY (`fktb04idAnimal`) REFERENCES `tb04Animal` (`idAnimal`);
ALTER TABLE `tb10Cobertura` ADD CONSTRAINT `fk_tb10cobertura_fktb08iddoadora` FOREIGN KEY (`fktb08idDoadora`) REFERENCES `tb08Doadora` (`idDoadora`);
ALTER TABLE `tb10Cobertura` ADD CONSTRAINT `fk_tb10cobertura_fktb09idprodutor` FOREIGN KEY (`fktb09idProdutor`) REFERENCES `tb09Produtor` (`idProdutor`);
ALTER TABLE `tb10Cobertura` ADD CONSTRAINT `fk_tb10cobertura_fktb06idveterinario` FOREIGN KEY (`fktb06idVeterinario`) REFERENCES `tb06Veterinario` (`idVeterinario`);
ALTER TABLE `tb10Cobertura` ADD CONSTRAINT `fk_tb10cobertura_fktb01idpropriedade` FOREIGN KEY (`fktb01idPropriedade`) REFERENCES `tb01Propriedade` (`idPropriedade`);
ALTER TABLE `tb11Gestacao` ADD CONSTRAINT `fk_tb11gestacao_fktb08iddoadora` FOREIGN KEY (`fktb08idDoadora`) REFERENCES `tb08Doadora` (`idDoadora`);
ALTER TABLE `tb11Gestacao` ADD CONSTRAINT `fk_tb11gestacao_fktb10idcobertura` FOREIGN KEY (`fktb10idCobertura`) REFERENCES `tb10Cobertura` (`idCobertura`);
ALTER TABLE `tb12CheckupGestacional` ADD CONSTRAINT `fk_tb12checkupgestacional_fktb11idgestacao` FOREIGN KEY (`fktb11idGestacao`) REFERENCES `tb11Gestacao` (`idGestacao`);
ALTER TABLE `tb12CheckupGestacional` ADD CONSTRAINT `fk_tb12checkupgestacional_fktb06idveterinario` FOREIGN KEY (`fktb06idVeterinario`) REFERENCES `tb06Veterinario` (`idVeterinario`);
ALTER TABLE `tb13Parto` ADD CONSTRAINT `fk_tb13parto_fktb11idgestacao` FOREIGN KEY (`fktb11idGestacao`) REFERENCES `tb11Gestacao` (`idGestacao`);
ALTER TABLE `tb13Parto` ADD CONSTRAINT `fk_tb13parto_fktb08iddoadora` FOREIGN KEY (`fktb08idDoadora`) REFERENCES `tb08Doadora` (`idDoadora`);
ALTER TABLE `tb13Parto` ADD CONSTRAINT `fk_tb13parto_fktb06idveterinario` FOREIGN KEY (`fktb06idVeterinario`) REFERENCES `tb06Veterinario` (`idVeterinario`);
ALTER TABLE `tb13Parto` ADD CONSTRAINT `fk_tb13parto_fktb01idpropriedade` FOREIGN KEY (`fktb01idPropriedade`) REFERENCES `tb01Propriedade` (`idPropriedade`);
ALTER TABLE `tb14PotroNascido` ADD CONSTRAINT `fk_tb14potronascido_fktb13idparto` FOREIGN KEY (`fktb13idParto`) REFERENCES `tb13Parto` (`idParto`);
ALTER TABLE `tb14PotroNascido` ADD CONSTRAINT `fk_tb14potronascido_fktb04idanimal` FOREIGN KEY (`fktb04idAnimal`) REFERENCES `tb04Animal` (`idAnimal`);
ALTER TABLE `tb15AtendimentoClinico` ADD CONSTRAINT `fk_tb15atendimentoclinico_fktb04idanimal` FOREIGN KEY (`fktb04idAnimal`) REFERENCES `tb04Animal` (`idAnimal`);
ALTER TABLE `tb15AtendimentoClinico` ADD CONSTRAINT `fk_tb15atendimentoclinico_fktb06idveterinario` FOREIGN KEY (`fktb06idVeterinario`) REFERENCES `tb06Veterinario` (`idVeterinario`);
ALTER TABLE `tb15AtendimentoClinico` ADD CONSTRAINT `fk_tb15atendimentoclinico_fktb01idpropriedade` FOREIGN KEY (`fktb01idPropriedade`) REFERENCES `tb01Propriedade` (`idPropriedade`);
ALTER TABLE `tb16MedicacaoAplicada` ADD CONSTRAINT `fk_tb16medicacaoaplicada_fktb15idatendimento` FOREIGN KEY (`fktb15idAtendimento`) REFERENCES `tb15AtendimentoClinico` (`idAtendimento`);
ALTER TABLE `tb16MedicacaoAplicada` ADD CONSTRAINT `fk_tb16medicacaoaplicada_fktb18idinsumo` FOREIGN KEY (`fktb18idInsumo`) REFERENCES `tb18Insumo` (`idInsumo`);
ALTER TABLE `tb17Fornecedor` ADD CONSTRAINT `fk_tb17fornecedor_fkidveterinario` FOREIGN KEY (`fkidVeterinario`) REFERENCES `tb06Veterinario` (`idVeterinario`);
ALTER TABLE `tb18Insumo` ADD CONSTRAINT `fk_tb18insumo_fkidfornecedor` FOREIGN KEY (`fkidFornecedor`) REFERENCES `tb17Fornecedor` (`idFornecedor`);
ALTER TABLE `tb18Insumo` ADD CONSTRAINT `fk_tb18insumo_fkidveterinario` FOREIGN KEY (`fkidVeterinario`) REFERENCES `tb06Veterinario` (`idVeterinario`);
ALTER TABLE `tb19RotaVeterinario` ADD CONSTRAINT `fk_tb19rotaveterinario_fkidveterinario` FOREIGN KEY (`fkidVeterinario`) REFERENCES `tb06Veterinario` (`idVeterinario`);
ALTER TABLE `tb20RotaPropriedade` ADD CONSTRAINT `fk_tb20rotapropriedade_fktb19idrota` FOREIGN KEY (`fktb19idRota`) REFERENCES `tb19RotaVeterinario` (`idRota`);
ALTER TABLE `tb20RotaPropriedade` ADD CONSTRAINT `fk_tb20rotapropriedade_fktb01idpropriedade` FOREIGN KEY (`fktb01idPropriedade`) REFERENCES `tb01Propriedade` (`idPropriedade`);
ALTER TABLE `tb21Cuidador` ADD CONSTRAINT `fk_tb21cuidador_fkidveterinario` FOREIGN KEY (`fkidVeterinario`) REFERENCES `tb06Veterinario` (`idVeterinario`);
ALTER TABLE `tb22CuidadorPropriedade` ADD CONSTRAINT `fk_tb22cuidadorpropriedade_fktb21idcuidador` FOREIGN KEY (`fktb21idCuidador`) REFERENCES `tb21Cuidador` (`idCuidador`);
ALTER TABLE `tb22CuidadorPropriedade` ADD CONSTRAINT `fk_tb22cuidadorpropriedade_fktb01idpropriedade` FOREIGN KEY (`fktb01idPropriedade`) REFERENCES `tb01Propriedade` (`idPropriedade`);

-- Raças iniciais (status 0 = ativa). O cadastro de animal só aceita raça ativa.
INSERT INTO `tb23Raca` (`nome`, `status`) VALUES
  ('Mangalarga Marchador', 0),
  ('Quarto de Milha', 0),
  ('Crioulo', 0),
  ('Puro Sangue Inglês', 0),
  ('Árabe', 0),
  ('Campolina', 0),
  ('Mangalarga Paulista', 0),
  ('Pantaneiro', 0),
  ('Baixadeiro', 0),
  ('Paint Horse', 0),
  ('Appaloosa', 0),
  ('Brasileiro de Hipismo', 0),
  ('Lusitano', 0),
  ('Sem raça definida (SRD)', 0);

SET FOREIGN_KEY_CHECKS = 1;

-- O usuário (veterinário) NÃO é criado aqui: a senha precisa de BCrypt.
-- Cadastre pela API: POST /auth/cadastro (ou pela tela de cadastro do site).
