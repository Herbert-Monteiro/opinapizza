CREATE DATABASE IF NOT EXISTS opinapizza
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE opinapizza;

CREATE TABLE IF NOT EXISTS pizzarias (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(100) NOT NULL,
  endereco VARCHAR(200) NOT NULL,
  bairro VARCHAR(80),
  cidade VARCHAR(80),
  telefone VARCHAR(20),
  descricao TEXT,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_pizzarias_nome (nome)
);

CREATE TABLE IF NOT EXISTS avaliacoes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  pizzaria_id INT NOT NULL,
  nome_cliente VARCHAR(100) NOT NULL,
  nota TINYINT NOT NULL,
  comentario TEXT,
  status ENUM('pendente','aprovada','rejeitada') NOT NULL DEFAULT 'pendente',
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT chk_nota CHECK (nota BETWEEN 1 AND 5),
  CONSTRAINT fk_avaliacao_pizzaria FOREIGN KEY (pizzaria_id)
    REFERENCES pizzarias(id) ON DELETE CASCADE,
  INDEX idx_avaliacoes_pizzaria_status (pizzaria_id, status)
);

-- Definir junto com o membro 6 (ajustar colunas se necessário)
CREATE TABLE IF NOT EXISTS administradores (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  senha_hash VARCHAR(255) NOT NULL,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

