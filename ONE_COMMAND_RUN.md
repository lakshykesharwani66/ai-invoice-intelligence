# Run the Full Project From One Terminal

## First-time setup

From the project root:

```bash
npm install
npm run install:all
```

Create and configure:

- `backend/.env`
- `frontend/.env`

Then start the complete application:

```bash
npm run dev
```

This launches both:

- Backend: `http://localhost:5000`
- Frontend: `http://localhost:5173`

The frontend should contain:

```env
VITE_API_URL=http://localhost:5000/api
```

Stop both applications with `Ctrl + C`.

## Important

The frontend and backend remain separate internally. The root `package.json`
uses `concurrently` so both development servers run from one terminal.
