import express, { Request, Response } from 'express';
import cors from 'cors';

const app = express();
app.use(cors());
app.use(express.json());

// ---- Tipos e "banco" em memória (mock) ----
type User = {
  email: string;
  password: string;
  turma: string;
  curso: string;
  foto: string;
};

const users: User[] = [
  {
    email: 'teste@gmail.com',
    password: '1234',
    turma: '3ESPG',
    curso: 'Desenvolvimento Mobile',
    foto: 'https://i.pravatar.cc/150?img=5',
  },
  {
    email: 'henrique@gmail.com',
    password: '123456',
    turma: '3ADS',
    curso: 'Engenharia de Software',
    foto: 'https://i.pravatar.cc/150?img=15',
  },
];

// ---- Healthcheck ----
app.get('/health', (_req: Request, res: Response) => {
  res.json({ ok: true, service: 'mock-backend', time: new Date().toISOString() });
});

// ---- Listar usuários (mock) ----
app.get('/users', (_req: Request, res: Response) => {
  res.json(users);
});

// ---- Login ----
app.post('/login', (req: Request, res: Response) => {
  const { email, password } = req.body as { email?: string; password?: string };

  if (!email || !password) {
    return res.status(400).json({ error: 'Informe email e password' });
  }

  const user = users.find(u => u.email === email.toLowerCase() && u.password === password);
  if (!user) return res.status(401).json({ error: 'Credenciais inválidas' });

  return res.json(user);
});

// ---- Signup ----
app.post('/register', (req: Request, res: Response) => {
  const { email, password, turma, curso, foto } = req.body as Partial<User>;

  if (!email || !password) {
    return res.status(400).json({ error: 'Informe email e password' });
  }

  const exists = users.find(u => u.email === email.toLowerCase());
  if (exists) return res.status(409).json({ error: 'Usuário já existe' });

  const newUser: User = {
    email: email.toLowerCase(),
    password,
    turma: turma ?? 'Nova Turma',
    curso: curso ?? 'Curso Padrão',
    foto: foto ?? `https://api.dicebear.com/7.x/adventurer/png?seed=${encodeURIComponent(email)}`,
  };

  users.push(newUser);
  return res.status(201).json(newUser);
});

// ---- Subir servidor ----
const PORT = process.env.PORT ? Number(process.env.PORT) : 3000;
// 0.0.0.0 permite acesso por outros dispositivos da rede (celular com Expo Go)
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 API rodando em http://0.0.0.0:${PORT}`);
});
