import os
import uuid
from fastapi import FastAPI, UploadFile, File, Form, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pydantic import BaseModel, EmailStr

from .database import db, connect_db, disconnect_db
from .auth import hash_password, verify_password, create_token, get_current_admin
from .config import settings

app = FastAPI(title="Vera C. Rubin Observatory Gallery")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

os.makedirs(settings.upload_dir, exist_ok=True)

ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".gif", ".webp"}
MAX_FILE_SIZE = 10 * 1024 * 1024  # 10mb

@app.on_event("startup")
async def startup():
    await connect_db()
    # Creaitng admin user if not exists
    existing = await db.admin.find_first(where={"username": settings.admin_username})
    if not existing:
        await db.admin.create(data={
            "username": settings.admin_username,
            "password": hash_password(settings.admin_password)
        })

@app.on_event("shutdown")
async def shutdown():
    await disconnect_db()


# Admin Auth Endpoints
class LoginRequest(BaseModel):
    username: str
    password: str

@app.post("/api/auth/login")
async def login(req: LoginRequest):
    admin = await db.admin.find_first(where={"username": req.username})
    if not admin or not verify_password(req.password, admin.password):
        raise HTTPException(401, "Invalid credentials")
    token = create_token({"sub": admin.username, "admin_id": admin.id})
    return {"token": token}


# whitelist endpoints
class EmailRequest(BaseModel):
    email: EmailStr

@app.get("/api/whitelist")
async def get_whitelist(admin: dict = Depends(get_current_admin)):
    return await db.whitelistedemail.find_many()

@app.post("/api/whitelist")
async def add_email(req: EmailRequest, admin: dict = Depends(get_current_admin)):
    existing = await db.whitelistedemail.find_first(where={"email": req.email})
    if existing:
        raise HTTPException(400, "Email already whitelisted")
    return await db.whitelistedemail.create(data={"email": req.email})

@app.put("/api/whitelist/{id}")
async def update_email(id: str, req: EmailRequest, admin: dict = Depends(get_current_admin)):
    existing = await db.whitelistedemail.find_first(where={"email": req.email})
    if existing and existing.id != id:
        raise HTTPException(400, "Email already exists")
    return await db.whitelistedemail.update(where={"id": id}, data={"email": req.email})

@app.delete("/api/whitelist/{id}")
async def remove_email(id: str, admin: dict = Depends(get_current_admin)):
    await db.whitelistedemail.delete(where={"id": id})
    return {"deleted": True}


# photo endpoints

@app.get("/api/photos")
async def list_photos():
    return await db.photo.find_many(order={"createdAt": "desc"})

@app.post("/api/photos")
async def upload_photo(
    email: str = Form(...),
    title: str = Form(...),
    description: str = Form(""),
    file: UploadFile = File(...)
):
    # check whitelist
    if not await db.whitelistedemail.find_first(where={"email": email}):
        raise HTTPException(403, "Email not authorized")

    # validate file
    ext = os.path.splitext(file.filename or "")[1].lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(400, f"File type not allowed")

    content = await file.read()
    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(400, "File too large (max 10MB)")

    # save it
    filename = f"{uuid.uuid4()}{ext}"
    filepath = os.path.join(settings.upload_dir, filename)
    with open(filepath, "wb") as f:
        f.write(content)

    return await db.photo.create(data={
        "title": title,
        "description": description,
        "filename": filename,
        "uploadedBy": email
    })

@app.get("/api/photos/{id}/download")
async def download_photo(id: str):
    photo = await db.photo.find_unique(where={"id": id})
    if not photo:
        raise HTTPException(404)
    return FileResponse(
        os.path.join(settings.upload_dir, photo.filename),
        filename=photo.filename
    )

class PhotoUpdate(BaseModel):
    title: str
    description: str = ""

@app.put("/api/photos/{id}")
async def update_photo(id: str, data: PhotoUpdate, admin: dict = Depends(get_current_admin)):
    photo = await db.photo.find_unique(where={"id": id})
    if not photo:
        raise HTTPException(404)
    return await db.photo.update(
        where={"id": id},
        data={"title": data.title, "description": data.description}
    )

@app.delete("/api/photos/{id}")
async def delete_photo(id: str, admin: dict = Depends(get_current_admin)):
    photo = await db.photo.find_unique(where={"id": id})
    if not photo:
        raise HTTPException(404)

    # delete the file
    try:
        os.remove(os.path.join(settings.upload_dir, photo.filename))
    except FileNotFoundError:
        pass

    await db.photo.delete(where={"id": id})
    return {"ok": True}

app.mount("/uploads", StaticFiles(directory=settings.upload_dir), name="uploads")
