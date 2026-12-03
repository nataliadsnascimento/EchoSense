package com.echosense.service;

import com.echosense.dto.DadosCadastroUsuario;
import com.echosense.exception.ConflictException;
import com.echosense.exception.ResourceNotFoundException;
import com.echosense.model.Ambiente;
import com.echosense.model.Usuario;
import com.echosense.repository.AmbienteRepository;
import com.echosense.repository.ConfiguracaoUsuarioRepository;
import com.echosense.repository.UsuarioRepository;
import jakarta.transaction.Transactional;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class UsuarioService {

  private final UsuarioRepository usuarioRepository;
  private final AmbienteRepository ambienteRepository;
  private final ConfiguracaoUsuarioRepository configuracaoRepository;
  private final PasswordEncoder passwordEncoder;

  public UsuarioService(
          UsuarioRepository usuarioRepository,
          AmbienteRepository ambienteRepository,
          ConfiguracaoUsuarioRepository configuracaoRepository,
          PasswordEncoder passwordEncoder) {

    this.usuarioRepository = usuarioRepository;
    this.ambienteRepository = ambienteRepository;
    this.configuracaoRepository = configuracaoRepository;
    this.passwordEncoder = passwordEncoder;
  }

  public void cadastrar(DadosCadastroUsuario dados) {
    if (usuarioRepository.existsByEmail(dados.email())) {
      throw new ConflictException("E-mail já cadastrado no sistema");
    }

    var senhaCriptografada = passwordEncoder.encode(dados.senha());
    var novoUsuario = new Usuario(dados.nome(), dados.sobrenome(), dados.email(), senhaCriptografada);

    usuarioRepository.save(novoUsuario);
  }

  public Usuario buscarPorId(Long id) {
    return usuarioRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException(
                    "Usuário não encontrado com ID: " + id
            ));
  }

  public Usuario atualizarUsuario(Long id, Usuario usuarioAtualizado) {
    Usuario usuario = buscarPorId(id);

    usuario.setNome(usuarioAtualizado.getNome());
    usuario.setSobrenome(usuarioAtualizado.getSobrenome());

    if (usuarioAtualizado.getEmail() != null &&
            !usuarioAtualizado.getEmail().isBlank() &&
            !usuarioAtualizado.getEmail().equals(usuario.getEmail())) {

      if (usuarioRepository.existsByEmail(usuarioAtualizado.getEmail())) {
        throw new ConflictException("E-mail já cadastrado");
      }

      usuario.setEmail(usuarioAtualizado.getEmail());
    }

    if (usuarioAtualizado.getSenha() != null && !usuarioAtualizado.getSenha().isBlank()) {
      usuario.setSenha(passwordEncoder.encode(usuarioAtualizado.getSenha()));
    }
    return usuarioRepository.save(usuario);
  }

  @Transactional
  public void redefinirSenha(String email, String novaSenha) {
    Usuario usuario = (Usuario) usuarioRepository.findByEmail(email.trim());

    if (usuario == null) {
      throw new ResourceNotFoundException("Nenhuma conta encontrada com este e-mail.");
    }

    usuario.setSenha(passwordEncoder.encode(novaSenha));
    usuarioRepository.save(usuario);
  }

  @Transactional
  public void deletarUsuario(Long id) {
    Usuario usuario = buscarPorId(id);

    List<Ambiente> ambientes =
            ambienteRepository.findByUsuarioId(id);

    ambienteRepository.deleteAll(ambientes);
    ambienteRepository.flush();

    configuracaoRepository.findByUsuarioId(id)
            .ifPresent(configuracao -> {
              usuario.setConfiguracao(null);
              configuracaoRepository.delete(configuracao);
              configuracaoRepository.flush();
            });

    usuarioRepository.delete(usuario);
    usuarioRepository.flush();
  }
}