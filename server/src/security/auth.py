import os

import jwt
from dotenv import load_dotenv
from fastapi import HTTPException,status,Depends
from fastapi.security import OAuth2AuthorizationCodeBearer
from jwt import  PyJWKClient
from src.models.schemas.user import User

load_dotenv()

KEYCLOAK_REALM = os.getenv("KEYCLOAK_REALM", "wallet")
KEYCLOAK_CLIENT_ID = os.getenv("KEYCLOAK_CLIENT_ID", "wallet-api")
KEYCLOAK_URL = os.getenv("KEYCLOAK_URL", "http://localhost:8080").rstrip("/")

KEYCLOAK_ISSUER = os.getenv(
    "KEYCLOAK_ISSUER", f"http://localhost:8080/realms/{KEYCLOAK_REALM}"
)

JWKS_URL = f"{KEYCLOAK_URL}/realms/{KEYCLOAK_REALM}/protocol/openid-connect/certs"


OIDC_AUTH_URL = f"{KEYCLOAK_ISSUER}/protocol/openid-connect/auth"
OIDC_TOKEN_URL = f"{KEYCLOAK_ISSUER}/protocol/openid-connect/token"

oauth2_scheme = OAuth2AuthorizationCodeBearer(
    authorizationUrl=OIDC_AUTH_URL,
    tokenUrl=OIDC_TOKEN_URL,
    refreshUrl=OIDC_TOKEN_URL,
)

jwks_client=PyJWKClient(JWKS_URL)

def verify_token(token):
    try:
        signing_key=jwks_client.get_signing_key_from_jwt(token)
        
        
        payload = jwt.decode(jwt=token,key=signing_key.key,algorithms=["RS256"],issuer=KEYCLOAK_ISSUER,audience=KEYCLOAK_CLIENT_ID)
        
        return payload
    except jwt.ExpiredSignatureError as e:
        print(e)
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token expired"
        )

    except jwt.InvalidTokenError as e:
        print(e)
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token"
        )

    except Exception as e:
        print(e)
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication failed"
        )


def get_current_user(token:str=Depends(oauth2_scheme))->User:
    payload=verify_token(token)
    user_id = payload.get("sub")
    username = payload.get("preferred_username")
    email = payload.get("email")
    first_name=payload.get("given_name")
    last_name=payload.get("family_name")
    
    
    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication credentials"
        )

    return User(
        id= user_id,
        first_name=first_name,
        last_name=last_name,
        username= username,
        email= email,
        roles= payload.get("realm_access", {}).get("roles", [])[0],
    )