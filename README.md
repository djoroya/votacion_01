# Sistema de votacion

Aplicacion web sencilla para registrar votos, evitar votos duplicados por nombre
y visualizar resultados en tiempo real.

## Requisitos

- Node.js 20 o superior

## Instalacion

```bash
npm install
npm start
```

Luego abre `http://localhost:3000`.

## Funcionalidades

- Registro de voto con nombre del votante
- Validacion para impedir doble voto por nombre
- Conteo en tiempo real
- Reinicio completo de la votacion
- Persistencia local en `data/votes.json`

## Estructura

- `server.js`: API y logica del servidor
- `public/`: interfaz web
- `data/votes.json`: almacenamiento generado automaticamente
