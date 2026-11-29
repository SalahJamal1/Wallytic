from dotenv import load_dotenv

from fastapi import Depends, FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from src.api.routes.account import router as account_router
from src.api.routes.beneficiary import router as beneficiary_router
from src.api.routes.transictions import router as transactions_router
from src.api.routes.chats import router as chat_router
from src.api.routes.auth import router as auth_router
from src.database import engine
from src.security.auth import KEYCLOAK_CLIENT_ID, oauth2_scheme, verify_token
from src.exceptions.exception_handler import database_error_handler,integrity_error_handler

load_dotenv()

CORS_ORIGINS = ["http://localhost:3000", "http://localhost:5173"]



app = FastAPI(
    title="Wallet API",
    # Swagger "Authorize" -> Keycloak login page -> token filled in automatically
    swagger_ui_init_oauth={
        "clientId": KEYCLOAK_CLIENT_ID,
        "usePkceWithAuthorizationCodeGrant": True,
    },
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.add_exception_handler(SQLAlchemyError,database_error_handler)
app.add_exception_handler(IntegrityError,integrity_error_handler)

@app.get("/health")
def health(token: str = Depends(oauth2_scheme)):
    payload = verify_token(token)
    try:
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        db = "up"

    except Exception:
        db = "down"
    return {"status": "ok", "database": db}


app.include_router(account_router)
app.include_router(beneficiary_router)
app.include_router(transactions_router)
app.include_router(auth_router)
app.include_router(chat_router)

if __name__ == "__main__":
    import uvicorn

    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
