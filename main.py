from fastapi import FastAPI, File, UploadFile, Form
from fastapi.responses import HTMLResponse, FileResponse
from fastapi.staticfiles import StaticFiles
import os
from pathlib import Path

app = FastAPI(title="Animal Selector & File Upload App")

# Mount static files
app.mount("/static", StaticFiles(directory="static"), name="static")

@app.get("/", response_class=HTMLResponse)
async def read_root():
    """Serve the main HTML page"""
    return FileResponse("static/index.html")

@app.post("/select-animal")
async def select_animal(animal: str = Form(...)):
    """Handle animal selection and return image path"""
    if animal.lower() in ["cat", "dog", "elephant"]:
        image_path = f"/static/images/{animal.lower()}.jpg"
        return {
            "success": True,
            "animal": animal.lower(),
            "image_path": image_path,
            "message": f"You selected a {animal.lower()}!"
        }
    else:
        return {
            "success": False,
            "message": "Invalid animal selection"
        }

@app.post("/upload-file")
async def upload_file(file: UploadFile = File(...)):
    """Handle file upload and return file metadata"""
    if file:
        file_size = 0
        # Read file to get size
        content = await file.read()
        file_size = len(content)
        
        # Reset file pointer for potential future use
        await file.seek(0)
        
        return {
            "success": True,
            "filename": file.filename,
            "file_size": file_size,
            "file_type": file.content_type,
            "message": f"File '{file.filename}' uploaded successfully!"
        }
    else:
        return {
            "success": False,
            "message": "No file uploaded"
        }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)