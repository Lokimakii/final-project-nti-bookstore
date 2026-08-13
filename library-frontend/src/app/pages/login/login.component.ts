import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './login.component.html',
})
export class LoginComponent {
  // Using signals instead of plain fields: signals notify Angular directly
  // when their value changes, so the screen updates reliably no matter how
  // the HTTP response arrives (this app's HttpClient uses the Fetch API,
  // which zone.js does not always patch - plain fields could silently get
  // "stuck" showing the old value until some unrelated event forced a
  // re-render).
  errorMessage = signal('');
  loading = signal(false);
  successMessage = signal('');

  form: ReturnType<FormBuilder['group']>;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required],
    });

    if (this.route.snapshot.queryParamMap.get('registered') === '1') {
      this.successMessage.set('Registration successful! Please log in.');
    }
  }

  onSubmit() {
    if (this.form.invalid) return;

    this.loading.set(true);
    this.errorMessage.set('');
    const { email, password } = this.form.value;

    this.authService.login(email!, password!).subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigate(['/books']);
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMessage.set(err.error?.message || 'Login failed');
      },
    });
  }
}