import { TestBed } from '@angular/core/testing';
import { Login } from './login';

describe('Login', () => {
  it('should create the login page', () => {
    TestBed.configureTestingModule({
      imports: [Login],
    });

    const component = TestBed.createComponent(Login).componentInstance;
    expect(component).toBeTruthy();
  });
});
