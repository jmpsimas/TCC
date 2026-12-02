package com.reproequinos.vitaequus_api.auth;

import com.reproequinos.vitaequus_api.auth.dtos.CadastroRequest;
import com.reproequinos.vitaequus_api.auth.dtos.LoginRequest;
import com.reproequinos.vitaequus_api.auth.dtos.TokenResponse;
import com.reproequinos.vitaequus_api.auth.security.JwtUtil;
import com.reproequinos.vitaequus_api.entities.Veterinario;
import com.reproequinos.vitaequus_api.exceptions.BadRequestException;
import com.reproequinos.vitaequus_api.repositories.VeterinarioRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.server.ResponseStatusException;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

/**
 * Testes unitarios do AuthService (cadastro e login), com repositorio,
 * codificador de senha e gerador de token simulados pelo Mockito.
 */
@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private VeterinarioRepository veterinarioRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private JwtUtil jwtUtil;

    @InjectMocks
    private AuthService authService;

    private CadastroRequest cadastro(String senha, String confirmarSenha) {
        CadastroRequest request = new CadastroRequest(
                "Ana Souza", "CRMV-MA 1234", "98999990000",
                "ana@teste.com", senha, "Sao Luis");
        request.setConfirmarSenha(confirmarSenha);
        return request;
    }

    @Test
    @DisplayName("Cadastro: recusa quando senha e confirmacao sao diferentes")
    void cadastroRecusaSenhasDiferentes() {
        assertThrows(BadRequestException.class,
                () -> authService.cadastrar(cadastro("senha123", "outra123")));

        verify(veterinarioRepository, never()).save(any());
    }

    @Test
    @DisplayName("Cadastro: recusa e-mail ja cadastrado")
    void cadastroRecusaEmailRepetido() {
        when(veterinarioRepository.existsByEmail("ana@teste.com")).thenReturn(true);

        assertThrows(BadRequestException.class,
                () -> authService.cadastrar(cadastro("senha123", "senha123")));

        verify(veterinarioRepository, never()).save(any());
    }

    @Test
    @DisplayName("Cadastro: grava a senha criptografada, nunca em texto puro")
    void cadastroGravaSenhaCriptografada() {
        when(veterinarioRepository.existsByEmail("ana@teste.com")).thenReturn(false);
        when(passwordEncoder.encode("senha123")).thenReturn("$2a$10$hashDeTeste");
        when(veterinarioRepository.save(any(Veterinario.class))).thenAnswer(inv -> {
            Veterinario v = inv.getArgument(0);
            v.setId(1L);
            return v;
        });
        when(jwtUtil.gerarToken("ana@teste.com", 1L)).thenReturn("token-de-teste");

        TokenResponse response = authService.cadastrar(cadastro("senha123", "senha123"));

        ArgumentCaptor<Veterinario> salvo = ArgumentCaptor.forClass(Veterinario.class);
        verify(veterinarioRepository).save(salvo.capture());
        assertEquals("$2a$10$hashDeTeste", salvo.getValue().getPassword());
        assertNotEquals("senha123", salvo.getValue().getPassword());
        assertEquals("VETERINARIO", salvo.getValue().getRole());
        assertEquals("token-de-teste", response.getToken());
    }

    @Test
    @DisplayName("Login: e-mail inexistente retorna 401")
    void loginEmailInexistenteRetorna401() {
        when(veterinarioRepository.findByEmail("x@teste.com")).thenReturn(Optional.empty());

        ResponseStatusException ex = assertThrows(ResponseStatusException.class,
                () -> authService.login(new LoginRequest("x@teste.com", "senha123")));

        assertEquals(401, ex.getStatusCode().value());
    }

    @Test
    @DisplayName("Login: senha errada retorna 401 e nao gera token")
    void loginSenhaErradaRetorna401() {
        Veterinario vet = new Veterinario();
        vet.setId(1L);
        vet.setEmail("ana@teste.com");
        vet.setPassword("$2a$10$hashDeTeste");
        when(veterinarioRepository.findByEmail("ana@teste.com")).thenReturn(Optional.of(vet));
        when(passwordEncoder.matches("errada", "$2a$10$hashDeTeste")).thenReturn(false);

        ResponseStatusException ex = assertThrows(ResponseStatusException.class,
                () -> authService.login(new LoginRequest("ana@teste.com", "errada")));

        assertEquals(401, ex.getStatusCode().value());
        verify(jwtUtil, never()).gerarToken(anyString(), anyLong());
    }
}
