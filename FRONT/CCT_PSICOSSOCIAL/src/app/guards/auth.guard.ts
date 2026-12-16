import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

export const perfilGuard = (perfilEsperado: 'Aluno' | 'Psicologo'): CanActivateFn => {
  return () => {
    const router = inject(Router);
    const token = localStorage.getItem('cct_token');
    const perfilAtual = localStorage.getItem('cct_perfil');
    const idPerfil = Number(localStorage.getItem('cct_idPerfil')) || 0;

    // Se não estiver logado, manda para /CadastroLogin
    if (!token || idPerfil <= 0) {
      router.navigate(['/CadastroLogin']);
      return false;
    }

    // Se estiver logado com o perfil certo, libera o acesso
    if (perfilAtual === perfilEsperado) {
      return true;
    }

    // Se tentar entrar na rota do outro perfil, redireciona para a home certa
    if (perfilAtual === 'Psicologo') {
      router.navigate(['/psicologa/homePsicologo']);
    } else {
      router.navigate(['/home']);
    }

    return false;
  };
};
