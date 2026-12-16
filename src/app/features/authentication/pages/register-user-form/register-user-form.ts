import { Component, computed, inject, signal } from '@angular/core';
import { IRegisterParams } from '../../models/register-params';
import { email, Field, form, minLength, required, validate } from '@angular/forms/signals';
import { UserApi } from '../../../../core/services/user-api';
import { rxResource } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { setErrorMessage } from '../../../../shared/utils/set-error-message';
import { confirmPassword } from '../../validators/confirm-password';

@Component({
  selector: 'app-register-user-form',
  imports: [Field],
  templateUrl: './register-user-form.html',
  styleUrl: './register-user-form.css',
})
export class RegisterUserForm {
  private readonly _userApi = inject(UserApi);
  private readonly _router = inject(Router);

  registerModel = signal<IRegisterParams>({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  registerForm = form(this.registerModel, (fieldPath) => {
    required(fieldPath.name, { message: 'O nome é obrigatório.' });

    required(fieldPath.email, { message: 'O E-mail é obrigatório.' });
    email(fieldPath.email, { message: 'O E-mail está inválido.' });

    required(fieldPath.password, { message: 'A senha é obrigatória.' });
    minLength(fieldPath.password, 8, { message: 'A senha deve ter no mínimo 8 caracteres.' });

    confirmPassword(fieldPath.confirmPassword, fieldPath.password);
  });

  registerParams = signal<IRegisterParams | undefined>(undefined);

  registerResource = rxResource({
    params: () => this.registerParams(), // stream only executes when is not undefined
    stream: ({ params }) =>
      this._userApi
        .register(params.name, params.email, params.password)
        .pipe(tap(() => this._router.navigate(['/auth/login']))),
  });

  registerError = computed(() => setErrorMessage(this.registerResource.error()));

  successMessage = computed(() => {
    const SUCCESS_REGISTRATION = this.registerResource.hasValue();

    return SUCCESS_REGISTRATION ? 'Usuário registrado com sucesso!' : undefined;
  });

  register() {
    // prevent duplicated calls
    const registerValue = this.registerForm().value();

    this.registerParams.set(registerValue);
  }
}
