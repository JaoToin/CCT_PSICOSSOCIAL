import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

export const perfilGuard: CanActivateFn = (route) => {
  const router = inject(Router);
  const token = localStorage.getItem('cct_token');
  const perfilUsuario = localStorage.getItem('cct_perfil');

  // 1. Se não estiver logado, volta para a tela de login
  if (!token) {
    router.navigate(['/']);
    return false;
  }

  // 2. Verifica se a rota exige um perfil específico (ex: 'Psicologo')
  const perfilExigido = route.data?.['perfil'];
  if (perfilExigido && perfilUsuario !== perfilExigido) {
    // Se um Aluno tentar entrar na rota de Psicólogo, manda de volta para a área dele
    router.navigate([perfilUsuario === 'Psicologo' ? '/painel-psicologo' : '/painel-aluno']);
    return false;
  }

  return true;
};
