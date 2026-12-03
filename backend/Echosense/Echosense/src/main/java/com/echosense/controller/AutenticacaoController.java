package com.echosense.controller;

import com.echosense.dto.*;
import com.echosense.model.Usuario;
import com.echosense.service.GoogleAuthService;
import com.echosense.service.TokenService;
import com.echosense.service.UsuarioService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/auth")
public class AutenticacaoController {

  private final AuthenticationManager manager;
  private final TokenService tokenService;
  private final UsuarioService usuarioService;
  private final GoogleAuthService googleAuthService;

  public AutenticacaoController(AuthenticationManager manager,
                                TokenService tokenService,
                                UsuarioService usuarioService,
                                GoogleAuthService googleAuthService) {
    this.manager = manager;
    this.tokenService = tokenService;
    this.usuarioService = usuarioService;
    this.googleAuthService = googleAuthService;
  }

  @PostMapping("/login")
  public ResponseEntity<DadosTokenJWT> efetuarLogin(@RequestBody @Valid DadosAutenticacao dados) {
    var authenticationToken = new UsernamePasswordAuthenticationToken(dados.email(), dados.senha());
    var authentication = manager.authenticate(authenticationToken);

    var tokenJWT = tokenService.gerarToken((Usuario) authentication.getPrincipal());

    return ResponseEntity.ok(new DadosTokenJWT(tokenJWT));
  }

  @PostMapping("/register")
  public ResponseEntity<Void> cadastrar(@RequestBody @Valid DadosCadastroUsuario dados) {
    usuarioService.cadastrar(dados);
    return ResponseEntity.ok().build();
  }

  @PostMapping("/google")
  public ResponseEntity<DadosTokenJWT> autenticarComGoogle(@RequestBody @Valid DadosAutenticacaoGoogleDto dados) {
    Usuario usuario = googleAuthService.autenticarOuRegistrar(dados.credential());
    var tokenJWT = tokenService.gerarToken(usuario);
    return ResponseEntity.ok(new DadosTokenJWT(tokenJWT));
  }

  @PostMapping("/redefinir-senha")
  public ResponseEntity<Void> redefinirSenha(@RequestBody @Valid DadosRedefinicaoSenha dados) {
    usuarioService.redefinirSenha(dados.email(), dados.novaSenha());
    return ResponseEntity.ok().build();
  }
}