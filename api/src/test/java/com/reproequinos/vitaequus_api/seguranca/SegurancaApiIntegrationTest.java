package com.reproequinos.vitaequus_api.seguranca;

import com.reproequinos.vitaequus_api.auth.security.JwtUtil;
import com.reproequinos.vitaequus_api.entities.Veterinario;
import com.reproequinos.vitaequus_api.repositories.PropriedadeRepository;
import com.reproequinos.vitaequus_api.repositories.VeterinarioRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Testes de integracao da autenticacao: sobem a API Spring Boot completa
 * (filtro JWT, Spring Security, controladores e banco H2) e fazem requisicoes HTTP simuladas.
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class SegurancaApiIntegrationTest {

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

    private Veterinario vet;

    @BeforeEach
    void prepararBanco() {
        propriedadeRepository.deleteAll();
        veterinarioRepository.deleteAll();

        vet = new Veterinario();
        vet.setNome("Ana Souza");
        vet.setRegistroProfissional("CRMV-MA 1234");
        vet.setEmail("ana@teste.com");
        vet.setPassword(passwordEncoder.encode("senha123"));
        vet.setRole("VETERINARIO");
        vet = veterinarioRepository.save(vet);
    }

    private static void assertNaoAutorizado(MvcResult result) {
        assertThat(result.getResponse().getStatus()).isIn(401, 403);
    }

    @Test
    @DisplayName("Rota /health e publica")
    void healthEhPublica() throws Exception {
        mvc.perform(get("/health")).andExpect(status().isOk());
    }

    @Test
    @DisplayName("Login com credenciais corretas retorna 200 e um token JWT")
    void loginValidoRetornaToken() throws Exception {
        mvc.perform(post("/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"ana@teste.com\",\"password\":\"senha123\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andExpect(jsonPath("$.veterinarioId").value(vet.getId()));
    }

    @Test
    @DisplayName("Login com senha errada retorna 401")
    void loginSenhaErradaRetorna401() throws Exception {
        mvc.perform(post("/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"ana@teste.com\",\"password\":\"errada123\"}"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @DisplayName("Rota protegida sem token e bloqueada")
    void rotaProtegidaSemTokenEhBloqueada() throws Exception {
        assertNaoAutorizado(mvc.perform(get("/api/v1/propriedades")).andReturn());
    }

    @Test
    @DisplayName("Rota protegida com token invalido e bloqueada")
    void rotaProtegidaComTokenInvalidoEhBloqueada() throws Exception {
        assertNaoAutorizado(mvc.perform(get("/api/v1/propriedades")
                .header("Authorization", "Bearer token.invalido.123")).andReturn());
    }

    @Test
    @DisplayName("Token de usuario que foi apagado retorna 401")
    void tokenDeUsuarioApagadoRetorna401() throws Exception {
        String token = jwtUtil.gerarToken("fantasma@teste.com", 999L);

        mvc.perform(get("/api/v1/propriedades")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @DisplayName("Rota protegida com token valido e liberada")
    void rotaProtegidaComTokenValidoEhLiberada() throws Exception {
        String token = jwtUtil.gerarToken(vet.getEmail(), vet.getId());

        mvc.perform(get("/api/v1/propriedades")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk());
    }
}
