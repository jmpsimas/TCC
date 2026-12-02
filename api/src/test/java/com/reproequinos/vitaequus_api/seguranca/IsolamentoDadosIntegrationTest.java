package com.reproequinos.vitaequus_api.seguranca;

import com.reproequinos.vitaequus_api.auth.security.JwtUtil;
import com.reproequinos.vitaequus_api.entities.Enum.TipoPropriedade;
import com.reproequinos.vitaequus_api.entities.Propriedade;
import com.reproequinos.vitaequus_api.entities.Veterinario;
import com.reproequinos.vitaequus_api.repositories.PropriedadeRepository;
import com.reproequinos.vitaequus_api.repositories.VeterinarioRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Requisito de isolamento por veterinario: o veterinario B nao pode ler,
 * listar nem excluir uma propriedade cadastrada pelo veterinario A.
 * A API responde 404, como se o registro nao existisse para B.
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class IsolamentoDadosIntegrationTest {

    @Autowired
    private MockMvc mvc;

    @Autowired
    private VeterinarioRepository veterinarioRepository;

    @Autowired
    private PropriedadeRepository propriedadeRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtUtil jwtUtil;

    private String tokenA;
    private String tokenB;
    private Long propriedadeDeA;

    private Veterinario criarVeterinario(String nome, String email) {
        Veterinario v = new Veterinario();
        v.setNome(nome);
        v.setRegistroProfissional("CRMV-MA " + email.hashCode());
        v.setEmail(email);
        v.setPassword(passwordEncoder.encode("senha123"));
        v.setRole("VETERINARIO");
        return veterinarioRepository.save(v);
    }

    @BeforeEach
    void prepararDados() {
        propriedadeRepository.deleteAll();
        veterinarioRepository.deleteAll();

        Veterinario a = criarVeterinario("Veterinario A", "a@teste.com");
        Veterinario b = criarVeterinario("Veterinario B", "b@teste.com");

        Propriedade p = new Propriedade();
        p.setNome("Haras do Veterinario A");
        p.setTipoPropriedade(TipoPropriedade.HARAS);
        p.setCidade("Sao Luis");
        p.setEstado("MA");
        p.setAtivo(true);
        p.setVeterinario(a);
        propriedadeDeA = propriedadeRepository.save(p).getId();

        tokenA = "Bearer " + jwtUtil.gerarToken(a.getEmail(), a.getId());
        tokenB = "Bearer " + jwtUtil.gerarToken(b.getEmail(), b.getId());
    }

    @Test
    @DisplayName("Dono do registro consegue ler a propriedade")
    void donoConsegueLer() throws Exception {
        mvc.perform(get("/api/v1/propriedades/" + propriedadeDeA).header("Authorization", tokenA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nome").value("Haras do Veterinario A"));
    }

    @Test
    @DisplayName("Outro veterinario recebe 404 ao tentar ler")
    void outroVeterinarioNaoConsegueLer() throws Exception {
        mvc.perform(get("/api/v1/propriedades/" + propriedadeDeA).header("Authorization", tokenB))
                .andExpect(status().isNotFound());
    }

    @Test
    @DisplayName("Propriedade de A nao aparece na listagem de B")
    void listagemDeBNaoMostraDadosDeA() throws Exception {
        mvc.perform(get("/api/v1/propriedades").header("Authorization", tokenB))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content.length()").value(0));
    }

    @Test
    @DisplayName("Outro veterinario recebe 404 ao tentar excluir, e o registro continua ativo")
    void outroVeterinarioNaoConsegueExcluir() throws Exception {
        mvc.perform(delete("/api/v1/propriedades/" + propriedadeDeA).header("Authorization", tokenB))
                .andExpect(status().isNotFound());

        Propriedade continua = propriedadeRepository.findById(propriedadeDeA).orElseThrow();
        assertTrue(continua.getAtivo());
    }
}
