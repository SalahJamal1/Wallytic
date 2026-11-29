from fastapi import HTTPException,status,Response,Cookie
from src.models.schemas.auth import LoginRequest,RegisterRequest

import os
import httpx

KEYCLOAK_TOKEN_URL=os.getenv("KEYCLOAK_TOKEN_URL","http://localhost:8080/realms/wallet/protocol/openid-connect/token")
KEYCLOAK_URL=os.getenv("KEYCLOAK_URL","http://localhost:8080")
KEYCLOAK_CLIENT_ID=os.getenv("KEYCLOAK_CLIENT_ID","wallet-api")
KEYCLOAK_REALM=os.getenv("KEYCLOAK_REALM","wallet")
KEYCLOAK_ADMIN_CLIENT_SECRET=os.getenv("KEYCLOAK_ADMIN_CLIENT_SECRET")


class AuthService:

    async def login(self,data:LoginRequest,response: Response):
        try:
            async with httpx.AsyncClient() as client:
                result = await client.post(
                    KEYCLOAK_TOKEN_URL,
                    data={
                        "grant_type": "password",
                        "client_secret": KEYCLOAK_ADMIN_CLIENT_SECRET,
                        "client_id": KEYCLOAK_CLIENT_ID,
                        "username": data.email,
                        "password": data.password,
                    },
                )
        except httpx.RequestError as ex:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="Authentication service unavailable"
            )
        
        if result.status_code!=200:
            raise HTTPException(detail="Invalid email or password",status_code=status.HTTP_401_UNAUTHORIZED)

        tokens = result.json()

        response.set_cookie(
            key="refresh_token",
            value=tokens["refresh_token"],
            httponly=True,
            secure=True,  # HTTPS in production
            samesite="none",
            max_age=tokens["refresh_expires_in"],
            path="/api/v1/auth",
        )

        return {
            "access_token": tokens["access_token"],
            "expires_in": tokens["expires_in"],
            "token_type": tokens["token_type"],
        }




    async def get_admin_token(self,client: httpx.AsyncClient):
        response = await client.post(
            KEYCLOAK_TOKEN_URL,
            data={
                "grant_type": "client_credentials",
                "client_id": KEYCLOAK_CLIENT_ID,
                "client_secret": KEYCLOAK_ADMIN_CLIENT_SECRET,
            },
        )

        if response.status_code != 200:
            raise HTTPException(
                status_code=status.HTTP_502_BAD_GATEWAY,
                detail="Failed to obtain Keycloak admin token",
            )

        return response.json()["access_token"]



    async def signup(self,data: RegisterRequest):

        try:
            async with httpx.AsyncClient(timeout=10.0) as client:

                admin_token = await self.get_admin_token(client)

                response = await client.post(
                    f"{KEYCLOAK_URL}/admin/realms/{KEYCLOAK_REALM}/users",
                    headers={
                        "Authorization": f"Bearer {admin_token}",
                    },
                    json={
                        "username": data.email,
                        "email": data.email,
                        "firstName": data.first_name,
                        "lastName": data.last_name,
                        "enabled": True,
                        "credentials": [
                            {
                                "type": "password",
                                "value": data.password,
                                "temporary": False,
                            }
                        ],
                    },
                )

                if response.status_code == 409:
                    raise HTTPException(
                        status_code=409,
                        detail="User already exists",
                    )

                if response.status_code != 201:
                    print("Keycloak error:", response.text)

                    raise HTTPException(
                        status_code=502,
                        detail="Failed to create user",
                    )

        except httpx.RequestError:
            raise HTTPException(
                status_code=503,
                detail="Keycloak service unavailable",
            )

        return {
            "message": "User registered successfully"
        }


    async def logout(self,
        response: Response,
        refresh_token: str | None = Cookie(default=None),
    ):
        if not refresh_token:
            response.delete_cookie(
                key="refresh_token",
                path="/api/v1/auth",
            )
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="No refresh token found",
            )

        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                keycloak_response = await client.post(
                    f"{KEYCLOAK_URL}/realms/{KEYCLOAK_REALM}/protocol/openid-connect/logout",
                    data={
                        "client_id": KEYCLOAK_CLIENT_ID,
                        "client_secret": KEYCLOAK_ADMIN_CLIENT_SECRET,
                        "refresh_token": refresh_token,
                    },
                )

        except httpx.RequestError:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="Keycloak service unavailable",
            )

        if keycloak_response.status_code != 204:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Logout failed",
            )

        response.delete_cookie(
            key="refresh_token",
            path="/api/v1/auth",
            httponly=True,
            secure=True,
            samesite="none",
        )

        return {"message": "Logged out successfully"}
    
    async def refresh(
        self,
        response: Response,
        refresh_token: str | None = Cookie(default=None),
    ):
        if not refresh_token:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="No refresh token found",
            )

        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                keycloak_response = await client.post(
                    KEYCLOAK_TOKEN_URL,  # Correct endpoint
                    data={
                        "grant_type": "refresh_token",
                        "client_id": KEYCLOAK_CLIENT_ID,
                        "client_secret": KEYCLOAK_ADMIN_CLIENT_SECRET,
                        "refresh_token": refresh_token,
                    },
                )

        except httpx.RequestError:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="Keycloak service unavailable",
            )

        if keycloak_response.status_code != 200:
            # Invalid or expired refresh token
            response.delete_cookie(
                key="refresh_token",
                path="/api/v1/auth",
            )
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Refresh token expired or invalid",
            )

        tokens = keycloak_response.json()

        # Store the newly issued refresh token (Keycloak may rotate it)
        response.set_cookie(
            key="refresh_token",
            value=tokens["refresh_token"],
            httponly=True,
            secure=True,  # Required with SameSite=None; browsers treat localhost as secure
            samesite="none",
            max_age=tokens["refresh_expires_in"],
            path="/api/v1/auth",
        )

        return {
            "access_token": tokens["access_token"],
            "expires_in": tokens["expires_in"],
            "token_type": tokens["token_type"],
        }