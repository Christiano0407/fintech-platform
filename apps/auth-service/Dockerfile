FROM python:3.11-slim AS builder

WORKDIR /app
RUN pip install uv 

COPY pyproject.toml .
RUN uv pip install --system

COPY . .

## ---- Staging / Production ---- ##
FROM gcr.io/distroless/python3

WORKDIR /app

COPY --from=builder /usr/local /usr/local
COPY . .

EXPOSE 8000

CMD ["main.py"]
