export const LOGIN_PROPERTIES = {
  module: 'login',
  dict: {
    id: {
      passwordLabel: 'Kata sandi',
      loginButton: 'Masuk',
      usernameRequired: 'Username wajib diisi.',
      passwordRequired: 'Kata sandi wajib diisi.',
      usernameNotFound: 'Username tidak terdaftar.',
      wrongPassword: 'Kata sandi salah.',
    },
    en: {
      passwordLabel: 'Password',
      loginButton: 'Sign In',
      usernameRequired: 'Username is required.',
      passwordRequired: 'Password is required.',
      usernameNotFound: 'Username is not registered.',
      wrongPassword: 'Invalid password.',
    },
  },
} as const;
