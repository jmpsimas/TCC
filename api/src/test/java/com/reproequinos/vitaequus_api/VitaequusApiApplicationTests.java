package com.reproequinos.vitaequus_api;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

/**
 * Verifica se a aplicacao inteira sobe (beans, seguranca e mapeamento JPA das 23 entidades).
 * Usa o perfil "test", com banco H2 em memoria, para nao depender do MySQL local.
 */
@SpringBootTest
@ActiveProfiles("test")
class VitaequusApiApplicationTests {

	@Test
	void contextLoads() {
	}

}
