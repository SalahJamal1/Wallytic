from fastapi import APIRouter,status,Depends,Response,Cookie
from src.models.schemas.auth import LoginRequest,RegisterRequest,LogoutRequest
from src.security.auth import get_current_user
from src.models.schemas.user import User
from src.api.deps import auth_service_dependency


router=APIRouter(
    tags=["auth"],
    prefix="/api/v1/auth"
)


@router.post("/login")
async def login(auth:auth_service_dependency,data:LoginRequest,response: Response):
    return await auth.login(data,response)




@router.post("/signup", status_code=status.HTTP_201_CREATED)
async def signup(auth:auth_service_dependency,data: RegisterRequest):
    return await auth.signup(data)


@router.get("/logout")
async def logout(
    auth:auth_service_dependency,
    response: Response,
    refresh_token: str | None = Cookie(default=None),
):
    return await auth.logout(response,refresh_token)

@router.post("/refresh-token")
async def refresh_token(
    auth:auth_service_dependency,
    response: Response,
    refresh_token: str | None = Cookie(default=None),
):
    return await auth.refresh(response,refresh_token)


@router.get("/me")
def me(user:User=Depends(get_current_user)):
    return user
