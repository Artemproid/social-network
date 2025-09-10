from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from app.api import deps
from app.services.ascii_art_service import ASCIIArtService

router = APIRouter()

class ASCIIArtRequest(BaseModel):
    text: str
    font: str = "standard"
    width: int = 80

class ASCIIArtResponse(BaseModel):
    ascii_art: str
    original_text: str
    font: str

@router.post("/generate", response_model=ASCIIArtResponse)
async def generate_ascii_art(
    request: ASCIIArtRequest,
    current_user = Depends(deps.get_current_active_user)
):
    """Generate ASCII art from text"""
    try:
        ascii_service = ASCIIArtService()
        ascii_art = ascii_service.generate_ascii_art(
            text=request.text,
            font=request.font,
            width=request.width
        )
        
        return ASCIIArtResponse(
            ascii_art=ascii_art,
            original_text=request.text,
            font=request.font
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating ASCII art: {str(e)}")

@router.get("/fonts")
async def get_available_fonts(
    current_user = Depends(deps.get_current_active_user)
):
    """Get list of available ASCII art fonts"""
    try:
        ascii_service = ASCIIArtService()
        fonts = ascii_service.get_available_fonts()
        return {"fonts": fonts}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error getting fonts: {str(e)}") 