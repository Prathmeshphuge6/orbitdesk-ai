# Deployment Guide 🚀

OrbitDesk AI is designed to be deployed as a set of decoupled services.

## Prerequisites
- Docker & Docker Compose
- Environment variables configured (see `.env.example`)

## 1. Single Server Deployment (Docker Compose)

The easiest way to deploy both services together is using the provided `docker-compose.yml`.

```bash
# Clone the repository
git clone https://github.com/your-org/orbitdesk-ai.git
cd orbitdesk-ai

# Set up environment variables
cp .env.example .env
nano .env # Add your NVIDIA_API_KEY

# Build and start services in detached mode
docker-compose up -d --build
```
This will bind the frontend to port 3000 and the backend to port 8000.

## 2. Cloud Native (Vercel + AWS/Render)

For a highly available production setup, deploy the services separately:

### Frontend (Vercel)
1. Import the repository into Vercel.
2. Set the Root Directory to `frontend/`.
3. Add `NEXT_PUBLIC_API_BASE_URL` to point to your deployed backend URL.
4. Deploy.

### Backend (Render / AWS ECS)
1. Deploy using the `backend.Dockerfile` located in the root directory.
2. Ensure you inject `NVIDIA_API_KEY` into the runtime environment.
3. Expose port `8000`.

*Note: Ensure CORS settings in `src/api/main.py` are configured to allow the domain of your deployed frontend.*
