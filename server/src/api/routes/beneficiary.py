from fastapi import APIRouter, status

from src.models.schemas.beneficiary import BeneficiaryRead
from src.models.beneficiary import Beneficiary
from src.models.schemas.beneficiary import BeneficiaryCreate
from src.api.deps import user_dependency, beneficiary_service_dependency

router = APIRouter(
    tags=["beneficiary"],
    prefix="/api/v1/beneficiary",
    
)


@router.post("/", response_model=BeneficiaryRead, status_code=status.HTTP_201_CREATED)
def add_beneficiary(user: user_dependency, beneficiary_service: beneficiary_service_dependency,
                    beneficiary_created: BeneficiaryCreate):
    beneficiary = Beneficiary(**beneficiary_created.model_dump())
    return beneficiary_service.add_beneficiary(beneficiary=beneficiary, user_id=user.id)


@router.get("/", response_model=list[BeneficiaryRead], status_code=status.HTTP_200_OK)
def get_beneficiaries_by_user_id(user: user_dependency, beneficiary_service: beneficiary_service_dependency):
    user_id = user.id

    return beneficiary_service.get_beneficiaries(user_id=user_id)


@router.get("/{id}", response_model=BeneficiaryRead, status_code=status.HTTP_200_OK)
def get_beneficiary_by_user_id(user: user_dependency, beneficiary_service: beneficiary_service_dependency, id: int):
    user_id = user.id
    return beneficiary_service.get_beneficiary(user_id=user_id, id=id)
