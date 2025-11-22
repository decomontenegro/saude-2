## Jornada de Onboarding Web

### 1. Entrada e Login
- `WelcomeScreen` reposicionada para cuidadores/pacientes com foco em segurança e organização compartilhada.
- Login obrigatório antes de acessar OCR ou planner; fluxo de autenticação centralizado no `AppNavigator`.

### 2. Wizard Pós-Login (`OnboardingScreen`)
- **Etapa Perfil:** Seleção de papel (cuidador, paciente, ambos) e tamanho da rede cuidada.
- **Etapa Paciente Principal:** Nome, vínculo e janela de lembretes preferida para gerar contexto.
- **Etapa Interface & Canais:** Escolha do canal de lembrete (push, e-mail, WhatsApp beta) + modo visual (padrão, simples, cuidador) persistido via `InterfaceModeContext`.
- **Primeiro Medicamento:** Usuário escolhe método (OCR recomendado, manual, chat IA). Ao finalizar, o wizard abre o fluxo correspondente e marca o estado em `OnboardingContext`.

### 3. Tours e Checklist
- Após completar o wizard, `OnboardingManager` dispara o tour principal (ONBOARDING_STEPS) para apresentar Planner, Calendário e Insights.
- `PlannerScreen` exibe `OnboardingProgressCard` enquanto o primeiro medicamento não é confirmado, mostrando checklist de etapas e atalhos para os três métodos.
- Assim que um medicamento é cadastrado (`schedule.length > 0`), o contexto marca `medicationConfirmed` automaticamente e o card some.

### 4. Persistência e Reexecução
- `OnboardingContext` agora mantém `wizardState`, permitindo retomar o wizard de onde parou e bloquear o app até a conclusão.
- Funções auxiliares (`updateWizardState`, `completeWizard`, `markMedicationConfirmed`) centralizam a lógica e podem ser reutilizadas por futuras experiências (ex.: convites para cuidadores adicionais).


